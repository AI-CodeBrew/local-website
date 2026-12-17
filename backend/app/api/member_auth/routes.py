"""Member sign-in with a phone number instead of an email.

Accounts are email accounts, so the number is matched to one here, on the server.
The reply never says which email a number belongs to, or whether the number has an
account at all: otherwise anyone could collect members' emails by trying numbers.
"""

import logging
import math
import random
import time

import requests
from flask import Blueprint, jsonify, request

from ...core.client_ip import client_ip
from ...core.config import config
from ...core.login_limiter import LoginLimiter
from ...core.phone import national_number
from ...core.supabase_client import get_admin_client

logger = logging.getLogger(__name__)

member_auth_bp = Blueprint("member_auth", __name__)

# Per number, against guessing one member's password; and per network address, against
# trying many numbers. The second is higher because mobile users often share an address.
number_limiter = LoginLimiter(max_failures=8)
ip_limiter = LoginLimiter(max_failures=30)

# Numbers aren't unique: someone may have signed up twice, or typed another person's
# number. The password decides which account it is, oldest first.
MAX_ACCOUNTS = 5

WRONG_CREDENTIALS = "Wrong phone number or password."


def _locked(retry_after: int):
    minutes = max(1, math.ceil(retry_after / 60))
    resp = jsonify(
        success=False,
        locked=True,
        retryAfter=retry_after,
        error=f"Too many failed attempts. Try again in {minutes} minute{'s' if minutes != 1 else ''}, or sign in with your email.",
    )
    resp.status_code = 429
    resp.headers["Retry-After"] = str(retry_after)
    return resp


def _busy():
    return jsonify(success=False, error="The sign-in service is busy. Try again in a minute, or sign in with your email."), 503


def _account_ids(number: str) -> list[str]:
    """Auth user ids of the members with this number, oldest first."""
    # "%3%0%0%…" finds the number however it was typed; national_number then compares exactly.
    pattern = "%" + "%".join(number) + "%"
    res = (
        get_admin_client()
        .table("membership_applications")
        .select("auth_user_id, whatsapp")
        .like("whatsapp", pattern)
        .order("applied_at")
        .limit(50)
        .execute()
    )
    ids = [r["auth_user_id"] for r in (res.data or []) if r.get("auth_user_id") and national_number(r.get("whatsapp")) == number]
    return list(dict.fromkeys(ids))[:MAX_ACCOUNTS]


def _email_of(user_id: str) -> str:
    """The account's sign-in email. Read from Supabase Auth, not from the membership
    row, whose email column can be out of date."""
    res = get_admin_client().auth.admin.get_user_by_id(user_id)
    return (getattr(res.user, "email", None) or "").strip().lower() if res and res.user else ""


@member_auth_bp.post("/phone-login")
def phone_login():
    if not config.SUPABASE_URL or not config.SUPABASE_SERVICE_ROLE_KEY:
        logger.error("Phone login is missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY")
        return jsonify(success=False, error="Phone sign-in is not available right now. Use your email."), 503

    body = request.get_json(silent=True) or {}
    number = national_number(body.get("phone"))
    password = body.get("password")
    if not number or not isinstance(password, str) or not password:
        return jsonify(success=False, error="Enter your phone number and password."), 400

    ip = client_ip()
    retry_after = max(number_limiter.retry_after(number), ip_limiter.retry_after(ip))
    if retry_after:
        return _locked(retry_after)

    admin_email = config.ADMIN_EMAIL.strip().lower()
    tried = False
    try:
        for user_id in _account_ids(number):
            email = _email_of(user_id)
            # The admin only signs in through the admin login, which has its own limit.
            if not email or email == admin_email:
                continue
            tried = True
            res = requests.post(
                f"{config.SUPABASE_URL}/auth/v1/token",
                params={"grant_type": "password"},
                json={"email": email, "password": password},
                headers={"apikey": config.SUPABASE_SERVICE_ROLE_KEY, "Content-Type": "application/json"},
                timeout=10,
            )
            if res.status_code == 429 or res.status_code >= 500:
                # Supabase's own limit or an outage: not the caller's mistake, so not counted.
                logger.warning("Supabase Auth answered %s to a phone login", res.status_code)
                return _busy()
            if res.status_code != 200:
                continue
            data = res.json()
            access_token, refresh_token = data.get("access_token"), data.get("refresh_token")
            if (data.get("user") or {}).get("id") != user_id or not access_token or not refresh_token:
                continue
            number_limiter.reset(number)
            return jsonify(success=True, session={"access_token": access_token, "refresh_token": refresh_token})
    except Exception:
        logger.exception("Phone login failed to reach Supabase")
        return _busy()

    if not tried:
        # About as slow as checking a real password, so the timing doesn't show that
        # this number has no account.
        time.sleep(random.uniform(0.5, 0.9))

    lock = max(number_limiter.record_failure(number), ip_limiter.record_failure(ip))
    if lock:
        logger.warning("Phone login locked after too many failed attempts from %s", ip)
        return _locked(lock)
    return jsonify(success=False, error=WRONG_CREDENTIALS), 401

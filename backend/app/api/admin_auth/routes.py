"""Admin sign-in, with a limit on failed attempts.

The admin login page signs in through here instead of calling Supabase Auth
from the browser, so the attempt limit can't be skipped by refreshing the page
or clearing the browser's storage. After MAX_FAILURES wrong attempts from one
network address, admin sign-in is locked for that address for LOCK_SECONDS.
"""

import logging
import math
import os
import random
import time

import requests
from flask import Blueprint, jsonify, request

from ...core.config import config
from ...core.login_limiter import LoginLimiter

logger = logging.getLogger(__name__)

admin_auth_bp = Blueprint("admin_auth", __name__)

limiter = LoginLimiter()

# The same reply for an unknown email, a wrong password and a non-admin
# account, so the page never confirms which emails or passwords are real.
WRONG_CREDENTIALS = "Invalid email or password."


def _client_ip() -> str:
    # Fly's proxy sets Fly-Client-IP itself, so it can be trusted there. Anywhere
    # else a caller could send the header to look like a new address each time.
    if os.environ.get("FLY_APP_NAME"):
        ip = request.headers.get("Fly-Client-IP", "").strip()
        if ip:
            return ip
    return request.remote_addr or "unknown"


def _locked(retry_after: int):
    minutes = max(1, math.ceil(retry_after / 60))
    resp = jsonify(
        success=False,
        locked=True,
        retryAfter=retry_after,
        error=f"Too many failed attempts. Admin login is paused for {minutes} minute{'s' if minutes != 1 else ''}.",
    )
    resp.status_code = 429
    resp.headers["Retry-After"] = str(retry_after)
    return resp


def _failed(key: str):
    lock = limiter.record_failure(key)
    if lock:
        logger.warning("Admin login locked for %s after %s failed attempts", key, limiter.max_failures)
        return _locked(lock)
    logger.info("Admin login failed from %s", key)
    return jsonify(success=False, error=WRONG_CREDENTIALS, attemptsLeft=limiter.attempts_left(key)), 401


@admin_auth_bp.get("/status")
def status():
    """Lets the login page show a running lock (and its countdown) after a refresh."""
    key = _client_ip()
    retry_after = limiter.retry_after(key)
    return jsonify(
        success=True,
        locked=retry_after > 0,
        retryAfter=retry_after,
        attemptsLeft=limiter.attempts_left(key),
    )


@admin_auth_bp.post("/login")
def login():
    admin_email = config.ADMIN_EMAIL.strip().lower()
    if not admin_email or not config.SUPABASE_URL or not config.SUPABASE_SERVICE_ROLE_KEY:
        logger.error("Admin login is missing ADMIN_EMAIL, SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY")
        return jsonify(success=False, error="Admin login is not available right now."), 503

    key = _client_ip()
    retry_after = limiter.retry_after(key)
    if retry_after:
        return _locked(retry_after)

    body = request.get_json(silent=True) or {}
    email = str(body.get("email") or "").strip().lower()
    password = body.get("password")
    if not email or not isinstance(password, str) or not password:
        return jsonify(success=False, error="Enter your email and password."), 400

    if email != admin_email:
        # Don't sign other accounts in at all. The pause keeps this reply about
        # as slow as a real password check, so its timing doesn't stand out.
        time.sleep(random.uniform(0.25, 0.5))
        return _failed(key)

    try:
        res = requests.post(
            f"{config.SUPABASE_URL}/auth/v1/token",
            params={"grant_type": "password"},
            json={"email": email, "password": password},
            headers={"apikey": config.SUPABASE_SERVICE_ROLE_KEY, "Content-Type": "application/json"},
            timeout=10,
        )
    except requests.RequestException:
        logger.exception("Admin login could not reach Supabase Auth")
        return jsonify(success=False, error="Could not reach the sign-in service. Try again."), 503

    if res.status_code == 429 or res.status_code >= 500:
        # Supabase's own limit or an outage: not the caller's mistake, so not counted.
        logger.warning("Supabase Auth answered %s to an admin login", res.status_code)
        return jsonify(success=False, error="The sign-in service is busy. Try again in a minute."), 503

    if res.status_code != 200:
        return _failed(key)

    data = res.json()
    user_email = str((data.get("user") or {}).get("email") or "").lower()
    access_token = data.get("access_token")
    refresh_token = data.get("refresh_token")
    if user_email != admin_email or not access_token or not refresh_token:
        return _failed(key)

    limiter.reset(key)
    return jsonify(success=True, session={"access_token": access_token, "refresh_token": refresh_token})

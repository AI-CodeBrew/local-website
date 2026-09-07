import logging
from flask import Blueprint, jsonify, request

from ...core.auth import require_admin
from ...core.supabase_client import get_admin_client

logger = logging.getLogger(__name__)

customer_issues_bp = Blueprint("customer_issues", __name__)


def _map_app_row(row: dict) -> dict:
    return {
        "id": row.get("id"),
        "authUserId": row.get("auth_user_id"),
        "name": row.get("name"),
        "email": row.get("email"),
        "whatsapp": row.get("whatsapp"),
        "city": row.get("city"),
        "businessName": row.get("business_name"),
        "status": row.get("status"),
        "appliedAt": row.get("applied_at"),
    }


@customer_issues_bp.get("/search")
@require_admin
def search_customers():
    query_str = (request.args.get("q") or "").strip()
    db = get_admin_client()

    try:
        # Fetch from membership_applications
        if query_str:
            # Check by email, name, or whatsapp
            res = (
                db.table("membership_applications")
                .select("*")
                .or_(
                    f"email.ilike.%{query_str}%,"
                    f"name.ilike.%{query_str}%,"
                    f"whatsapp.ilike.%{query_str}%,"
                    f"business_name.ilike.%{query_str}%"
                )
                .order("applied_at", desc=True)
                .limit(20)
                .execute()
            )
        else:
            res = (
                db.table("membership_applications")
                .select("*")
                .order("applied_at", desc=True)
                .limit(20)
                .execute()
            )

        rows = res.data or []
        results = [_map_app_row(r) for r in rows]

        # If searching by email and no DB application found, check auth users directly
        if query_str and "@" in query_str and len(results) == 0:
            try:
                auth_users = db.auth.admin.list_users()
                for u in auth_users:
                    if u.email and query_str.lower() in u.email.lower():
                        meta = u.user_metadata or {}
                        results.append({
                            "id": u.id,
                            "authUserId": u.id,
                            "name": meta.get("name") or u.email.split("@")[0],
                            "email": u.email,
                            "whatsapp": meta.get("whatsapp") or "",
                            "city": meta.get("city") or "",
                            "businessName": meta.get("business_name") or "",
                            "status": "active" if u.email_confirmed_at else "pending",
                            "appliedAt": u.created_at,
                        })
            except Exception as auth_err:
                logger.warning("Auth user lookup error: %s", auth_err)

        return jsonify(success=True, customers=results)
    except Exception as e:
        logger.error("Error searching customers: %s", e)
        return jsonify(success=False, error=str(e)), 500


@customer_issues_bp.post("/reset-password")
@require_admin
def reset_customer_password():
    body = request.get_json(silent=True) or {}
    email = (body.get("email") or "").strip().lower()
    user_id = (body.get("userId") or "").strip()
    new_password = body.get("newPassword") or ""

    if not new_password or len(new_password) < 6:
        return jsonify(success=False, error="New password must be at least 6 characters long."), 400

    if not email and not user_id:
        return jsonify(success=False, error="Customer email or user ID is required."), 400

    db = get_admin_client()

    target_user_id = user_id
    customer_info = None

    # 1. Lookup in membership_applications
    try:
        if email:
            app_res = db.table("membership_applications").select("*").ilike("email", email).limit(1).execute()
        elif target_user_id:
            app_res = db.table("membership_applications").select("*").eq("auth_user_id", target_user_id).limit(1).execute()
        else:
            app_res = None

        if app_res and app_res.data:
            app_row = app_res.data[0]
            customer_info = _map_app_row(app_row)
            if not target_user_id and app_row.get("auth_user_id"):
                target_user_id = app_row.get("auth_user_id")
            if not email and app_row.get("email"):
                email = app_row.get("email").strip().lower()
    except Exception as exc:
        logger.warning("Error fetching membership application row: %s", exc)

    # 2. If target_user_id is still unknown, search in Supabase auth.users
    if not target_user_id and email:
        try:
            auth_users = db.auth.admin.list_users()
            for u in auth_users:
                if u.email and u.email.strip().lower() == email:
                    target_user_id = u.id
                    if not customer_info:
                        meta = u.user_metadata or {}
                        customer_info = {
                            "id": u.id,
                            "authUserId": u.id,
                            "name": meta.get("name") or u.email.split("@")[0],
                            "email": u.email,
                            "whatsapp": meta.get("whatsapp") or "",
                            "city": meta.get("city") or "",
                            "businessName": meta.get("business_name") or "",
                            "status": "active",
                            "appliedAt": u.created_at,
                        }
                    break
        except Exception as auth_err:
            logger.error("Error searching auth users: %s", auth_err)
            return jsonify(success=False, error="Failed to query user database."), 500

    if not target_user_id:
        return jsonify(
            success=False,
            error=f"No registered account found with email '{email}'. Please ensure the customer registered with this email."
        ), 404

    # 3. Update password using Supabase Admin Client
    try:
        db.auth.admin.update_user_by_id(
            target_user_id,
            {
                "password": new_password,
                "email_confirm": True,
            }
        )
    except Exception as update_err:
        logger.error("Failed to update password for user %s: %s", target_user_id, update_err)
        return jsonify(success=False, error=f"Could not update password: {str(update_err)}"), 500

    # Ensure customer_info has defaults if still missing
    if not customer_info:
        customer_info = {
            "id": target_user_id,
            "authUserId": target_user_id,
            "name": email.split("@")[0] if email else "Customer",
            "email": email,
            "whatsapp": "",
            "city": "",
            "businessName": "",
            "status": "active",
        }

    return jsonify(
        success=True,
        message=f"Password for {customer_info.get('email') or email} was successfully reset.",
        customer=customer_info,
        newPassword=new_password,
    )

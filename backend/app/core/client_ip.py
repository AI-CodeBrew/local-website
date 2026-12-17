import os

from flask import request


def client_ip() -> str:
    """The caller's network address, for limiting login attempts."""
    # Fly's proxy sets Fly-Client-IP itself, so it can be trusted there. Anywhere
    # else a caller could send the header to look like a new address each time.
    if os.environ.get("FLY_APP_NAME"):
        ip = request.headers.get("Fly-Client-IP", "").strip()
        if ip:
            return ip
    return request.remote_addr or "unknown"

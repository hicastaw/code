#!/usr/bin/python
# -*- coding: UTF-8 -*-
"""Password hashing and signed session tokens (hand-written helper, stdlib only)."""
from __future__ import annotations
import base64
import hashlib
import hmac
import json
import os
import time
import uuid
from backend.util.Config import Config

_REVOKED: set = set()


def hashPassword(password: str, salt: bytes = None, iterations: int = None) -> str:
    salt = salt or os.urandom(16)
    iterations = iterations or Config.passwordIterations()
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, iterations)
    return "pbkdf2$%d$%s$%s" % (iterations, salt.hex(), dk.hex())


def verifyPassword(password: str, stored: str) -> bool:
    try:
        scheme, it, salt, digest = stored.split("$")
        if scheme != "pbkdf2":
            return False
        dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), bytes.fromhex(salt), int(it))
        return hmac.compare_digest(dk.hex(), digest)
    except Exception:
        return False


def _b64(b: bytes) -> str:
    return base64.urlsafe_b64encode(b).decode().rstrip("=")


def _unb64(s: str) -> bytes:
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def issueToken(userId: int) -> str:
    payload = {"uid": userId, "sid": uuid.uuid4().hex, "exp": int(time.time()) + Config.tokenTtlSeconds()}
    body = _b64(json.dumps(payload, separators=(",", ":")).encode())
    sig = _b64(hmac.new(Config.secret().encode(), body.encode(), hashlib.sha256).digest())
    return body + "." + sig


def readToken(token: str):
    """Return the payload dict or None when invalid/expired/revoked."""
    try:
        body, sig = token.split(".")
        good = _b64(hmac.new(Config.secret().encode(), body.encode(), hashlib.sha256).digest())
        if not hmac.compare_digest(sig, good):
            return None
        payload = json.loads(_unb64(body))
        if payload["exp"] < time.time() or payload["sid"] in _REVOKED:
            return None
        return payload
    except Exception:
        return None


def revokeToken(token: str) -> None:
    p = readToken(token)
    if p:
        _REVOKED.add(p["sid"])

#!/usr/bin/python
# -*- coding: UTF-8 -*-
"""FastAPI dependencies shared by the controllers (hand-written): DB connection per request, bearer-token auth, role checks."""
from __future__ import annotations
from typing import Optional
from fastapi import Depends, Header
from backend.dao.UserDAO import UserDAO
from backend.util import Security
from backend.util.Database import Database
from backend.util.Schemas import NovaError, Schemas


def get_con():
    con = Database.open()
    try:
        yield con
    finally:
        con.close()


def bearerToken(authorization: Optional[str]) -> Optional[str]:
    if authorization and authorization.lower().startswith("bearer "):
        return authorization[7:].strip()
    return None


def current_user(authorization: Optional[str] = Header(None), con=Depends(get_con)):
    token = bearerToken(authorization)
    payload = Security.readToken(token) if token else None
    if payload is None:
        raise NovaError("UNAUTHENTICATED", "Bạn cần đăng nhập để tiếp tục.", 401)
    user = UserDAO(con).getUser(payload["uid"])
    if user is None or user._status == "locked":
        raise NovaError("UNAUTHENTICATED", "Phiên đăng nhập không còn hiệu lực.", 401)
    return user


def require(*roles: str):
    """Dependency factory: user must have one of the roles (customer, sales_staff, warehouse_staff, administrator)."""
    def dep(user=Depends(current_user)):
        if Schemas.user(user)["role"] not in roles:
            raise NovaError("FORBIDDEN", "Bạn không có quyền thực hiện thao tác này.", 403)
        return user
    return dep

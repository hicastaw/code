#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from typing import Optional
from fastapi import APIRouter, Depends, Header
from backend.model import User
from backend.service.AuthService import AuthService
from backend.controller.deps import get_con, current_user, bearerToken
from backend.util import Security
from backend.util.Schemas import LoginBody, Schemas


class AuthController(object):
    def __init__(self, con=None):
        self._service = AuthService(con)

    def login(self, aUsername : str, aPassword : str) -> User:
        return self._service.login(aUsername, aPassword)


router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login")
def login(body: LoginBody, con=Depends(get_con)):
    user = AuthController(con).login(body.username, body.password)
    return {"token": Security.issueToken(user._id), "user": Schemas.user(user)}


@router.post("/logout")
def logout(authorization: Optional[str] = Header(None)):
    token = bearerToken(authorization)
    if token:
        Security.revokeToken(token)
    return {"ok": True}


@router.get("/me")
def me(user=Depends(current_user)):
    return Schemas.user(user)

#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from backend.model import User
from backend.dao.UserDAO import UserDAO
from backend.util.Schemas import NovaError
from typing import List


class AuthService(object):
    def __init__(self, con=None):
        self._users = UserDAO(con)

    def login(self, aUsername : str, aPassword : str) -> User:
        user = self._users.checkLogin(aUsername, aPassword)
        if user is None:
            raise NovaError("INVALID_CREDENTIALS", "Tên đăng nhập hoặc mật khẩu không đúng.", 401)
        if user._status == "locked":
            raise NovaError("ACCOUNT_LOCKED", "Tài khoản đã bị khoá. Vui lòng liên hệ quản trị viên.", 403)
        return user

    def getUser(self, aUserId : int) -> User:
        return self._users.getUser(aUserId)

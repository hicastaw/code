#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from datetime import datetime
from backend.model import Staff
from backend.dao.UserDAO import UserDAO
from backend.util import Security
from backend.util.Schemas import NovaError
from typing import List

ROLES = ("sales_staff", "warehouse_staff", "administrator")


class StaffService(object):
    def __init__(self, con=None):
        self._users = UserDAO(con)

    def getStaffList(self, aName : str = None, aRole : str = None) -> List[Staff.Staff]:
        return self._users.getStaffList(aName, aRole)

    def _staff(self, aId: int) -> Staff.Staff:
        s = self._users.getUser(aId)
        if not isinstance(s, Staff.Staff):
            raise NovaError("STAFF_NOT_FOUND", "Không tìm thấy nhân viên.", 404)
        return s

    def addStaff(self, aBody : dict) -> Staff.Staff:
        if aBody["role"] not in ROLES:
            raise NovaError("INVALID_ROLE", "Vai trò không hợp lệ.", 422)
        if not aBody.get("username") or not aBody.get("password") or len(aBody["password"]) < 6:
            raise NovaError("VALIDATION_ERROR", "Cần tên đăng nhập và mật khẩu tối thiểu 6 ký tự.", 422)
        if self._users.checkDuplicate(aBody["username"], aBody["email"]):
            raise NovaError("DUPLICATE", "Tên đăng nhập hoặc email đã tồn tại.", 409)
        s = Staff.Staff()
        s._username, s._fullName, s._email, s._phone = aBody["username"], aBody["fullName"], aBody["email"], aBody.get("phone", "")
        s._role, s._status, s._password = aBody["role"], "active", Security.hashPassword(aBody["password"])
        s._hireDate = datetime.now()
        try:
            self._users.addStaff(s)
            s._employeeCode = "NV-%s%03d" % ({"sales_staff": "S", "warehouse_staff": "W", "administrator": "A"}[s._role], s._id)
            self._users.updateStaff(s)
            self._users.commit()
        except Exception:
            self._users.rollback()
            raise
        return s

    def updateStaff(self, aId : int, aBody : dict) -> Staff.Staff:
        s = self._staff(aId)
        if aBody["role"] not in ROLES:
            raise NovaError("INVALID_ROLE", "Vai trò không hợp lệ.", 422)
        if self._users.checkDuplicate(aBody.get("username") or s._username, aBody["email"], aId):
            raise NovaError("DUPLICATE", "Tên đăng nhập hoặc email đã tồn tại.", 409)
        s._fullName, s._email, s._phone, s._role = aBody["fullName"], aBody["email"], aBody.get("phone", ""), aBody["role"]
        if aBody.get("username"):
            s._username = aBody["username"]
        if aBody.get("password"):
            s._password = Security.hashPassword(aBody["password"])
        self._users.updateStaff(s)
        self._users.commit()
        return s

    def lockStaff(self, aId : int, aActorId : int) -> Staff.Staff:
        if aId == aActorId:
            raise NovaError("CANNOT_LOCK_SELF", "Không thể khoá chính tài khoản đang đăng nhập.", 409)
        s = self._staff(aId)
        s.lock()
        self._users.updateStaff(s)
        self._users.commit()
        return s

    def unlockStaff(self, aId : int) -> Staff.Staff:
        s = self._staff(aId)
        s.unlock()
        self._users.updateStaff(s)
        self._users.commit()
        return s

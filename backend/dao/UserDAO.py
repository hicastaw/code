#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from backend.model import User
from backend.model import Customer
from backend.model import Staff
from backend.dao import DAO
from backend.util import Security
from backend.util.Database import Database
from typing import List

_SELECT = ('SELECT u.ID, u.Username, u.Password, u.FullName, u.Email, u.Phone, u.Status, s.Role, s.EmployeeCode, s.HireDate, '
           'c.DateOfBirth, c.Gender, c.Avatar '
           'FROM "User" u LEFT JOIN Staff s ON s.UserID = u.ID LEFT JOIN Customer c ON c.UserID = u.ID')


class UserDAO(DAO.DAO):
    def checkLogin(self, aUsername : str, aPassword : str) -> User:
        row = self._one(_SELECT + " WHERE lower(u.Username) = lower(?)", (aUsername,))
        if row is None or not Security.verifyPassword(aPassword, row["Password"] or ""):
            return None
        return self._toUser(row)

    # --- hand-written ---------------------------------------------------------
    def _toUser(self, row) -> User:
        if row["Role"] is not None:
            u = Staff.Staff()
            u._role = row["Role"]
            u._employeeCode = row["EmployeeCode"]
            u._hireDate = Database.parseDate(row["HireDate"])
        else:
            u = Customer.Customer()
            u._dateOfBirth = Database.parseDate(row["DateOfBirth"])
            u._gender = row["Gender"]
            u._avatar = row["Avatar"]
        u._id = row["ID"]
        u._username = row["Username"]
        u._password = row["Password"]
        u._fullName = row["FullName"]
        u._email = row["Email"]
        u._phone = row["Phone"]
        u._status = row["Status"]
        return u

    def getUser(self, aUserId : int) -> User:
        row = self._one(_SELECT + " WHERE u.ID = ?", (aUserId,))
        return self._toUser(row) if row else None

    def checkDuplicate(self, aUsername : str, aEmail : str, aExcludeId : int = None) -> bool:
        sql = 'SELECT 1 FROM "User" WHERE (lower(Username) = lower(?) OR lower(Email) = lower(?))'
        params = [aUsername, aEmail or "\0"]
        if aExcludeId is not None:
            sql += " AND ID <> ?"
            params.append(aExcludeId)
        return self._one(sql, tuple(params)) is not None

    def getStaffList(self, aName : str = None, aRole : str = None) -> List[Staff.Staff]:
        sql = _SELECT + " WHERE s.Role IS NOT NULL"
        params = []
        if aRole:
            sql += " AND s.Role = ?"
            params.append(aRole)
        res = [self._toUser(r) for r in self._all(sql + " ORDER BY u.ID", tuple(params))]
        if aName:
            from backend.util.Text import normalize
            n = normalize(aName)
            res = [s for s in res if n in normalize(s._fullName or "") or n in normalize(s._username or "")]
        return res

    def addStaff(self, aStaff : Staff.Staff) -> int:
        cur = self._exec('INSERT INTO "User" (Username, Password, FullName, Email, Phone, Status) VALUES (?,?,?,?,?,?)',
            (aStaff._username, aStaff._password, aStaff._fullName, aStaff._email, aStaff._phone, aStaff._status or "active"))
        aStaff._id = cur.lastrowid
        self._exec("INSERT INTO Staff (UserID, Role, EmployeeCode, HireDate) VALUES (?,?,?,?)",
            (aStaff._id, aStaff._role, aStaff._employeeCode, Database.formatDate(aStaff._hireDate)))
        return aStaff._id

    def updateStaff(self, aStaff : Staff.Staff) -> None:
        self._exec('UPDATE "User" SET Username=?, Password=?, FullName=?, Email=?, Phone=?, Status=? WHERE ID=?',
            (aStaff._username, aStaff._password, aStaff._fullName, aStaff._email, aStaff._phone, aStaff._status, aStaff._id))
        self._exec("UPDATE Staff SET Role=?, EmployeeCode=?, HireDate=? WHERE UserID=?",
            (aStaff._role, aStaff._employeeCode, Database.formatDate(aStaff._hireDate), aStaff._id))

    def createCustomer(self, aCustomer : Customer.Customer) -> int:
        cur = self._exec('INSERT INTO "User" (Username, Password, FullName, Email, Phone, Status) VALUES (?,?,?,?,?,?)',
            (aCustomer._username, aCustomer._password, aCustomer._fullName, aCustomer._email, aCustomer._phone, aCustomer._status or "active"))
        aCustomer._id = cur.lastrowid
        self._exec("INSERT INTO Customer (UserID, DateOfBirth, Gender, Avatar) VALUES (?,?,?,?)",
            (aCustomer._id, Database.formatDate(aCustomer._dateOfBirth), aCustomer._gender, aCustomer._avatar))
        self._exec("INSERT INTO Cart (CustomerUserID, CreatedAt, UpdatedAt) VALUES (?,?,?)", (aCustomer._id, Database.now(), Database.now()))
        return aCustomer._id

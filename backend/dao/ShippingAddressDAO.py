#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from backend.model import ShippingAddress
from backend.dao import DAO
from typing import List


class ShippingAddressDAO(DAO.DAO):
    def _to(self, r) -> ShippingAddress.ShippingAddress:
        a = ShippingAddress.ShippingAddress()
        a._id = r["ID"]
        a._recipientName = r["RecipientName"]
        a._phone = r["Phone"]
        a._address = r["Address"]
        a._isDefault = bool(r["IsDefault"])
        return a

    def getAddresses(self, aCustomerId : int) -> List[ShippingAddress]:
        rows = self._all("SELECT * FROM ShippingAddress WHERE CustomerUserID = ? ORDER BY IsDefault DESC, ID", (aCustomerId,))
        return [self._to(r) for r in rows]

    def addAddress(self, aCustomerId : int, aA : ShippingAddress) -> int:
        has = self._one("SELECT 1 FROM ShippingAddress WHERE CustomerUserID = ?", (aCustomerId,)) is not None
        default = bool(aA._isDefault) or not has
        if default:
            self._exec("UPDATE ShippingAddress SET IsDefault = 0 WHERE CustomerUserID = ?", (aCustomerId,))
        cur = self._exec("INSERT INTO ShippingAddress (CustomerUserID, RecipientName, Phone, Address, IsDefault) VALUES (?,?,?,?,?)",
            (aCustomerId, aA._recipientName, aA._phone, aA._address, 1 if default else 0))
        aA._id = cur.lastrowid
        aA._isDefault = default
        return aA._id

    def getAddress(self, aAddressId : int, aCustomerId : int) -> ShippingAddress.ShippingAddress:
        r = self._one("SELECT * FROM ShippingAddress WHERE ID = ? AND CustomerUserID = ?", (aAddressId, aCustomerId))
        return self._to(r) if r else None

    def deleteByCustomer(self, aCustomerId : int) -> None:
        """Composition delete (Customer owns its addresses)."""
        self._exec("DELETE FROM ShippingAddress WHERE CustomerUserID = ?", (aCustomerId,))

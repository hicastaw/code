#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from backend.model import Shipment
from backend.dao import DAO
from backend.util.Database import Database
from typing import List


class ShipmentDAO(DAO.DAO):
    def _to(self, r) -> Shipment.Shipment:
        s = Shipment.Shipment()
        s._id = r["ID"]
        s._trackingCode = r["TrackingCode"]
        s._weight = r["Weight"]
        s._codAmount = r["CodAmount"]
        s._status = r["Status"]
        s._handedOverAt = Database.parseDate(r["HandedOverAt"])
        return s

    def createShipment(self, aOrderId : int, aS : Shipment.Shipment) -> int:
        cur = self._exec("INSERT INTO Shipment (OrderID, TrackingCode, Weight, CodAmount, Status, HandedOverAt) VALUES (?,?,?,?,?,?)",
            (aOrderId, aS._trackingCode, aS._weight, aS._codAmount, aS._status, Database.formatDate(aS._handedOverAt)))
        aS._id = cur.lastrowid
        return aS._id

    def updateShipment(self, aS : Shipment.Shipment) -> None:
        self._exec("UPDATE Shipment SET TrackingCode=?, Weight=?, CodAmount=?, Status=?, HandedOverAt=? WHERE ID=?",
            (aS._trackingCode, aS._weight, aS._codAmount, aS._status, Database.formatDate(aS._handedOverAt), aS._id))

    def getByOrder(self, aOrderId : int) -> Shipment.Shipment:
        r = self._one("SELECT * FROM Shipment WHERE OrderID = ? ORDER BY ID DESC", (aOrderId,))
        return self._to(r) if r else None

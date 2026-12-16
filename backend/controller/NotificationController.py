#!/usr/bin/python
# -*- coding: UTF-8 -*-
"""Notifications (hand-written, 17/11): derived from data that already exists, no table of their own.
Customer: status changes of their orders (OrderHistory). Sales staff: orders waiting for confirmation.
Warehouse staff: orders to prepare (confirmed) and parcels to hand over (packed). Read/unread is kept by the browser."""
from __future__ import annotations
from fastapi import APIRouter, Depends
from backend.controller.deps import current_user, get_con
from backend.service.FulfilmentService import FulfilmentService
from backend.service.OrderProcessingService import OrderProcessingService
from backend.service.OrderService import OrderService
from backend.util.Database import Database
from backend.util.Schemas import Schemas

STATUS_VI = {"pending_payment": "chờ thanh toán", "pending_confirmation": "chờ xác nhận", "confirmed": "đã được xác nhận",
             "packed": "đã đóng gói", "handed_over": "đang được giao", "delivered": "đã giao thành công", "cancelled": "đã bị huỷ"}
LIMIT = 20


class NotificationController(object):
    def __init__(self, con=None):
        self._orderService = OrderService(con)
        self._processing = OrderProcessingService(con)
        self._fulfilment = FulfilmentService(con)

    def getNotifications(self, aUser) -> list:
        role = Schemas.user(aUser)["role"]
        if role == "customer":
            return self._customer(aUser._id)
        if role == "sales_staff":
            return [self._queued(o, "Đơn mới chờ xác nhận", "/staff/sales") for o in
                    self._processing.getOrders("pending_confirmation")[:LIMIT]]
        if role == "warehouse_staff":
            res = [self._queued(o, "Đơn cần chuẩn bị hàng", "/staff/warehouse") for o in self._fulfilment.getOrders("to_prepare")]
            res += [self._queued(o, "Kiện hàng chờ bàn giao GHN", "/staff/warehouse") for o in self._fulfilment.getOrders("packed")]
            return sorted(res, key=lambda n: n["at"], reverse=True)[:LIMIT]
        return []

    def _customer(self, aCustomerId: int) -> list:
        rows = self._orderService.getCustomerHistory(aCustomerId, LIMIT)
        return [{
            "id": "h%d" % r["ID"],
            "title": "Đơn %s %s" % (r["OrderCode"], STATUS_VI.get(r["ToStatus"], r["ToStatus"])),
            "body": r["Note"] or "",
            "status": r["ToStatus"],
            "at": Database.formatDate(Database.parseDate(r["ChangedAt"])) or str(r["ChangedAt"]).replace(" ", "T"),
            "link": "/orders/%d" % r["OrderID"],
        } for r in rows]

    @staticmethod
    def _queued(o, aTitle: str, aLink: str) -> dict:
        return {"id": "o%d-%s" % (o._id, o._status), "title": "%s: %s" % (aTitle, o._orderCode),
                "body": "%s · %s" % (o._recipientName, "{:,}₫".format(int(o._total)).replace(",", ".")),
                "status": o._status, "at": str(o._orderDate).replace(" ", "T"), "link": aLink}


router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("")
def notifications(user=Depends(current_user), con=Depends(get_con)):
    return NotificationController(con).getNotifications(user)

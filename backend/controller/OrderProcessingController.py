#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from typing import Optional
from fastapi import APIRouter, Depends
from backend.service.OrderProcessingService import OrderProcessingService
from backend.controller.deps import get_con, require
from backend.util.Schemas import CancelBody, Schemas


class OrderProcessingController(object):
    def __init__(self, con=None):
        self._service = OrderProcessingService(con)

    def listOrders(self, aStatus : str = None, aKeyword : str = None) -> list:
        return [Schemas.orderSummary(o) for o in self._service.getOrders(aStatus, aKeyword)]

    def getOrder(self, aOrderId : int) -> dict:
        return Schemas.order(self._service.getOrder(aOrderId))

    def confirm(self, aOrderId : int, aStaffId : int) -> dict:
        return Schemas.order(self._service.confirmOrder(aOrderId, aStaffId))

    def cancel(self, aOrderId : int, aStaffId : int, aReason : str) -> dict:
        return Schemas.order(self._service.cancelOrder(aOrderId, aStaffId, aReason))


router = APIRouter(prefix="/sales", tags=["sales"])
sales = require("sales_staff")


@router.get("/orders")
def orders(status: Optional[str] = None, q: Optional[str] = None, user=Depends(sales), con=Depends(get_con)):
    return OrderProcessingController(con).listOrders(status, q)


@router.get("/orders/{order_id}")
def order(order_id: int, user=Depends(sales), con=Depends(get_con)):
    return OrderProcessingController(con).getOrder(order_id)


@router.post("/orders/{order_id}/confirm")
def confirm(order_id: int, user=Depends(sales), con=Depends(get_con)):
    return OrderProcessingController(con).confirm(order_id, user._id)


@router.post("/orders/{order_id}/cancel")
def cancel(order_id: int, body: CancelBody, user=Depends(sales), con=Depends(get_con)):
    return OrderProcessingController(con).cancel(order_id, user._id, body.reason)

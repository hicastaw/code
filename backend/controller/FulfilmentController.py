#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from typing import Optional
from fastapi import APIRouter, Depends
from backend.service.FulfilmentService import FulfilmentService
from backend.controller.deps import get_con, require
from backend.util.Schemas import PackBody, Schemas, StockBody


class FulfilmentController(object):
    def __init__(self, con=None):
        self._service = FulfilmentService(con)

    def listOrders(self, aStage : str) -> list:
        res = []
        for o in self._service.getOrders(aStage):
            res.append(Schemas.order(o))
        return res

    def pack(self, aOrderId : int, aWeight : float, aStaffId : int) -> dict:
        return Schemas.order(self._service.packOrder(aOrderId, aWeight, aStaffId))

    def handOver(self, aOrderId : int, aStaffId : int) -> dict:
        return Schemas.order(self._service.handOver(aOrderId, aStaffId))


router = APIRouter(prefix="/warehouse", tags=["warehouse"])
warehouse = require("warehouse_staff")


@router.get("/orders")
def orders(stage: str = "to_prepare", user=Depends(warehouse), con=Depends(get_con)):
    return FulfilmentController(con).listOrders(stage)


@router.post("/orders/{order_id}/pack")
def pack(order_id: int, body: PackBody, user=Depends(warehouse), con=Depends(get_con)):
    return FulfilmentController(con).pack(order_id, body.weight, user._id)


@router.post("/orders/{order_id}/handover")
def handover(order_id: int, user=Depends(warehouse), con=Depends(get_con)):
    return FulfilmentController(con).handOver(order_id, user._id)


@router.post("/orders/{order_id}/delivered")
def delivered(order_id: int, user=Depends(warehouse), con=Depends(get_con)):
    return Schemas.order(FulfilmentService(con).markDelivered(order_id, user._id))


@router.get("/stock")
def stock(q: Optional[str] = None, user=Depends(warehouse), con=Depends(get_con)):
    return FulfilmentService(con).getStock(q)


@router.post("/stock")
def adjust(body: StockBody, user=Depends(warehouse), con=Depends(get_con)):
    return FulfilmentService(con).adjustStock(body.productId, body.type, body.quantity, body.reason, user._id)

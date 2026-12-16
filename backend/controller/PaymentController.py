#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
import html
from fastapi import APIRouter, Depends, Request
from fastapi.responses import HTMLResponse, RedirectResponse
from backend.model import Order
from backend.integration.PaymentGatewayClient import PaymentGatewayClient, RETURN_PATH
from backend.service.OrderService import OrderService, fmtVnd
from backend.controller.deps import get_con, require
from backend.util.Config import Config
from backend.util.Schemas import NovaError, Schemas


class PaymentController(object):
    def __init__(self, con=None):
        self._service = OrderService(con)

    def paymentResult(self, aParams : dict) -> Order:
        return self._service.handlePaymentResult(aParams)

    def getPaymentResult(self, aCustomerId : int, aOrderId : int) -> Order:
        return self._service.getOrder(aCustomerId, aOrderId)

    def lookupOrderId(self, aTxnRef : str) -> int:
        return self._service.lookupOrderId(aTxnRef)


router = APIRouter(prefix="/payment", tags=["payment"])


def _redirect(orderId, status: str, reason: str = None):
    q = "status=" + status + (("&orderId=%s" % orderId) if orderId else "") + (("&reason=" + reason) if reason else "")
    if orderId:
        q = "orderId=%s&" % orderId + "status=" + status + (("&reason=" + reason) if reason else "")
    return RedirectResponse(Config.frontendUrl() + "/payment-result?" + q, status_code=303)


@router.get("/vnpay-return")
def vnpay_return(request: Request, con=Depends(get_con)):
    params = dict(request.query_params)
    ctl = PaymentController(con)
    try:
        order = ctl.paymentResult(params)
        ok = params.get("vnp_ResponseCode") == "00"
        return _redirect(order._id, "success" if ok else "failed")
    except NovaError as e:
        return _redirect(e.details.get("orderId") or ctl.lookupOrderId(params.get("vnp_TxnRef")), "failed", e.code.lower())


@router.get("/vnpay-sandbox", response_class=HTMLResponse)
def vnpay_sandbox(request: Request):
    gw = PaymentGatewayClient()
    params = dict(request.query_params)
    if not gw.isLocal() or not gw.verifyResult(params):
        return HTMLResponse("<h3>Yêu cầu thanh toán không hợp lệ.</h3>", status_code=400)
    links = {}
    for key, ok in (("pay", True), ("cancel", False)):
        rp = gw.buildReturnParams(params, ok)
        links[key] = RETURN_PATH + "?" + gw.queryString(rp) + "&vnp_SecureHash=" + rp["vnp_SecureHash"]
    amount = int(params.get("vnp_Amount", "0")) // 100
    page = f"""<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>VNPay Sandbox (mô phỏng)</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{{font-family:system-ui,sans-serif;max-width:420px;margin:48px auto;padding:0 16px}}
.box{{border:1px solid #ccc;border-radius:12px;padding:24px}}a.btn{{display:block;text-align:center;padding:12px;margin-top:12px;border-radius:8px;text-decoration:none;font-weight:600}}
.pay{{background:#0a58ca;color:#fff}}.cancel{{border:1px solid #888;color:#333}}</style></head><body><div class="box">
<h2>Cổng thanh toán VNPay (mô phỏng)</h2><p>{html.escape(params.get('vnp_OrderInfo', ''))}</p>
<p>Mã giao dịch: <b>{html.escape(params.get('vnp_TxnRef', ''))}</b></p><p>Số tiền: <b>{fmtVnd(amount)}</b></p>
<a class="btn pay" href="{html.escape(links['pay'])}">Thanh toán</a><a class="btn cancel" href="{html.escape(links['cancel'])}">Huỷ</a></div></body></html>"""
    return HTMLResponse(page)


@router.get("/result/{order_id}")
def result(order_id: int, user=Depends(require("customer")), con=Depends(get_con)):
    order = PaymentController(con).getPaymentResult(user._id, order_id)
    pays = [p for p in order._payments if p._type == "payment"]
    pay = pays[-1] if pays else None
    # COD: payment stays "pending" by design (cash on delivery), so a placed COD order is a success.
    placed_cod = order._paymentMethod == "cod" and order._status != "cancelled"
    return {"order": Schemas.order(order), "payment": Schemas.payment(pay) if pay else None,
            "success": placed_cod or any(p._status == "success" for p in pays)}


@router.post("/{order_id}/retry")
def retry(order_id: int, user=Depends(require("customer")), con=Depends(get_con)):
    return {"paymentUrl": OrderService(con).retryPayment(user._id, order_id)}

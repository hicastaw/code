#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
import hashlib
import hmac
import secrets
from datetime import datetime
from urllib.parse import quote_plus
from backend.model import Order
from backend.util.Config import Config
from backend.util.Schemas import NovaError
from typing import List

LOCAL_SECRET = "NOVA_LOCAL_SANDBOX_SECRET"
LOCAL_TMN = "NOVALOCAL"
LOCAL_SANDBOX_PATH = "/api/payment/vnpay-sandbox"
RETURN_PATH = "/api/payment/vnpay-return"


class PaymentGatewayClient(object):
    """VNPay client. With NOVA_VNPAY_TMN_CODE + NOVA_VNPAY_HASH_SECRET it targets the real VNPay sandbox,
    otherwise the local simulator (GET /api/payment/vnpay-sandbox) signed with a built-in secret."""

    def createPaymentUrl(self, aO : Order) -> str:
        pending = [p for p in (aO._payments or []) if p._type == "payment" and p._status == "pending"]
        if not pending:
            raise NovaError("NO_PENDING_PAYMENT", "Đơn hàng không có giao dịch chờ thanh toán.", 409)
        pay = pending[-1]
        local = self.isLocal()
        params = {
            "vnp_Version": "2.1.0", "vnp_Command": "pay",
            "vnp_TmnCode": LOCAL_TMN if local else Config.vnpayTmnCode(),
            "vnp_Amount": str(pay._amount * 100),
            "vnp_CreateDate": datetime.now().strftime("%Y%m%d%H%M%S"),
            "vnp_CurrCode": "VND", "vnp_IpAddr": "127.0.0.1", "vnp_Locale": "vn",
            "vnp_OrderInfo": "Thanh toan don hang " + aO._orderCode, "vnp_OrderType": "other",
            "vnp_ReturnUrl": RETURN_PATH if local else Config.publicUrl() + RETURN_PATH,
            "vnp_TxnRef": pay._transactionId,
        }
        base = LOCAL_SANDBOX_PATH if local else Config.vnpayUrl()
        return base + "?" + self.queryString(params) + "&vnp_SecureHash=" + self.sign(params)

    def verifyResult(self, aParams : dict) -> bool:
        given = aParams.get("vnp_SecureHash")
        if not given:
            return False
        return hmac.compare_digest(self.sign(aParams).lower(), str(given).lower())

    # --- hand-written helpers -------------------------------------------------
    def isLocal(self) -> bool:
        return not (Config.vnpayTmnCode() and Config.vnpayHashSecret())

    def _secret(self) -> str:
        return LOCAL_SECRET if self.isLocal() else Config.vnpayHashSecret()

    @staticmethod
    def queryString(aParams : dict) -> str:
        items = sorted((k, v) for k, v in aParams.items() if k.startswith("vnp_") and k not in ("vnp_SecureHash", "vnp_SecureHashType") and v not in (None, ""))
        return "&".join("%s=%s" % (k, quote_plus(str(v))) for k, v in items)

    def sign(self, aParams : dict) -> str:
        """HMAC-SHA512 over the sorted, url-encoded vnp_* parameters (VNPay 2.1.0)."""
        return hmac.new(self._secret().encode(), self.queryString(aParams).encode(), hashlib.sha512).hexdigest()

    def buildReturnParams(self, aParams : dict, aSuccess : bool) -> dict:
        """Used by the local simulator: turn the payment request into a signed VNPay return."""
        res = {k: v for k, v in aParams.items() if k.startswith("vnp_") and k not in ("vnp_SecureHash", "vnp_SecureHashType")}
        res["vnp_ResponseCode"] = "00" if aSuccess else "24"
        res["vnp_TransactionStatus"] = "00" if aSuccess else "02"
        res["vnp_TransactionNo"] = str(secrets.randbelow(10 ** 8)).zfill(8)
        res["vnp_BankCode"] = "NCB"
        res["vnp_PayDate"] = datetime.now().strftime("%Y%m%d%H%M%S")
        res["vnp_SecureHash"] = self.sign(res)
        return res

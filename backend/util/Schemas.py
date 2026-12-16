#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from typing import List, Optional
from pydantic import BaseModel, Field
from backend.model import Book
from backend.model import Electronics
from backend.model import Clothes
from backend.model import Staff
from backend.util.Database import Database


class NovaError(Exception):
    """Business error rendered as {"error": {code, message, details}} (hand-written)."""

    def __init__(self, code: str, message: str, status: int = 400, details: dict = None):
        super().__init__(message)
        self.code, self.message, self.status, self.details = code, message, status, details or {}


# --- request bodies (pydantic) ------------------------------------------------
class LoginBody(BaseModel):
    username: str
    password: str


class ItemBody(BaseModel):
    productId: int
    quantity: int = 1


class QuantityBody(BaseModel):
    quantity: int


class AddressBody(BaseModel):
    recipientName: str = Field(min_length=1)
    phone: str = Field(min_length=6)
    address: str = Field(min_length=3)
    isDefault: bool = False


class VoucherBody(BaseModel):
    code: str
    subtotal: int


class PlaceOrderBody(BaseModel):
    addressId: int
    voucherCode: Optional[str] = None
    paymentMethod: str


class CancelBody(BaseModel):
    reason: str = ""


class PackBody(BaseModel):
    weight: float = Field(gt=0)


class StockBody(BaseModel):
    productId: int
    type: str
    quantity: int
    reason: str = ""


class StaffBody(BaseModel):
    username: Optional[str] = None
    fullName: str
    email: str
    phone: str = ""
    role: str
    password: Optional[str] = None


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatBody(BaseModel):
    messages: List[ChatMessage]


def _img(path):
    if not path:
        return None
    return path if path.startswith(("http://", "https://", "/")) else "/" + path


def _iso(d):
    return Database.formatDate(d)


class Schemas(object):
    """JSON serialisers: entity -> camelCase dict (hand-written)."""

    @staticmethod
    def productType(p) -> str:
        if p._category is not None and p._category._shelf in ("book", "electronics", "clothes"):
            return p._category._shelf
        return "book" if isinstance(p, Book.Book) else ("electronics" if isinstance(p, Electronics.Electronics) else "clothes")

    @staticmethod
    def facts(p) -> list:
        if isinstance(p, Book.Book):
            return [x for x in (p._author, p._publisher, ("%d trang" % p._pageCount) if p._pageCount else None) if x]
        if isinstance(p, Electronics.Electronics):
            return [x for x in (p._model, ("%d GB" % p._storageGb) if p._storageGb else None, p._connectivity) if x]
        return [x for x in (p._size, p._material, p._gender) if x]

    @staticmethod
    def product(p, detail: bool = False, similarity: float = None) -> dict:
        d = {
            "id": p._id, "sku": p._sku, "name": p._name, "type": Schemas.productType(p),
            "category": {"id": p._category._id, "name": p._category._name, "shelf": p._category._shelf},
            "color": p._color, "price": p._price, "stockQuantity": p._stockQuantity,
            "available": max(0, p._stockQuantity - p._reservedQuantity), "image": _img(p._image),
            "rating": {"average": p._ratingAverage, "count": p._ratingCount}, "facts": Schemas.facts(p),
        }
        if similarity is not None:
            d["similarity"] = round(float(similarity), 4)
        if detail:
            d["description"] = p._description
            if isinstance(p, Book.Book):
                d.update(author=p._author, publisher=p._publisher, isbn=p._isbn, pageCount=p._pageCount)
            elif isinstance(p, Electronics.Electronics):
                d.update(model=p._model, storageGb=p._storageGb, connectivity=p._connectivity)
            else:
                d.update(size=p._size, material=p._material, gender=p._gender)
        return d

    @staticmethod
    def review(r) -> dict:
        return {"rating": r._rating, "comment": r._comment, "createdAt": _iso(r._createdAt),
                "customerName": r._orderItem._order._customer._fullName}

    @staticmethod
    def user(u) -> dict:
        role = u._role if isinstance(u, Staff.Staff) else "customer"
        d = {"id": u._id, "username": u._username, "fullName": u._fullName, "role": role}
        if not isinstance(u, Staff.Staff):
            d.update(email=u._email, phone=u._phone, dateOfBirth=_iso(u._dateOfBirth)[:10] if u._dateOfBirth else None,
                     gender=u._gender, avatar=_img(u._avatar))
        return d

    @staticmethod
    def staff(s) -> dict:
        d = Schemas.user(s)
        d.update(email=s._email, phone=s._phone, status=s._status, employeeCode=s._employeeCode,
                 hireDate=_iso(s._hireDate)[:10] if s._hireDate else None)
        return d

    @staticmethod
    def address(a) -> dict:
        return {"id": a._id, "recipientName": a._recipientName, "phone": a._phone, "address": a._address, "isDefault": bool(a._isDefault)}

    @staticmethod
    def cart(c) -> dict:
        items = [{"id": i._id, "product": Schemas.product(i._product), "quantity": i._quantity, "subtotal": i.getSubtotal()} for i in c._items]
        return {"id": c._id, "items": items, "itemCount": sum(i["quantity"] for i in items), "subtotal": c.getSubtotal()}

    @staticmethod
    def payment(p) -> dict:
        return {"id": p._id, "type": p._type, "amount": p._amount, "transactionId": p._transactionId, "status": p._status,
                "createdAt": _iso(p._createdAt)}

    @staticmethod
    def shipment(s) -> Optional[dict]:
        if s is None:
            return None
        return {"id": s._id, "trackingCode": s._trackingCode, "weight": s._weight, "codAmount": s._codAmount, "status": s._status,
                "handedOverAt": _iso(s._handedOverAt)}

    @staticmethod
    def orderSummary(o) -> dict:
        return {"id": o._id, "orderCode": o._orderCode, "orderDate": _iso(o._orderDate), "status": o._status,
                "paymentMethod": o._paymentMethod, "subtotal": o._subtotal, "discount": o._discount, "total": o._total,
                "recipientName": o._recipientName, "phone": o._phone,
                "itemCount": sum(i._quantity for i in o._items),
                "customerName": o._customer._fullName if o._customer is not None else None,
                "items": [{"productName": i._product._name if i._product else None, "image": _img(i._product._image) if i._product else None,
                           "quantity": i._quantity} for i in o._items[:3]]}

    @staticmethod
    def order(o) -> dict:
        d = {"id": o._id, "orderCode": o._orderCode, "orderDate": _iso(o._orderDate), "status": o._status,
             "paymentMethod": o._paymentMethod, "subtotal": o._subtotal, "discount": o._discount, "total": o._total,
             "recipientName": o._recipientName, "phone": o._phone, "address": o._address,
             "voucherCode": o._voucher._code if o._voucher is not None else None,
             "customer": {"id": o._customer._id, "fullName": o._customer._fullName, "phone": o._customer._phone} if o._customer else None,
             "items": [{"id": i._id, "product": Schemas.product(i._product) if i._product else None, "quantity": i._quantity,
                        "unitPrice": i._unitPrice, "subtotal": i.getSubtotal()} for i in o._items],
             "histories": [{"fromStatus": h._fromStatus, "toStatus": h._toStatus, "note": h._note, "changedAt": _iso(h._changedAt),
                            "changedBy": h._changedBy._fullName if h._changedBy is not None else None} for h in o._histories],
             "payments": [Schemas.payment(p) for p in o._payments],
             "shipment": Schemas.shipment(o._shipment)}
        return d

#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from datetime import datetime
from backend.model import Customer
from backend.model import Voucher
from backend.model import Shipment
from typing import List

class Order(object):
	def calculateTotal(self) -> int:
		self._subtotal = sum(i.getSubtotal() for i in self._items)
		self._total = max(0, self._subtotal - (self._discount or 0))
		return self._total

	def changeStatus(self, aNewStatus : str) -> None:
		self._status = aNewStatus

	def __init__(self):
		self._id : int = None
		self._orderCode : str = None
		self._orderDate : datetime = None
		self._status : str = None
		self._paymentMethod : str = None
		self._subtotal : int = None
		self._discount : int = None
		self._total : int = None
		self._recipientName : str = None
		self._phone : str = None
		self._address : str = None
		self._customer : Customer = None
		"""# @AssociationMultiplicity 1"""
		self._voucher : Voucher = None
		"""# @AssociationMultiplicity 0..1"""
		self._items = []
		"""# @AssociationMultiplicity 1..*
		# @AssociationKind Composition"""
		self._payments = []
		"""# @AssociationMultiplicity 0..*"""
		self._shipment : Shipment = None
		"""# @AssociationMultiplicity 0..1"""
		self._histories = []
		"""# @AssociationMultiplicity 0..*"""


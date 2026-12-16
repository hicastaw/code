#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from backend.model import Customer
from typing import List

class ShippingAddress(object):
	def __init__(self):
		self._id : int = None
		self._recipientName : str = None
		self._phone : str = None
		self._address : str = None
		self._isDefault : bool = None
		self._customer : Customer = None
		"""# @AssociationMultiplicity 1"""


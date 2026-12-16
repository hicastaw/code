#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from backend.model import Cart
from backend.model import User
from datetime import datetime
from typing import List

class Customer(User.User):
	def __init__(self):
		super().__init__()
		self._dateOfBirth : datetime = None
		self._gender : str = None
		self._avatar : str = None
		self._addresses = []
		"""# @AssociationMultiplicity 0..*
		# @AssociationKind Composition"""
		self._cart : Cart = None
		"""# @AssociationMultiplicity 1"""


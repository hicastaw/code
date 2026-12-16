#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from backend.model import Product
from typing import List

class Electronics(Product.Product):
	def __init__(self):
		super().__init__()
		self._model : str = None
		self._storageGb : int = None
		self._connectivity : str = None


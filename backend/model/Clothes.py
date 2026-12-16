#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from backend.model import Product
from typing import List

class Clothes(Product.Product):
	def __init__(self):
		super().__init__()
		self._size : str = None
		self._material : str = None
		self._gender : str = None


#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from backend.model import Product
from typing import List

class Book(Product.Product):
	def __init__(self):
		super().__init__()
		self._author : str = None
		self._publisher : str = None
		self._isbn : str = None
		self._pageCount : int = None


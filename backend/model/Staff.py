#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from backend.model import User
from datetime import datetime
from typing import List

class Staff(User.User):
	def lock(self) -> None:
		self._status = 'locked'

	def unlock(self) -> None:
		self._status = 'active'

	def __init__(self):
		super().__init__()
		self._role : str = None
		self._employeeCode : str = None
		self._hireDate : datetime = None


#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from abc import ABC
from typing import List
import sqlite3


class DAO(ABC):
    def commit(self) -> None:
        self._con.commit()

    def rollback(self) -> None:
        self._con.rollback()

    def __init__(self, con: sqlite3.Connection = None):
        self._con : Connection = con

    # --- transaction & query helpers ------------------------------------------
    def begin(self) -> None:
        """Start a write transaction up-front (serialises stock reservation)."""
        if not self._con.in_transaction:
            self._con.execute("BEGIN IMMEDIATE")

    def _all(self, sql: str, params: tuple = ()) -> list:
        return self._con.execute(sql, params).fetchall()

    def _one(self, sql: str, params: tuple = ()):
        return self._con.execute(sql, params).fetchone()

    def _exec(self, sql: str, params: tuple = ()) -> sqlite3.Cursor:
        return self._con.execute(sql, params)

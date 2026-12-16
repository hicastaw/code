#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from backend.dao import DAO
from backend.util.Database import Database
from typing import List


class ProductEmbeddingDAO(DAO.DAO):
    def createEmbedding(self, aProductId : int, aModality : str, aVector : bytes, aModelName : str) -> int:
        cur = self._exec("INSERT INTO ProductEmbedding (ProductID, Modality, Vector, ModelName, CreatedAt) VALUES (?,?,?,?,?)",
            (aProductId, aModality, aVector, aModelName, Database.now()))
        return cur.lastrowid

    def deleteByProduct(self, aProductId : int, aModality : str = None) -> None:
        """Composition delete (Product owns its embeddings)."""
        if aModality:
            self._exec("DELETE FROM ProductEmbedding WHERE ProductID = ? AND Modality = ?", (aProductId, aModality))
        else:
            self._exec("DELETE FROM ProductEmbedding WHERE ProductID = ?", (aProductId,))

    def getVectors(self, aModality : str, aModelName : str) -> list:
        """[(productId, vector bytes)] for one modality + model."""
        rows = self._all("SELECT ProductID, Vector FROM ProductEmbedding WHERE Modality = ? AND ModelName = ?", (aModality, aModelName))
        return [(r["ProductID"], r["Vector"]) for r in rows]

    def count(self, aModality : str) -> int:
        return self._one("SELECT COUNT(*) c FROM ProductEmbedding WHERE Modality = ?", (aModality,))["c"]

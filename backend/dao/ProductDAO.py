#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from backend.model import Product
from backend.model import Book
from backend.model import Electronics
from backend.model import Clothes
from backend.model import Category
from backend.dao import DAO
from backend.util.Database import Database
from typing import List
from backend.util import Schemas

_SELECT = (
    "SELECT p.*, c.Name AS CategoryName, c.Description AS CategoryDescription, c.Shelf AS CategoryShelf, "
    "bk.Author, bk.Publisher, bk.Isbn, bk.PageCount, bk.ProductID AS IsBook, "
    "e.Model, e.StorageGb, e.Connectivity, e.ProductID AS IsElec, "
    "cl.Size, cl.Material, cl.Gender, cl.ProductID AS IsCloth "
    "FROM Product p JOIN Category c ON c.ID = p.CategoryID "
    "LEFT JOIN Book bk ON bk.ProductID = p.ID LEFT JOIN Electronics e ON e.ProductID = p.ID "
    "LEFT JOIN Clothes cl ON cl.ProductID = p.ID"
)


class ProductDAO(DAO.DAO):
    def getProduct(self, aProductId : int) -> Product:
        row = self._one(_SELECT + " WHERE p.ID = ?", (aProductId,))
        if row is None:
            return None
        p = self._toProduct(row)
        self._loadStats([p])
        return p

    def updateStock(self, aP : Product) -> None:
        self._exec("UPDATE Product SET StockQuantity = ?, ReservedQuantity = ? WHERE ID = ?",
            (aP._stockQuantity, aP._reservedQuantity, aP._id))

    # --- hand-written ---------------------------------------------------------
    def _toProduct(self, r) -> Product.Product:
        if r["IsBook"] is not None:
            p = Book.Book()
            p._author, p._publisher, p._isbn, p._pageCount = r["Author"], r["Publisher"], r["Isbn"], r["PageCount"]
        elif r["IsElec"] is not None:
            p = Electronics.Electronics()
            p._model, p._storageGb, p._connectivity = r["Model"], r["StorageGb"], r["Connectivity"]
        else:
            p = Clothes.Clothes()
            p._size, p._material, p._gender = r["Size"], r["Material"], r["Gender"]
        p._id = r["ID"]
        p._sku, p._name, p._description, p._color = r["Sku"], r["Name"], r["Description"], r["Color"]
        p._price, p._stockQuantity, p._reservedQuantity = r["Price"], r["StockQuantity"], r["ReservedQuantity"]
        p._image, p._status = r["Image"], r["Status"]
        p._createdAt = Database.parseDate(r["CreatedAt"])
        p._category = Category.Category()
        p._category._id, p._category._name, p._category._description = r["CategoryID"], r["CategoryName"], r["CategoryDescription"]
        p._category._shelf = r["CategoryShelf"]
        return p

    def _loadStats(self, products: list) -> None:
        """Fill the derived rating / sold counters (aggregates of the Review rows)."""
        if not products:
            return
        rating = {}
        for r in self._all("SELECT oi.ProductID pid, AVG(r.Rating) av, COUNT(*) c FROM Review r "
                           "JOIN OrderItem oi ON oi.ID = r.OrderItemID GROUP BY oi.ProductID"):
            rating[r["pid"]] = (r["av"], r["c"])
        sold = {r["pid"]: r["q"] for r in self._all(
            'SELECT oi.ProductID pid, SUM(oi.Quantity) q FROM OrderItem oi JOIN "Order" o ON o.ID = oi.OrderID '
            "WHERE o.Status <> 'cancelled' GROUP BY oi.ProductID")}
        for p in products:
            av, c = rating.get(p._id, (0.0, 0))
            p._ratingAverage, p._ratingCount, p._soldCount = round(av or 0.0, 1), c or 0, sold.get(p._id, 0)

    def getAll(self, aIncludeHidden : bool = False) -> List[Product.Product]:
        sql = _SELECT + ("" if aIncludeHidden else " WHERE p.Status = 'visible'") + " ORDER BY p.ID"
        res = [self._toProduct(r) for r in self._all(sql)]
        self._loadStats(res)
        return res

    def getProductsByIds(self, aIds : list) -> dict:
        ids = list(dict.fromkeys(aIds))
        if not ids:
            return {}
        rows = self._all(_SELECT + " WHERE p.ID IN (%s)" % ",".join("?" * len(ids)), tuple(ids))
        res = [self._toProduct(r) for r in rows]
        self._loadStats(res)
        return {p._id: p for p in res}

    def getBySku(self, aSku : str) -> Product.Product:
        row = self._one(_SELECT + " WHERE p.Sku = ?", (aSku,))
        return self._toProduct(row) if row else None

    def getCategories(self) -> list:
        """[{id, name, type, count}] for visible products."""
        rows = self._all(
            "SELECT c.ID, c.Name, c.Shelf, COUNT(p.ID) cnt FROM Category c "
            "LEFT JOIN Product p ON p.CategoryID = c.ID AND p.Status = 'visible' GROUP BY c.ID ORDER BY c.ID")
        # cover image of a category = photo of its most reviewed, best rated visible product (no extra column needed)
        best = {}
        for p in self.getAll():
            if p._image and p._category is not None:
                key = (p._ratingCount, p._ratingAverage)
                cid = p._category._id
                if cid not in best or key > best[cid][0]:
                    best[cid] = (key, p._image)
        out = []
        for r in rows:
            out.append({"id": r["ID"], "name": r["Name"], "type": r["Shelf"], "shelf": r["Shelf"], "count": r["cnt"],
                        "image": Schemas._img(best[r["ID"]][1]) if r["ID"] in best else None})
        return out

    def getPopularInStock(self, aK : int) -> List[Product.Product]:
        items = [p for p in self.getAll() if p._stockQuantity - p._reservedQuantity > 0]
        items.sort(key=lambda p: (p._soldCount * 5 + p._ratingCount, p._ratingAverage), reverse=True)
        return items[:aK]

    def getOrCreateCategory(self, aName : str, aShelf : str = None) -> int:
        r = self._one("SELECT ID FROM Category WHERE Name = ?", (aName,))
        if r:
            return r["ID"]
        return self._exec("INSERT INTO Category (Name, Description, Shelf) VALUES (?, ?, ?)", (aName, aName, aShelf)).lastrowid

    def createProduct(self, aP : Product.Product) -> int:
        """Insert a Product row plus its subclass row (Table per subclass). Category/brand rows are created on demand."""
        cid = self.getOrCreateCategory(aP._category._name, aP._category._shelf)
        cur = self._exec(
            "INSERT INTO Product (CategoryID, Sku, Name, Description, Color, Price, StockQuantity, ReservedQuantity, Image, Status, CreatedAt) "
            "VALUES (?,?,?,?,?,?,?,?,?,?,?)",
            (cid, aP._sku, aP._name, aP._description, aP._color, aP._price, aP._stockQuantity or 0, aP._reservedQuantity or 0,
             aP._image, aP._status or "visible", Database.formatDate(aP._createdAt) or Database.now()))
        aP._id = cur.lastrowid
        if isinstance(aP, Book.Book):
            self._exec("INSERT INTO Book (ProductID, Author, Publisher, Isbn, PageCount) VALUES (?,?,?,?,?)",
                (aP._id, aP._author, aP._publisher, aP._isbn, aP._pageCount or 0))
        elif isinstance(aP, Electronics.Electronics):
            self._exec("INSERT INTO Electronics (ProductID, Model, StorageGb, Connectivity) VALUES (?,?,?,?)",
                (aP._id, aP._model, aP._storageGb or 0, aP._connectivity))
        else:
            self._exec("INSERT INTO Clothes (ProductID, Size, Material, Gender) VALUES (?,?,?,?)",
                (aP._id, aP._size, aP._material, aP._gender))
        return aP._id


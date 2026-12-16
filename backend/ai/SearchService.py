#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
import math
from collections import Counter
import numpy as np
from backend.model import Product
from backend.model import Book
from backend.model import Electronics
from backend.dao.ProductDAO import ProductDAO
from backend.dao.ProductEmbeddingDAO import ProductEmbeddingDAO
from backend.ai.EmbeddingEncoder import EmbeddingEncoder
from backend.util.Text import normalize, tokens
from typing import List

IMAGE_THRESHOLD = 0.5
_TYPE_WORDS = {"book": "sach truyen doc gia", "electronics": "dien tu cong nghe thiet bi",
               "clothes": "quan ao thoi trang mac"}


def _type(p) -> str:
    return p._category._shelf if p._category is not None and p._category._shelf else (
        "book" if isinstance(p, Book.Book) else "electronics" if isinstance(p, Electronics.Electronics) else "clothes")


def productDoc(p) -> str:
    """Searchable text of a product (also used by the chatbot)."""
    extra = ""
    if isinstance(p, Book.Book):
        extra = "%s %s" % (p._author, p._publisher)
    elif isinstance(p, Electronics.Electronics):
        extra = "%s %s" % (p._model, p._connectivity)
    else:
        extra = "%s %s" % (getattr(p, "_material", ""), getattr(p, "_gender", ""))
    return " ".join([(p._name or "") + " ", (p._name or "") + " ", p._category._name or "", extra, p._color or "",
                     _TYPE_WORDS.get(_type(p), ""), (p._description or "")[:600]])


class _PureTfidf(object):
    """Tiny TF-IDF (unigrams + bigrams) used when scikit-learn is not installed."""

    def __init__(self, docs: list):
        self._docs = [self._grams(d) for d in docs]
        n = len(docs)
        df = Counter(g for d in self._docs for g in set(d))
        self._idf = {g: math.log((1 + n) / (1 + c)) + 1 for g, c in df.items()}
        self._vecs = [self._vec(d) for d in self._docs]

    @staticmethod
    def _grams(text: str) -> list:
        t = tokens(text)
        return t + [a + " " + b for a, b in zip(t, t[1:])]

    def _vec(self, grams: list) -> dict:
        tf = Counter(grams)
        v = {g: (1 + math.log(c)) * self._idf.get(g, 0) for g, c in tf.items() if g in self._idf}
        n = math.sqrt(sum(x * x for x in v.values())) or 1.0
        return {g: x / n for g, x in v.items()}

    def similarities(self, query: str) -> list:
        q = self._vec(self._grams(query))
        return [sum(w * d.get(g, 0.0) for g, w in q.items()) for d in self._vecs]


def tfidfSimilarities(docs: list, query: str) -> list:
    docs = [normalize(d) for d in docs]
    query = normalize(query)
    try:
        from sklearn.feature_extraction.text import TfidfVectorizer
        from sklearn.metrics.pairwise import linear_kernel
        vec = TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True)
        m = vec.fit_transform(docs)
        return linear_kernel(vec.transform([query]), m)[0].tolist()
    except ImportError:
        return _PureTfidf(docs).similarities(query)


class SearchService(object):
    def __init__(self, con=None):
        self._con = con
        self._products = ProductDAO(con)
        self._embeddings = ProductEmbeddingDAO(con)
        self._encoder = EmbeddingEncoder()

    # --- keyword -------------------------------------------------------------
    def searchByKeyword(self, aKeyword : str, aProducts : list = None) -> list:
        """[(product, score)] best first: every query word must occur (prefix match) in name/description/category/author/..."""
        q = tokens(aKeyword)
        products = aProducts if aProducts is not None else self._products.getAll()
        if not q:
            return [(p, 0.0) for p in products]
        res = []
        for p in products:
            fields = [(3, tokens(p._name)), (2, tokens(p._category._name)),
                      (2, tokens(" ".join(filter(None, [getattr(p, "_author", None), getattr(p, "_publisher", None), getattr(p, "_model", None),
                                                          getattr(p, "_material", None), p._color])))),
                      (1, tokens(p._description))]
            score = 0
            for w in q:
                best = 0
                for weight, toks in fields:
                    if w in toks:
                        best = max(best, weight * 2)
                    elif any(t.startswith(w) for t in toks):
                        best = max(best, weight)
                if best == 0:
                    score = 0
                    break
                score += best
            if score:
                res.append((p, float(score)))
        res.sort(key=lambda x: (-x[1], -x[0]._ratingCount))
        return res

    # --- semantic text (TF-IDF cosine) -------------------------------------------
    def searchByText(self, aText : str, aK : int = 20, aProducts : list = None) -> list:
        """[(product, similarity)]; falls back to keyword search when TF-IDF finds nothing."""
        products = aProducts if aProducts is not None else self._products.getAll()
        if not products or not tokens(aText):
            return []
        sims = tfidfSimilarities([productDoc(p) for p in products], aText)
        ranked = sorted(((p, s) for p, s in zip(products, sims) if s > 0.02), key=lambda x: -x[1])[:aK]
        if ranked:
            return ranked
        kw = self.searchByKeyword(aText, products)[:aK]
        top = kw[0][1] if kw else 1.0
        return [(p, s / top) for p, s in kw]

    # --- image -----------------------------------------------------------------------
    def searchByImage(self, aImage : bytes, aK : int = 10) -> dict:
        vec = EmbeddingEncoder.toArray(self._encoder.encode(aImage))
        model = self._encoder.modelName()
        rows = self._embeddings.getVectors("image", model)
        sims = []
        for pid, blob in rows:
            v = EmbeddingEncoder.toArray(blob)
            if v.shape == vec.shape:
                sims.append((pid, float(np.dot(vec, v))))
        sims = sorted([x for x in sims if x[1] >= IMAGE_THRESHOLD], key=lambda x: -x[1])
        by = self._products.getProductsByIds([pid for pid, _ in sims[:aK * 2]])
        items = [(by[pid], s) for pid, s in sims if pid in by and by[pid]._status == "visible"][:aK]
        return {"items": items, "query": {"model": model, "indexed": len(rows), "threshold": IMAGE_THRESHOLD, "k": aK}}

    def indexProduct(self, aProductId : int, aImageBytes : bytes) -> None:
        self._embeddings.deleteByProduct(aProductId, "image")
        self._embeddings.createEmbedding(aProductId, "image", self._encoder.encode(aImageBytes), self._encoder.modelName())

    # --- listing / filtering -----------------------------------------------------------
    def filterProducts(self, aQuery : str = None, aType : str = None, aCategoryId : int = None, aMinPrice : int = None,
                       aMaxPrice : int = None, aSort : str = "relevance", aPage : int = 1, aSize : int = 20) -> dict:
        products = self._products.getAll()
        scores = {}
        if aQuery and aQuery.strip():
            hits = self.searchByKeyword(aQuery, products)
            if not hits:
                hits = self.searchByText(aQuery, 200, products)
            scores = {p._id: s for p, s in hits}
            products = [p for p, _ in hits]
        if aType:
            products = [p for p in products if _type(p) == aType]
        if aMinPrice is not None:
            products = [p for p in products if p._price >= aMinPrice]
        if aMaxPrice is not None:
            products = [p for p in products if p._price <= aMaxPrice]
        cats = Counter((p._category._id, p._category._name) for p in products)
        facets = {"categories": [{"id": i, "name": n, "count": c} for (i, n), c in sorted(cats.items())],
                  "priceRange": {"min": min((p._price for p in products), default=0), "max": max((p._price for p in products), default=0)}}
        if aCategoryId is not None:
            products = [p for p in products if p._category._id == aCategoryId]
        if aSort == "price_asc":
            products.sort(key=lambda p: p._price)
        elif aSort == "price_desc":
            products.sort(key=lambda p: -p._price)
        elif aSort == "newest":
            products.sort(key=lambda p: (p._createdAt.timestamp() if p._createdAt else 0, p._id), reverse=True)
        elif aSort == "bestseller":
            products.sort(key=lambda p: (p._soldCount * 5 + p._ratingCount, p._ratingAverage), reverse=True)
        elif aSort == "rating":
            products.sort(key=lambda p: (p._ratingAverage, p._ratingCount), reverse=True)
        elif not scores:
            products.sort(key=lambda p: (p._soldCount * 5 + p._ratingCount, p._ratingAverage), reverse=True)
        total = len(products)
        size = max(1, min(aSize, 100))
        page = max(1, aPage)
        return {"items": products[(page - 1) * size: page * size], "total": total, "page": page, "size": size, "facets": facets}

    def getHome(self) -> dict:
        products = [p for p in self._products.getAll() if p._stockQuantity - p._reservedQuantity > 0]
        pop = sorted(products, key=lambda p: (p._soldCount * 5 + p._ratingCount, p._ratingAverage), reverse=True)
        featured = next((p for p in sorted(products, key=lambda p: (p._ratingAverage, p._ratingCount), reverse=True)
                         if p._image and _type(p) == "electronics"), None)
        titles = {"book": "Sách", "electronics": "Điện tử", "clothes": "Quần áo"}
        shelves = [{"type": t, "title": titles[t], "items": [p for p in pop if _type(p) == t][:24]} for t in ("book", "electronics", "clothes")]
        newest = sorted(products, key=lambda p: (p._createdAt.timestamp() if p._createdAt else 0, p._id), reverse=True)[:30]
        return {"featured": featured, "shelves": shelves, "bestSellers": pop[:30], "newArrivals": newest}

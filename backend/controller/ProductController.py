#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
import io
from typing import Optional
from fastapi import APIRouter, Depends, File, UploadFile
from PIL import Image
from backend.ai.SearchService import SearchService
from backend.dao.ProductDAO import ProductDAO
from backend.dao.ReviewDAO import ReviewDAO
from backend.controller.deps import get_con
from backend.util.Schemas import NovaError, Schemas


class ProductController(object):
    def __init__(self, con=None):
        self._search = SearchService(con)
        self._products = ProductDAO(con)
        self._reviews = ReviewDAO(con)

    def listProducts(self, **kw) -> dict:
        r = self._search.filterProducts(**kw)
        return {"items": [Schemas.product(p) for p in r["items"]], "total": r["total"], "page": r["page"], "size": r["size"], "facets": r["facets"]}

    def searchText(self, aQuery : str) -> dict:
        hits = self._search.searchByText(aQuery, 20)
        return {"items": [Schemas.product(p, similarity=s) for p, s in hits], "query": {"q": aQuery}}

    def searchImage(self, aImage : bytes) -> dict:
        try:
            Image.open(io.BytesIO(aImage)).verify()
        except Exception:
            raise NovaError("INVALID_IMAGE", "Tệp tải lên không phải là ảnh hợp lệ.", 400)
        r = self._search.searchByImage(aImage, 10)
        return {"items": [Schemas.product(p, similarity=s) for p, s in r["items"]], "query": r["query"]}

    def getDetail(self, aProductId : int) -> dict:
        p = self._products.getProduct(aProductId)
        if p is None or p._status != "visible":
            raise NovaError("PRODUCT_NOT_FOUND", "Không tìm thấy sản phẩm.", 404)
        d = Schemas.product(p, detail=True)
        d["reviews"] = [Schemas.review(r) for r in self._reviews.getReviews(aProductId)]
        return d

    def getHome(self) -> dict:
        h = self._search.getHome()
        return {"featured": Schemas.product(h["featured"]) if h["featured"] else None,
                "shelves": [{"type": s["type"], "title": s["title"], "items": [Schemas.product(p) for p in s["items"]]} for s in h["shelves"]],
                "bestSellers": [Schemas.product(p) for p in h["bestSellers"]],
                "newArrivals": [Schemas.product(p) for p in h["newArrivals"]]}


router = APIRouter(prefix="/products", tags=["products"])


@router.get("")
def list_products(q: Optional[str] = None, type: Optional[str] = None, categoryId: Optional[int] = None,
                  minPrice: Optional[int] = None, maxPrice: Optional[int] = None, sort: str = "relevance",
                  page: int = 1, size: int = 20, con=Depends(get_con)):
    return ProductController(con).listProducts(aQuery=q, aType=type, aCategoryId=categoryId, aMinPrice=minPrice,
                                               aMaxPrice=maxPrice, aSort=sort, aPage=page, aSize=size)


@router.post("/search/image")
async def search_image(image: UploadFile = File(...), con=Depends(get_con)):
    data = await image.read()
    if not data or len(data) > 8 * 1024 * 1024:
        raise NovaError("INVALID_IMAGE", "Ảnh trống hoặc quá lớn (tối đa 8 MB).", 400)
    return ProductController(con).searchImage(data)


@router.get("/search/text")
def search_text(q: str = "", con=Depends(get_con)):
    return ProductController(con).searchText(q)


@router.get("/home")
def home(con=Depends(get_con)):
    return ProductController(con).getHome()


@router.get("/categories")
def categories(con=Depends(get_con)):
    return ProductDAO(con).getCategories()


@router.get("/{product_id}")
def detail(product_id: int, con=Depends(get_con)):
    return ProductController(con).getDetail(product_id)

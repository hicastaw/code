#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
import math
import re
import unicodedata
from backend.dao.ProductDAO import ProductDAO
from backend.ai.SearchService import SearchService, productDoc, tfidfSimilarities, _type
from backend.integration.LLMClient import LLMClient
from backend.util.Text import normalize
from typing import List

TYPE_KEYWORDS = {
    "book": ["sach", "truyen", "tieu thuyet", "van hoc", "tac gia", "doc sach", "thich doc", "nha xuat ban"],
    "electronics": ["dien thoai", "tai nghe", "laptop", "loa", "sac", "chuot", "ban phim", "may tinh", "camera", "dong ho thong minh",
                    "cap", "usb", "dien tu", "cong nghe", "may anh", "tivi", "pin"],
    "clothes": ["ao", "quan", "giay", "vay", "dam", "thoi trang", "mac", "quan ao", "non", "tui"],
}
TYPE_LABEL = {"book": "cuốn sách", "electronics": "sản phẩm điện tử", "clothes": "món thời trang"}
GIFT_WORDS = ["qua", "tang", "sinh nhat", "ky niem", "bieu"]
# extra words that name a category (normalized); the category names themselves are matched too
CATEGORY_ALIASES = {
    "Điện thoại": ["smartphone", "iphone", "samsung galaxy", "dt"],
    "Tai nghe": ["earbuds", "headphone", "airpods", "tai nghe khong day", "chong on"],
    "Loa": ["loa bluetooth", "speaker"],
    "Đồng hồ thông minh": ["dong ho", "smartwatch", "watch"],
    "Máy tính bảng - Máy đọc sách": ["tablet", "ipad", "may tinh bang", "may doc sach", "kindle"],
    "Máy ảnh - Camera": ["camera", "may anh", "may chup anh", "camera hanh trinh"],
    "Bàn phím": ["keyboard", "ban phim co"],
    "Chuột": ["mouse", "chuot khong day"],
    "Sạc dự phòng": ["pin du phong", "power bank", "sac"],
    "Váy đầm": ["vay", "dam", "dress"],
    "Áo thun": ["ao phong", "t shirt", "tshirt", "ao ba lo", "tank top"],
    "Áo sơ mi": ["so mi", "shirt"],
    "Áo nỉ - Áo len": ["hoodie", "ao ni", "ao len", "sweater"],
    "Quần jeans": ["quan bo", "jean", "jeans"],
    "Áo khoác": ["khoac", "jacket"],
    "Thiếu nhi": ["tre em", "be", "con nho", "thieu nhi"],
    "Văn học": ["tieu thuyet", "truyen ngan", "tho", "van hoc", "novel"],
    "Kinh tế": ["kinh te", "kinh doanh", "khoi nghiep", "dau tu", "tai chinh", "marketing"],
    "Kỹ năng sống": ["ky nang", "phat trien ban than", "self help", "tam ly"],
    "Lịch sử": ["lich su", "chien tranh"],
    "Truyện tranh - Manga": ["truyen tranh", "manga", "comic", "conan", "doraemon"],
    "Khoa học - Kỹ thuật": ["khoa hoc", "ky thuat", "vu tru", "cong nghe"],
}
STORE_WORDS = ["giao hang", "ship", "van chuyen", "thanh toan", "cod", "vnpay", "tra tien", "doi tra", "hoan tien", "bao hanh",
               "theo doi don", "don hang", "huy don", "phi ship", "mat bao lau", "ghn"]
CHEAPER_WORDS = ["re hon", "gia thap hon", "tiet kiem hon", "mem hon"]
PRICE_IN_TEXT = re.compile(r"(\d{1,3}(?:\.\d{3})+)\s*₫")
STOP = set(("minh can toi muon cho ban cua la va de co mot nhung cac hay giup tim kiem goi y mua nao nhe a oi voi thich dang "
            "tam khoang duoi tren tu den gia nguoi nhu sau nay tot dep gi do khong that nhieu it nhat toi da dong vnd tr trieu k nghin ngan "
            "qua tang sinh nhat ky niem bieu").split())


def _strip(text: str) -> str:
    t = unicodedata.normalize("NFD", text.lower().replace("đ", "d"))
    return "".join(c for c in t if unicodedata.category(c) != "Mn")


def _num(s: str) -> float:
    return float(s.replace(",", ".")) if re.fullmatch(r"\d+[.,]\d{1,2}", s) else float(re.sub(r"[.,]", "", s))


def parseBudget(text: str):
    """Return (low, high, target) in VND or None. Understands 'tầm 300k', 'dưới 1 triệu', '1tr5', 'từ 200k đến 500k', '300.000đ'."""
    t = _strip(text)
    amounts = []
    for m in re.finditer(r"(\d+)\s*(?:tr|trieu|m)\s*(\d)\b", t):
        amounts.append((m.start(), int(m.group(1)) * 1_000_000 + int(m.group(2)) * 100_000))
    spans = [(m.start(), m.end()) for m in re.finditer(r"(\d+)\s*(?:tr|trieu|m)\s*(\d)\b", t)]
    for m in re.finditer(r"(\d+(?:[.,]\d+)?)\s*(trieu|tr|m|k|nghin|ngan|cu)\b", t):
        if any(a <= m.start() < b for a, b in spans):
            continue
        v = _num(m.group(1)) * (1_000_000 if m.group(2) in ("trieu", "tr", "m", "cu") else 1000)
        amounts.append((m.start(), v))
    for m in re.finditer(r"\b(\d{1,3}(?:[.,]\d{3})+|\d{5,})\s*(?:d|dong|vnd)?\b", t):
        if any(abs(m.start() - s) < 1 for s, _ in amounts):
            continue
        amounts.append((m.start(), _num(m.group(1))))
    amounts.sort()
    if not amounts:
        return None
    vals = [int(v) for _, v in amounts]
    if re.search(r"\btu\b.*\b(den|toi)\b", t) and len(vals) >= 2:
        return (min(vals[:2]), max(vals[:2]), None)
    if re.search(r"\b(duoi|toi da|khong qua|re hon)\b", t):
        return (0, vals[0], None)
    if re.search(r"\b(tren|toi thieu|it nhat|hon)\b", t):
        return (vals[0], None, None)
    a = vals[0]
    return (int(a * 0.5), int(a * 1.2), a)


def detectType(text: str):
    t = " " + normalize(text) + " "
    scores = {k: sum(1 for w in ws if (" %s " % w) in t) for k, ws in TYPE_KEYWORDS.items()}
    best = max(scores, key=scores.get)
    return best if scores[best] else None


STORE_ANSWER = ("Nova giao hàng toàn quốc qua GHN. Bạn có thể thanh toán khi nhận hàng (COD) hoặc thanh toán trực tuyến qua VNPay. "
                "Sau khi đặt, bạn theo dõi trạng thái đơn ở mục Đơn hàng; đơn chưa giao cho GHN thì vẫn huỷ được. "
                "Bạn đang tìm sản phẩm nào để mình gợi ý nhé?")


def fmtVnd(n: int) -> str:
    return "{:,}".format(int(n)).replace(",", ".") + "₫"


class ChatbotService(object):
    """Retrieval over the catalogue + templated Vietnamese answer; uses an LLM only when NOVA_LLM_API_KEY is set."""

    def __init__(self, con=None):
        self._products = ProductDAO(con)
        self._search = SearchService(con)
        self._llm = LLMClient()

    def reply(self, aMessages : list) -> dict:
        prep = self._prepare(aMessages)
        reply = prep["template"]
        if prep["llm"]:
            reply = self._llm.complete(aMessages, prep["context"]) or reply
        return {"reply": reply, "products": prep["products"]}

    def replyStream(self, aMessages : list):
        """(products, generator of answer pieces). Products are found first so the cards can show at once;
        the pieces come from the LLM, or the template answer when the LLM is off or fails before its first piece."""
        prep = self._prepare(aMessages)

        def pieces():
            sent = False
            if prep["llm"]:
                for piece in self._llm.stream(aMessages, prep["context"]):
                    sent = True
                    yield piece
            if not sent:
                yield prep["template"]
        return prep["products"], pieces()

    def _prepare(self, aMessages : list) -> dict:
        users = [m["content"] for m in aMessages if m.get("role") == "user"]
        if not users:
            return {"template": "Xin chào! Mình là trợ lý Nova. Bạn đang tìm sách, đồ điện tử hay quần áo, ngân sách khoảng bao nhiêu?",
                    "products": [], "context": "", "llm": False}
        last = users[-1]
        ptype = budget = None
        for u in reversed(users):                      # slots from the latest message, then earlier ones
            ptype = ptype or detectType(u)
            budget = budget or parseBudget(u)
        gift = any((" %s " % w) in " " + normalize(last) + " " for w in GIFT_WORDS)
        words = [w for w in normalize(last).split() if w not in STOP and not w.isdigit()
                 and not any(w in k.split() for ks in TYPE_KEYWORDS.values() for k in ks)]
        category = None
        for u in reversed(users):                      # category from the latest message that names one
            category = self._detectCategory(u)
            if category:
                break
        if category:
            ptype = ptype or category[1]
        lastN = " " + normalize(last) + " "
        if any((" %s " % w) in lastN for w in CHEAPER_WORDS):
            shown = [int(x.replace(".", "")) for m in aMessages if m.get("role") == "assistant" for x in PRICE_IN_TEXT.findall(m.get("content", ""))]
            if shown:
                budget = (0, min(shown) - 1, None)
        store = any((" %s " % w) in lastN for w in STORE_WORDS) and not detectType(last) and not self._detectCategory(last)
        if store:
            products, relaxed = [], False
            reply = STORE_ANSWER
        else:
            products, relaxed = self._retrieve(ptype, budget, words, gift, category[0] if category else None)
            reply = self._template(products, ptype, budget, gift, relaxed)
        ctx = "\n".join(self._describe(p) for p in products)
        if relaxed:
            ctx += "\n(Lưu ý: không có sản phẩm đúng mức giá khách hỏi; đây là các sản phẩm gần nhất.)"
        return {"template": reply, "products": products, "context": ctx, "llm": self._llm.isConfigured()}

    @staticmethod
    def _describe(p) -> str:
        """One line of facts per product for the LLM (only data from the database)."""
        facts = [p._name, TYPE_LABEL.get(_type(p), "sản phẩm"), p._category._name if p._category else "", fmtVnd(p._price),
                 "đánh giá %.1f/5 (%d lượt)" % (p._ratingAverage, p._ratingCount) if p._ratingCount else "chưa có đánh giá",
                 "còn %d" % max(0, p._stockQuantity - p._reservedQuantity)]
        for attr, label in (("_author", "tác giả"), ("_publisher", "NXB"), ("_model", "model"), ("_storageGb", "bộ nhớ GB"),
                            ("_connectivity", "kết nối"), ("_size", "size"), ("_material", "chất liệu"), ("_color", "màu")):
            v = getattr(p, attr, None)
            if v:
                facts.append("%s %s" % (label, v))
        desc = (p._description or "").replace("\n", " ")
        if desc:
            facts.append("mô tả: " + desc[:160])
        return "- " + " | ".join(f for f in facts if f)

    def _detectCategory(self, text: str):
        """(categoryId, shelf) named in the text, longest alias first; None if no category is named."""
        t = " " + normalize(text) + " "
        best = None
        for c in self._products.getCategories():
            for alias in [normalize(c["name"])] + CATEGORY_ALIASES.get(c["name"], []):
                if (" %s " % alias) in t and (best is None or len(alias) > best[0]):
                    best = (len(alias), c["id"], c["shelf"])
        return (best[1], best[2]) if best else None

    def _retrieve(self, ptype, budget, words, gift, categoryId=None):
        cands = [p for p in self._products.getAll() if p._stockQuantity - p._reservedQuantity > 0]
        if ptype:
            cands = [p for p in cands if _type(p) == ptype]
        if categoryId:
            inCat = [p for p in cands if p._category is not None and p._category._id == categoryId]
            cands = inCat or cands
        relaxed = False
        pool = cands
        if budget:
            lo, hi, target = budget
            pool = [p for p in cands if p._price >= (lo or 0) and (hi is None or p._price <= hi)]
            if not pool and cands:
                relaxed = True
                ref = target or hi or lo
                pool = sorted(cands, key=lambda p: abs(p._price - ref))[:30]
        if not pool:
            return [], relaxed
        base = [p._ratingAverage * math.log(2 + p._ratingCount) / 10 for p in pool]
        if words:
            sims = tfidfSimilarities([productDoc(p) for p in pool], " ".join(words))
            score = [s * 3 + b for s, b in zip(sims, base)]
        else:
            score = base
            if budget and budget[2]:
                score = [b - abs(p._price - budget[2]) / budget[2] * 0.3 for b, p in zip(base, pool)]
        ranked = sorted(zip(score, pool), key=lambda x: -x[0])
        return [p for _, p in ranked[:3]], relaxed

    def _template(self, products, ptype, budget, gift, relaxed) -> str:
        if not products:
            return ("Xin lỗi, mình chưa tìm thấy sản phẩm phù hợp. Bạn thử cho mình biết thêm loại sản phẩm "
                    "(sách, đồ điện tử, quần áo) hoặc mức giá mong muốn nhé.")
        what = TYPE_LABEL.get(ptype, "sản phẩm")
        bud = ""
        if budget:
            lo, hi, target = budget
            bud = (" trong tầm giá %s" % fmtVnd(target)) if target else (" dưới %s" % fmtVnd(hi) if hi and not lo else (" từ %s" % fmtVnd(lo)) + (" đến %s" % fmtVnd(hi) if hi else ""))
        head = "Mình gợi ý %d %s%s%s:" % (len(products), what, " làm quà tặng" if gift else "", bud)
        if relaxed:
            head = "Chưa có sản phẩm đúng mức giá bạn muốn, nên mình gợi ý %d %s gần nhất:" % (len(products), what)
        lines = ["• %s – %s (đánh giá %.1f/5)" % (p._name, fmtVnd(p._price), p._ratingAverage) for p in products]
        return head + "\n" + "\n".join(lines) + "\nBạn muốn xem chi tiết sản phẩm nào không?"

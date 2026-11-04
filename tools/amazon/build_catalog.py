"""Step 4: choose the Nova catalogue from the real Amazon products and export the real customers, purchases
and reviews of those products.

Writes
  db/amazon-catalog.json        products of the Nova categories (name, brand, category, description,
                                specifications, price in VND, photo) - photos saved in public/products/amz/
  db/amazon-interactions.json.gz  one row per real purchase+review: user, product, rating, time, split, review text
"""
import ast, csv, gzip, json, re, sys, time, urllib.request
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "data" / "amazon"
PHOTOS = ROOT / "public" / "products" / "amz"

USD_TO_VND = 25_400        # one fixed exchange rate for the whole demo, stated in the report
PER_CATEGORY = 30          # products kept per Nova category
MIN_USER_ITEMS = 2         # a customer must have bought at least two catalogue products to be useful for AI-1

# Nova category <- leaf categories of Amazon (checked against the real category paths of meta.jsonl)
NOVA = [
    ("Điện thoại", {"Cell Phones"}),
    ("Tai nghe", {"Earbud Headphones", "Over-Ear Headphones", "On-Ear Headphones", "Headphones"}),
    ("Loa", {"Portable Bluetooth Speakers", "Outdoor Speakers", "Bluetooth Speakers"}),
    ("Đồng hồ thông minh", {"Smartwatches"}),
    ("Máy tính bảng", {"Tablets"}),
    ("Máy ảnh", {"Point & Shoot Digital Cameras", "Mirrorless Cameras", "DSLR Cameras", "Action Cameras",
                 "Instant Cameras", "Digital Cameras"}),
    ("Bàn phím", {"Keyboards"}),
    ("Chuột", {"Mice"}),
    ("Laptop", {"Traditional Laptops", "Laptops", "2 in 1 Laptops"}),
    ("Sạc dự phòng", {"Portable Power Banks"}),
]


def lit(v):
    """The metadata stores lists and dicts as Python literals in strings."""
    if isinstance(v, str) and v[:1] in "[{":
        try:
            return ast.literal_eval(v)
        except (ValueError, SyntaxError):
            return v
    return v


def nova_category(cats: list[str]) -> str | None:
    for name, leaves in NOVA:
        if any(c in leaves for c in cats):
            return name
    return None


def price_vnd(p) -> int | None:
    try:
        usd = float(str(p).replace("$", "").replace(",", ""))
    except ValueError:
        return None
    if usd <= 0:
        return None
    return int(round(usd * USD_TO_VND / 1000) * 1000)


def clean(s: str, n: int) -> str:
    s = re.sub(r"\s+", " ", s).strip()
    return s if len(s) <= n else s[: n - 1].rstrip() + "…"


def main() -> None:
    by_cat = defaultdict(list)
    for line in open(DATA / "meta.jsonl", encoding="utf-8"):
        d = json.loads(line)
        cats = lit(d.get("categories")) or []
        cat = nova_category(cats if isinstance(cats, list) else [])
        price = price_vnd(d.get("price"))
        images = lit(d.get("images")) or []
        img = next((i.get("hi_res") or i.get("large") for i in images if isinstance(i, dict) and (i.get("hi_res") or i.get("large"))), None)
        if cat is None or price is None or img is None or not d.get("title"):
            continue
        by_cat[cat].append((d, price, img))

    products = []
    for cat, _ in NOVA:
        rows = sorted(by_cat[cat], key=lambda x: -x[0]["n_interactions"])[:PER_CATEGORY]
        print(f"{cat}: {len(by_cat[cat])} candidates, kept {len(rows)}")
        for d, price, img in rows:
            details = lit(d.get("details")) or {}
            details = details if isinstance(details, dict) else {}
            desc = lit(d.get("description")) or []
            feats = lit(d.get("features")) or []
            text = " ".join(desc) if isinstance(desc, list) and desc else " ".join(feats) if isinstance(feats, list) else ""
            brand = details.get("Brand") or details.get("Manufacturer") or d.get("store") or "Unknown"
            spec = {k: str(v) for k, v in details.items() if k not in ("Best Sellers Rank", "Customer Reviews", "Date First Available") and len(str(v)) < 120}
            products.append({
                "asin": d["parent_asin"], "name": clean(d["title"], 200), "brand": clean(str(brand), 60), "category": cat,
                "description": clean(text, 1200), "specifications": spec, "price": price,
                "color": clean(str(details.get("Color", "Standard")), 50),
                "image": img, "photo": f"/products/amz/{d['parent_asin']}.jpg",
                "amazonCategories": lit(d.get("categories")),
            })

    # photos (downloaded once)
    PHOTOS.mkdir(parents=True, exist_ok=True)
    for p in products:
        f = PHOTOS / f"{p['asin']}.jpg"
        if not f.exists():
            for attempt in range(3):
                try:
                    urllib.request.urlretrieve(p["image"], f)
                    break
                except OSError:
                    time.sleep(2)
    products = [p for p in products if (PHOTOS / f"{p['asin']}.jpg").exists()]
    keep = {p["asin"] for p in products}

    # real purchases (= reviews) of the catalogue products, from the 5-core splits
    rows = []
    for cat in ("Electronics", "Cell_Phones_and_Accessories"):
        for split in ("train", "valid", "test"):
            with open(DATA / f"{cat}.{split}.csv", newline="", encoding="utf-8") as fh:
                for r in csv.DictReader(fh):
                    if r["parent_asin"] in keep:
                        rows.append({"user": r["user_id"], "asin": r["parent_asin"], "rating": int(float(r["rating"])),
                                     "ts": int(r["timestamp"]), "split": split})
    per_user = Counter(r["user"] for r in rows)
    rows = [r for r in rows if per_user[r["user"]] >= MIN_USER_ITEMS]
    rows.sort(key=lambda r: (r["user"], r["ts"]))
    # one purchase per user and product (the earliest review)
    seen, uniq = set(), []
    for r in rows:
        if (r["user"], r["asin"]) not in seen:
            seen.add((r["user"], r["asin"]))
            uniq.append(r)
    rows = uniq

    # review texts, when step 3 has run
    texts = {}
    rf = DATA / "reviews.jsonl"
    if rf.exists():
        for line in open(rf, encoding="utf-8"):
            t = json.loads(line)
            texts[(t["user_id"], t["parent_asin"])] = (t.get("title") or "", t.get("text") or "")
    for r in rows:
        title, body = texts.get((r["user"], r["asin"]), ("", ""))
        r["comment"] = clean(f"{title}. {body}" if title and body else title or body, 255) if (title or body) else None

    used = {r["asin"] for r in rows}
    products = [p for p in products if p["asin"] in used]
    (ROOT / "db" / "amazon-catalog.json").write_text(json.dumps(products, ensure_ascii=False, indent=1), encoding="utf-8")
    with gzip.open(ROOT / "db" / "amazon-interactions.json.gz", "wt", encoding="utf-8") as fh:
        json.dump(rows, fh, ensure_ascii=False)
    print(f"products {len(products)}, customers {len({r['user'] for r in rows})}, purchases {len(rows)}, "
          f"with review text {sum(1 for r in rows if r['comment'])}")


if __name__ == "__main__":
    sys.exit(main())

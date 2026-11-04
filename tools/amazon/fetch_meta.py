"""Step 2: stream the product metadata of Amazon Reviews 2023 and keep the products that appear in the
5-core interaction files with enough interactions to be useful (data/amazon/meta.jsonl).
The metadata files are several GB, so they are read line by line from HuggingFace and never stored whole."""
import csv, json, sys, urllib.request
from collections import Counter
from pathlib import Path

DATA = Path(__file__).resolve().parents[2] / "data" / "amazon"
HF = "https://huggingface.co/datasets/McAuley-Lab/Amazon-Reviews-2023/resolve/main/raw/meta_categories/meta_{}.jsonl"
CATEGORIES = ["Electronics", "Cell_Phones_and_Accessories"]
MIN_INTERACTIONS = 40          # products below this cannot be learned from


def counts(cat: str) -> Counter:
    c = Counter()
    for split in ("train", "valid", "test"):
        with open(DATA / f"{cat}.{split}.csv", newline="", encoding="utf-8") as f:
            for row in csv.DictReader(f):
                c[row["parent_asin"]] += 1
    return c


def main() -> None:
    out = open(DATA / "meta.jsonl", "w", encoding="utf-8")
    for cat in CATEGORIES:
        c = counts(cat)
        keep = {a for a, n in c.items() if n >= MIN_INTERACTIONS}
        print(f"{cat}: {len(c)} products in 5-core, {len(keep)} with >= {MIN_INTERACTIONS} interactions", flush=True)
        found = 0
        with urllib.request.urlopen(HF.format(cat), timeout=120) as r:
            for i, line in enumerate(r):
                if i % 200000 == 0:
                    print(f"  {cat}: {i} lines read, {found} kept", flush=True)
                # cheap check before parsing the JSON line
                k = line.find(b'"parent_asin": "')
                if k < 0:
                    continue
                asin = line[k + 16:k + 26].decode()
                if asin not in keep:
                    continue
                d = json.loads(line)
                d["source_category"] = cat
                d["n_interactions"] = c[asin]
                out.write(json.dumps(d, ensure_ascii=False) + "\n")
                found += 1
        print(f"{cat}: kept {found} products", flush=True)
    out.close()


if __name__ == "__main__":
    sys.exit(main())

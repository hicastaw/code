"""Step 3: stream the raw reviews of Amazon Reviews 2023 (tens of GB, read line by line from HuggingFace)
and keep the title and text of the reviews written by the chosen customers about the catalogue products
(data/amazon/reviews.jsonl). Run after a first build_catalog.py, then run build_catalog.py again.

A dropped connection is resumed with an HTTP Range request from the last complete line; the position is saved in
data/amazon/reviews.state.json, so the script can also be stopped and started again."""
import gzip, json, sys, time, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "data" / "amazon"
HF = "https://huggingface.co/datasets/McAuley-Lab/Amazon-Reviews-2023/resolve/main/raw/review_categories/{}.jsonl"
CATEGORIES = ["Electronics", "Cell_Phones_and_Accessories"]
STATE = DATA / "reviews.state.json"


def main() -> None:
    with gzip.open(ROOT / "db" / "amazon-interactions.json.gz", "rt", encoding="utf-8") as f:
        pairs = {(r["user"], r["asin"]) for r in json.load(f)}
    asins = {a for _, a in pairs}
    state = json.loads(STATE.read_text()) if STATE.exists() else {"category": 0, "offset": 0, "found": 0}
    out = open(DATA / "reviews.jsonl", "a" if STATE.exists() else "w", encoding="utf-8")
    print(f"looking for {len(pairs)} reviews of {len(asins)} products; resume at {state}", flush=True)

    while state["category"] < len(CATEGORIES):
        cat = CATEGORIES[state["category"]]
        try:
            req = urllib.request.Request(HF.format(cat), headers={"Range": f"bytes={state['offset']}-"})
            with urllib.request.urlopen(req, timeout=120) as r:
                total = int(r.headers.get("Content-Range", "/0").split("/")[-1] or 0)
                last = time.time()
                for line in r:
                    state["offset"] += len(line)
                    k = line.find(b'"parent_asin": "')
                    if k >= 0 and line[k + 16:k + 26].decode(errors="ignore") in asins:
                        d = json.loads(line)
                        if (d["user_id"], d["parent_asin"]) in pairs:
                            out.write(json.dumps({x: d.get(x) for x in ("user_id", "parent_asin", "rating", "title",
                                                 "text", "timestamp", "verified_purchase")}, ensure_ascii=False) + "\n")
                            state["found"] += 1
                    if time.time() - last > 30:
                        out.flush()
                        STATE.write_text(json.dumps(state))
                        print(f"  {cat}: {state['offset'] / 1e9:.2f} GB read, {state['found']} found", flush=True)
                        last = time.time()
            if total and state["offset"] < total:              # the server closed the stream early
                raise OSError(f"stream ended at {state['offset']} of {total}")
            print(f"{cat}: done, {state['found']} found", flush=True)
            state = {"category": state["category"] + 1, "offset": 0, "found": state["found"]}
        except (OSError, ValueError) as e:
            print(f"  connection lost at {state['offset']} ({e}); resuming", flush=True)
            time.sleep(5)
        out.flush()
        STATE.write_text(json.dumps(state))
    out.close()


if __name__ == "__main__":
    sys.exit(main())

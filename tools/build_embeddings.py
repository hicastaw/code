"""Compute image embeddings (ProductEmbedding, modality=image) for every product.

Usage (from code/):  python tools/build_embeddings.py [--db db/nova.db] [--images data/catalog/images]
Uses torchvision MobileNetV2 (ImageNet weights, 1280-d) when available, otherwise the colour-histogram fallback.
"""
import argparse
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from backend.ai.SearchService import SearchService  # noqa: E402
from backend.util.Database import Database  # noqa: E402


def build(db, imagesDir):
    con = Database.open(db)
    svc = SearchService(con)
    done = missing = 0
    for r in con.execute("SELECT ID, Image FROM Product").fetchall():
        f = Path(imagesDir) / Path(r["Image"] or "").name if r["Image"] else None
        if f is None or not f.is_file():
            missing += 1
            continue
        try:
            svc.indexProduct(r["ID"], f.read_bytes())
            done += 1
        except Exception as e:  # unreadable image
            print("skip", f.name, e)
            missing += 1
    con.commit()
    model = svc._encoder.modelName()
    con.close()
    return done, missing, model


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--db", default=str(ROOT / "db" / "nova.db"))
    ap.add_argument("--images", default=str(ROOT / "data" / "catalog" / "images"))
    a = ap.parse_args()
    done, missing, model = build(a.db, a.images)
    print("Embedded %d product images with %s (%d without image)" % (done, model, missing))

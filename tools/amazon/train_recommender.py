"""Step 5: AIModelTrainer of Chapter 3 - trains AI-1 on the real purchases and evaluates it offline against the
popular-products baseline, as Chapter 3 requires (Precision@10, Recall@10, NDCG@10 on the most recent data).

Model = what RecommendationService runs:
  1. Item-based collaborative filtering (Chapter 3, Table "Candidate approaches"): a product is described by the
     customers who bought it, and two products are similar when the cosine of these customer vectors is high.
     The 300 x 300 cosine matrix S is a Gram matrix, so S = X X^T with X = V sqrt(L) from its eigen-decomposition;
     row i of X is the product vector stored in tblProductEmbedding (modality 'behavior'), and the cosine of two
     stored vectors equals their item-item cosine. ProductEmbeddingDAO.findSimilar returns the nearest products.
  2. Ranking (RecommendationService.rank): a candidate gets 1/(position+2) from the list it comes from, plus,
     for each recent purchase h of the customer (newest first, age = position), w / (1 + age/10) / (r+1) when it is
     the r-th product of findSimilar(h, 10). The weight w is learned on the valid period.

Split: the time-based split of the dataset (train = older purchases, valid = next period, test = most recent).
w is chosen on valid (fit on train), the metrics are measured on test (fit on train+valid), and the vectors that
go into the database are fitted on all purchases.

Writes db/amazon-model.json: version, learned weight, metrics of the model and of the baseline, product vectors.
"""
import gzip, json, sys, time
from collections import defaultdict
from pathlib import Path

import numpy as np
from scipy.sparse import csr_matrix

ROOT = Path(__file__).resolve().parents[2]
K = 10
WEIGHTS = (0.05, 0.1, 0.2, 0.3, 0.5, 1.0, 2.0, 5.0)


def matrix(rows, items, users):
    m = csr_matrix((np.ones(len(rows), dtype=np.float64),
                    ([items[r["asin"]] for r in rows], [users[r["user"]] for r in rows])),
                   shape=(len(items), len(users)))
    m.data[:] = 1.0                                           # bought or not
    return m


def cosine_matrix(m):
    co = (m @ m.T).toarray()
    d = np.sqrt(np.diag(co))
    return co / np.maximum(np.outer(d, d), 1e-12)


def product_vectors(sim):
    """X with X X^T = sim (sim is positive semi-definite); components with a zero eigenvalue are dropped."""
    lam, v = np.linalg.eigh(sim)
    keep = lam > 1e-9
    return (v[:, keep] * np.sqrt(lam[keep])).astype(np.float32)


def evaluate(score_fn, history, truth):
    p = r = nd = 0.0
    users = [u for u in truth if history.get(u)]
    for u in users:
        s = score_fn(u).copy()
        s[list(history[u])] = -np.inf                         # never recommend what was already bought
        top = np.argpartition(-s, K)[:K]
        top = top[np.argsort(-s[top])]
        hits = [1 if i in truth[u] else 0 for i in top]
        p += sum(hits) / K
        r += sum(hits) / len(truth[u])
        nd += sum(h / np.log2(k + 2) for k, h in enumerate(hits)) / sum(1 / np.log2(k + 2) for k in range(min(K, len(truth[u]))))
    n = max(len(users), 1)
    return {"precisionAt10": p / n, "recallAt10": r / n, "ndcgAt10": nd / n, "customers": len(users)}


def experiment(rows, items, users, train_splits, test_split, weights):
    train = sorted([r for r in rows if r["split"] in train_splits], key=lambda r: -r["ts"])
    history, recent, truth = defaultdict(set), defaultdict(list), defaultdict(set)
    for r in train:
        history[r["user"]].add(items[r["asin"]])
        recent[r["user"]].append(items[r["asin"]])            # newest first
    for r in rows:
        if r["split"] == test_split and items[r["asin"]] not in history[r["user"]]:
            truth[r["user"]].add(items[r["asin"]])
    m = matrix(train, items, users)
    pop = np.asarray(m.sum(axis=1)).ravel()
    sim = cosine_matrix(m)
    np.fill_diagonal(sim, -1)
    similar = np.argsort(-sim, axis=1)[:, :K]                  # findSimilar(h, 10)
    position = np.empty(len(items))
    position[np.argsort(-pop, kind="stable")] = np.arange(len(items))
    prior = 1 / (position + 2)                                 # candidates: popular products first

    def ranked(u, w):
        s = prior.copy()
        for age, h in enumerate(recent[u][:50]):
            s[similar[h]] += w / (1 + age / 10) / (np.arange(K) + 1)
        return s

    out = {"baseline": evaluate(lambda u: pop.astype(float), history, truth)}
    for w in weights:
        out[w] = evaluate(lambda u, w=w: ranked(u, w), history, truth)
    return out


def main() -> None:
    with gzip.open(ROOT / "db" / "amazon-interactions.json.gz", "rt", encoding="utf-8") as f:
        rows = json.load(f)
    items = {a: i for i, a in enumerate(sorted({r["asin"] for r in rows}))}
    users = {u: i for i, u in enumerate(sorted({r["user"] for r in rows}))}
    count = {s: sum(1 for r in rows if r["split"] == s) for s in ("train", "valid", "test")}
    print(f"{len(rows)} purchases {count}, {len(users)} customers, {len(items)} products")

    valid = experiment(rows, items, users, {"train"}, "valid", WEIGHTS)
    w = max(WEIGHTS, key=lambda x: valid[x]["ndcgAt10"])
    test = experiment(rows, items, users, {"train", "valid"}, "test", [w])
    for name, res in (("valid", valid), ("test", test)):
        for k, v in res.items():
            print(f"{name:5s} {str(k):8s} P@10={v['precisionAt10']:.4f} R@10={v['recallAt10']:.4f} NDCG@10={v['ndcgAt10']:.4f} ({v['customers']} customers)")

    vectors = product_vectors(cosine_matrix(matrix(rows, items, users)))  # the model that goes live: all purchases
    beats = test[w]["precisionAt10"] > test["baseline"]["precisionAt10"] and test[w]["ndcgAt10"] > test["baseline"]["ndcgAt10"]
    model = {
        "version": f"rec-{time.strftime('%Y.%m.%d')}-itemcf",
        "trainedAt": time.strftime("%Y-%m-%d %H:%M:%S"),
        "modelName": "item-cf-cosine",
        "dimension": int(vectors.shape[1]),
        "purchaseWeight": w,
        "data": {"purchases": len(rows), "customers": len(users), "products": len(items), "splits": count},
        "valid": {str(k): v for k, v in valid.items()},
        "test": test[w], "baseline": test["baseline"], "beatsBaseline": bool(beats),
        "vectors": {a: [round(float(x), 6) for x in vectors[i]] for a, i in items.items()},
    }
    (ROOT / "db" / "amazon-model.json").write_text(json.dumps(model), encoding="utf-8")
    print(f"model {model['version']}: purchase weight {w}, {vectors.shape[1]}-value vectors, beats baseline = {beats}")


if __name__ == "__main__":
    sys.exit(main())

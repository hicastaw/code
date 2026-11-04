# Real data for the Nova demo: Amazon Reviews 2023

The catalogue, customers, purchases and reviews of the web demo come from
**Amazon Reviews 2023** (Hou et al., *Bridging Language and Items for Retrieval and Recommendation*, 2024;
McAuley Lab, UC San Diego, <https://amazon-reviews-2023.github.io>), categories *Electronics* and
*Cell Phones & Accessories*. The data is downloaded from HuggingFace (`McAuley-Lab/Amazon-Reviews-2023`)
and used for research and teaching, as the dataset allows.

| Step | Script | Output (in `data/amazon/`, not committed) |
|---|---|---|
| 1. Interactions | `curl` the 5-core splits `benchmark/5core/timestamp_w_his/<category>.{train,valid,test}.csv` | `*.csv` |
| 2. Product metadata | `python tools/amazon/fetch_meta.py` streams `raw/meta_categories/meta_<category>.jsonl` and keeps the products of the 5-core files | `meta.jsonl` |
| 3. Review texts | `python tools/amazon/fetch_reviews.py` streams `raw/review_categories/<category>.jsonl` and keeps the reviews of the chosen products | `reviews.jsonl` |
| 4. Catalogue | `python tools/amazon/build_catalog.py` chooses the products of the Nova categories, downloads their photos into `public/products/amz/` and writes `db/amazon-catalog.json` | |
| 5. Training AI-1 | `python tools/amazon/train_recommender.py` (the AIModelTrainer job of Chapter 3) | vectors and metrics written by `npm run setup` |

What is real and what is not:

- **Real:** product names, brands, categories, descriptions, specifications, photos, prices (USD, converted to VND
  at a fixed rate stated in `build_catalog.py`), the customers (anonymous Amazon user ids), which products they
  bought and when, their star ratings and review texts.
- **Not in the dataset, set by the import:** stock quantities (the same starting stock for every variant),
  the delivery fields of the imported orders (recipient, phone, address are marked as imported), and the payment
  method of those orders. These orders only exist so that each real review is attached to an order line,
  as the design requires (Review → OrderItem).

# HAND_WRITTEN.md - additions beyond the Visual Paradigm skeleton

`backend/` started as a copy of `vp_generated/python/backend/` (and is checked against `vp/generated_layers/backend/`). All generated class names, 223 design method names, `from backend.x import Module` imports, and scalar/forward `_attr` fields are kept (except the 10 unused reverse-association fields noted below). Method bodies are implemented by hand.
Style: classes are referenced through their module, as generated (`Cart.Cart()`, `DAO.DAO`).

## Alignment with the regenerated skeleton
`backend/model/*` was diffed against the regenerated `vp/generated_layers/backend/model`: every generated class, method, import line, and scalar/forward attribute matches.
Intentional differences from the generated skeleton:
- Method bodies (the skeleton has `pass`).
- 10 unused reverse-association fields emitted in `vp/generated_layers/backend/model` are omitted in the working `backend/model/` (9 reverse lists: `Category._products`, `Customer._orders`, `Product._cartItems`, `Product._embeddings`, `Product._orderItems`, `Product._stockRecords`, `Staff._histories`, `Staff._stockRecords`, `Voucher._orders`, plus the single reverse reference `OrderItem._review`).
- `Product` retains its three VP-generated derived attributes (`/ratingAverage`, `/ratingCount`, `/soldCount`; Derived, ORM Persistable = No) as `_ratingAverage`, `_ratingCount` (aggregates of the Review rows) and `_soldCount` (sum of OrderItem quantities), populated by `ProductDAO`; they have no database column.
- The identifier field is `_id` (design attribute `id`; renamed from the generated `_ID` on 18/11).
- Subclass constructors call `super().__init__()`; `DAO.__init__(con)` takes the connection; controllers/services/DAOs take an optional `con` connection in their constructors; `OrderController.addAddress` has an optional trailing `aIsDefault` (and `OrderDAO.getCustomerHistory` / `OrderService.getCustomerHistory` have optional `aLimit = 20`).
- 36 utility and helper operations that the VP Instant Generator emits as instance methods (`def m(self, a...)` in `vp/templates/python3/PythonOperation.vm`) are implemented as `@staticmethod` without `self`: `Config` (18 getters), `Schemas` (12 serialisers, also dropping the `a` parameter prefix), `Database` (4 helpers, dropping `a`), `EmbeddingEncoder.toArray` (1), and `PaymentGatewayClient.queryString` (1). All non-static controller, service, DAO, model, AI, and integration business methods preserve the exact VP parameter lists.
- Extra helper modules (`util/Security.py`, `util/Text.py`, `controller/deps.py`, `app.py`) and the extra methods listed below.

## Added to generated classes
- **model**: subclasses (Book, Electronics, Clothes, Customer, Staff) call `super().__init__()`. Product has derived,
  DAO-loaded `_ratingAverage _ratingCount _soldCount`. Bodies implemented: Product stock methods, Cart/CartItem/OrderItem
  `getSubtotal`, Cart `clearCart`, Order `calculateTotal`/`changeStatus`, Payment `markSuccess`/`markFailed`,
  Shipment `updateTrackingCode`, Staff `lock`/`unlock`, Voucher `isValid`/`calculateDiscount`.
  `Payment._orderId` (set by PaymentDAO) is a lookup convenience.
- **util**: `Config` (env-driven static getters), `Database` (sqlite3 factory, date helpers), `Schemas` (pydantic request
  bodies, `NovaError`, JSON serialisers). New helper modules: `util/Security.py` (PBKDF2 password hashes, HMAC-signed
  session tokens, in-memory revocation), `util/Text.py` (Vietnamese diacritic-insensitive normalisation).
- **dao**: `DAO.__init__(con)`, `begin()`, `_all/_one/_exec`. Extra methods: UserDAO `getUser getStaffList addStaff updateStaff
  createCustomer checkDuplicate`; ShippingAddressDAO `getAddress deleteByCustomer`; VoucherDAO `decreaseUsedCount getVoucher`;
  PaymentDAO `getByOrder getByTransactionId markSuccessById markFailedById countByOrder`; ShipmentDAO `createShipment updateShipment getByOrder`;
  StockRecordDAO `createRecord getByProduct`; ReviewDAO `getReviews createReview`; ProductEmbeddingDAO `createEmbedding
  deleteByProduct getVectors count`; ProductDAO `getAll getProductsByIds getBySku getCategories getPopularInStock
  getOrCreateCategory createProduct`; CartDAO `addItem getItemRef`; OrderDAO `getOrder getByCode
  getOrdersByCustomer getCustomerHistory searchOrders`. Composition deletes (no ON DELETE CASCADE in the DDL) live in DAO code
  (`deleteByCustomer`, `deleteByProduct`, `clearCart`).
- **service** (all take a connection): AuthService `getUser`; CartService `addItem ownsItem`; OrderService `paymentUrlFor
  retryPayment getOrders getOrder lookupOrderId getCustomerHistory cancelByCustomer cancelOrder`; OrderProcessingService `getOrders getOrder confirmOrder
  cancelOrder`; FulfilmentService `getOrders packOrder handOver markDelivered getStock adjustStock`; StaffService `getStaffList addStaff
  updateStaff lockStaff unlockStaff`.
- **ai**: SearchService `searchByKeyword searchByText searchByImage indexProduct filterProducts getHome`; EmbeddingEncoder
  `modelName encode toArray`; ChatbotService `reply`, `parseBudget`, `detectType`.
- **integration**: PaymentGatewayClient `isLocal sign queryString buildReturnParams`; ShippingProviderClient `createShipment
  simulateDeliveryCallback getStatus`; LLMClient `isConfigured complete`.
- **controller**: each module has a FastAPI `router` plus the generated controller class (constructed with a connection).
  Extra non-design code in `backend/controller/` is limited to the FastAPI `router` handlers and `deps.py` (`PaymentController.getPaymentResult`, `PaymentController.lookupOrderId`, and `NotificationController.getNotifications` are part of the regenerated VP skeleton in `vp/generated_layers/backend/controller/`). `controller/deps.py` holds the per-request connection, bearer-token auth and role dependency. `app.py` mounts everything under `/api`.
- **Other**: `tools/build_db.py`, `tools/build_embeddings.py`, `tools/gen_seed.py`, `tests/`.

## Behavioural decisions
- Stock: reserved on placeOrder, released on cancel, deducted (with a StockRecord `issue`) at warehouse handover.
- Shipment row is created at packing (weight, COD amount, status `created`); handover asks the GHN stub for the tracking code.
- Warehouse stock `adjustment` quantity is a signed delta.
- Historical Amazon reviews are imported as delivered orders by locked, un-loginable `rv_N` customers so that
  Review -> OrderItem -> Order -> Customer stays valid.
- VNPay: txnRef = `<orderCode>T<n>`; the vnp_Amount is `total*100`; failed payment keeps the order `pending_payment`
  (retry or cancel). Invalid signature / amount mismatch redirects to `/payment-result?status=failed&reason=...`.
- Image embeddings: MobileNetV2 (torchvision IMAGENET1K_V1, 1280-d) is used when torch and weights load; otherwise a
  4x4x4 RGB histogram on a 2x2 grid (256-d, `colorhist-v1`); vectors are only compared with the same `ModelName`.
  `NOVA_EMBEDDING=histogram` forces the fallback. Threshold 0.5, top-K 10.
- Text "semantic" search = TF-IDF (unigram+bigram) cosine; scikit-learn if present, otherwise a pure-Python TF-IDF.
- Chatbot: budget/type/gift parsing, retrieval + template; `NOVA_LLM_API_KEY` (+ `NOVA_LLM_PROVIDER`, `NOVA_LLM_MODEL`)
  switches the reply text to an LLM with the retrieved products as context (falls back to the template on error).
- Product `image` is served as `/images/<file>` (from `code/data/catalog/images`, override with `NOVA_IMAGES_DIR`).
- Env: `NOVA_DB, NOVA_SECRET, NOVA_VNPAY_TMN_CODE, NOVA_VNPAY_HASH_SECRET, NOVA_VNPAY_URL, NOVA_PUBLIC_URL, NOVA_FRONTEND_URL`.

## Added 17/11 (to carry back into the design model)
- `controller/NotificationController.py` (new, GET /api/notifications): notifications derived from OrderHistory (customer) and order queues (sales: pending_confirmation; warehouse: confirmed, packed) by delegating to `OrderService`, `OrderProcessingService`, and `FulfilmentService`. No new table; read state is kept in the browser.
- `dao/ProductDAO.getCategories`: adds `image` (photo of the most reviewed product of the category). Category entity unchanged.
- `util/Config.py`: reads `code/.env`; `NOVA_LLM_BASE_URL`, `NOVA_LLM_TIMEOUT`. `integration/LLMClient.py`: OpenAI-compatible endpoint (FPT AI Marketplace), logs failures, strips <think>/Markdown.
- `ai/ChatbotService.reply`: the LLM writes every answer when a key is set (product facts from the DB as context); template answer is the fallback.
- `ai/ChatbotService`: category detection (names + aliases), store-question intent (delivery/payment → fixed answer, no product cards), "rẻ hơn" follow-up lowers the budget below the prices already shown.
- Chat streaming (17/11): `POST /api/chat/stream` (NDJSON: products, delta…, done) in ChatbotController; `ChatbotService.replyStream`; `LLMClient.stream` with thinking disabled (`NOVA_LLM_THINKING=on` re-enables). UI: floating non-modal chat panel (ChatLauncher), text appears as it streams.
- Data (17/11): catalogue switched to a Vietnamese sample from Tiki.vn (`tools/import_tiki.py`, `data/catalog/README.md`); old Amazon catalogue in `data/catalog_amazon/`, old DB in `db/nova_amazon.db.bak`. Chatbot category aliases follow the new category names. E2E steps 03 (Vietnamese query) and 06 (floating chat panel) updated.

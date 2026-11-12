-- =====================================================================
--  Nova AI-Enabled E-Commerce Information System -- database schema (SQLite)
--  Mapped from the updated analysis class diagram (report Section 4.1 / 4.2).
--  Rules: one table tblX per entity class; surrogate key id; foreign key column tblXid;
--  composition -> NOT NULL FK + ON DELETE CASCADE; 1-1 / 1-0..1 -> UNIQUE FK;
--  inheritance User <- Customer, Staff -> tblCustomer/tblStaff share the key of tblUser.
--  Build: python build_db.py  (creates nova.db, loads seed.sql, runs checks)
-- =====================================================================
PRAGMA foreign_keys = ON;

-- ---------------------------------------------------------------- users
CREATE TABLE tblUser (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    username    VARCHAR(255) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,              -- password hash
    fullName    VARCHAR(255) NOT NULL,
    email       VARCHAR(255) NOT NULL UNIQUE,
    phone       VARCHAR(20)  NOT NULL,
    status      VARCHAR(20)  NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'locked')),
    createdAt   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tblCustomer (
    tblUserid   INTEGER PRIMARY KEY REFERENCES tblUser(id) ON DELETE CASCADE,
    dataConsent INTEGER(1)   NOT NULL DEFAULT 0 CHECK (dataConsent IN (0, 1))
);

CREATE TABLE tblStaff (
    tblUserid   INTEGER PRIMARY KEY REFERENCES tblUser(id) ON DELETE CASCADE,
    role        VARCHAR(30)  NOT NULL CHECK (role IN ('sales_staff', 'warehouse_staff', 'administrator')),
    mustChangePassword INTEGER(1) NOT NULL DEFAULT 1 CHECK (mustChangePassword IN (0, 1))
);

CREATE TABLE tblShippingAddress (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    recipientName   VARCHAR(255) NOT NULL,
    phone           VARCHAR(20)  NOT NULL,
    address         VARCHAR(255) NOT NULL,
    isDefault       INTEGER(1)   NOT NULL DEFAULT 0 CHECK (isDefault IN (0, 1)),
    tblCustomerid   INTEGER NOT NULL REFERENCES tblCustomer(tblUserid) ON DELETE CASCADE
);

-- ---------------------------------------------------------------- catalogue
CREATE TABLE tblCategory (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        VARCHAR(255) NOT NULL UNIQUE,
    description VARCHAR(255)
);

CREATE TABLE tblBrand (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        VARCHAR(255) NOT NULL UNIQUE,
    description VARCHAR(255)
);

CREATE TABLE tblProduct (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    name            VARCHAR(255) NOT NULL,
    description     TEXT,
    specifications  TEXT,                            -- JSON object of technical specifications
    status          VARCHAR(20)  NOT NULL DEFAULT 'visible' CHECK (status IN ('visible', 'hidden')),
    tblCategoryid   INTEGER NOT NULL REFERENCES tblCategory(id),
    tblBrandid      INTEGER NOT NULL REFERENCES tblBrand(id)
);

CREATE TABLE tblProductImage (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    url             VARCHAR(255) NOT NULL,
    sortOrder       INTEGER      NOT NULL DEFAULT 0,
    tblProductid    INTEGER NOT NULL REFERENCES tblProduct(id) ON DELETE CASCADE
);

CREATE TABLE tblProductVariant (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    sku                 VARCHAR(50)  NOT NULL UNIQUE,
    color               VARCHAR(50)  NOT NULL,
    storage             VARCHAR(50),
    price               INTEGER      NOT NULL CHECK (price >= 0),           -- VND
    stockQuantity       INTEGER      NOT NULL DEFAULT 0 CHECK (stockQuantity >= 0),
    reservedQuantity    INTEGER      NOT NULL DEFAULT 0 CHECK (reservedQuantity >= 0),
    tblProductid        INTEGER NOT NULL REFERENCES tblProduct(id) ON DELETE CASCADE
);

CREATE TABLE tblStockRecord (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    type                VARCHAR(20)  NOT NULL CHECK (type IN ('receipt', 'issue', 'adjustment')),
    quantity            INTEGER      NOT NULL,
    reason              VARCHAR(255),
    createdAt           DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    tblStaffid          INTEGER NOT NULL REFERENCES tblStaff(tblUserid),
    tblProductVariantid INTEGER NOT NULL REFERENCES tblProductVariant(id)
);

-- ---------------------------------------------------------------- cart
CREATE TABLE tblCart (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    updatedAt       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    tblCustomerid   INTEGER NOT NULL UNIQUE REFERENCES tblCustomer(tblUserid) ON DELETE CASCADE
);

CREATE TABLE tblCartItem (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    quantity            INTEGER NOT NULL CHECK (quantity > 0),
    tblCartid           INTEGER NOT NULL REFERENCES tblCart(id) ON DELETE CASCADE,
    tblProductVariantid INTEGER NOT NULL REFERENCES tblProductVariant(id),
    UNIQUE (tblCartid, tblProductVariantid)
);

-- ---------------------------------------------------------------- orders
CREATE TABLE tblVoucher (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    code            VARCHAR(50)  NOT NULL UNIQUE,
    discountValue   INTEGER      NOT NULL CHECK (discountValue > 0),
    minOrderValue   INTEGER      NOT NULL DEFAULT 0,
    startDate       DATE         NOT NULL,
    endDate         DATE         NOT NULL,
    usageLimit      INTEGER      NOT NULL,
    usedCount       INTEGER      NOT NULL DEFAULT 0
);

CREATE TABLE tblOrder (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    orderCode       VARCHAR(20)  NOT NULL UNIQUE,
    orderDate       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status          VARCHAR(30)  NOT NULL CHECK (status IN ('pending_payment', 'pending_confirmation', 'confirmed',
                                                  'packed', 'in_delivery', 'delivered', 'cancelled')),
    paymentMethod   VARCHAR(10)  NOT NULL CHECK (paymentMethod IN ('vnpay', 'cod')),
    subtotal        INTEGER      NOT NULL,
    discount        INTEGER      NOT NULL DEFAULT 0,
    total           INTEGER      NOT NULL,
    recipientName   VARCHAR(255) NOT NULL,
    phone           VARCHAR(20)  NOT NULL,
    address         VARCHAR(255) NOT NULL,
    tblCustomerid   INTEGER NOT NULL REFERENCES tblCustomer(tblUserid),
    tblVoucherid    INTEGER REFERENCES tblVoucher(id)
);

CREATE TABLE tblOrderItem (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    quantity            INTEGER NOT NULL CHECK (quantity > 0),
    unitPrice           INTEGER NOT NULL,                     -- price at the time of ordering
    tblOrderid          INTEGER NOT NULL REFERENCES tblOrder(id) ON DELETE CASCADE,
    tblProductVariantid INTEGER NOT NULL REFERENCES tblProductVariant(id)
);

CREATE TABLE tblOrderHistory (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    fromStatus  VARCHAR(30),
    toStatus    VARCHAR(30)  NOT NULL,
    note        VARCHAR(255),
    changedAt   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    tblOrderid  INTEGER NOT NULL REFERENCES tblOrder(id) ON DELETE CASCADE,
    tblStaffid  INTEGER REFERENCES tblStaff(tblUserid)       -- NULL when the change is automatic
);

CREATE TABLE tblPayment (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    type            VARCHAR(10)  NOT NULL CHECK (type IN ('payment', 'refund')),
    amount          INTEGER      NOT NULL,
    transactionId   VARCHAR(100),
    status          VARCHAR(10)  NOT NULL CHECK (status IN ('pending', 'success', 'failed')),
    createdAt       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    tblOrderid      INTEGER NOT NULL REFERENCES tblOrder(id)
);

CREATE TABLE tblShipment (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    trackingCode    VARCHAR(50)  UNIQUE,
    weight          FLOAT        NOT NULL,              -- kg
    codAmount       INTEGER      NOT NULL DEFAULT 0,
    status          VARCHAR(20)  NOT NULL CHECK (status IN ('created', 'handed_over', 'delivered', 'failed')),
    handedOverAt    DATETIME,
    tblOrderid      INTEGER NOT NULL UNIQUE REFERENCES tblOrder(id)
);

CREATE TABLE tblReview (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    rating          INTEGER  NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment         VARCHAR(255),
    createdAt       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    tblOrderItemid  INTEGER NOT NULL UNIQUE REFERENCES tblOrderItem(id) ON DELETE CASCADE
);

-- ---------------------------------------------------------------- AI data
CREATE TABLE tblInteractionEvent (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    type            VARCHAR(20)  NOT NULL CHECK (type IN ('view', 'search', 'add_to_cart', 'purchase')),
    content         VARCHAR(255),                       -- search query, if any
    sessionId       VARCHAR(100) NOT NULL,
    createdAt       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    tblCustomerid   INTEGER NOT NULL REFERENCES tblCustomer(tblUserid) ON DELETE CASCADE,
    tblProductid    INTEGER REFERENCES tblProduct(id) ON DELETE SET NULL
);

CREATE TABLE tblProductEmbedding (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    modality            VARCHAR(10)  NOT NULL CHECK (modality IN ('text', 'image', 'behavior')),
    vector              BLOB         NOT NULL,          -- float32 array
    modelName           VARCHAR(100) NOT NULL,
    createdAt           DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    tblProductid        INTEGER NOT NULL REFERENCES tblProduct(id) ON DELETE CASCADE,
    tblProductImageid   INTEGER REFERENCES tblProductImage(id) ON DELETE CASCADE   -- set when modality = image
);

CREATE TABLE tblRecommendationModel (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    version         VARCHAR(50)  NOT NULL UNIQUE,
    trainedAt       DATETIME     NOT NULL,
    precisionAt10   FLOAT        NOT NULL,
    ndcgAt10        FLOAT        NOT NULL,
    status          VARCHAR(20)  NOT NULL CHECK (status IN ('candidate', 'active', 'retired'))
);

-- ---------------------------------------------------------------- indexes (physical design)
-- SQLite does not index foreign keys by itself; these keep the joins and filters of the DAO classes fast
-- when the tables hold real volumes (the web demo has about 111,000 orders).
CREATE INDEX idx_variant_product        ON tblProductVariant (tblProductid);
CREATE INDEX idx_image_product          ON tblProductImage (tblProductid);
CREATE INDEX idx_embedding_product      ON tblProductEmbedding (tblProductid, modality);
CREATE INDEX idx_embedding_model        ON tblProductEmbedding (modality, modelName);
CREATE INDEX idx_product_category       ON tblProduct (tblCategoryid, status);
CREATE INDEX idx_order_customer         ON tblOrder (tblCustomerid);
CREATE INDEX idx_order_status_date      ON tblOrder (status, orderDate);
CREATE INDEX idx_orderitem_order        ON tblOrderItem (tblOrderid);
CREATE INDEX idx_orderitem_variant      ON tblOrderItem (tblProductVariantid);
CREATE INDEX idx_history_order          ON tblOrderHistory (tblOrderid);
CREATE INDEX idx_payment_order          ON tblPayment (tblOrderid);
CREATE INDEX idx_cartitem_cart          ON tblCartItem (tblCartid);
CREATE INDEX idx_address_customer       ON tblShippingAddress (tblCustomerid);
CREATE INDEX idx_event_product          ON tblInteractionEvent (tblProductid);
CREATE INDEX idx_event_customer_date    ON tblInteractionEvent (tblCustomerid, createdAt);
CREATE INDEX idx_stockrecord_variant    ON tblStockRecord (tblProductVariantid);

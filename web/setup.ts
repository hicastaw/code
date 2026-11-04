// Builds data/nova-web.db for the web demo from real data:
//   - db/nova.db: the sample database of Chapter 4 (staff, the demo customer, vouchers, order NV10234);
//     its four sample products are hidden, so the shop only shows real products;
//   - db/amazon-catalog.json: real products of Amazon Reviews 2023 (tools/amazon/README.md), photos in public/products/amz;
//   - db/amazon-interactions.json.gz: the real customers of those products, their purchases, ratings and reviews;
//   - db/amazon-model.json: AI-1 trained by tools/amazon/train_recommender.py (product vectors and offline metrics);
// then computes the image vectors of AI-2 with MobileNet v2. db/nova.db itself is never changed.
// Run: npm run setup  (the web server runs it when the file is missing).
import { DatabaseSync } from "node:sqlite";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { join } from "node:path";

export const WEB_DB = process.env.NOVA_WEB_DB ?? "data/nova-web.db";   // NOVA_WEB_DB: build another file
const STOCK = 50;                      // starting stock of every variant: not in the dataset, the same for all

interface AmazonProduct {
  asin: string; name: string; brand: string; category: string; description: string;
  specifications: Record<string, string>; price: number; color: string; photo: string;
}
interface Purchase { user: string; asin: string; rating: number; ts: number; split: string; comment: string | null }
interface Model {
  version: string; trainedAt: string; modelName: string; beatsBaseline: boolean;
  test: { precisionAt10: number; ndcgAt10: number }; vectors: Record<string, number[]>;
}

const time = (ms: number) => new Date(ms).toISOString().slice(0, 19).replace("T", " ");

export async function setup(): Promise<void> {
  mkdirSync("data", { recursive: true });
  rmSync(WEB_DB, { force: true });
  copyFileSync("db/nova.db", WEB_DB);
  const db = new DatabaseSync(WEB_DB);
  db.exec("PRAGMA foreign_keys = ON");
  const catalog = JSON.parse(readFileSync("db/amazon-catalog.json", "utf8")) as AmazonProduct[];
  const purchases = JSON.parse(gunzipSync(readFileSync("db/amazon-interactions.json.gz")).toString("utf8")) as Purchase[];
  const model = JSON.parse(readFileSync("db/amazon-model.json", "utf8")) as Model;

  db.exec("BEGIN");
  // the sample data of Chapter 4 that is not real is kept out of the shop and out of AI
  db.exec("UPDATE tblProduct SET status = 'hidden'");
  db.exec("DELETE FROM tblProductEmbedding");
  db.exec("DELETE FROM tblRecommendationModel");
  db.exec("DELETE FROM tblInteractionEvent");

  // ---------------------------------------------------------------- catalogue
  const named = (table: string, name: string) => {
    db.prepare(`INSERT OR IGNORE INTO ${table} (name) VALUES (?)`).run(name);
    return Number(db.prepare(`SELECT id FROM ${table} WHERE name = ?`).get(name)!.id);
  };
  const addProduct = db.prepare(
    "INSERT INTO tblProduct (name, description, specifications, status, tblCategoryid, tblBrandid) VALUES (?, ?, ?, 'visible', ?, ?)");
  const addImage = db.prepare("INSERT INTO tblProductImage (url, sortOrder, tblProductid) VALUES (?, 0, ?)");
  const addVariant = db.prepare(
    "INSERT INTO tblProductVariant (sku, color, storage, price, stockQuantity, tblProductid) VALUES (?, ?, NULL, ?, ?, ?)");
  const product = new Map<string, { id: number; variant: number; price: number }>();
  for (const p of catalog) {
    const id = Number(addProduct.run(p.name, p.description, JSON.stringify(p.specifications),
      named("tblCategory", p.category), named("tblBrand", p.brand)).lastInsertRowid);
    addImage.run(p.photo, id);
    const variant = Number(addVariant.run(p.asin, p.color, p.price, STOCK, id).lastInsertRowid);
    product.set(p.asin, { id, variant, price: p.price });
  }

  // ---------------------------------------------------------------- real customers, purchases and reviews
  const addUser = db.prepare(
    "INSERT INTO tblUser (username, password, fullName, email, phone, status, createdAt) VALUES (?, '!', ?, ?, '', 'active', ?)");
  const addCustomer = db.prepare("INSERT INTO tblCustomer (tblUserid, dataConsent) VALUES (?, 1)");
  const addCart = db.prepare("INSERT INTO tblCart (tblCustomerid) VALUES (?)");
  const addOrder = db.prepare(
    `INSERT INTO tblOrder (orderCode, orderDate, status, paymentMethod, subtotal, discount, total, recipientName, phone, address, tblCustomerid)
     VALUES (?, ?, 'delivered', 'cod', ?, 0, ?, ?, '', 'Imported from Amazon Reviews 2023', ?)`);
  const addItem = db.prepare("INSERT INTO tblOrderItem (quantity, unitPrice, tblOrderid, tblProductVariantid) VALUES (1, ?, ?, ?)");
  const addReview = db.prepare("INSERT INTO tblReview (rating, comment, createdAt, tblOrderItemid) VALUES (?, ?, ?, ?)");
  const addEvent = db.prepare(
    "INSERT INTO tblInteractionEvent (type, content, sessionId, createdAt, tblCustomerid, tblProductid) VALUES ('purchase', NULL, 'amazon-reviews-2023', ?, ?, ?)");
  const customer = new Map<string, number>();
  let n = 0;
  for (const r of purchases) {
    const p = product.get(r.asin);
    if (p === undefined) continue;
    let c = customer.get(r.user);
    if (c === undefined) {
      const name = `Amazon customer ${r.user.slice(0, 6)}`;
      c = Number(addUser.run(`amz-${r.user.toLowerCase()}`, name, `${r.user.toLowerCase()}@amazon-reviews.invalid`, time(r.ts)).lastInsertRowid);
      addCustomer.run(c);
      addCart.run(c);
      customer.set(r.user, c);
    }
    const order = Number(addOrder.run(`AMZ${String(++n).padStart(7, "0")}`, time(r.ts), p.price, p.price,
      `Amazon customer ${r.user.slice(0, 6)}`, c).lastInsertRowid);
    const item = Number(addItem.run(p.price, order, p.variant).lastInsertRowid);
    addReview.run(r.rating, r.comment, time(r.ts), item);
    addEvent.run(time(r.ts), c, p.id);
  }

  // ---------------------------------------------------------------- AI-1: the trained model
  const status = model.beatsBaseline ? "active" : "candidate";       // Chapter 3: only a model better than the baseline goes live
  db.prepare("INSERT INTO tblRecommendationModel (version, trainedAt, precisionAt10, ndcgAt10, status) VALUES (?, ?, ?, ?, ?)")
    .run(model.version, model.trainedAt, model.test.precisionAt10, model.test.ndcgAt10, status);
  const saveBehavior = db.prepare(
    "INSERT INTO tblProductEmbedding (modality, vector, modelName, createdAt, tblProductid) VALUES ('behavior', ?, ?, ?, ?)");
  for (const [asin, v] of Object.entries(model.vectors)) {
    const p = product.get(asin);
    if (p !== undefined) saveBehavior.run(new Uint8Array(new Float32Array(v).buffer), model.modelName, model.trainedAt, p.id);
  }
  db.exec("COMMIT");
  console.log(`catalogue ${product.size} products, ${customer.size} customers, ${n} purchases and reviews; ` +
    `AI-1 ${model.version} (${status}) P@10=${model.test.precisionAt10.toFixed(3)} NDCG@10=${model.test.ndcgAt10.toFixed(3)}`);

  // ---------------------------------------------------------------- AI-2: image vectors with the model used for queries
  const { imageVector, MODEL_NAME } = await import("../src/service/ai/ImageEncoder.ts");
  const save = db.prepare(
    "INSERT INTO tblProductEmbedding (modality, vector, modelName, tblProductid, tblProductImageid) VALUES ('image', ?, ?, ?, ?)");
  const images = db.prepare(
    "SELECT i.id, i.url, i.tblProductid FROM tblProductImage i JOIN tblProduct p ON p.id = i.tblProductid WHERE p.status = 'visible'").all();
  for (const im of images) {
    const file = join("public", String(im.url));
    if (!existsSync(file)) continue;
    const v = await imageVector(new Blob([readFileSync(file)]));
    save.run(new Uint8Array(v.buffer), MODEL_NAME, Number(im.tblProductid), Number(im.id));
    process.stdout.write(".");
  }
  console.log(`\nnova-web.db ready: ${images.length} product photos with image vectors`);
  db.close();
}

if (process.argv[1]?.endsWith("setup.ts")) await setup();

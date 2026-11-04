// Web server of the Nova demo. The React UI (ui/) shows the current object of an interface class (package view);
// this server keeps that object, copies what the user typed into its controls and calls the handler of the button
// that was pressed. All processing stays in the view, service and DAO classes generated from the design.
// One session for the whole server (a demo for one person at a time). Run: npm run web
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { createHmac } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { setup, WEB_DB } from "./setup.ts";
import { snapshot } from "./snapshot.ts";
import { renderVnpay, placeholder } from "./vnpay.ts";
import { Button, File as FileControl, Input, Label, Select, Table, navigator, session } from "../src/view/common/controls.ts";
import { Staff } from "../src/model/Staff.ts";
import { LoginView } from "../src/view/common/LoginView.ts";
import { HomeView } from "../src/view/customer/HomeView.ts";
import { CartView } from "../src/view/customer/CartView.ts";
import { PaymentResultView } from "../src/view/customer/PaymentResultView.ts";
import { SalesHomeView } from "../src/view/staff/SalesHomeView.ts";
import { OrderListView } from "../src/view/staff/OrderListView.ts";
import { WarehouseHomeView } from "../src/view/staff/WarehouseHomeView.ts";
import { PrepareListView } from "../src/view/staff/PrepareListView.ts";
import { HandoverView } from "../src/view/staff/HandoverView.ts";
import { AdminHomeView } from "../src/view/admin/AdminHomeView.ts";
import { StaffListView } from "../src/view/admin/StaffListView.ts";

const PORT = Number(process.env.PORT ?? 3000);
const BASE = `http://localhost:${PORT}`;
process.env.NOVA_DB ??= WEB_DB;
process.env.VNP_URL ??= `${BASE}/vnpay-sandbox`;
process.env.VNP_RETURN_URL ??= `${BASE}/payment-result`;
const SECRET = process.env.VNP_HASH_SECRET ?? "NOVA-SANDBOX-SECRET";
const DIST = "ui/dist";
if (!existsSync(process.env.NOVA_DB)) {
  console.log("Preparing data/nova-web.db (product photos and image vectors)...");
  await setup();
}

// ------------------------------------------------------------------ navigation state
let page: object = new LoginView();
let history: object[] = [];
let flash = "";
let seq = 0;

function show(next: object): void {
  if (next === page) return;
  history.push(page);
  if (history.length > 30) history.shift();
  page = next;
}

/** Home page of the user who is logged in (the views LoginView opens). */
function home(): object {
  const u = session.user;
  if (u === null) return new LoginView();
  if (!(u instanceof Staff)) return new HomeView();
  if (u.getRole() === "administrator") return new AdminHomeView();
  if (u.getRole() === "sales_staff") return new SalesHomeView();
  return new WarehouseHomeView();
}

/** Layout links (design note D3): the shell's links open these views; the side menu repeats the home buttons. */
const SHELL: Record<string, () => object> = {
  home, cart: () => new CartView(), orders: () => new OrderListView(), prepare: () => new PrepareListView(),
  handover: () => new HandoverView(), staff: () => new StaffListView(),
};

// ------------------------------------------------------------------ helpers
async function readBody(req: IncomingMessage): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  return Buffer.concat(chunks);
}

async function readForm(req: IncomingMessage): Promise<FormData> {
  return new Request(BASE, { method: "POST", headers: { "content-type": req.headers["content-type"] ?? "" }, body: await readBody(req) })
    .formData();
}

function json(res: ServerResponse, body: unknown): void {
  res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }).end(JSON.stringify(body));
}

function redirect(res: ServerResponse, to: string): void {
  res.writeHead(303, { Location: to }).end();
}

function state() {
  return snapshot(page, seq, session.user, flash, history.length > 0);
}

/**
 * Copies the values into the controls of the view, then presses the button / selects the row named by act.
 * values: { attribute: string | Blob }; a key "<table>__sel" selects a row without opening it.
 */
async function act(view: Record<string, unknown>, values: Iterable<[string, unknown]>, action: string): Promise<void> {
  for (const [k, v] of values) {
    if (k.endsWith("__sel")) {
      const t = view[k.slice(0, -5)];
      if (t instanceof Table) t.selected = t.rows[Number(v)] ?? null;
      continue;
    }
    const c = view[k];
    if ((c instanceof Input || c instanceof Select) && typeof v === "string") c.value = v;
    else if (c instanceof Label && typeof v === "string") c.text = v;         // filled by the browser (voice)
    else if (c instanceof FileControl && v instanceof Blob) c.value = v.size > 0 ? v : null;
  }
  const [name, row] = action.split(":");
  const c = view[name];
  if (c instanceof Button) await c.click();
  else if (c instanceof Table && c.rows[Number(row)] !== undefined) await c.select(c.rows[Number(row)]);
}

function vnpSign(params: [string, string][]): string {
  const query = new URLSearchParams([...params].sort(([a], [b]) => (a < b ? -1 : 1))).toString();
  return `${query}&vnp_SecureHash=${createHmac("sha512", SECRET).update(query).digest("hex")}`;
}

const TYPES: Record<string, string> = {
  ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".webp": "image/webp", ".js": "text/javascript",
  ".css": "text/css", ".html": "text/html; charset=utf-8", ".woff2": "font/woff2", ".ico": "image/x-icon",
};

function file(res: ServerResponse, path: string, cache = "max-age=3600"): boolean {
  if (!existsSync(path)) return false;
  res.writeHead(200, { "Content-Type": TYPES[extname(path)] ?? "application/octet-stream", "Cache-Control": cache }).end(readFileSync(path));
  return true;
}

// ------------------------------------------------------------------ routes
createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", BASE);
  const path = url.pathname;
  try {
    // --- the interface object
    if (path === "/api/state") return json(res, state());
    if (path === "/api/act" && req.method === "POST") {
      flash = "";
      navigator.goTo(page);
      let values: Iterable<[string, unknown]> = [];
      let action = "";
      try {
        if ((req.headers["content-type"] ?? "").startsWith("multipart/")) {
          const form = await readForm(req);
          values = form.entries();
          action = String(form.get("act") ?? "");
        } else {
          const body = JSON.parse((await readBody(req)).toString("utf8") || "{}") as { values?: Record<string, string>; act?: string };
          values = Object.entries(body.values ?? {});
          action = body.act ?? "";
        }
        await act(page as Record<string, unknown>, values, action);
      } catch (e) {
        flash = (e as Error).message;
      }
      const next = navigator.current;
      if (typeof next === "string") { navigator.goTo(page); return json(res, { redirect: next }); }   // VNPay page
      if (next !== page) { show(next as object); seq++; }
      return json(res, state());
    }
    if (path === "/api/nav" && req.method === "POST") {
      const to = JSON.parse((await readBody(req)).toString("utf8") || "{}").to as string;
      flash = "";
      if (to === "back") page = history.pop() ?? home();
      else if (to === "logout") { session.user = null; history = []; page = new LoginView(); }
      else if (SHELL[to]) { try { show(SHELL[to]()); } catch (e) { flash = (e as Error).message; } }
      seq++;
      return json(res, state());
    }
    // --- VNPay
    if (path === "/payment-result") {
      flash = "";
      show(new PaymentResultView(new Map(url.searchParams)));
      seq++;
      return redirect(res, "/");
    }
    if (path === "/vnpay-sandbox" && req.method === "GET") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(renderVnpay(url.searchParams));
      return;
    }
    if (path === "/vnpay-sandbox" && req.method === "POST") {
      // the simulator plays VNPay: it sends the signed result back to the return URL of the shop
      const form = await readForm(req);
      const q = new URLSearchParams(String(form.get("q") ?? ""));
      const paid = form.get("choice") === "pay";
      const back: [string, string][] = [
        ["vnp_Amount", q.get("vnp_Amount") ?? "0"], ["vnp_BankCode", String(form.get("bank") ?? "NCB")],
        ["vnp_CardType", "ATM"], ["vnp_OrderInfo", q.get("vnp_OrderInfo") ?? ""],
        ["vnp_PayDate", q.get("vnp_CreateDate") ?? ""], ["vnp_ResponseCode", paid ? "00" : "24"],
        ["vnp_TmnCode", q.get("vnp_TmnCode") ?? ""], ["vnp_TransactionNo", paid ? String(Math.floor(1e7 + Math.random() * 9e7)) : "0"],
        ["vnp_TransactionStatus", paid ? "00" : "02"], ["vnp_TxnRef", q.get("vnp_TxnRef") ?? ""],
      ];
      return redirect(res, `${q.get("vnp_ReturnUrl") ?? "/payment-result"}?${vnpSign(back)}`);
    }
    // --- files: product photos, photo placeholders, the built UI
    if (path.startsWith("/products/") || path.startsWith("/img/")) {
      const f = normalize(join("public", path));
      if (f.startsWith("public") && file(res, f)) return;
      res.writeHead(200, { "Content-Type": "image/svg+xml" }).end(placeholder(path));
      return;
    }
    const f = normalize(join(DIST, path));
    if (path !== "/" && f.startsWith(normalize(DIST)) && file(res, f, "max-age=31536000, immutable")) return;
    if (!file(res, join(DIST, "index.html"), "no-store")) {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" }).end("UI not built: run `npm run ui:build` (or `npm run web`).");
    }
  } catch (e) {
    console.error(e);
    json(res, { ...state(), flash: (e as Error).message });
  }
}).listen(PORT, () => console.log(`Nova web: ${BASE}`));

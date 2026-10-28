// Web server of the Nova demo. It shows the current object of an interface class (package view) as a page
// (web/pages.ts), copies the values the user typed into its controls and calls the handler of the button that was
// pressed; all processing stays in the view, service and DAO classes generated from the design.
// One session for the whole server (a demo for one person at a time). Run: npm run web
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { createHmac } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { setup, WEB_DB } from "./setup.ts";
import { Button, File as FileControl, Input, Label, Select, Table, navigator, session } from "../src/view/common/controls.ts";
import { Staff } from "../src/model/Staff.ts";
import { LoginView } from "../src/view/common/LoginView.ts";
import { HomeView } from "../src/view/customer/HomeView.ts";
import { CartView } from "../src/view/customer/CartView.ts";
import { PaymentResultView } from "../src/view/customer/PaymentResultView.ts";
import { SalesHomeView } from "../src/view/staff/SalesHomeView.ts";
import { WarehouseHomeView } from "../src/view/staff/WarehouseHomeView.ts";
import { AdminHomeView } from "../src/view/admin/AdminHomeView.ts";
import { renderPage, renderVnpay, placeholder } from "./pages.ts";

const PORT = Number(process.env.PORT ?? 3000);
const BASE = `http://localhost:${PORT}`;
process.env.NOVA_DB ??= WEB_DB;
process.env.VNP_URL ??= `${BASE}/vnpay-sandbox`;
process.env.VNP_RETURN_URL ??= `${BASE}/payment-result`;
const SECRET = process.env.VNP_HASH_SECRET ?? "NOVA-SANDBOX-SECRET";
if (!existsSync(process.env.NOVA_DB)) {
  console.log("Preparing data/nova-web.db (product photos and image vectors)...");
  await setup();
}

// ------------------------------------------------------------------ navigation state
let page: object = new LoginView();
let history: object[] = [];
let flash = "";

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

// ------------------------------------------------------------------ helpers
async function readForm(req: IncomingMessage): Promise<FormData> {
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  return new Request(BASE, {
    method: "POST", headers: { "content-type": req.headers["content-type"] ?? "" }, body: Buffer.concat(chunks),
  }).formData();
}

function redirect(res: ServerResponse, to: string): void {
  res.writeHead(303, { Location: to }).end();
}

/** Copies the form into the controls of the view, then presses the button / selects the row named by act. */
async function act(view: Record<string, unknown>, form: FormData): Promise<void> {
  for (const [k, v] of form) {
    if (k.endsWith("__sel")) {                                  // row chosen without opening it
      const t = view[k.slice(0, -5)];
      if (t instanceof Table) t.selected = t.rows[Number(v)] ?? null;
      continue;
    }
    const c = view[k];
    if ((c instanceof Input || c instanceof Select) && typeof v === "string") c.value = v;
    else if (c instanceof Label && typeof v === "string") c.text = v;     // filled by the page script (voice)
    else if (c instanceof FileControl && typeof v !== "string") c.value = v.size > 0 ? v : null;
  }
  const [name, row] = String(form.get("act") ?? "").split(":");
  const c = view[name];
  if (c instanceof Button) await c.click();
  else if (c instanceof Table && c.rows[Number(row)] !== undefined) await c.select(c.rows[Number(row)]);
}

function vnpSign(params: [string, string][]): string {
  const query = new URLSearchParams([...params].sort(([a], [b]) => (a < b ? -1 : 1))).toString();
  return `${query}&vnp_SecureHash=${createHmac("sha512", SECRET).update(query).digest("hex")}`;
}

const TYPES: Record<string, string> = { ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".webp": "image/webp" };

// ------------------------------------------------------------------ routes
createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", BASE);
  const path = url.pathname;
  try {
    if (req.method === "GET" && (path.startsWith("/products/") || path.startsWith("/img/"))) {
      const file = normalize(join("public", path));
      if (file.startsWith("public") && existsSync(file)) {
        res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream", "Cache-Control": "max-age=3600" })
          .end(readFileSync(file));
      } else {
        res.writeHead(200, { "Content-Type": "image/svg+xml" }).end(placeholder(path));
      }
      return;
    }
    if (req.method === "POST" && path === "/") {
      flash = "";
      navigator.goTo(page);
      try {
        await act(page as Record<string, unknown>, await readForm(req));
      } catch (e) {
        flash = (e as Error).message;
      }
      const next = navigator.current;
      if (typeof next === "string") return redirect(res, next);    // VNPay page
      show(next as object);
      return redirect(res, "/");
    }
    if (path === "/go/home") { flash = ""; show(home()); return redirect(res, "/"); }
    if (path === "/go/cart") { flash = ""; show(new CartView()); return redirect(res, "/"); }
    if (path === "/back") { flash = ""; page = history.pop() ?? home(); return redirect(res, "/"); }
    if (path === "/logout") { session.user = null; history = []; flash = ""; page = new LoginView(); return redirect(res, "/"); }
    if (path === "/payment-result") {
      flash = "";
      show(new PaymentResultView(new Map(url.searchParams)));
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
    if (path !== "/") return redirect(res, "/");
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" })
      .end(renderPage(page, { user: session.user, flash, canBack: history.length > 0 }));
  } catch (e) {
    console.error(e);
    flash = (e as Error).message;
    page = history.pop() ?? home();
    redirect(res, "/");
  }
}).listen(PORT, () => console.log(`Nova web: ${BASE}`));

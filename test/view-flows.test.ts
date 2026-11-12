// Runs after place-order.test.ts, against its disposable database only.
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { act, viewControls } from "../web/view-controls.ts";
import { controls } from "../web/snapshot.ts";
import { Button, File, Input, Label, Select, Table, navigator, session } from "../src/view/common/controls.ts";
import { CartDAO } from "../src/dao/CartDAO.ts";
import { ProductDAO } from "../src/dao/ProductDAO.ts";
import { SearchResultView } from "../src/view/customer/SearchResultView.ts";
import { LoginView } from "../src/view/common/LoginView.ts";
import { CartView } from "../src/view/customer/CartView.ts";
import { PaymentResultView } from "../src/view/customer/PaymentResultView.ts";
import { OrderDetailView } from "../src/view/staff/OrderDetailView.ts";
import { HandoverView } from "../src/view/staff/HandoverView.ts";

// Keep the regression test independent of configured live integrations.
delete process.env.GHN_TOKEN;
const con = new DatabaseSync(process.env.NOVA_DB!);
const seen = new Set<string>();

function inspect(view: object): void {
  seen.add(view.constructor.name);
  const expected = Object.entries(view).filter(([, c]) => c instanceof Input || c instanceof Select
    || c instanceof Label || c instanceof Table || c instanceof Button || c instanceof File).map(([name]) => name).sort();
  assert.deepEqual(Object.keys(viewControls(view)).sort(), expected, `${view.constructor.name}: getters expose every control`);
  assert.deepEqual(Object.keys(controls(view)).sort(), expected, "snapshot preserves the browser's attribute names");
  for (const hidden of ["cart", "customer", "orderId", "staffId", "query", "all"]) {
    assert.equal(hidden in controls(view), false, `hidden field ${hidden} is not exposed`);
  }
}

async function press(view: object, action: string, values: Record<string, unknown> = {}): Promise<object> {
  inspect(view);
  navigator.goTo(view);
  await act(view, Object.entries(values), action);
  assert.ok(typeof navigator.current === "object" && navigator.current !== null);
  inspect(navigator.current);
  return navigator.current;
}

async function login(username: string, password: string, expected: string): Promise<object> {
  const view = await press(new LoginView(), "subLogin", { inUsername: username, inPassword: password });
  assert.equal(view.constructor.name, expected);
  return view;
}

let home = await login("an.nv", "an", "HomeView");
const image = await press(home, "subSearchByImage");
await act(image, [["inImage", new Blob(["image-input"], { type: "image/png" })]], "");
assert.ok((viewControls(image).inImage as File).value instanceof Blob);
const voice = await press(home, "subSearchByVoice");
let results = await press(voice, "subStop", { outRecognizedText: "iPhone" });
assert.equal(results.constructor.name, "SearchResultView");
results = await press(home, "subSearch", { inKeyword: "iPhone" });
await press(results, "subFilter", { inSortBy: "price_asc" });
const detail = await press(results, "outsubResultList:0");
await press(detail, "subAddToCart", { inQuantity: "1" });
let checkout = await press(new CartView(), "subCheckout");
const originalCheckout = checkout;
await press(checkout, "subApplyVoucher", { inVoucherCode: "NOVA500K", inPaymentMethod: "vnpay" });
const originalDiscount = (viewControls(checkout).outDiscount as Label).text;
const address = await press(checkout, "subAddAddress");
checkout = await press(address, "subSave", { inRecipientName: "Test Customer", inPhone: "0912345678", inAddress: "Test address" });
assert.equal(checkout, originalCheckout, "adding an address returns to the original checkout");
assert.equal((viewControls(checkout).inVoucherCode as Input).value, "NOVA500K");
assert.equal((viewControls(checkout).outDiscount as Label).text, originalDiscount);
assert.equal((viewControls(checkout).inPaymentMethod as Select).value, "vnpay");
assert.equal((viewControls(checkout).outsubAddressList as Table<{ getAddress(): string }>).selected!.getAddress(), "Test address");
await press(checkout, "subApplyVoucher", { inVoucherCode: "INVALID" });
const paid = await press(checkout, "subPay", { inVoucherCode: "", inPaymentMethod: "cod", outsubAddressList__sel: "0" });
assert.ok(paid instanceof PaymentResultView);
const order = con.prepare("SELECT * FROM tblOrder WHERE orderCode = ?").get(paid.getOutOrderCode().text)!;
assert.equal(order.status, "pending_confirmation");

const sales = await login("dung.pt", "dung", "SalesHomeView");
const orders = await press(sales, "subManageOrders");
await press(orders, "subSearch", { inKeyword: String(order.orderCode) });
const orderDetail = await press(orders, "outsubOrderList:0");
await press(orderDetail, "subConfirm");
assert.equal(con.prepare("SELECT status FROM tblOrder WHERE id = ?").get(order.id)!.status, "confirmed");
const warehouse = await login("binh.tt", "binh", "WarehouseHomeView");
const prepare = await press(warehouse, "subPrepareOrders");
const rows = viewControls(prepare).outsubOrderList as Table<{ getId(): number }>;
const packing = await press(prepare, `outsubOrderList:${rows.rows.findIndex((o) => o.getId() === Number(order.id))}`);
await press(packing, "subSaveNote", { inNote: "Regression test" });
await press(packing, "subConfirmPacking", { inWeight: "1" });
const handover = new HandoverView();
const packed = handover.getOutsubPackedList().rows;
await press(handover, "subHandOver", { outsubPackedList__sel: String(packed.findIndex((o) => o.getId() === Number(order.id))) });
assert.ok(handover.getOutTrackingCode().text);
assert.equal(con.prepare("SELECT status FROM tblOrder WHERE id = ?").get(order.id)!.status, "in_delivery");

// The earlier COD test's order exercises passing private output controls to CancelOrderView.
const cancellable = con.prepare("SELECT id FROM tblOrder WHERE status = 'pending_confirmation' ORDER BY id DESC LIMIT 1").get()!;
await login("dung.pt", "dung", "SalesHomeView");
const cancel = await press(new OrderDetailView(Number(cancellable.id)), "subCancel");
await press(cancel, "subConfirmCancel", { inCancelReason: "Khách hàng yêu cầu hủy" });
assert.equal(con.prepare("SELECT status FROM tblOrder WHERE id = ?").get(cancellable.id)!.status, "cancelled");

const admin = await login("admin", "admin", "AdminHomeView");
let staff = await press(admin, "subManageStaff");
const add = await press(staff, "subAdd");
staff = await press(add, "subSave", { inFullName: "Getter Test", inUsername: "getter.test", inPassword: "test12345",
  inEmail: "getter.test@example.com", inPhone: "0912345678", inRole: "sales_staff" });
await press(staff, "subSearch", { inName: "Getter Test", inRole: "sales_staff" });
const edit = await press(staff, "outsubStaffList:0");
staff = await press(edit, "subSave", { inoutFullName: "Getter Updated", inoutEmail: "getter.test@example.com",
  inoutPhone: "0912345678", inoutRole: "warehouse_staff" });
await press(staff, "subSearch", { inName: "Getter Updated", inRole: "warehouse_staff" });
const lock = await press(staff, "subLock", { outsubStaffList__sel: "0" });
staff = await press(lock, "subConfirm");
assert.equal(con.prepare("SELECT status FROM tblUser WHERE username = 'getter.test'").get()!.status, "locked");
await press(staff, "subSearch", { inName: "Getter Updated", inRole: "warehouse_staff" });
await press(await press(staff, "subLock", { outsubStaffList__sel: "0" }), "subConfirm");
assert.equal(con.prepare("SELECT status FROM tblUser WHERE username = 'getter.test'").get()!.status, "active");

// Real View callback path: VNPay failure -> retry -> successful callback.
home = await login("an.nv", "an", "HomeView");
results = await press(home, "subSearch", { inKeyword: "iPhone" });
await press(await press(results, "outsubResultList:0"), "subAddToCart", { inQuantity: "1" });
checkout = await press(new CartView(), "subCheckout");
inspect(checkout);
const customerId = session.user!.getId();
const cartDAO = new CartDAO();
const cartBeforePayment = cartDAO.getCart(customerId)!;
assert.ok(cartBeforePayment.getItems().length > 0);
await act(checkout, [["inPaymentMethod", "vnpay"]], "subPay");
assert.equal(typeof navigator.current, "string");
assert.equal(cartDAO.getCart(customerId)!.getItems().length, cartBeforePayment.getItems().length,
  "redirecting to VNPay does not clear the cart");
const url = new URL(navigator.current as string);
function callback(success: boolean): Map<string, string> {
  const params = new Map([...url.searchParams].filter(([k]) => k !== "vnp_SecureHash"));
  params.set("vnp_ResponseCode", success ? "00" : "24");
  params.set("vnp_TransactionNo", "TEST-PRIVATE-CONTROLS");
  const query = new URLSearchParams([...params].sort(([a], [b]) => a < b ? -1 : 1)).toString();
  params.set("vnp_SecureHash", createHmac("sha512", process.env.VNP_HASH_SECRET!).update(query).digest("hex"));
  return params;
}
const failed = new PaymentResultView(callback(false));
inspect(failed);
assert.match(failed.getOutPaymentStatus().text, /không thành công/);
assert.equal(cartDAO.getCart(customerId)!.getItems().length, cartBeforePayment.getItems().length,
  "failed payment keeps the cart for the customer");
await act(failed, [], "subRetryPayment");
assert.equal(typeof navigator.current, "string");
session.user = null; // The callback must clear the order owner's cart even without the browser's session.
const success = new PaymentResultView(callback(true));
inspect(success);
assert.match(success.getOutPaymentStatus().text, /Đã thanh toán/);
assert.equal(cartDAO.getCart(customerId)!.getItems().length, 0, "successful callback clears the owner's cart");
const variantId = cartBeforePayment.getItems()[0].getVariant()!.getId();
cartDAO.addToCart(customerId, variantId, 1);
new PaymentResultView(callback(true));
assert.equal(cartDAO.getCart(customerId)!.getItems().length, 1, "replaying a successful callback must not clear a new cart");

// Image and semantic candidates retain their scope/rank when filters are applied and cleared.
const candidates = new ProductDAO().searchByKeyword("", {}).slice(0, 3).reverse();
assert.ok(candidates.length >= 2);
const imageResults = new SearchResultView("");
imageResults.show(candidates, "Image results");
const searchByKeyword = ProductDAO.prototype.searchByKeyword;
let daoFilters = 0;
ProductDAO.prototype.searchByKeyword = function (keyword, filter) {
  daoFilters++;
  assert.deepEqual(filter.candidateIds, candidates.map((p) => p.getId()));
  return searchByKeyword.call(this, keyword, filter);
};
try {
  await press(imageResults, "subFilter", { inBrand: "-1" });
  assert.equal(imageResults.getOutsubResultList().rows.length, 0);
  await press(imageResults, "subFilter", { inBrand: "", inSortBy: "" });
  assert.deepEqual(imageResults.getOutsubResultList().rows.map((p) => p.getId()), candidates.map((p) => p.getId()),
    "clearing a filter restores the complete original candidate set in relevance order");
  await press(imageResults, "subFilter", { inSortBy: "price_asc" });
  const prices = imageResults.getOutsubResultList().rows.map((p) => Math.min(...p.getVariants().map((v) => v.getPrice())));
  assert.deepEqual(prices, [...prices].sort((a, b) => a - b));
  assert.equal(daoFilters, 3, "every filter action goes through the designed DAO method");
} finally {
  ProductDAO.prototype.searchByKeyword = searchByKeyword;
}
assert.equal(seen.size, 23, "all 23 design Views traversed through the web adapter");
assert.deepEqual(con.prepare("PRAGMA foreign_key_check").all(), []);
console.log("View flows OK: all 23 Views; search, COD, VNPay retry, order processing, warehouse, staff CRUD, snapshots and getters");

// frontend.api.ApiClient: one typed function per endpoint of notes/api-contract-v4.md.
// Real API client (base '/api', Bearer token from localStorage).
import type {
  Cart, Category, ChatMessage, ChatReply, Checkout, HomeData, LoginResult, NewAddress, Order, OrderSummary,
  PaymentResult, PlaceOrderResult, Product, ProductDetail, ProductPage, ProductQuery, SearchResult,
  ShippingAddress, Staff, StaffInput, StockAdjust, StockRow, User, VoucherResult, PaymentMethod, Role, Notification,
} from "./types";

export const BASE = "/api";
const TOKEN_KEY = "nova.token";

export const tokenStore = {
  get(): string | null {
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
  },
  set(t: string) { try { localStorage.setItem(TOKEN_KEY, t); } catch { /* storage blocked */ } },
  clear() { try { localStorage.removeItem(TOKEN_KEY); } catch { /* storage blocked */ } },
};

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;
  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const UNAUTHORIZED_EVENT = "nova:unauthorized";

type Query = Record<string, string | number | undefined | null>;
export interface RequestOptions { method?: string; body?: unknown; query?: Query; form?: FormData }

function qs(query?: Query): string {
  if (!query) return "";
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== null && v !== "") p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : "";
}

async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  let body: BodyInit | undefined;
  if (opts.form) body = opts.form;
  else if (opts.body !== undefined) { headers["Content-Type"] = "application/json"; body = JSON.stringify(opts.body); }
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}${qs(opts.query)}`, { method: opts.method ?? "GET", headers, body });
  } catch {
    throw new ApiError(0, "NETWORK", "Không kết nối được tới máy chủ. Kiểm tra mạng rồi thử lại.");
  }
  if (res.status === 204) return undefined as T;
  let data: unknown = null;
  try { data = await res.json(); } catch { /* empty or non-JSON body */ }
  if (!res.ok) {
    const e = (data as { error?: { code?: string; message?: string; details?: unknown } } | null)?.error;
    if (res.status === 401 && path !== "/auth/login") window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    throw new ApiError(res.status, e?.code ?? `HTTP_${res.status}`, e?.message ?? defaultMessage(res.status), e?.details);
  }
  return data as T;
}

function defaultMessage(status: number): string {
  if (status === 401) return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  if (status === 403) return "Tài khoản của bạn không có quyền thực hiện thao tác này.";
  if (status === 404) return "Không tìm thấy dữ liệu yêu cầu.";
  if (status >= 500) return "Máy chủ gặp lỗi. Vui lòng thử lại sau.";
  return "Yêu cầu không hợp lệ.";
}

export function imageUrl(image: string | null | undefined): string | null {
  if (!image) return null;
  if (/^(https?:|data:|blob:)/.test(image)) return image;
  return image.startsWith("/") ? image : `/${image}`;
}

export const ApiClient = {
  // AuthController
  login: (username: string, password: string) =>
    request<LoginResult>("/auth/login", { method: "POST", body: { username, password } }),
  logout: () => request<void>("/auth/logout", { method: "POST" }),
  me: () => request<User>("/auth/me"),

  // ProductController
  listProducts: (q: ProductQuery) => request<ProductPage>("/products/", { query: { ...q } as Query }),
  searchByImage: (image: File) => {
    const form = new FormData();
    form.append("image", image);
    return request<SearchResult>("/products/search/image", { method: "POST", form });
  },
  searchByText: (q: string) => request<SearchResult>("/products/search/text", { query: { q } }),
  getProduct: (id: number) => request<ProductDetail>(`/products/${id}`),
  getHome: () => request<HomeData>("/products/home"),
  listCategories: () => request<Category[]>("/products/categories"),

  // NotificationController
  listNotifications: () => request<Notification[]>("/notifications"),

  // ChatbotController
  chat: (messages: ChatMessage[]) => request<ChatReply>("/chat/", { method: "POST", body: { messages } }),
  /** POST /chat/stream: product cards first, then the answer piece by piece (NDJSON lines). */
  chatStream: async (messages: ChatMessage[], on: { products: (p: Product[]) => void; delta: (t: string) => void }): Promise<void> => {
    let res: Response;
    try {
      res = await fetch(`${BASE}/chat/stream`, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/x-ndjson" }, body: JSON.stringify({ messages }) });
    } catch {
      throw new ApiError(0, "NETWORK", "Không kết nối được tới máy chủ. Kiểm tra mạng rồi thử lại.");
    }
    if (!res.ok || !res.body) throw new ApiError(res.status, `HTTP_${res.status}`, defaultMessage(res.status));
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (value) buf += dec.decode(value, { stream: true });
      let nl: number;
      while ((nl = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!line) continue;
        const ev = JSON.parse(line) as { type: string; products?: Product[]; text?: string };
        if (ev.type === "products") on.products(ev.products ?? []);
        else if (ev.type === "delta" && ev.text) on.delta(ev.text);
      }
      if (done) break;
    }
  },

  // CartController
  getCart: () => request<Cart>("/cart/"),
  addCartItem: (productId: number, quantity: number) =>
    request<Cart>("/cart/items", { method: "POST", body: { productId, quantity } }),
  updateCartItem: (itemId: number, quantity: number) =>
    request<Cart>(`/cart/items/${itemId}`, { method: "PATCH", body: { quantity } }),
  removeCartItem: (itemId: number) => request<Cart>(`/cart/items/${itemId}`, { method: "DELETE" }),

  // OrderController (Place Order)
  getCheckout: () => request<Checkout>("/orders/checkout"),
  listAddresses: () => request<ShippingAddress[]>("/orders/addresses"),
  addAddress: (a: NewAddress) => request<ShippingAddress>("/orders/addresses", { method: "POST", body: a }),
  applyVoucher: (code: string, subtotal: number) =>
    request<VoucherResult>("/orders/voucher", { method: "POST", body: { code, subtotal } }),
  placeOrder: (addressId: number, paymentMethod: PaymentMethod, voucherCode?: string) =>
    request<PlaceOrderResult>("/orders/", { method: "POST", body: { addressId, voucherCode: voucherCode || undefined, paymentMethod } }),
  listMyOrders: () => request<OrderSummary[]>("/orders/"),
  getMyOrder: (id: number) => request<Order>(`/orders/${id}`),
  cancelMyOrder: (id: number, reason: string) =>
    request<Order>(`/orders/${id}/cancel`, { method: "POST", body: { reason } }),

  // PaymentController
  getPaymentResult: (orderId: number) => request<PaymentResult>(`/payment/result/${orderId}`),
  retryPayment: (orderId: number) => request<{ paymentUrl: string }>(`/payment/${orderId}/retry`, { method: "POST" }),

  // OrderProcessingController (sales_staff)
  salesOrders: (status?: string, q?: string) => request<OrderSummary[]>("/sales/orders", { query: { status, q } }),
  salesOrder: (id: number) => request<Order>(`/sales/orders/${id}`),
  salesConfirm: (id: number) => request<Order>(`/sales/orders/${id}/confirm`, { method: "POST" }),
  salesCancel: (id: number, reason: string) =>
    request<Order>(`/sales/orders/${id}/cancel`, { method: "POST", body: { reason } }),

  // FulfilmentController (warehouse_staff)
  warehouseOrders: (stage: "to_prepare" | "packed" | "handed_over") => request<Order[]>("/warehouse/orders", { query: { stage } }),
  warehousePack: (id: number, weight: number) =>
    request<Order>(`/warehouse/orders/${id}/pack`, { method: "POST", body: { weight } }),
  warehouseHandover: (id: number) => request<Order>(`/warehouse/orders/${id}/handover`, { method: "POST" }),
  warehouseDelivered: (id: number) => request<Order>(`/warehouse/orders/${id}/delivered`, { method: "POST" }),
  warehouseStock: (q?: string) => request<StockRow[]>("/warehouse/stock", { query: { q } }),
  warehouseAdjustStock: (a: StockAdjust) => request<StockRow>("/warehouse/stock", { method: "POST", body: a }),

  // StaffController (administrator)
  listStaff: (q?: string, role?: Role | "") => request<Staff[]>("/admin/staff/", { query: { q, role } }),
  createStaff: (s: StaffInput) => request<Staff>("/admin/staff/", { method: "POST", body: s }),
  updateStaff: (id: number, s: Partial<StaffInput>) => request<Staff>(`/admin/staff/${id}`, { method: "PUT", body: s }),
  lockStaff: (id: number) => request<Staff>(`/admin/staff/${id}/lock`, { method: "POST" }),
  unlockStaff: (id: number) => request<Staff>(`/admin/staff/${id}/unlock`, { method: "POST" }),
};

export type { Product };

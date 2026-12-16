import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Alert, { type AlertColor } from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import { ApiClient, ApiError, UNAUTHORIZED_EVENT, tokenStore } from "../api/ApiClient";
import type { Cart, ChatMessage, Product, User } from "../api/types";
import { tokens } from "./theme";

/* ---------- toast ---------- */
interface ToastApi { show: (message: string, severity?: AlertColor) => void; error: (e: unknown) => void }
const ToastCtx = createContext<ToastApi>({ show: () => {}, error: () => {} });
export const useToast = () => useContext(ToastCtx);
export const errMsg = (e: unknown): string => (e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Đã xảy ra lỗi. Vui lòng thử lại.");

export function ToastProvider({ children }: { children: ReactNode }) {
  const [t, setT] = useState<{ message: string; severity: AlertColor; key: number } | null>(null);
  const [open, setOpen] = useState(false);
  const api = useMemo<ToastApi>(() => ({
    show: (message, severity = "success") => { setT({ message, severity, key: Date.now() }); setOpen(true); },
    error: (e) => { setT({ message: errMsg(e), severity: "error", key: Date.now() }); setOpen(true); },
  }), []);
  return (
    <ToastCtx.Provider value={api}>
      {children}
      <Snackbar open={open} autoHideDuration={4500} onClose={(_, r) => r !== "clickaway" && setOpen(false)} anchorOrigin={{ vertical: "bottom", horizontal: "left" }} key={t?.key}>
        <Alert severity={t?.severity ?? "success"} variant="filled" onClose={() => setOpen(false)} sx={{ bgcolor: t?.severity === "error" ? "error.main" : "primary.main", color: tokens.white }}>
          {t?.message}
        </Alert>
      </Snackbar>
    </ToastCtx.Provider>
  );
}

/* ---------- auth ---------- */
interface AuthApi { user: User | null; ready: boolean; login: (u: string, p: string) => Promise<User>; logout: () => Promise<void> }
const AuthCtx = createContext<AuthApi>({ user: null, ready: false, login: async () => { throw new Error("no auth"); }, logout: async () => {} });
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const loc = useRef(location);
  loc.current = location;

  useEffect(() => {
    let alive = true;
    if (!tokenStore.get()) { setReady(true); return; }
    ApiClient.me().then((u) => alive && setUser(u)).catch(() => tokenStore.clear()).finally(() => alive && setReady(true));
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    const onUnauthorized = () => {
      tokenStore.clear();
      setUser(null);
      const next = loc.current.pathname + loc.current.search;
      if (!loc.current.pathname.startsWith("/login")) navigate(`/login?next=${encodeURIComponent(next)}&expired=1`, { replace: true });
    };
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, [navigate]);

  const login = useCallback(async (u: string, p: string) => {
    const r = await ApiClient.login(u, p);
    tokenStore.set(r.token);
    setUser(r.user);
    return r.user;
  }, []);
  const logout = useCallback(async () => {
    try { await ApiClient.logout(); } catch { /* token may already be invalid */ }
    tokenStore.clear();
    setUser(null);
  }, []);
  const value = useMemo(() => ({ user, ready, login, logout }), [user, ready, login, logout]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

/* ---------- cart ---------- */
interface CartApi {
  cart: Cart | null; loading: boolean; refresh: () => Promise<void>;
  add: (product: Product, quantity?: number) => Promise<boolean>;
  update: (itemId: number, quantity: number) => Promise<void>;
  remove: (itemId: number) => Promise<void>;
  busy: Set<number>;
}
const CartCtx = createContext<CartApi | null>(null);
export const useCart = (): CartApi => {
  const c = useContext(CartCtx);
  if (!c) throw new Error("CartProvider missing");
  return c;
};

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState<Set<number>>(new Set());

  const isCustomer = user?.role === "customer";
  const refresh = useCallback(async () => {
    if (!isCustomer) { setCart(null); return; }
    setLoading(true);
    try { setCart(await ApiClient.getCart()); } catch (e) { toast.error(e); } finally { setLoading(false); }
  }, [isCustomer, toast]);
  useEffect(() => { void refresh(); }, [refresh]);

  const mark = (id: number, on: boolean) => setBusy((s) => { const n = new Set(s); if (on) n.add(id); else n.delete(id); return n; });

  const add = useCallback(async (product: Product, quantity = 1) => {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}&need=cart`);
      return false;
    }
    if (user.role !== "customer") { toast.show("Tài khoản nhân viên không dùng giỏ hàng. Hãy đăng nhập bằng tài khoản khách hàng.", "info"); return false; }
    mark(product.id, true);
    try {
      setCart(await ApiClient.addCartItem(product.id, quantity));
      toast.show(`Đã thêm "${product.name}" vào giỏ`);
      return true;
    } catch (e) { toast.error(e); return false; } finally { mark(product.id, false); }
  }, [user, navigate, location, toast]);

  const update = useCallback(async (itemId: number, quantity: number) => {
    mark(itemId, true);
    try { setCart(await ApiClient.updateCartItem(itemId, quantity)); } catch (e) { toast.error(e); } finally { mark(itemId, false); }
  }, [toast]);
  const remove = useCallback(async (itemId: number) => {
    mark(itemId, true);
    try { setCart(await ApiClient.removeCartItem(itemId)); } catch (e) { toast.error(e); } finally { mark(itemId, false); }
  }, []);

  const value = useMemo(() => ({ cart, loading, refresh, add, update, remove, busy }), [cart, loading, refresh, add, update, remove, busy]);
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

/* ---------- chat ---------- */
export interface ChatEntry extends ChatMessage { products?: Product[]; id: number }
interface ChatApi { messages: ChatEntry[]; sending: boolean; send: (text: string) => Promise<void>; open: boolean; setOpen: (o: boolean) => void; framedVisible: boolean; setFramedVisible: (v: boolean) => void }
const ChatCtx = createContext<ChatApi | null>(null);
export const useChat = (): ChatApi => {
  const c = useContext(ChatCtx);
  if (!c) throw new Error("ChatProvider missing");
  return c;
};

export function ChatProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [messages, setMessages] = useState<ChatEntry[]>([]);
  const [sending, setSending] = useState(false);
  const [open, setOpen] = useState(false);
  const [framedVisible, setFramedVisible] = useState(false);
  const ref = useRef(messages);
  ref.current = messages;

  const send = useCallback(async (text: string) => {
    const t = text.trim();
    if (!t) return;
    const user: ChatEntry = { id: Date.now(), role: "user", content: t };
    const history = [...ref.current, user];
    setMessages(history);
    setSending(true);
    const id = Date.now() + 1;
    const patch = (f: (e: ChatEntry) => ChatEntry) => setMessages((m) => m.map((e) => (e.id === id ? f(e) : e)));
    setMessages((m) => [...m, { id, role: "assistant", content: "" }]);
    try {
      await ApiClient.chatStream(history.map(({ role, content }) => ({ role, content })), {
        products: (products) => patch((e) => ({ ...e, products })),
        delta: (t) => patch((e) => ({ ...e, content: e.content + t })),
      });
    } catch (e) {
      toast.error(e);
      patch((x) => ({ ...x, content: x.content || "Mình chưa trả lời được lúc này. Bạn thử gửi lại sau ít phút nhé." }));
    } finally { setSending(false); }
  }, [toast]);

  const value = useMemo(() => ({ messages, sending, send, open, setOpen, framedVisible, setFramedVisible }), [messages, sending, send, open, framedVisible]);
  return <ChatCtx.Provider value={value}>{children}</ChatCtx.Provider>;
}

/* ---------- image-search hand-off (File cannot ride in a URL) ---------- */
let pendingImage: File | null = null;
export const imageSearch = {
  set(f: File | null) { pendingImage = f; },
  take(): File | null { return pendingImage; }, // non-destructive: StrictMode renders twice,
};

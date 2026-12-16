import type { OrderStatus, PaymentMethod, Role } from "../api/types";

export const genderLabel = (g?: string | null) => ({ male: "Nam", female: "Nữ", unisex: "Unisex", other: "Khác" } as Record<string, string>)[(g ?? "").toLowerCase()] ?? (g || "Chưa cập nhật");

export function vnd(n: number): string {
  const s = Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${s}₫`;
}

export function dateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
export function dateOnly(iso: string): string {
  return dateTime(iso).slice(0, 10);
}

export const statusLabel: Record<OrderStatus, string> = {
  pending_payment: "Chờ thanh toán",
  pending_confirmation: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  packed: "Đã đóng gói",
  handed_over: "Đang giao",
  delivered: "Đã giao",
  cancelled: "Đã huỷ",
};
export const statusOrder: OrderStatus[] = ["pending_payment", "pending_confirmation", "confirmed", "packed", "handed_over", "delivered", "cancelled"];
export const methodLabel: Record<PaymentMethod, string> = { cod: "Thanh toán khi nhận hàng (COD)", vnpay: "VNPay" };
export const roleLabel: Record<Role, string> = {
  customer: "Khách hàng",
  sales_staff: "Nhân viên bán hàng",
  warehouse_staff: "Nhân viên kho",
  administrator: "Quản trị viên",
};
export const canCancelOwn = (s: OrderStatus) => s === "pending_payment" || s === "pending_confirmation";

export function homeFor(role: Role): string {
  return role === "sales_staff" ? "/staff/sales" : role === "warehouse_staff" ? "/staff/warehouse" : role === "administrator" ? "/staff/admin" : "/";
}

export function similarityPct(s: number): number {
  return Math.round(s <= 1 ? s * 100 : s);
}

/** Cleaned short product name for tight spaces: cut at the first separator, keep the first few whole words. */
export function shortName(name: string, words = 7): string {
  const head = name.split(/\s[-–|:]\s|,|\(|\[/)[0].trim() || name;
  const parts = head.split(/\s+/);
  let out = parts.slice(0, words);
  while (out.length > 3 && /^(with|for|and|&|of|the|in|to|by|-|–)$/i.test(out[out.length - 1])) out = out.slice(0, -1);
  return out.join(" ").replace(/[\s,;:.\-–]+$/, "");
}

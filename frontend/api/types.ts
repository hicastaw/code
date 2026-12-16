// JSON shapes of notes/api-contract-v4.md (camelCase, money = integer VND).
export type ProductType = "book" | "electronics" | "clothes";
export type Role = "customer" | "sales_staff" | "warehouse_staff" | "administrator";

export interface Product {
  id: number;
  sku: string;
  name: string;
  type: ProductType;
  category: { id: number; name: string; shelf: ProductType };
  color: string | null;
  price: number;
  stockQuantity: number;
  available: number;
  image: string | null;
  rating: { average: number; count: number };
  facts: string[];
  similarity?: number;
}
export interface Review { rating: number; comment: string; createdAt: string; customerName: string }
export interface ProductDetail extends Product {
  description: string;
  reviews: Review[];
  author?: string; publisher?: string; isbn?: string; pageCount?: number;
  model?: string; storageGb?: number | null; connectivity?: string;
  size?: string; material?: string; gender?: string;
}
export interface Facets {
  categories: { id: number; name: string; count: number }[];
  priceRange: { min: number; max: number };
}
export interface ProductPage { items: Product[]; total: number; page: number; size: number; facets?: Facets }
export interface SearchResult { items: Product[]; query?: Record<string, unknown> }
export interface ProductQuery {
  q?: string; type?: ProductType; categoryId?: number;
  minPrice?: number; maxPrice?: number;
  sort?: "relevance" | "price_asc" | "price_desc" | "newest" | "rating" | "bestseller"; page?: number; size?: number;
}
export interface HomeData {
  featured: Product;
  shelves: { type: ProductType; title: string; items: Product[] }[];
  bestSellers: Product[];
  newArrivals: Product[];
}
export interface Category { id: number; name: string; type: ProductType; count: number; image?: string | null }

export interface Notification { id: string; title: string; body: string; status: string; at: string; link: string }

export interface User {
  id: number; username: string; fullName: string; role: Role;
  // customer profile (assumed to ride on the user object; contract change 17/11)
  email?: string; phone?: string; dateOfBirth?: string | null; gender?: string | null; avatar?: string | null;
}
export interface LoginResult { token: string; user: User }

export interface ChatMessage { role: "user" | "assistant"; content: string }
export interface ChatReply { reply: string; products: Product[] }

export interface CartItem { id: number; product: Product; quantity: number; subtotal: number }
export interface Cart { id: number; items: CartItem[]; itemCount: number; subtotal: number }

export interface ShippingAddress { id: number; recipientName: string; phone: string; address: string; isDefault: boolean }
export interface NewAddress { recipientName: string; phone: string; address: string; isDefault: boolean }
export type PaymentMethod = "cod" | "vnpay";
export interface Checkout { cart: Cart; addresses: ShippingAddress[]; defaultAddressId: number | null; paymentMethods: PaymentMethod[] }
export interface VoucherResult { voucher: { code: string; discountValue: number; minOrderValue: number }; discount: number }

export type OrderStatus =
  | "pending_payment" | "pending_confirmation" | "confirmed" | "packed" | "handed_over" | "delivered" | "cancelled";
export interface OrderItem { product: Product; quantity: number; unitPrice: number; subtotal: number }
export interface OrderHistory { fromStatus: OrderStatus | null; toStatus: OrderStatus; note: string | null; changedAt: string; changedBy: string | null }
export interface Payment { type: string; amount: number; transactionId: string | null; status: string; createdAt: string }
export interface Shipment { trackingCode: string; status: string; weight?: number | null; carrier?: string }
export interface OrderSummary {
  id: number; orderCode: string; orderDate: string; status: OrderStatus; paymentMethod: PaymentMethod;
  subtotal: number; discount: number; total: number; recipientName: string; phone: string; address: string;
}
export interface Order extends OrderSummary {
  items: OrderItem[]; histories: OrderHistory[]; payments: Payment[]; shipment: Shipment | null;
}
export interface PlaceOrderResult { order: Order; paymentUrl?: string | null }
export interface PaymentResult { order: Order; payment: Payment | null; success: boolean }

export interface StockRow { product: Product; stockQuantity: number; reservedQuantity: number; available: number }
export interface StockAdjust { productId: number; type: "receipt" | "issue" | "adjustment"; quantity: number; reason: string }

export interface Staff { id: number; employeeCode: string; hireDate: string; username: string; fullName: string; email: string; phone: string; role: Role; status: "active" | "locked" }
export interface StaffInput { employeeCode: string; hireDate: string; username: string; fullName: string; email: string; phone: string; role: Role; password?: string }

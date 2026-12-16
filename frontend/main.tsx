import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/be-vietnam-pro/800.css";
import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Outlet, Route, Routes, useLocation } from "react-router-dom";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { AuthProvider, CartProvider, ChatProvider, ToastProvider } from "./lib/state";
import { theme } from "./lib/theme";
import { ShopLayout, StaffLayout, RequireAuth } from "./lib/Layouts";
import Account from "./lib/Account";
import { NotFoundPage, ForbiddenPage } from "./lib/Errors";
import Home from "./views/HomeView";
import Search from "./views/SearchResultView";
import ProductDetail from "./views/ProductDetailView";
import Cart from "./views/CartView";
import Login from "./views/LoginView";
import Checkout from "./views/CheckoutView";
import PaymentResult from "./views/PaymentResultView";
import { MyOrders } from "./views/OrderListView";
import OrderDetail from "./views/OrderDetailView";
import { SalesOrders } from "./views/SalesHomeView";
import SalesOrderDetail from "./views/SalesOrderDetailView";
import { WarehouseOrders } from "./views/PrepareListView";
import WarehouseStock from "./views/StockView";
import AdminStaff from "./views/StaffListView";

function ScrollTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => { if (!hash) window.scrollTo({ top: 0 }); }, [pathname, hash]);
  return null;
}

const customer = (el: React.ReactNode) => <RequireAuth roles={["customer"]}>{el}</RequireAuth>;

function AppRoutes() {
  return (
    <>
      <ScrollTop />
      <Routes>
        <Route element={<ShopLayout />}>
          <Route index element={<Home />} />
          <Route path="search" element={<Search />} />
          <Route path="products/:id" element={<ProductDetail />} />
          <Route path="login" element={<Login />} />
          <Route path="cart" element={customer(<Cart />)} />
          <Route path="checkout" element={customer(<Checkout />)} />
          <Route path="payment-result" element={customer(<PaymentResult />)} />
          <Route path="orders" element={customer(<MyOrders />)} />
          <Route path="orders/:id" element={customer(<OrderDetail />)} />
          <Route path="account" element={customer(<Account />)} />
          <Route path="403" element={<ForbiddenPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route path="staff" element={<RequireAuth roles={["sales_staff", "warehouse_staff", "administrator"]}><StaffLayout /></RequireAuth>}>
          <Route path="sales" element={<RequireAuth roles={["sales_staff"]}><Outlet /></RequireAuth>}>
            <Route index element={<SalesOrders />} />
            <Route path="orders/:id" element={<SalesOrderDetail />} />
          </Route>
          <Route path="warehouse" element={<RequireAuth roles={["warehouse_staff"]}><Outlet /></RequireAuth>}>
            <Route index element={<WarehouseOrders />} />
            <Route path="stock" element={<WarehouseStock />} />
          </Route>
          <Route path="admin" element={<RequireAuth roles={["administrator"]}><Outlet /></RequireAuth>}>
            <Route index element={<AdminStaff />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <ToastProvider>
          <AuthProvider>
            <CartProvider>
              <ChatProvider>
                <AppRoutes />
              </ChatProvider>
            </CartProvider>
          </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
);

import { useEffect, useRef, useState } from "react";
import { Link as RouterLink, NavLink, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import { keyframes } from "@mui/material/styles";
import PersonOutline from "@mui/icons-material/PersonOutlineOutlined";
import MenuIcon from "@mui/icons-material/Menu";
import Inventory from "@mui/icons-material/Inventory2Outlined";
import Receipt from "@mui/icons-material/ReceiptLongOutlined";
import Warehouse from "@mui/icons-material/WarehouseOutlined";
import Groups from "@mui/icons-material/GroupsOutlined";
import Logout from "@mui/icons-material/Logout";
import { useAuth, useCart } from "./state";
import { tokens } from "./theme";
import { homeFor, roleLabel, vnd } from "./format";
import type { ProductType, Role } from "../api/types";
import { CategoryMenu, ShelfIcon } from "./Catalog";
import { NotificationBell } from "../views/NotificationView";
import SearchBar from "../views/ImageSearchView";
import { ChatLauncher } from "../views/ChatbotView";
import { Container, gutter } from "./kit";
import { ForbiddenPage } from "./Errors";

export function Wordmark({ to = "/", size = 30 }: { to?: string; size?: number }) {
  return (
    <Box component={RouterLink} to={to} aria-label="Nova, về trang chủ" sx={{ fontWeight: 800, fontSize: size, letterSpacing: "-0.04em", lineHeight: 1, textDecoration: "none", color: tokens.ink, flex: "none" }}>
      nova<Box component="span" sx={{ color: tokens.electronics }}>.</Box>
    </Box>
  );
}

// The bag fills: a short blue fill rises and the bag bumps whenever the item count grows.
const bagBump = keyframes`0% { transform: scale(1); } 35% { transform: scale(1.22); } 100% { transform: scale(1); }`;
const bagFill = keyframes`0% { transform: scaleY(0); opacity: 1; } 70% { transform: scaleY(1); opacity: 1; } 100% { transform: scaleY(1); opacity: 0; }`;

function CartButton() {
  const { cart } = useCart();
  const { user } = useAuth();
  const n = user?.role === "customer" ? cart?.itemCount ?? 0 : 0;
  const total = user?.role === "customer" ? cart?.subtotal ?? 0 : 0;
  const prev = useRef<number | null>(null);
  const [bump, setBump] = useState(0);
  useEffect(() => {
    if (prev.current !== null && n > prev.current) setBump((b) => b + 1);
    prev.current = n;
  }, [n]);
  return (
    <Box component={RouterLink} to="/cart" aria-label={`Giỏ hàng, ${n} món, ${vnd(total)}`}
      sx={{ display: "flex", alignItems: "center", gap: 1.25, textDecoration: "none", color: "inherit", flex: "none", borderRadius: "6px", p: 0.5, transition: "transform 120ms cubic-bezier(.16,1,.3,1)", "&:active": { transform: "scale(.96)" } }}>
      <Box aria-hidden key={bump} sx={{ width: 28, height: 30, background: tokens.ink, borderRadius: "3px", position: "relative", mt: "6px", color: tokens.white, font: '700 12px/30px "Be Vietnam Pro"', textAlign: "center",
        animation: bump ? `${bagBump} 520ms cubic-bezier(.16,1,.3,1)` : "none",
        "&::before": { content: '""', position: "absolute", left: 7, top: -8, width: 14, height: 12, border: `2.5px solid ${tokens.ink}`, borderBottom: 0, borderRadius: "6px 6px 0 0" } }}>
        {bump > 0 && <Box component="span" sx={{ position: "absolute", inset: 0, borderRadius: "3px", background: tokens.electronics, transformOrigin: "bottom", animation: `${bagFill} 900ms cubic-bezier(.16,1,.3,1) forwards`, "@media (prefers-reduced-motion: reduce)": { animation: "none", opacity: 0 } }} />}
        <span className="num" style={{ position: "relative" }}>{n}</span>
      </Box>
      <Box sx={{ display: { xs: "none", sm: "block" } }}>
        <Typography component="strong" sx={{ display: "block", fontSize: 13, lineHeight: 1.2, fontWeight: 700 }}>Giỏ hàng</Typography>
        <Typography component="small" className="num" sx={{ display: "block", fontSize: 12, color: tokens.muted, lineHeight: 1.2 }}>{n} món · {vnd(total)}</Typography>
      </Box>
    </Box>
  );
}

function Account() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  if (!user) {
    return (
      <>
        <Button component={RouterLink} to="/login" variant="outlined" color="primary" sx={{ minHeight: 40, display: { xs: "none", sm: "inline-flex" } }}>Đăng nhập</Button>
        <IconButton component={RouterLink} to="/login" aria-label="Đăng nhập" sx={{ display: { xs: "inline-flex", sm: "none" }, border: `1.5px solid ${tokens.ink}` }}><PersonOutline /></IconButton>
      </>
    );
  }
  return (
    <>
      <Button variant="outlined" color="primary" onClick={(e) => setAnchor(e.currentTarget)} startIcon={<PersonOutline />} aria-haspopup="menu" sx={{ minHeight: 40, maxWidth: 200 }}>
        <Box component="span" sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: { xs: "none", sm: "inline" } }}>{user.fullName}</Box>
      </Button>
      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
        <Box sx={{ px: 2, py: 1 }}>
          <Typography sx={{ fontWeight: 700 }}>{user.fullName}</Typography>
          <Typography variant="caption" color="text.secondary">{roleLabel[user.role]}</Typography>
        </Box>
        {user.role === "customer"
          ? [<MenuItem key="a" onClick={() => { setAnchor(null); navigate("/account"); }}>Tài khoản của tôi</MenuItem>, <MenuItem key="o" onClick={() => { setAnchor(null); navigate("/orders"); }}>Đơn hàng của tôi</MenuItem>]
          : <MenuItem onClick={() => { setAnchor(null); navigate(homeFor(user.role)); }}>Vào trang nhân viên</MenuItem>}
        <MenuItem onClick={async () => { setAnchor(null); await logout(); navigate("/"); }}>Đăng xuất</MenuItem>
      </Menu>
    </>
  );
}

const shelves: { label: string; to: string; type?: ProductType; match?: (s: URLSearchParams, path: string) => boolean }[] = [
  { label: "Tất cả", to: "/search", match: (s, p) => p === "/search" && !s.get("type") && !s.get("mode") },
  { label: "Sách", to: "/search?type=book", type: "book", match: (s) => s.get("type") === "book" },
  { label: "Điện tử", to: "/search?type=electronics", type: "electronics", match: (s) => s.get("type") === "electronics" },
  { label: "Quần áo", to: "/search?type=clothes", type: "clothes", match: (s) => s.get("type") === "clothes" },
  { label: "Bán chạy", to: "/#ban-chay" },
  { label: "Mới về", to: "/#moi-ve" },
];

function ShelfNav() {
  const loc = useLocation();
  const s = new URLSearchParams(loc.search);
  return (
    <Box component="nav" aria-label="Các kệ hàng" sx={{ borderBottom: { xs: `1px solid ${tokens.hairline}`, md: 0 } }}>
      <Container sx={{ display: "flex", alignItems: "center", gap: { xs: 2.5, md: 4 }, height: 40, overflowX: "auto", scrollbarWidth: "none", "&::-webkit-scrollbar": { display: "none" } }}>
        <CategoryMenu />
        {shelves.map((x) => {
          const active = x.match?.(s, loc.pathname) ?? false;
          return (
            <Box key={x.label} component={RouterLink} to={x.to} aria-current={active ? "page" : undefined}
              sx={{ display: "flex", alignItems: "center", gap: 1, fontWeight: 600, fontSize: 14, textDecoration: "none", whiteSpace: "nowrap", height: 40, borderBottom: `2px solid ${active ? tokens.ink : "transparent"}`, boxSizing: "border-box", color: active ? tokens.ink : tokens.ink, "&:hover": { color: tokens.ink } }}>
              {x.type && <ShelfIcon type={x.type} size={18} />}
              {x.label}
            </Box>
          );
        })}
      </Container>
    </Box>
  );
}

export function ShopLayout() {
  return (
    <Box sx={{ minHeight: "100dvh", display: "flex", flexDirection: "column", background: tokens.white }}>
      <Box component="a" href="#main" sx={{ position: "absolute", left: -9999, "&:focus": { left: 16, top: 8, zIndex: 2000, background: tokens.ink, color: tokens.white, px: 2, py: 1, borderRadius: "6px" } }}>Bỏ qua tới nội dung</Box>
      <Box component="header" sx={{ position: { xs: "static", md: "sticky" }, top: 0, zIndex: 1100, background: tokens.white, borderBottom: { md: `1px solid ${tokens.hairline}` } }}>
        <Container sx={{ display: "flex", alignItems: { xs: "flex-start", md: "center" }, flexWrap: "wrap", columnGap: { xs: 2, md: 4 }, rowGap: 1, py: { xs: 1.25, md: 0 }, minHeight: { md: 64 } }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, order: 1, height: { xs: 40, md: "auto" }, width: { md: 96 } }}><Wordmark /></Box>
          <Box sx={{ order: { xs: 3, md: 2 }, flexBasis: { xs: "100%", md: "auto" }, flex: { md: 1 }, display: "flex" }}><SearchBar /></Box>
          <Box sx={{ order: { xs: 2, md: 3 }, ml: "auto", display: "flex", alignItems: "center", gap: { xs: 1.5, md: 3.5 }, height: { xs: 40, md: "auto" } }}>
            <NotificationBell />
            <CartButton />
            <Account />
          </Box>
        </Container>
        <ShelfNav />
      </Box>
      <Box component="main" id="main" sx={{ flex: 1, pb: { xs: 10, md: 8 } }}>
        <Outlet />
      </Box>
      <Box component="footer" sx={{ background: tokens.stone, mt: { xs: 0, md: 2 }, py: { xs: 4, md: 5 } }}>
        <Container sx={{ display: "flex", flexWrap: "wrap", gap: 3, alignItems: "flex-start" }}>
          <Wordmark size={26} />
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 640, flex: 1, minWidth: 260 }}>
            Nova là hệ thống thực hành của đồ án môn Phân tích thiết kế hệ thống thông tin (PTIT). Dữ liệu sản phẩm, ảnh, giá và đánh giá là mẫu nhỏ thu thập từ Tiki.vn cho mục đích học tập; tên người đánh giá đã được ẩn danh. VNPay và GHN chạy ở chế độ thử nghiệm.
          </Typography>
        </Container>
      </Box>
      <ChatLauncher />
    </Box>
  );
}

/* ---------- guards ---------- */
export function RequireAuth({ roles, children }: { roles?: Role[]; children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const loc = useLocation();
  if (!ready) return <Container sx={{ py: 6 }}><Skeleton variant="rectangular" height={240} sx={{ borderRadius: "6px" }} /></Container>;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />;
  if (roles && !roles.includes(user.role)) return <ForbiddenPage />;
  return <>{children}</>;
}

/* ---------- staff office shell ---------- */
const nav: Record<Exclude<Role, "customer">, { label: string; to: string; icon: React.ReactNode }[]> = {
  sales_staff: [{ label: "Đơn hàng", to: "/staff/sales", icon: <Receipt /> }],
  warehouse_staff: [
    { label: "Chuẩn bị hàng", to: "/staff/warehouse", icon: <Inventory /> },
    { label: "Tồn kho", to: "/staff/warehouse/stock", icon: <Warehouse /> },
  ],
  administrator: [{ label: "Nhân viên", to: "/staff/admin", icon: <Groups /> }],
};

export function StaffLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  if (!user || user.role === "customer") return <ForbiddenPage />;
  const items = nav[user.role];
  const list = (
    <List sx={{ p: 1.5 }} component="nav" aria-label="Menu nhân viên">
      {items.map((i) => (
        <ListItemButton key={i.to} component={NavLink} to={i.to} end onClick={() => setOpen(false)}
          sx={{ borderRadius: "6px", mb: 0.5, "&.active": { background: tokens.ink, color: tokens.white, "& .MuiListItemIcon-root": { color: tokens.white } } }}>
          <ListItemIcon sx={{ minWidth: 36, color: "inherit" }}>{i.icon}</ListItemIcon>
          <ListItemText primary={i.label} slotProps={{ primary: { sx: { fontWeight: 600, fontSize: 14 } } }} />
        </ListItemButton>
      ))}
    </List>
  );
  return (
    <Box sx={{ minHeight: "100dvh", display: "flex", flexDirection: "column", background: tokens.white }}>
      <Box component="header" sx={{ height: 56, display: "flex", alignItems: "center", gap: 2, px: gutter, borderBottom: `1px solid ${tokens.hairline}`, position: "sticky", top: 0, zIndex: 1100, background: tokens.white }}>
        <IconButton onClick={() => setOpen(true)} aria-label="Mở menu" sx={{ display: { md: "none" } }}><MenuIcon /></IconButton>
        <Wordmark to={homeFor(user.role)} size={26} />
        <Typography sx={{ fontWeight: 600, color: tokens.muted, display: { xs: "none", sm: "block" } }}>{roleLabel[user.role]}</Typography>
        <Box sx={{ ml: "auto", display: "flex", alignItems: "center", gap: 1.5 }}>
          <NotificationBell />
          <Typography sx={{ fontWeight: 600, display: { xs: "none", sm: "block" } }}>{user.fullName}</Typography>
          <Button size="small" variant="outlined" color="primary" startIcon={<Logout fontSize="small" />} onClick={async () => { await logout(); navigate("/login"); }}>Đăng xuất</Button>
        </Box>
      </Box>
      <Box sx={{ flex: 1, display: "flex", minHeight: 0 }}>
        <Box sx={{ display: { xs: "none", md: "block" }, width: 232, flex: "none", borderRight: `1px solid ${tokens.hairline}`, background: tokens.stone }}>{list}</Box>
        <Drawer open={open} onClose={() => setOpen(false)} slotProps={{ paper: { sx: { width: 248, background: tokens.stone } } }}>{list}</Drawer>
        <Box component="main" sx={{ flex: 1, minWidth: 0, p: { xs: 2, md: 3.5 } }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}

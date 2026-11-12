// Page layouts (design note D3), not view classes: the shop header search uses HomeView, the cart button opens
// CartView, and the office side menu repeats the buttons of the role's home view.
import { useState, type ReactNode } from "react";
import {
  Alert, AppBar, Avatar, Box, Breadcrumbs, ButtonBase, Container, Fab, IconButton, InputBase, LinearProgress, Link, List,
  ListItemButton, ListItemIcon, ListItemText, Paper, Snackbar, Stack, Toolbar, Tooltip, Typography,
} from "@mui/material";
import { useNova } from "./nova";
import { ROLE, T } from "./kit";
import { C, mono, pop, SHOT } from "./theme";
import { Icon, type IconName } from "./icons";

export function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Stack
      direction="row" spacing={0} onClick={onClick} role={onClick ? "link" : undefined} tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? "Nova, về trang chủ" : undefined} onKeyDown={(e) => onClick && e.key === "Enter" && onClick()}
      sx={{ alignItems: "center", cursor: onClick ? "pointer" : "default", userSelect: "none" }}
    >
      <Typography sx={{ fontSize: 28, fontWeight: 700, letterSpacing: "-0.04em", color: C.ink, lineHeight: 1 }}>nova</Typography>
      <Box sx={{ width: 10, height: 10, bgcolor: C.cobalt, alignSelf: "flex-end", mb: "4px", ml: "2px !important" }} />
    </Stack>
  );
}

const initial = (name: unknown) => String(name ?? "N").trim().split(" ").pop()?.[0] ?? "N";

export function Progress() {
  const { busy } = useNova();
  return busy ? <LinearProgress sx={{ position: "fixed", insetInline: 0, top: 0, height: 3, zIndex: 2000 }} /> : null;
}

/** Views whose form shows the error itself (FormError). */
const INLINE_ERRORS = new Set(["LoginView", "AddAddressView", "CheckoutView", "AddStaffView", "EditStaffView", "PackingView", "CancelOrderView"]);

/** Error of the last action on the other views. */
export function Flash() {
  const { snap } = useNova();
  if (INLINE_ERRORS.has(snap.view)) return null;
  const [hidden, setHidden] = useState("");
  const key = `${snap.seq}:${snap.flash}`;
  return (
    <Snackbar open={Boolean(snap.flash) && hidden !== key} anchorOrigin={{ vertical: "top", horizontal: "center" }} onClose={(_, why) => why !== "clickaway" && setHidden(key)}>
      <Alert severity="error" variant="outlined" onClose={() => setHidden(key)} sx={{ bgcolor: C.white, borderColor: C.errLine, boxShadow: pop, width: "min(560px, calc(100vw - 32px))", fontSize: 14 }}>
        {snap.flash}
      </Alert>
    </Snackbar>
  );
}

export function MapToggle() {
  const { map, setMap } = useNova();
  if (SHOT && !map) return null;
  return (
    <Fab variant="extended" size="medium" onClick={() => setMap(!map)}
      sx={{ position: "fixed", right: 16, bottom: 16, zIndex: 1300, bgcolor: C.ink, color: C.white, textTransform: "none", fontWeight: 500, fontSize: 13, "&:hover": { bgcolor: C.black } }}>
      <Box component="span" sx={{ width: 10, height: 10, borderRadius: "50%", mr: 1, bgcolor: map ? C.cobalt : C.mut, transition: "background-color .25s" }} />
      Ánh xạ thiết kế
    </Fab>
  );
}

/** "Trang chủ" and "Giỏ hàng" navigate; the last crumb is the current page. */
const CRUMB_TO: Record<string, string> = { "Trang chủ": "home", "Giỏ hàng": "cart" };

function Crumb({ items }: { items: string[] }) {
  const { nav } = useNova();
  return (
    <Breadcrumbs separator="›" aria-label="Vị trí" sx={{ py: 2, fontSize: 14, color: "text.secondary" }}>
      {items.map((t, i) => {
        const last = i === items.length - 1;
        const to = CRUMB_TO[t];
        if (!last && to) {
          return <Link key={i} component="button" underline="hover" color="inherit" onClick={() => nav(to)} sx={{ fontSize: 14 }}>{t}</Link>;
        }
        return (
          <Typography key={i} noWrap title={t} aria-current={last ? "page" : undefined}
            sx={{ fontSize: 14, maxWidth: { xs: 200, md: 420 }, fontWeight: last ? 700 : 400, color: last ? "text.primary" : "inherit" }}>{t}</Typography>
        );
      })}
    </Breadcrumbs>
  );
}

function BackLink() {
  const { snap, nav } = useNova();
  if (!snap.canBack) return <Box sx={{ height: 16 }} />;
  return (
    <Link component="button" underline="none" onClick={() => nav("back")}
      sx={{ pt: 2, pb: 1, fontSize: 14, fontWeight: 500, color: "text.secondary", transition: "color .2s, transform .2s", "&:hover": { color: "text.primary", transform: "translateX(-2px)" } }}>
      <Icon name="arrowLeft" size={16} sx={{ mr: 0.75 }} />Quay lại
    </Link>
  );
}

export function HeaderField({ children }: { children: ReactNode }) {
  return (
    <Paper
      elevation={0} role="search"
      sx={{
        order: { xs: 9, md: 0 }, width: { xs: "100%", md: "auto" }, flex: { md: 1 }, maxWidth: { md: 640 },
        display: "flex", alignItems: "center", gap: 0.5, pl: 1.5, pr: 0.5, height: 46, borderRadius: "6px", bgcolor: C.white,
        border: `2px solid ${C.ink} !important`, "&:focus-within": { boxShadow: `0 0 0 3px ${C.tintHover}` },
      }}
    >
      {children}
    </Paper>
  );
}

/** Header search of the layout (D3): types into HomeView.inKeyword and presses its search buttons. */
function HeaderSearch() {
  const { search } = useNova();
  const [q, setQ] = useState("");
  const go = () => { if (q.trim()) search(q.trim()); };
  return (
    <HeaderField>
      <Icon name="search" sx={{ color: C.mut }} />
      <InputBase
        value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()}
        placeholder="Bạn tìm gì hôm nay?" inputProps={{ "aria-label": "Tìm sản phẩm" }} sx={{ flex: 1, fontSize: 15 }}
      />
      <T n="HomeView.inKeyword" />
      <Tooltip title="Tìm bằng giọng nói"><IconButton aria-label="Tìm bằng giọng nói" onClick={() => search("", "subSearchByVoice")} sx={{ color: C.inkSoft }}><Icon name="mic" /></IconButton></Tooltip>
      <Tooltip title="Tìm bằng hình ảnh"><IconButton aria-label="Tìm bằng hình ảnh" onClick={() => search("", "subSearchByImage")} sx={{ color: C.inkSoft }}><Icon name="camera" /></IconButton></Tooltip>
      <ButtonBase onClick={go} sx={{ height: 34, px: 2, borderRadius: "4px", bgcolor: C.ink, color: C.white, fontWeight: 600, fontSize: 14, "&:hover": { bgcolor: C.black } }}>Tìm</ButtonBase>
    </HeaderField>
  );
}

/** Category row of the layout: a click searches the category through HomeView (D3). */
const CATEGORIES = ["Điện thoại", "Laptop", "Máy tính bảng", "Tai nghe", "Loa", "Đồng hồ thông minh", "Máy ảnh", "Bàn phím", "Chuột", "Sạc dự phòng"];

function CategoryBar() {
  const { search } = useNova();
  return (
    <Box component="nav" aria-label="Danh mục" sx={{ bgcolor: C.white, borderBottom: `1px solid ${C.line}`, display: { xs: "none", md: "block" } }}>
      <Container maxWidth="lg" sx={{ display: "flex", justifyContent: "space-between" }}>
        {CATEGORIES.map((name) => (
          <ButtonBase key={name} onClick={() => search(name)}
            sx={{ px: 1, py: 1.25, fontSize: 14, fontWeight: 500, color: C.ink, borderRadius: "4px", "&:hover": { color: C.cobalt } }}>
            {name}
          </ButtonBase>
        ))}
      </Container>
    </Box>
  );
}

export function ShopShell({ children, crumb, search = true, bare = false, searchSlot }: { children: ReactNode; crumb?: string[]; search?: boolean; bare?: boolean; searchSlot?: ReactNode }) {
  const { snap, nav } = useNova();
  const user = snap.user;
  return (
    <Box sx={{ minHeight: "100vh", bgcolor: C.white }}>
      <AppBar position="sticky" elevation={0} color="inherit" sx={{ bgcolor: C.white, color: C.ink }}>
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ flexWrap: { xs: "wrap", md: "nowrap" }, columnGap: 2.5, rowGap: 1.25, py: { xs: 1.25, md: 0 }, minHeight: { md: 68 } }}>
            <Logo onClick={() => nav("home")} />
            {searchSlot ?? (search && <HeaderSearch />)}
            <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", ml: "auto" }}>
              <ButtonBase onClick={() => nav("cart")} aria-label="Giỏ hàng"
                sx={{ gap: 1, px: 1.5, height: 44, borderRadius: 1.5, fontSize: 14, fontWeight: 500, "&:hover": { bgcolor: C.soft } }}>
                <Icon name="bag" size={22} />Giỏ hàng
              </ButtonBase>
              {user && (
                <Stack direction="row" spacing={1} title={String(user.fullName ?? "")}
                  sx={{ alignItems: "center", display: { xs: "none", sm: "flex" }, px: 1.5, height: 44, borderRadius: 1.5 }}>
                  <Avatar sx={{ width: 30, height: 30, bgcolor: C.ink, color: C.white, fontWeight: 600, fontSize: 14 }}>{initial(user.fullName)}</Avatar>
                  <Typography sx={{ fontSize: 14, fontWeight: 500, display: { xs: "none", lg: "block" } }}>{user.fullName}</Typography>
                </Stack>
              )}
              <Tooltip title="Đăng xuất"><IconButton aria-label="Đăng xuất" onClick={() => nav("logout")} sx={{ color: C.ink, "&:hover": { bgcolor: C.soft } }}><Icon name="logout" /></IconButton></Tooltip>
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>
      <CategoryBar />
      <Container maxWidth="lg" component="main" sx={{ pb: 4 }}>
        {crumb ? <Crumb items={crumb} /> : bare ? <Box sx={{ height: 12 }} /> : <BackLink />}
        {children}
      </Container>
      <Box component="footer" sx={{ mt: 6, bgcolor: C.white, borderTop: `1px solid ${C.line}`, fontSize: 14 }}>
        <Container maxWidth="lg" sx={{ display: "grid", gap: 3, py: 4, gridTemplateColumns: { sm: "1fr 1fr", lg: "1.4fr 1fr 1fr 1fr" } }}>
          <Box><Logo /><Typography sx={{ mt: 1.25, maxWidth: 320, fontSize: 14, color: "text.secondary" }}>Bán lẻ thiết bị điện tử chính hãng. Một kho tại Hà Nội, giao hàng toàn quốc.</Typography></Box>
          {[["Mua sắm", ["Tìm bằng từ khóa, giọng nói, hình ảnh", "Theo dõi đơn hàng"]],
            ["Thanh toán", ["VNPay: thẻ ATM, Visa, QR", "Tiền mặt khi nhận hàng"]],
            ["Vận chuyển", ["Giao Hàng Nhanh (GHN)", "Theo dõi bằng mã vận đơn"]]].map(([h, ls]) => (
            <Box key={h as string}>
              <Typography sx={{ fontWeight: 700, mb: 1 }}>{h as string}</Typography>
              {(ls as string[]).map((l) => <Typography key={l} sx={{ fontSize: 14, lineHeight: 1.9, color: "text.secondary" }}>{l}</Typography>)}
            </Box>
          ))}
        </Container>
        <Box sx={{ bgcolor: C.paper, borderTop: `1px solid ${C.line}` }}>
          <Typography sx={{ py: 1.5, textAlign: "center", fontSize: 12, color: "text.secondary" }}>
            Lớp giao diện: <Typography component="code" sx={{ fontFamily: mono, fontSize: 12 }}>{snap.view}</Typography>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

const MENU: Record<string, { to: string; label: string; attr: string; icon: IconName; views: string[] }[]> = {
  sales_staff: [{ to: "orders", label: "Quản lý đơn hàng", attr: "subManageOrders", icon: "clipboard", views: ["OrderListView", "OrderDetailView", "CancelOrderView"] }],
  warehouse_staff: [
    { to: "prepare", label: "Chuẩn bị đơn", attr: "subPrepareOrders", icon: "box", views: ["PrepareListView", "PackingView"] },
    { to: "handover", label: "Bàn giao vận chuyển", attr: "subHandOver", icon: "truck", views: ["HandoverView"] },
  ],
  administrator: [{ to: "staff", label: "Quản lý nhân viên", attr: "subManageStaff", icon: "users", views: ["StaffListView", "AddStaffView", "EditStaffView", "LockStaffView"] }],
};

const sideIcon = { minWidth: 32, color: "inherit" };

const sideItem = {
  borderRadius: 1.5, mb: 0.5, color: C.inkSoft, transition: "background-color .15s, color .15s",
  "&:hover": { bgcolor: C.soft },
  "&.Mui-selected, &.Mui-selected:hover": { bgcolor: C.tint, color: C.cobalt, "& .MuiListItemText-primary": { fontWeight: 700 } },
  "& .MuiListItemText-primary": { fontWeight: 500, fontSize: 14 },
};

export function OfficeShell({ children, crumb }: { children: ReactNode; crumb?: string[] }) {
  const { snap, nav } = useNova();
  const u = snap.user ?? {};
  const items = MENU[u.role as string] ?? [];
  return (
    <Box sx={{ minHeight: "100vh", bgcolor: C.white }}>
      <AppBar position="sticky" elevation={0} color="inherit" sx={{ bgcolor: C.white, color: C.ink }}>
        <Toolbar sx={{ minHeight: { xs: 60, md: 68 }, gap: 2 }}>
          <Logo onClick={() => nav("home")} />
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", ml: "auto" }}>
            <Avatar sx={{ width: 32, height: 32, bgcolor: C.ink, color: C.white, fontWeight: 600, fontSize: 14 }}>{initial(u.fullName)}</Avatar>
            <Box sx={{ display: { xs: "none", sm: "block" } }}>
              <Typography sx={{ fontWeight: 600, fontSize: 14, lineHeight: 1.3 }}>{u.fullName}</Typography>
              <Typography sx={{ fontSize: 12, color: C.mut, lineHeight: 1.3 }}>{ROLE[u.role] ?? ""}</Typography>
            </Box>
            <Tooltip title="Đăng xuất"><IconButton aria-label="Đăng xuất" onClick={() => nav("logout")} sx={{ color: C.ink, "&:hover": { bgcolor: C.soft } }}><Icon name="logout" /></IconButton></Tooltip>
          </Stack>
        </Toolbar>
      </AppBar>
      <Box sx={{ display: "flex", flexDirection: { xs: "column", lg: "row" } }}>
        <Box
          component="nav" aria-label="Chức năng"
          sx={{
            flexShrink: 0, bgcolor: C.white, borderRight: { lg: `1px solid ${C.line}` }, borderBottom: { xs: `1px solid ${C.line}`, lg: 0 }, px: 1.5, py: 2,
            boxShadow: { xs: `inset 0 4px 0 ${C.cobalt}`, lg: `inset 28px 0 0 ${C.cobalt}` }, pl: { lg: "40px" },
            position: { lg: "sticky" }, top: { lg: 68 }, height: { lg: "calc(100vh - 68px)" }, width: { lg: 264 },
          }}
        >
          <List disablePadding sx={{ display: "flex", flexDirection: { xs: "row", lg: "column" }, flexWrap: "wrap", gap: { xs: 0.5, lg: 0 } }}>
            <ListItemButton selected={/HomeView$/.test(snap.view)} onClick={() => nav("home")} sx={sideItem}>
              <ListItemIcon sx={sideIcon}><Icon name="home" /></ListItemIcon><ListItemText primary="Trang chủ" />
            </ListItemButton>
            {items.map((m) => (
              <ListItemButton key={m.to} data-attr={m.attr} selected={m.views.includes(snap.view)} onClick={() => nav(m.to)} sx={sideItem}>
                <ListItemIcon sx={sideIcon}><Icon name={m.icon} /></ListItemIcon><ListItemText primary={<>{m.label}<T n={m.attr} /></>} />
              </ListItemButton>
            ))}
          </List>
        </Box>
        <Box component="main" sx={{ flex: 1, minWidth: 0, px: { xs: 2, sm: 4 }, pb: 8 }}>
          {crumb ? <Crumb items={crumb} /> : /HomeView$/.test(snap.view) ? <Box sx={{ height: 24 }} /> : <BackLink />}
          {children}
          <Typography sx={{ mt: 6, textAlign: "center", fontSize: 12, color: C.mut }}>
            Lớp giao diện: <Typography component="code" sx={{ fontFamily: mono, fontSize: 12, bgcolor: C.soft, px: 0.75, py: 0.25, borderRadius: 1 }}>{snap.view}</Typography>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

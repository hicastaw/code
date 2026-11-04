// Page layouts (design note D3): the shop layout of the customer pages and the office layout of the staff pages.
// The layout is not a view class: its search box uses HomeView, its cart button opens CartView, and the side menu
// of the office repeats the buttons of the role's home view.
import { useState, type ReactNode } from "react";
import {
  Alert, AppBar, Avatar, Box, Breadcrumbs, Button, Container, Divider, Fab, IconButton, InputBase, LinearProgress, Link, List,
  ListItemButton, ListItemIcon, ListItemText, Paper, Snackbar, Stack, Toolbar, Tooltip, Typography,
} from "@mui/material";
import { useNova } from "./nova";
import { ROLE, T } from "./kit";
import { C, ease, mono, SHOT } from "./theme";
import { Icon, type IconName } from "./icons";

export function Logo({ light = false, onClick }: { light?: boolean; onClick?: () => void }) {
  return (
    <Stack
      direction="row" spacing={1.25} onClick={onClick} role={onClick ? "button" : undefined}
      sx={{ alignItems: "center", cursor: onClick ? "pointer" : "default", userSelect: "none", "&:hover .nova-mark": { transform: "rotate(-12deg)" } }}
    >
      <Avatar className="nova-mark" sx={{ width: 36, height: 36, fontSize: 17, fontWeight: 800, bgcolor: light ? C.lime : C.moss, color: light ? C.moss : C.lime, transition: `transform .35s ${ease}` }}>N</Avatar>
      <Typography sx={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.04em", color: light ? "#fff" : C.ink }}>NOVA.</Typography>
    </Stack>
  );
}

const initial = (name: unknown) => String(name ?? "N").trim().split(" ").pop()?.[0] ?? "N";

/** Top progress bar while the server handles a button. */
export function Progress() {
  const { busy } = useNova();
  return busy ? <LinearProgress sx={{ position: "fixed", insetInline: 0, top: 0, height: 3, zIndex: 2000 }} /> : null;
}

/** Error message of the last action (thrown by a handler of the view). */
export function Flash() {
  const { snap } = useNova();
  const [hidden, setHidden] = useState("");
  const key = `${snap.seq}:${snap.flash}`;
  return (
    <Snackbar open={Boolean(snap.flash) && hidden !== key} anchorOrigin={{ vertical: "top", horizontal: "center" }} onClose={(_, why) => why !== "clickaway" && setHidden(key)}>
      <Alert severity="error" variant="outlined" onClose={() => setHidden(key)} sx={{ bgcolor: "#fff", borderColor: "#f3c9c4", boxShadow: "0 30px 80px -20px rgba(0,0,0,.35)", width: "min(560px, calc(100vw - 32px))", fontSize: 14.5 }}>
        {snap.flash}
      </Alert>
    </Snackbar>
  );
}

export function MapToggle() {
  const { map, setMap } = useNova();
  if (SHOT && !map) return null; // screenshots for the report show the toggle only when the mapping is on
  return (
    <Fab variant="extended" size="medium" onClick={() => setMap(!map)}
      sx={{ position: "fixed", right: 16, bottom: 16, zIndex: 1300, bgcolor: C.ink, color: "#fff", textTransform: "none", fontWeight: 650, fontSize: 13, "&:hover": { bgcolor: "#000" } }}>
      <Box component="span" sx={{ width: 10, height: 10, borderRadius: "50%", mr: 1, bgcolor: map ? C.lime : "#777", transition: "background-color .25s" }} />
      Ánh xạ thiết kế
    </Fab>
  );
}

export function Crumb({ items }: { items: string[] }) {
  return (
    <Breadcrumbs separator="›" sx={{ py: 2, fontSize: 13.5, color: "text.secondary" }}>
      {items.map((t, i) => (
        <Typography key={i} sx={{ fontSize: 13.5, fontWeight: i === items.length - 1 ? 700 : 400, color: i === items.length - 1 ? "text.primary" : "inherit" }}>{t}</Typography>
      ))}
    </Breadcrumbs>
  );
}

function BackLink() {
  const { snap, nav } = useNova();
  if (!snap.canBack) return <Box sx={{ height: 16 }} />;
  return (
    <Link component="button" underline="none" onClick={() => nav("back")}
      sx={{ pt: 2, pb: 1, fontSize: 13.5, fontWeight: 650, color: "text.secondary", transition: "color .2s, transform .2s", "&:hover": { color: "text.primary", transform: "translateX(-2px)" } }}>
      <Icon name="arrowLeft" size={16} sx={{ mr: 0.75 }} />Quay lại
    </Link>
  );
}

// ------------------------------------------------------------------ shop
const headIcon = { width: 36, height: 36, bgcolor: "#fff", color: C.moss, "&:hover": { bgcolor: C.lime } };

function HeaderSearch() {
  const { search } = useNova();
  const [q, setQ] = useState("");
  const go = () => { if (q.trim()) search(q.trim()); };
  return (
    <Paper
      elevation={0}
      sx={{
        order: { xs: 9, md: 0 }, width: { xs: "100%", md: "auto" }, flex: { md: 1 }, maxWidth: { md: 620 },
        display: "flex", alignItems: "center", gap: 0.75, pl: 2.25, pr: 0.75, py: 0.75, borderRadius: 999,
        bgcolor: C.soft, border: "1.5px solid transparent", transition: "border-color .2s, background-color .2s",
        "&:focus-within": { borderColor: C.moss, bgcolor: "#fff" },
      }}
    >
      <Icon name="search" sx={{ color: C.mut }} />
      <InputBase
        value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()}
        placeholder="Bạn cần tìm thiết bị gì?" sx={{ flex: 1, fontSize: 15 }}
      />
      <T n="HomeView.inKeyword" />
      <Tooltip title="Tìm bằng giọng nói"><IconButton aria-label="Tìm bằng giọng nói" onClick={() => search("", "subSearchByVoice")} sx={headIcon}><Icon name="mic" /></IconButton></Tooltip>
      <Tooltip title="Tìm bằng hình ảnh"><IconButton aria-label="Tìm bằng hình ảnh" onClick={() => search("", "subSearchByImage")} sx={headIcon}><Icon name="camera" /></IconButton></Tooltip>
      <Button size="small" variant="contained" onClick={go} sx={{ minHeight: 34 }}>Tìm</Button>
    </Paper>
  );
}

const PERKS: [IconName, string][] = [["shield", "Hàng chính hãng 100%"], ["truck", "Giao nhanh toàn quốc cùng GHN"], ["refresh", "Đổi trả trong 7 ngày"]];

export function ShopShell({ children, crumb, search = true, bare = false }: { children: ReactNode; crumb?: string[]; search?: boolean; bare?: boolean }) {
  const { snap, nav } = useNova();
  const user = snap.user;
  return (
    <Box sx={{ minHeight: "100vh" }}>
      <Box sx={{ display: { xs: "none", md: "block" }, bgcolor: C.mossDark, color: "#dde5d6", fontSize: 12.5 }}>
        <Container maxWidth="lg" sx={{ display: "flex", alignItems: "center", gap: 3, height: 36 }}>
          {PERKS.map(([i, p]) => <Stack key={p} direction="row" spacing={0.75} sx={{ alignItems: "center" }}><Icon name={i} size={14} /><Typography sx={{ fontSize: 12.5 }}>{p}</Typography></Stack>)}
          <Typography sx={{ fontSize: 12.5, ml: "auto" }}>Thanh toán VNPay hoặc khi nhận hàng</Typography>
        </Container>
      </Box>
      <AppBar position="sticky" elevation={0} color="inherit" sx={{ bgcolor: "rgba(255,255,255,0.85)", backdropFilter: "blur(18px)", borderBottom: `1px solid ${C.line}` }}>
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ flexWrap: { xs: "wrap", md: "nowrap" }, columnGap: 2.5, rowGap: 1.5, py: { xs: 1.5, md: 0 }, minHeight: { md: 76 } }}>
            <Logo onClick={() => nav("home")} />
            {search && <HeaderSearch />}
            <Stack direction="row" spacing={1} sx={{ alignItems: "center", ml: "auto" }}>
              <Button variant="contained" startIcon={<Icon name="bag" />} onClick={() => nav("cart")} sx={{ minHeight: 40 }}>Giỏ hàng</Button>
              {user && (
                <Stack direction="row" spacing={1} sx={{ alignItems: "center", display: { xs: "none", lg: "flex" }, pl: 1 }}>
                  <Avatar sx={{ width: 36, height: 36, bgcolor: C.lime, color: C.moss, fontWeight: 800, fontSize: 15 }}>{initial(user.fullName)}</Avatar>
                  <Typography sx={{ fontSize: 14, fontWeight: 650 }}>{user.fullName}</Typography>
                </Stack>
              )}
              <Tooltip title="Đăng xuất"><IconButton aria-label="Đăng xuất" onClick={() => nav("logout")} sx={{ color: "text.secondary", "&:hover": { bgcolor: C.soft, color: "text.primary" } }}><Icon name="logout" /></IconButton></Tooltip>
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>
      <Container maxWidth="lg" component="main" sx={{ pb: 4 }}>
        {crumb ? <Crumb items={crumb} /> : bare ? <Box sx={{ height: 16 }} /> : <BackLink />}
        {children}
      </Container>
      <Box component="footer" sx={{ mt: 8, bgcolor: C.moss, color: "#d5ddcf", fontSize: 14 }}>
        <Container maxWidth="lg" sx={{ display: "grid", gap: 4, py: 6, gridTemplateColumns: { sm: "1fr 1fr", lg: "1.4fr 1fr 1fr 1fr" } }}>
          <Box><Logo light /><Typography sx={{ mt: 1.5, maxWidth: 320, fontSize: 14 }}>Bán lẻ thiết bị điện tử chính hãng. Một kho tại Hà Nội, giao hàng toàn quốc.</Typography></Box>
          {[["Chính sách", ["Bảo hành chính hãng", "Đổi trả trong 7 ngày", "Bảo mật dữ liệu khách hàng"]],
            ["Thanh toán", ["VNPay: thẻ ATM, Visa, QR", "Tiền mặt khi nhận hàng"]],
            ["Vận chuyển", ["Giao Hàng Nhanh (GHN)", "Theo dõi bằng mã vận đơn"]]].map(([h, ls]) => (
            <Box key={h as string}>
              <Typography sx={{ fontWeight: 700, color: "#fff", mb: 1.25 }}>{h as string}</Typography>
              {(ls as string[]).map((l) => <Typography key={l} sx={{ fontSize: 14, lineHeight: 1.9 }}>{l}</Typography>)}
            </Box>
          ))}
        </Container>
        <Divider sx={{ borderColor: "rgba(255,255,255,.1)" }} />
        <Typography sx={{ py: 2, textAlign: "center", fontSize: 12, color: "rgba(255,255,255,.5)" }}>
          Lớp giao diện: <Typography component="code" sx={{ fontFamily: mono, fontSize: 12 }}>{snap.view}</Typography>
        </Typography>
      </Box>
    </Box>
  );
}

// ------------------------------------------------------------------ office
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
  borderRadius: 3, mb: 0.5, color: "#e4eadf", transition: `background-color .25s ${ease}, color .25s`,
  "&:hover": { bgcolor: "rgba(255,255,255,.08)" },
  "&.Mui-selected, &.Mui-selected:hover": { bgcolor: C.lime, color: C.moss },
  "& .MuiListItemText-primary": { fontWeight: 650, fontSize: 14.5 },
};

export function OfficeShell({ children, crumb }: { children: ReactNode; crumb?: string[] }) {
  const { snap, nav } = useNova();
  const u = snap.user ?? {};
  const items = MENU[u.role as string] ?? [];
  return (
    <Box sx={{ display: "flex", flexDirection: { xs: "column", lg: "row" }, minHeight: "100vh" }}>
      <Box
        component="aside"
        sx={{
          flexShrink: 0, display: "flex", flexDirection: "column", bgcolor: C.moss, px: 2, py: 2.5,
          position: { lg: "sticky" }, top: 0, height: { lg: "100vh" }, width: { lg: 260 },
        }}
      >
        <Box sx={{ px: 1, mb: 2 }}><Logo light onClick={() => nav("home")} /></Box>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 1.5, p: 1.5, borderRadius: 4, bgcolor: "rgba(255,255,255,.08)" }}>
          <Avatar sx={{ bgcolor: C.lime, color: C.moss, fontWeight: 800 }}>{initial(u.fullName)}</Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography noWrap sx={{ color: "#fff", fontWeight: 700, fontSize: 14 }}>{u.fullName}</Typography>
            <Typography sx={{ color: C.lime, fontSize: 12 }}>{ROLE[u.role] ?? ""}</Typography>
          </Box>
        </Stack>
        <List disablePadding sx={{ display: "flex", flexDirection: { xs: "row", lg: "column" }, flexWrap: "wrap", gap: { xs: 0.5, lg: 0 } }}>
          <ListItemButton selected={/HomeView$/.test(snap.view)} onClick={() => nav("home")} sx={sideItem}>
            <ListItemIcon sx={sideIcon}><Icon name="home" /></ListItemIcon><ListItemText primary="Trang chủ" />
          </ListItemButton>
          {items.map((m, i) => (
            <ListItemButton key={m.to} data-attr={m.attr} selected={m.views.includes(snap.view)} onClick={() => nav(m.to)} sx={sideItem}>
              <ListItemIcon sx={sideIcon}><Icon name={m.icon} /></ListItemIcon><ListItemText primary={<>{m.label}<T n={m.attr} /></>} />
            </ListItemButton>
          ))}
        </List>
        <Box sx={{ flex: 1 }} />
        <ListItemButton onClick={() => nav("logout")} sx={sideItem}><ListItemIcon sx={sideIcon}><Icon name="logout" /></ListItemIcon><ListItemText primary="Đăng xuất" /></ListItemButton>
      </Box>
      <Box component="main" sx={{ flex: 1, minWidth: 0, px: { xs: 2.5, sm: 4.5 }, pb: 8 }}>
        {crumb ? <Crumb items={crumb} /> : /HomeView$/.test(snap.view) ? <Box sx={{ height: 24 }} /> : <BackLink />}
        {children}
        <Typography sx={{ mt: 6, textAlign: "center", fontSize: 12, color: C.mut }}>
          Lớp giao diện: <Typography component="code" sx={{ fontFamily: mono, fontSize: 12, bgcolor: C.soft, px: 0.75, py: 0.25, borderRadius: 1 }}>{snap.view}</Typography>
        </Typography>
      </Box>
    </Box>
  );
}


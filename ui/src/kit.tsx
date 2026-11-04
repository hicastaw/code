// Shared components, built only from MUI. Every control carries data-attr = the attribute of the view class it shows (R6).
import type { ReactNode } from "react";
import {
  Alert, Avatar, Box, Button, Card, CardActionArea, CardMedia, Chip, Collapse, Dialog, IconButton, MenuItem, Rating, Stack,
  TextField, Typography, type ButtonProps, type SxProps, type Theme,
} from "@mui/material";
import { imgOf, inStock, minPrice, money, useNova, type E } from "./nova";
import { C, ease, enter, lift, mono, zoomIn } from "./theme";
import { Icon, type IconName } from "./icons";

/** Design mapping tag: the attribute name, shown when "Ánh xạ thiết kế" is on. */
export function T({ n, sx }: { n: string; sx?: SxProps<Theme> }) {
  const { map } = useNova();
  if (!map) return null;
  return (
    <Box
      component="span"
      sx={[{
        display: "inline-block", mx: 0.75, px: 0.75, py: "1px", flexShrink: 0, verticalAlign: "middle", pointerEvents: "none",
        border: `1px dashed ${C.moss}`, borderRadius: 1, bgcolor: C.lime, color: C.moss,
        fontFamily: mono, fontSize: 10.5, fontWeight: 600, lineHeight: "16px", letterSpacing: 0, textTransform: "none",
      }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      {n}
    </Box>
  );
}

// ------------------------------------------------------------------ buttons
type Tone = "primary" | "lime" | "outline" | "ghost" | "danger" | "dark";

const TONE: Record<Tone, { variant: ButtonProps["variant"]; color: ButtonProps["color"]; sx?: SxProps<Theme> }> = {
  primary: { variant: "contained", color: "primary" },
  lime: { variant: "contained", color: "secondary" },
  outline: { variant: "outlined", color: "primary", sx: { bgcolor: "#fff", "&:hover": { bgcolor: C.moss, color: "#fff" } } },
  ghost: { variant: "outlined", color: "inherit", sx: { bgcolor: "#fff", borderColor: C.line, borderWidth: 1, "&:hover": { borderColor: C.moss, bgcolor: "#fff", borderWidth: 1 } } },
  danger: { variant: "contained", color: "error", sx: { bgcolor: C.errBg, color: C.err, boxShadow: "none", border: "1px solid #f3c9c4", "&:hover": { bgcolor: C.err, color: "#fff", boxShadow: "none" } } },
  dark: { variant: "contained", color: "inherit", sx: { bgcolor: C.ink, color: "#fff", "&:hover": { bgcolor: "#000" } } },
};

export interface BtnProps extends Omit<ButtonProps, "variant" | "color"> {
  attr?: string;
  tone?: Tone;
  icon?: IconName;
}

/** A button attribute sub… of a view. */
export function Btn({ attr, tone = "primary", icon, children, disabled, sx, ...rest }: BtnProps) {
  const { busy } = useNova();
  const t = TONE[tone];
  return (
    <Button
      data-attr={attr} variant={t.variant} color={t.color} disabled={disabled || busy}
      startIcon={icon ? <Icon name={icon} /> : undefined}
      sx={[...(t.sx ? [t.sx] : []), ...(Array.isArray(sx) ? sx : [sx])]}
      {...rest}
    >
      {children}
      {attr && <T n={attr} />}
    </Button>
  );
}

// ------------------------------------------------------------------ fields
const labelNode = (label: ReactNode, attr: string) => (label ? <>{label}<T n={attr} /></> : undefined);

/** autoComplete: only the login form lets the browser fill saved accounts; other forms never receive them. */
export function Field({ attr, label, type = "text", placeholder, hint, sx, autoFocus, autoComplete }: {
  attr: string; label?: string; type?: string; placeholder?: string; hint?: string; sx?: SxProps<Theme>; autoFocus?: boolean;
  autoComplete?: string;
}) {
  const { val, set } = useNova();
  return (
    <TextField
      data-attr={attr} fullWidth type={type} label={labelNode(label, attr)} placeholder={placeholder} helperText={hint}
      value={val(attr)} onChange={(e) => set(attr, e.target.value)} autoFocus={autoFocus}
      slotProps={{ inputLabel: { shrink: true }, htmlInput: { autoComplete: autoComplete ?? (type === "password" ? "new-password" : "off") } }}
      sx={sx}
    />
  );
}

export function SelectField({ attr, label, options, sx }: {
  attr: string; label?: string; options: { value: string; label: string }[]; sx?: SxProps<Theme>;
}) {
  const { val, set } = useNova();
  return (
    <TextField
      select data-attr={attr} fullWidth label={labelNode(label, attr)} value={options.some((o) => o.value === val(attr)) ? val(attr) : ""}
      onChange={(e) => set(attr, e.target.value)} slotProps={{ inputLabel: { shrink: true }, select: { displayEmpty: true } }} sx={sx}
    >
      {options.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
    </TextField>
  );
}

// ------------------------------------------------------------------ display
const STATUS: Record<string, [string, string, string]> = {
  pending_payment: ["Chờ thanh toán", C.warnBg, C.warn], pending_confirmation: ["Chờ xác nhận", C.warnBg, C.warn],
  confirmed: ["Đã xác nhận", C.infoBg, C.info], packed: ["Đã đóng gói", C.violetBg, C.violet],
  in_delivery: ["Đang giao", C.infoBg, C.info], delivered: ["Đã giao", C.okBg, C.ok],
  cancelled: ["Đã hủy", C.errBg, C.err], active: ["Hoạt động", C.okBg, C.ok], locked: ["Đã khóa", C.errBg, C.err],
  success: ["Thành công", C.okBg, C.ok], pending: ["Đang chờ", C.warnBg, C.warn], failed: ["Thất bại", C.errBg, C.err],
};
export const ROLE: Record<string, string> = { sales_staff: "Sales Staff", warehouse_staff: "Warehouse Staff", administrator: "Administrator" };

export type BadgeTone = "ok" | "err" | "warn" | "info" | "plain" | "glass";
const BADGE: Record<BadgeTone, [string, string]> = {
  ok: [C.okBg, C.ok], err: [C.errBg, C.err], warn: [C.warnBg, C.warn], info: [C.infoBg, C.info], plain: [C.soft, "#3f443c"],
  glass: ["rgba(255,255,255,0.9)", C.ink],
};

export function Badge({ s, tone = "plain", children, sx }: { s?: string; tone?: BadgeTone; children?: ReactNode; sx?: SxProps<Theme> }) {
  const [text, bg, fg] = s ? STATUS[s] ?? [s, ...BADGE.plain] : ["", ...BADGE[tone]];
  return <Chip size="small" label={children ?? text} sx={[{ bgcolor: bg, color: fg, height: 24, fontSize: 12, letterSpacing: 0 }, ...(Array.isArray(sx) ? sx : [sx])]} />;
}

/** outMessage of a view: green when the action succeeded, else neutral; slides open when it changes. */
export function Note({ attr = "outMessage", text, tone }: { attr?: string; text: string; tone?: "ok" | "err" | "info" }) {
  const t = tone ?? (/^(Đã|Đặt hàng thành công)/.test(text) ? "ok" : "info");
  const severity = t === "ok" ? "success" : t === "err" ? "error" : "info";
  const colors = t === "ok" ? [C.okBg, C.ok] : t === "err" ? [C.errBg, C.err] : ["#f1f5ea", "#3d5a2f"];
  return (
    <Collapse in={Boolean(text)} unmountOnExit>
      <Alert
        key={text} data-attr={attr} severity={severity}
        sx={{ bgcolor: colors[0], color: colors[1], "& .MuiAlert-icon": { color: colors[1] } }}
      >
        {text}<T n={attr} />
      </Alert>
    </Collapse>
  );
}

export function Stars({ n, size = "small" }: { n: number; size?: "small" | "medium" | "large" }) {
  return <Rating value={n} precision={0.5} readOnly size={size} />;
}

/** Rounded tile holding one icon. */
export function Sign({ icon, size = 48, tone = "lime", sx }: { icon: IconName; size?: number; tone?: "lime" | "soft" | "moss" | "ok" | "err"; sx?: SxProps<Theme> }) {
  const [bg, fg] = { lime: [C.lime, C.moss], soft: [C.soft, C.moss], moss: [C.moss, C.lime], ok: [C.okBg, C.ok], err: [C.errBg, C.err] }[tone];
  return (
    <Avatar variant="rounded" sx={[{ width: size, height: size, borderRadius: `${Math.round(size / 3.4)}px`, bgcolor: bg, color: fg }, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Icon name={icon} size={Math.round(size * 0.44)} />
    </Avatar>
  );
}

export function Empty({ icon = "inbox", children }: { icon?: IconName; children: ReactNode }) {
  return (
    <Stack spacing={1.5} sx={{ alignItems: "center", border: `1px dashed ${C.line}`, borderRadius: 6, bgcolor: "#fff", px: 3, py: 7, textAlign: "center", color: "text.secondary" }}>
      <Sign icon={icon} tone="soft" size={56} />
      {children}
    </Stack>
  );
}

export function PageHead({ title, sub, right }: { title: ReactNode; sub?: ReactNode; right?: ReactNode }) {
  return (
    <Stack direction="row" sx={{ alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 2, mt: 1, mb: 3 }}>
      <Box>
        <Typography variant="h3" component="h1" sx={{ fontSize: { xs: 30, sm: 36 }, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.5, textWrap: "balance" }}>{title}</Typography>
        {sub && <Typography color="text.secondary" sx={{ mt: 0.75 }}>{sub}</Typography>}
      </Box>
      {right && <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1.25 }}>{right}</Stack>}
    </Stack>
  );
}

/** Responsive grid of product cards. */
export const productGrid = { display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", md: "repeat(3, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))" }, columnGap: 2, rowGap: 3.5 };

// ------------------------------------------------------------------ product card
export function ProductCard({ p, onOpen, index = 0, attr }: { p: E; onOpen: () => void; index?: number; attr?: string }) {
  const price = minPrice(p);
  const reviews = (p.reviews ?? []) as E[];
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const many = (p.variants?.length ?? 0) > 1;
  return (
    <Card
      data-attr={attr}
      sx={{
        borderColor: "transparent", borderRadius: 6, ...enter(index),
        transition: `transform .35s ${ease}, box-shadow .35s ${ease}, border-color .35s`,
        "&:hover": { transform: "translateY(-5px)", boxShadow: lift, borderColor: C.line },
        "&:hover .nova-photo": { transform: "scale(1.06)" },
        "&:hover .nova-cta": { opacity: 1, transform: "none" },
      }}
    >
      <CardActionArea onClick={onOpen} sx={{ p: 1.25, pb: 2, borderRadius: 6 }}>
        <Box sx={{ position: "relative", aspectRatio: "1 / 1", overflow: "hidden", borderRadius: 4.5, bgcolor: C.soft }}>
          <CardMedia className="nova-photo" image={imgOf(p)} title={p.name} sx={{ position: "absolute", inset: 0, transition: `transform .7s ${ease}` }} />
          <Badge tone="glass" sx={{ position: "absolute", left: 10, top: 10, color: inStock(p) ? C.ok : C.err }}>
            {inStock(p) ? "Còn hàng" : "Hết hàng"}
          </Badge>
          <Box
            className="nova-cta"
            sx={{
              position: "absolute", left: 12, right: 12, bottom: 12, py: 1.1, borderRadius: 999, bgcolor: C.moss, color: "#fff",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 0.75, fontSize: 13.5, fontWeight: 700, opacity: 0, transform: "translateY(10px)", transition: `all .3s ${ease}`,
            }}
          >
            Xem chi tiết<Icon name="arrowRight" size={16} />
          </Box>
        </Box>
        <Box sx={{ minHeight: 64 }}>
        <Typography sx={{ mx: 0.75, mt: 1.5, fontSize: 15.5, fontWeight: 700, lineHeight: 1.35, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {p.name}
        </Typography>
        <Typography noWrap sx={{ mx: 0.75, mt: 0.25, fontSize: 13, color: "text.secondary" }}>{p.brand?.name} · {p.category?.name}</Typography>
        </Box>
        <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mx: 0.75, mt: 1 }}>
          <Typography sx={{ fontSize: 17, fontWeight: 800, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>{price ? (many ? "Từ " : "") + money(price) : ""}</Typography>
          {avg > 0 && <Stars n={avg} />}
        </Stack>
        {many && <Typography sx={{ mx: 0.75, mt: 0.5, fontSize: 12.5, color: "text.secondary" }}>{p.variants.length} phiên bản</Typography>}
      </CardActionArea>
    </Card>
  );
}

export function Thumb({ p, size = 48, sx }: { p: E | null | undefined; size?: number; sx?: SxProps<Theme> }) {
  return <Avatar variant="rounded" src={imgOf(p)} alt={p?.name ?? ""} sx={[{ width: size, height: size, borderRadius: `${Math.round(size / 4)}px`, bgcolor: C.soft }, ...(Array.isArray(sx) ? sx : [sx])]} />;
}

/** A row of label / value pairs. */
export function Facts({ rows, sx }: { rows: [ReactNode, ReactNode][]; sx?: SxProps<Theme> }) {
  return (
    <Box sx={[{ display: "grid", gridTemplateColumns: "auto 1fr", columnGap: 3, rowGap: 1, borderRadius: 4, bgcolor: C.paper, p: 2.5, textAlign: "left" }, ...(Array.isArray(sx) ? sx : [sx])]}>
      {rows.map(([k, v], i) => [
        <Typography key={`k${i}`} color="text.secondary">{k}</Typography>,
        <Typography key={`v${i}`} component="div" sx={{ fontWeight: 700 }}>{v}</Typography>,
      ])}
    </Box>
  );
}

// ------------------------------------------------------------------ dialog (dialog views: AddAddressView, CancelOrderView, LockStaffView)
export function Modal({ children, onClose }: { children: ReactNode; onClose?: () => void }) {
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs" slotProps={{ paper: { sx: { p: { xs: 3.5, sm: 4 }, maxWidth: 520, ...enter(0, zoomIn, 420) } } }}>
      {onClose && (
        <IconButton aria-label="Đóng" onClick={onClose} sx={{ position: "absolute", right: 18, top: 18, bgcolor: C.soft, width: 36, height: 36, "&:hover": { bgcolor: C.line } }}>
          <Icon name="x" size={18} />
        </IconButton>
      )}
      {children}
    </Dialog>
  );
}

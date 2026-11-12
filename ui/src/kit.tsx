// Shared MUI components. Every control carries data-attr = the attribute of the view class it shows.
import type { ReactNode } from "react";
import {
  Alert, Avatar, Box, Button, Card, CardActionArea, CardMedia, Chip, Collapse, Dialog, IconButton, MenuItem, Rating, Stack,
  TextField, Typography, type ButtonProps, type SxProps, type Theme,
} from "@mui/material";
import { imgOf, inStock, minPrice, money, useNova, type E } from "./nova";
import { C, ease, enter, mono, zoomIn } from "./theme";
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
        border: `1px dashed ${C.ink}`, borderRadius: 1, bgcolor: C.tint, color: C.cobalt,
        fontFamily: mono, fontSize: 10.5, fontWeight: 600, lineHeight: "16px", letterSpacing: 0, textTransform: "none",
      }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      {n}
    </Box>
  );
}

type Tone = "primary" | "outline" | "ghost" | "danger" | "dark";

const TONE: Record<Tone, { variant: ButtonProps["variant"]; color: ButtonProps["color"]; sx?: SxProps<Theme> }> = {
  primary: { variant: "contained", color: "primary" },
  outline: { variant: "outlined", color: "inherit", sx: { bgcolor: C.white, color: C.ink, borderColor: C.ink, "&:hover": { bgcolor: C.soft, borderColor: C.ink } } },
  ghost: { variant: "outlined", color: "inherit", sx: { bgcolor: C.white, borderColor: C.line, "&:hover": { borderColor: C.ink, bgcolor: C.white } } },
  danger: { variant: "contained", color: "error", sx: { bgcolor: C.errBg, color: C.err, boxShadow: "none", border: `1px solid ${C.errLine}`, "&:hover": { bgcolor: C.err, color: C.white, boxShadow: "none" } } },
  dark: { variant: "contained", color: "inherit", sx: { bgcolor: C.ink, color: C.white, "&:hover": { bgcolor: C.black } } },
};

interface BtnProps extends Omit<ButtonProps, "variant" | "color"> {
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

const labelNode = (label: ReactNode, attr: string) => (label ? <>{label}<T n={attr} /></> : undefined);

/** Only the login form lets the browser fill saved accounts (autoComplete). */
export function Field({ attr, label, type = "text", placeholder, hint, sx, autoFocus, autoComplete, required }: {
  attr: string; label?: string; type?: string; placeholder?: string; hint?: string; sx?: SxProps<Theme>; autoFocus?: boolean;
  autoComplete?: string; required?: boolean;
}) {
  const { val, set } = useNova();
  return (
    <TextField
      data-attr={attr} fullWidth type={type} label={labelNode(label, attr)} placeholder={placeholder} helperText={hint}
      value={val(attr)} onChange={(e) => set(attr, e.target.value)} autoFocus={autoFocus} required={required}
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

const STATUS: Record<string, [string, string, string]> = {
  pending_payment: ["Chờ thanh toán", C.warnBg, C.warn], pending_confirmation: ["Chờ xác nhận", C.warnBg, C.warn],
  confirmed: ["Đã xác nhận", C.tint, C.cobaltDeep], packed: ["Đã đóng gói", C.tint, C.cobaltDeep],
  in_delivery: ["Đang giao", C.tint, C.cobaltDeep], delivered: ["Đã giao", C.okBg, C.ok],
  cancelled: ["Đã hủy", C.errBg, C.err], active: ["Hoạt động", C.okBg, C.ok], locked: ["Đã khóa", C.errBg, C.err],
  success: ["Thành công", C.okBg, C.ok], pending: ["Đang chờ", C.warnBg, C.warn], failed: ["Thất bại", C.errBg, C.err],
};
export const ROLE: Record<string, string> = { sales_staff: "Nhân viên bán hàng", warehouse_staff: "Nhân viên kho", administrator: "Quản trị viên" };

type BadgeTone = "ok" | "err" | "info" | "plain";
const BADGE: Record<BadgeTone, [string, string]> = {
  ok: [C.okBg, C.ok], err: [C.errBg, C.err], info: [C.tint, C.cobaltDeep], plain: [C.soft, C.inkSoft],
};

export function Badge({ s, tone = "plain", children, sx }: { s?: string; tone?: BadgeTone; children?: ReactNode; sx?: SxProps<Theme> }) {
  const [text, bg, fg] = s ? STATUS[s] ?? [s, ...BADGE.plain] : ["", ...BADGE[tone]];
  return <Chip size="small" label={children ?? text} sx={[{ bgcolor: bg, color: fg, height: 24, fontSize: 12, letterSpacing: 0 }, ...(Array.isArray(sx) ? sx : [sx])]} />;
}

/** outMessage of a view: green when the action succeeded, else neutral. */
export function Note({ attr = "outMessage", text, tone }: { attr?: string; text: string; tone?: "ok" | "err" | "info" }) {
  const t = tone ?? (/^(Đã|Đặt hàng thành công)/.test(text) ? "ok" : "info");
  const severity = t === "ok" ? "success" : t === "err" ? "error" : "info";
  const colors = t === "ok" ? [C.okBg, C.ok] : t === "err" ? [C.errBg, C.err] : [C.tint, C.cobaltDeep];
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

/** Error of the last button press, shown inside the form (other views use the Snackbar). */
export function FormError() {
  const { snap } = useNova();
  return (
    <Collapse in={Boolean(snap.flash)} unmountOnExit>
      <Alert key={snap.seq} severity="error" role="alert" sx={{ bgcolor: C.errBg, color: C.err, "& .MuiAlert-icon": { color: C.err } }}>{snap.flash}</Alert>
    </Collapse>
  );
}

export function Stars({ n, size = "small" }: { n: number; size?: "small" | "medium" | "large" }) {
  return <Rating value={n} precision={0.5} readOnly size={size} />;
}

export function Sign({ icon, size = 48, tone = "tint", sx }: { icon: IconName; size?: number; tone?: "tint" | "soft" | "ok" | "err"; sx?: SxProps<Theme> }) {
  const [bg, fg] = { tint: [C.tint, C.cobalt], soft: [C.soft, C.ink], ok: [C.okBg, C.ok], err: [C.errBg, C.err] }[tone];
  return (
    <Avatar variant="rounded" sx={[{ width: size, height: size, borderRadius: `${Math.round(size / 5)}px`, bgcolor: bg, color: fg }, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Icon name={icon} size={Math.round(size * 0.44)} />
    </Avatar>
  );
}

export function Empty({ icon = "inbox", children }: { icon?: IconName; children: ReactNode }) {
  return (
    <Stack spacing={1.5} sx={{ alignItems: "center", border: `1px dashed ${C.line}`, borderRadius: 2, bgcolor: C.white, px: 3, py: 7, textAlign: "center", color: "text.secondary" }}>
      <Sign icon={icon} tone="soft" size={56} />
      {children}
    </Stack>
  );
}

export function PageHead({ title, sub, right }: { title: ReactNode; sub?: ReactNode; right?: ReactNode }) {
  return (
    <Stack direction="row" sx={{ alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 2, mt: 0.5, mb: 2 }}>
      <Box>
        <Typography variant="h3" component="h1" sx={{ fontSize: { xs: 24, sm: 28 }, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.25, textWrap: "balance" }}>{title}</Typography>
        {sub && <Typography sx={{ color: "text.secondary", mt: 0.75 }}>{sub}</Typography>}
      </Box>
      {right && <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1.25 }}>{right}</Stack>}
    </Stack>
  );
}

export const productGrid = { display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", sm: "repeat(3, minmax(0, 1fr))", md: "repeat(4, minmax(0, 1fr))", lg: "repeat(5, minmax(0, 1fr))" }, gap: 1.25 };

export function ProductCard({ p, onOpen, index = 0, attr }: { p: E; onOpen: () => void; index?: number; attr?: string }) {
  const price = minPrice(p);
  const many = (p.variants?.length ?? 0) > 1;
  return (
    <Card
      data-attr={attr}
      sx={{
        height: "100%", ...enter(index), transition: "border-color .2s",
        "&:hover, &:focus-within": { borderColor: C.ink },
        "&:hover .nova-photo": { transform: "scale(1.04)" },
      }}
    >
      <CardActionArea onClick={onOpen} sx={{ p: 1.75, height: "100%", display: "flex", flexDirection: "column", alignItems: "stretch", justifyContent: "flex-start" }}>
        <Box sx={{ position: "relative", aspectRatio: "1 / 1", overflow: "hidden", bgcolor: C.white }}>
          <CardMedia className="nova-photo" image={imgOf(p)} title={p.name}
            sx={{ position: "absolute", inset: 0, backgroundSize: "contain", transition: `transform .4s ${ease}` }} />
          {!inStock(p) && <Badge tone="err" sx={{ position: "absolute", left: 0, top: 0 }}>Hết hàng</Badge>}
        </Box>
        <Typography noWrap sx={{ mt: 1.25, pt: 0.75, borderTop: `1px solid ${C.ink}`, fontSize: 12, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: C.mut }}>
          {[p.category?.name, p.brand?.name].filter(Boolean).join(" · ")}
        </Typography>
        <Typography sx={{ mt: 0.5, minHeight: 40, fontSize: 14, fontWeight: 500, lineHeight: 1.43, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {p.name}
        </Typography>
        <Typography sx={{ mt: 0.75, fontSize: 18, fontWeight: 700, letterSpacing: "-0.01em", color: C.ink, fontVariantNumeric: "tabular-nums" }}>
          {price ? (many ? "Từ " : "") + money(price) : ""}
        </Typography>
        {many && <Typography sx={{ fontSize: 13, color: "text.secondary" }}>{p.variants.length} phiên bản</Typography>}
      </CardActionArea>
    </Card>
  );
}

export function Thumb({ p, size = 48, sx }: { p: E | null | undefined; size?: number; sx?: SxProps<Theme> }) {
  return (
    <Avatar variant="rounded" src={imgOf(p)} alt={p?.name ?? ""}
      sx={[{ width: size, height: size, flexShrink: 0, borderRadius: "4px", bgcolor: C.paper, border: `1px solid ${C.line}`, "& img": { objectFit: "contain", p: "6%" } }, ...(Array.isArray(sx) ? sx : [sx])]} />
  );
}

export function Facts({ rows, sx }: { rows: [ReactNode, ReactNode][]; sx?: SxProps<Theme> }) {
  return (
    <Box sx={[{ display: "grid", gridTemplateColumns: "auto 1fr", columnGap: 3, rowGap: 1, borderRadius: 2, bgcolor: C.paper, p: 2.5, textAlign: "left" }, ...(Array.isArray(sx) ? sx : [sx])]}>
      {rows.map(([k, v], i) => [
        <Typography key={`k${i}`} sx={{ color: "text.secondary" }}>{k}</Typography>,
        <Typography key={`v${i}`} component="div" sx={{ fontWeight: 700 }}>{v}</Typography>,
      ])}
    </Box>
  );
}

/** Dialog of AddAddressView, CancelOrderView and LockStaffView. */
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

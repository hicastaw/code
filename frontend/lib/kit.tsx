import type { ReactNode } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import { Link as RouterLink } from "react-router-dom";
import type { OrderStatus } from "../api/types";
import { statusLabel } from "./format";
import { errMsg } from "./state";
import { tokens } from "./theme";

export const gutter = { xs: 2, sm: 3, lg: 6 };

export function Container({ children, max = 1344, sx }: { children: ReactNode; max?: number; sx?: object }) {
  return <Box sx={{ width: "100%", maxWidth: max + 96, mx: "auto", px: gutter, ...sx }}>{children}</Box>;
}

const statusTone: Record<OrderStatus, { bg: string; fg: string }> = {
  pending_payment: tokens.statusPending,
  pending_confirmation: tokens.statusPending,
  confirmed: tokens.statusProgress,
  packed: tokens.statusProgress,
  handed_over: tokens.statusProgress,
  delivered: tokens.statusSuccess,
  cancelled: tokens.statusDanger,
};
export function StatusChip({ status }: { status: OrderStatus }) {
  const t = statusTone[status];
  return (
    <Chip size="small" label={statusLabel[status]} sx={{ background: t.bg, color: t.fg, fontWeight: 700, "& .MuiChip-label": { px: 1.25 } }}
      icon={<Box component="span" aria-hidden sx={{ width: 7, height: 7, borderRadius: "50%", background: t.fg, ml: "10px !important" }} />} />
  );
}

/** Stacked row-card: the mobile form of a table row. Status and primary action are always visible. */
export function RowCard({ title, status, rows, actions }: { title: ReactNode; status?: ReactNode; rows: [ReactNode, ReactNode][]; actions?: ReactNode }) {
  return (
    <Box component="li" sx={{ listStyle: "none", border: `1px solid ${tokens.hairline}`, borderRadius: "6px", p: 2, display: "flex", flexDirection: "column", gap: 1.25 }}>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1.5, flexWrap: "wrap" }}>
        <Typography component="div" className="num" sx={{ fontWeight: 700, minWidth: 0, overflowWrap: "anywhere" }}>{title}</Typography>
        {status}
      </Box>
      <Box component="dl" sx={{ m: 0, display: "grid", gridTemplateColumns: "auto minmax(0,1fr)", columnGap: 2, rowGap: 0.5 }}>
        {rows.map(([k, v], i) => (
          <Box key={i} sx={{ display: "contents" }}>
            <Typography component="dt" variant="body2" color="text.secondary">{k}</Typography>
            <Typography component="dd" variant="body2" className="num" sx={{ m: 0, textAlign: "right", fontWeight: 600, overflowWrap: "anywhere" }}>{v}</Typography>
          </Box>
        ))}
      </Box>
      {actions && <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", justifyContent: "flex-end" }}>{actions}</Box>}
    </Box>
  );
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <Box sx={{ py: { xs: 6, md: 9 }, px: 2, textAlign: "center", border: `1.5px dashed ${tokens.hairline}`, borderRadius: "6px", background: tokens.stone }}>
      <Box aria-hidden sx={{ width: 44, height: 46, background: tokens.ink, borderRadius: "3px", position: "relative", mx: "auto", mb: 2.5, opacity: 0.12,
        "&::before": { content: '""', position: "absolute", left: 11, top: -12, width: 22, height: 18, border: `4px solid ${tokens.ink}`, borderBottom: 0, borderRadius: "6px 6px 0 0" } }} />
      <Typography variant="h5" sx={{ mb: 0.75 }}>{title}</Typography>
      {text && <Typography color="text.secondary" sx={{ maxWidth: 440, mx: "auto" }}>{text}</Typography>}
      {action && <Box sx={{ mt: 2.5 }}>{action}</Box>}
    </Box>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <Alert severity="error" role="alert" action={onRetry ? <Button color="inherit" size="small" onClick={onRetry}>Thử lại</Button> : undefined}>
      {errMsg(error)}
    </Alert>
  );
}

export function PageTitle({ children, sub, action }: { children: ReactNode; sub?: ReactNode; action?: ReactNode }) {
  return (
    <Box sx={{ display: "flex", alignItems: "flex-end", gap: 2, flexWrap: "wrap", mb: { xs: 2.5, md: 3.5 } }}>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="h3" component="h1" sx={{ fontSize: { xs: "1.75rem", md: "2.25rem" } }}>{children}</Typography>
        {sub && <Typography color="text.secondary" sx={{ mt: 0.5 }}>{sub}</Typography>}
      </Box>
      {action}
    </Box>
  );
}

export function SectionHead({ title, to, linkText = "Xem tất cả", icon }: { title: string; to?: string; linkText?: string; icon?: ReactNode }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
      {icon}
      <Typography variant="h4" component="h2" sx={{ fontSize: { xs: "1.25rem", md: "1.375rem" } }}>{title}</Typography>
      {to && (
        <Box component={RouterLink} to={to} sx={{ ml: "auto", fontWeight: 600, fontSize: 13, textDecoration: "none", borderBottom: `1.5px solid ${tokens.ink}`, whiteSpace: "nowrap" }}>
          {linkText}
        </Box>
      )}
    </Box>
  );
}

export function GridSkeleton({ n = 8, row = false }: { n?: number; row?: boolean }) {
  return (
    <Box aria-busy="true" aria-label="Đang tải" sx={{ display: "grid", gap: 2, gridTemplateColumns: row ? { xs: "1fr", md: "1fr 1fr", lg: "repeat(4, 1fr)" } : { xs: "repeat(2, 1fr)", md: "repeat(3, 1fr)", lg: "repeat(4, 1fr)" } }}>
      {Array.from({ length: n }, (_, i) => (
        <Box key={i} sx={{ display: "flex", flexDirection: row ? "row" : "column", gap: 1.5 }}>
          <Skeleton variant="rectangular" sx={{ borderRadius: "3px", ...(row ? { width: 110, height: 130, flex: "none" } : { aspectRatio: "1/1", width: "100%", height: "auto" }) }} />
          <Box sx={{ flex: 1 }}>
            <Skeleton width="85%" /><Skeleton width="45%" /><Skeleton width="35%" />
          </Box>
        </Box>
      ))}
    </Box>
  );
}

export function TableSkeleton({ rows = 6, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <Box aria-busy="true" aria-label="Đang tải" sx={{ border: `1px solid ${tokens.hairline}`, borderRadius: "6px", overflow: "hidden" }}>
      {Array.from({ length: rows }, (_, r) => (
        <Box key={r} sx={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 2, p: 1.75, borderTop: r ? `1px solid ${tokens.hairline}` : 0 }}>
          {Array.from({ length: cols }, (_, c) => <Skeleton key={c} width={c === 0 ? "70%" : "55%"} />)}
        </Box>
      ))}
    </Box>
  );
}

/** Info row used in summaries: label left, value right. */
export function KV({ k, v, strong = false, attr }: { k: ReactNode; v: ReactNode; strong?: boolean; attr?: string }) {
  return (
    <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, py: 0.75, alignItems: "baseline" }}>
      <Typography color={strong ? "text.primary" : "text.secondary"} sx={{ fontWeight: strong ? 700 : 400 }}>{k}</Typography>
      <Typography className="num" data-attr={attr} sx={{ fontWeight: strong ? 800 : 600, fontSize: strong ? "1.25rem" : undefined, textAlign: "right" }}>{v}</Typography>
    </Box>
  );
}

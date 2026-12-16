// Notification bell (17/11): GET /api/notifications every 30 s while signed in.
// Customer: status changes of their orders; sales: orders to confirm; warehouse: orders to prepare / hand over.
// "Read" is a per-user timestamp kept in localStorage (a convenience only; the list itself comes from the server).
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Badge from "@mui/material/Badge";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Popover from "@mui/material/Popover";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import NotificationsNone from "@mui/icons-material/NotificationsNoneOutlined";
import LocalShipping from "@mui/icons-material/LocalShippingOutlined";
import TaskAlt from "@mui/icons-material/TaskAltOutlined";
import Cancel from "@mui/icons-material/CancelOutlined";
import Inventory from "@mui/icons-material/Inventory2Outlined";
import HourglassTop from "@mui/icons-material/HourglassTopOutlined";
import Payments from "@mui/icons-material/PaymentsOutlined";
import { ApiClient } from "../api/ApiClient";
import type { Notification } from "../api/types";
import { useAuth } from "../lib/state";
import { tokens } from "../lib/theme";

const POLL_MS = 30_000;
const seenKey = (uid: number) => `nova.notifications.seen.${uid}`;
function readSeen(uid: number): string {
  try { return localStorage.getItem(seenKey(uid)) ?? ""; } catch { return ""; }
}
function writeSeen(uid: number, at: string) {
  try { localStorage.setItem(seenKey(uid), at); } catch { /* storage blocked: badge just stays */ }
}

const tone: Record<string, { icon: typeof TaskAlt; t: { bg: string; fg: string } }> = {
  pending_payment: { icon: Payments, t: tokens.statusPending },
  pending_confirmation: { icon: HourglassTop, t: tokens.statusPending },
  confirmed: { icon: TaskAlt, t: tokens.statusProgress },
  packed: { icon: Inventory, t: tokens.statusProgress },
  handed_over: { icon: LocalShipping, t: tokens.statusProgress },
  delivered: { icon: TaskAlt, t: tokens.statusSuccess },
  cancelled: { icon: Cancel, t: tokens.statusDanger },
};

function ago(at: string): string {
  const d = new Date(at.replace(" ", "T"));
  if (Number.isNaN(d.getTime())) return "";
  const m = Math.round((Date.now() - d.getTime()) / 60000);
  if (m < 1) return "Vừa xong";
  if (m < 60) return `${m} phút trước`;
  if (m < 60 * 24) return `${Math.round(m / 60)} giờ trước`;
  if (m < 60 * 24 * 7) return `${Math.round(m / 1440)} ngày trước`;
  return d.toLocaleDateString("vi-VN");
}

export function NotificationBell() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<Notification[] | null>(null);
  const [seen, setSeen] = useState("");
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  const load = useCallback(() => {
    ApiClient.listNotifications().then(setItems, () => setItems((x) => x ?? []));
  }, []);
  useEffect(() => {
    if (!user) return;
    setSeen(readSeen(user.id));
    load();
    const id = window.setInterval(load, POLL_MS);
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    return () => { window.clearInterval(id); window.removeEventListener("focus", onFocus); };
  }, [user, load]);
  if (!user) return null;

  const list = items ?? [];
  const unread = list.filter((n) => n.at > seen).length;
  const open = (e: React.MouseEvent<HTMLElement>) => {
    setAnchor(e.currentTarget);
    load();
  };
  const markAll = () => {
    const latest = list.reduce((m, n) => (n.at > m ? n.at : m), seen);
    writeSeen(user.id, latest);
    setSeen(latest);
  };
  const close = () => { setAnchor(null); markAll(); };

  return (
    <>
      <Tooltip title="Thông báo">
        <IconButton onClick={open} aria-label={unread ? `Thông báo, ${unread} chưa đọc` : "Thông báo"} aria-haspopup="dialog"
          sx={{ border: `1.5px solid ${anchor ? tokens.ink : tokens.line}`, width: 40, height: 40, "&:hover": { borderColor: tokens.ink, background: tokens.stone } }}>
          <Badge badgeContent={unread} max={9} overlap="circular"
            sx={{ "& .MuiBadge-badge": { background: tokens.error, color: tokens.white, fontWeight: 700, fontSize: 11, minWidth: 18, height: 18, px: 0.5, border: `2px solid ${tokens.white}`, top: -2, right: -2 } }}>
            <NotificationsNone sx={{ fontSize: 22, color: tokens.ink }} />
          </Badge>
        </IconButton>
      </Tooltip>
      <Popover open={!!anchor} anchorEl={anchor} onClose={close} anchorOrigin={{ vertical: "bottom", horizontal: "right" }} transformOrigin={{ vertical: -8, horizontal: "right" }}
        slotProps={{ paper: { sx: { width: 400, maxWidth: "calc(100vw - 32px)", borderRadius: "8px", border: `1px solid ${tokens.hairline}`, boxShadow: "0 18px 48px rgba(17,17,17,.14)" } } }}>
        <Box role="dialog" aria-label="Thông báo">
          <Box sx={{ display: "flex", alignItems: "center", px: 2, py: 1.5, borderBottom: `1px solid ${tokens.hairline}` }}>
            <Typography sx={{ fontWeight: 800, fontSize: 16 }}>Thông báo</Typography>
            {unread > 0 && <Box component="span" className="num" sx={{ ml: 1, px: 0.75, borderRadius: "4px", fontSize: 12, fontWeight: 700, background: tokens.errorTint, color: tokens.error }}>{unread} mới</Box>}
            {unread > 0 && <Button size="small" onClick={markAll} sx={{ ml: "auto", fontSize: 12, fontWeight: 600, color: tokens.ink, minHeight: 0 }}>Đánh dấu đã đọc</Button>}
          </Box>
          <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, maxHeight: 440, overflowY: "auto" }}>
            {items && !list.length && (
              <Box component="li" sx={{ px: 3, py: 5, textAlign: "center" }}>
                <NotificationsNone sx={{ fontSize: 36, color: tokens.lineStrong }} />
                <Typography sx={{ fontWeight: 700, mt: 1 }}>Chưa có thông báo</Typography>
                <Typography variant="body2" color="text.secondary">
                  {user.role === "customer" ? "Khi đơn hàng của bạn đổi trạng thái, Nova sẽ báo ở đây." : "Việc mới cần xử lý sẽ hiện ở đây."}
                </Typography>
              </Box>
            )}
            {list.map((n) => {
              const k = tone[n.status] ?? tone.confirmed;
              const Icon = k.icon;
              const isNew = n.at > seen;
              return (
                <Box component="li" key={n.id}>
                  <Box component="button" type="button" onClick={() => { close(); navigate(n.link); }}
                    sx={{ all: "unset", boxSizing: "border-box", cursor: "pointer", width: "100%", display: "flex", gap: 1.5, px: 2, py: 1.5, borderBottom: `1px solid ${tokens.hairline}`,
                      background: isNew ? tokens.stone : tokens.white, "&:hover": { background: tokens.stone }, "&:focus-visible": { outline: `2px solid ${tokens.electronics}`, outlineOffset: -2 } }}>
                    <Box aria-hidden sx={{ width: 36, height: 36, flex: "none", borderRadius: "50%", background: k.t.bg, color: k.t.fg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Icon sx={{ fontSize: 19 }} />
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontSize: 14, fontWeight: isNew ? 700 : 600, lineHeight: 1.35 }}>{n.title}</Typography>
                      {n.body && <Typography variant="body2" color="text.secondary" sx={{ fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n.body}</Typography>}
                      <Typography sx={{ fontSize: 12, color: tokens.muted, mt: 0.25 }}>{ago(n.at)}</Typography>
                    </Box>
                    {isNew && <Box aria-label="chưa đọc" sx={{ width: 8, height: 8, borderRadius: "50%", background: tokens.error, mt: 0.75, flex: "none" }} />}
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Box>
      </Popover>
    </>
  );
}

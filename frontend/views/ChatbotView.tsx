import { useEffect, useRef, useState } from "react";
import Skeleton from "@mui/material/Skeleton";
import { Link as RouterLink } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Fab from "@mui/material/Fab";
import Grow from "@mui/material/Grow";
import IconButton from "@mui/material/IconButton";
import InputBase from "@mui/material/InputBase";
import Typography from "@mui/material/Typography";
import Close from "@mui/icons-material/Close";
import Send from "@mui/icons-material/ArrowUpward";
import ChatIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import { useCart, useChat, type ChatEntry } from "../lib/state";
import { tokens } from "../lib/theme";
import { vnd } from "../lib/format";
import { ProductImage } from "../lib/Product";
import { shelfColor } from "../lib/theme";

let autoStarted = false;
const SHORT: Record<string, string> = { 0: "Quà sinh nhật", 1: "Tai nghe chống ồn", 2: "Áo và quần" };
const SUGGESTIONS = [
  "Mình cần quà sinh nhật cho bạn thích đọc sách, tầm 300k",
  "Tai nghe chống ồn cho người đi làm bằng xe buýt",
  "Áo thun và quần jeans cơ bản để đi học",
];

function Bubble({ m, maxProducts, clamp = false, streaming = false }: { m: ChatEntry; maxProducts?: number; clamp?: boolean; streaming?: boolean }) {
  const { add, busy } = useCart();
  const mine = m.role === "user";
  if (!mine && !m.content) return null;              // placeholder: the typing dots show instead
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: clamp ? 0.75 : 1, alignItems: mine ? "flex-end" : "flex-start" }}>
      <Box sx={{ background: mine ? tokens.ink : tokens.stone, color: mine ? tokens.white : tokens.ink, px: 1.75, py: clamp ? 0.75 : 1.25, maxWidth: "88%", whiteSpace: "pre-wrap",
        borderRadius: mine ? "6px 6px 2px 6px" : "6px 6px 6px 2px", fontSize: 14, lineHeight: 1.45 }}>
        {clamp && !mine ? m.content.split(String.fromCharCode(10))[0] : m.content}
        {streaming && <Box component="span" aria-hidden sx={{ display: "inline-block", width: "2px", height: "1em", ml: "2px", verticalAlign: "-2px", background: tokens.ink, animation: "novaCaret 1s steps(1) infinite", "@keyframes novaCaret": { "50%": { opacity: 0 } } }} />}
      </Box>
      {!streaming && m.products?.slice(0, maxProducts ?? 99).map((p) => (
        <Box key={p.id} sx={{ display: "flex", gap: 1.5, alignItems: "center", border: `1px solid ${tokens.hairline}`, borderRadius: "6px", p: clamp ? 1 : 1.25, width: "100%", background: tokens.white }}>
          <Box component={RouterLink} to={`/products/${p.id}`} aria-label={p.name} sx={{ width: clamp ? 56 : 64, height: clamp ? 72 : 84, flex: "none", background: tokens.stone, borderTop: `3px solid ${shelfColor[p.type]}`, borderRadius: "3px", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
            <ProductImage product={p} scale={0.5} />
          </Box>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography component={RouterLink} to={`/products/${p.id}`} sx={{ fontWeight: 600, fontSize: 14, textDecoration: "none", color: "inherit", display: "-webkit-box", WebkitLineClamp: clamp ? 1 : 2, WebkitBoxOrient: "vertical", overflow: "hidden", lineHeight: 1.3 }}>{p.name}</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: clamp ? "none" : "block" }}>{p.type === "book" ? p.facts[0] : p.category.name}</Typography>
            <Typography className="num" sx={{ fontWeight: 700, my: 0.25 }}>{vnd(p.price)}</Typography>
            <Button size="small" variant="contained" color="primary" disabled={p.available <= 0 || busy.has(p.id)} onClick={() => void add(p)} sx={{ minHeight: 28, fontSize: 12, px: 1.5 }}>
              {p.available <= 0 ? "Hết hàng" : "Thêm vào giỏ"}
            </Button>
          </Box>
        </Box>
      ))}
    </Box>
  );
}

export function ChatPanel({ onClose, framed = false, minimal = false }: { onClose?: () => void; framed?: boolean; minimal?: boolean }) {
  const { messages, sending, send, setFramedVisible } = useChat();
  const [text, setText] = useState("");
  const logRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  // Framed (home) card: run the first suggestion once against the real chatbot so the first view shows a real exchange.
  useEffect(() => {
    if (framed && !autoStarted && messages.length === 0) { autoStarted = true; void send(SUGGESTIONS[0]); }
  }, [framed]); // eslint-disable-line react-hooks/exhaustive-deps
  // Tell the floating launcher whether this card is on screen.
  useEffect(() => {
    if (!framed || !rootRef.current || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setFramedVisible(e.isIntersecting), { threshold: 0.4 });
    io.observe(rootRef.current);
    return () => { io.disconnect(); setFramedVisible(false); };
  }, [framed, setFramedVisible]);
  useEffect(() => { const el = logRef.current; if (el) el.scrollTop = framed && messages.length <= 2 ? 0 : el.scrollHeight; }, [messages, sending, framed]);
  const last = messages[messages.length - 1];
  const waiting = sending && !(last?.role === "assistant" && last.content);   // no text yet: show the dots
  const go = () => { if (!text.trim() || sending) return; void send(text); setText(""); };

  return (
    <Box ref={rootRef} sx={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0, p: framed ? 2 : 2.5, gap: 1.5, ...(framed ? { border: `1.5px solid ${tokens.ink}`, borderRadius: "6px" } : {}) }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Box aria-hidden sx={{ width: 9, height: 9, borderRadius: "50%", background: tokens.statusSuccess.fg }} />
        <Typography variant="h6" component="h2" sx={{ fontSize: 16 }}>Trợ lý Nova</Typography>
        <Typography variant="caption" color="text.secondary" sx={{ ml: "auto" }}>{minimal ? "Hỏi bằng tiếng Việt" : "Gợi ý từ kho hàng thật"}</Typography>
        {onClose && <IconButton size="small" onClick={onClose} aria-label="Đóng trợ lý"><Close fontSize="small" /></IconButton>}
      </Box>
      <Box ref={logRef} role="log" aria-live="polite" aria-label="Cuộc trò chuyện với Trợ lý Nova" sx={{ flex: 1, minHeight: 0, overflowY: "auto", display: "flex", flexDirection: "column", gap: framed ? 1 : 1.5, pr: 0.5, "& > *": { flexShrink: 0 } }}>
        {!(framed && messages.length > 0) && (
          <Box sx={{ background: tokens.stone, px: 1.75, py: 1.25, maxWidth: "88%", borderRadius: "6px 6px 6px 2px", fontSize: 14, lineHeight: 1.45 }}>
            Xin chào, mình là Trợ lý Nova. Bạn cứ nói mình đang cần gì, mình sẽ gợi ý sản phẩm trong cửa hàng.
          </Box>
        )}
        {messages.length === 0 && !framed && (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75, alignItems: "flex-end" }}>
            {SUGGESTIONS.map((s) => (
              <Button key={s} size="small" variant="outlined" color="primary" onClick={() => void send(s)} sx={{ textAlign: "left", justifyContent: "flex-start", maxWidth: "92%", borderRadius: "24px", height: "auto", py: 0.75, lineHeight: 1.3 }}>
                {s}
              </Button>
            ))}
          </Box>
        )}
        {messages.map((m) => <Bubble key={m.id} m={m} maxProducts={framed ? 1 : undefined} clamp={framed} streaming={sending && m === last && m.role === "assistant"} />)}
        {waiting && framed && (
          <Box aria-label="Trợ lý đang trả lời" sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <Skeleton variant="rectangular" height={44} sx={{ borderRadius: "6px", width: "80%" }} />
            <Box sx={{ display: "flex", gap: 1.5, border: `1px solid ${tokens.hairline}`, borderRadius: "6px", p: 1.25 }}>
              <Skeleton variant="rectangular" width={64} height={84} sx={{ borderRadius: "3px", flex: "none" }} />
              <Box sx={{ flex: 1 }}><Skeleton width="90%" /><Skeleton width="50%" /><Skeleton width="35%" /></Box>
            </Box>
          </Box>
        )}
        {waiting && !framed && (
          <Box aria-label="Trợ lý đang trả lời" sx={{ display: "flex", gap: 0.5, background: tokens.stone, width: "fit-content", px: 1.75, py: 1.5, borderRadius: "6px 6px 6px 2px" }}>
            {[0, 1, 2].map((i) => (
              <Box key={i} sx={{ width: 6, height: 6, borderRadius: "50%", background: tokens.muted, animation: "novaDot 1s ease-in-out infinite", animationDelay: `${i * 0.15}s`, "@keyframes novaDot": { "0%,80%,100%": { opacity: 0.3 }, "40%": { opacity: 1 } } }} />
            ))}
          </Box>
        )}
      </Box>
      {framed && (
        <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap", flex: "none" }}>
          {SUGGESTIONS.map((s, i) => (
            <Button key={s} size="small" variant="outlined" color="primary" disabled={sending} onClick={() => void send(s)} sx={{ flex: "none", whiteSpace: "nowrap", minHeight: 30, justifyContent: "flex-start", fontSize: 12.5 }}>
              {SHORT[i]}
            </Button>
          ))}
        </Box>
      )}
      <Box component="form" onSubmit={(e) => { e.preventDefault(); go(); }} sx={{ display: "flex", alignItems: "center", border: `1px solid ${tokens.hairline}`, borderRadius: "24px", pl: 2, pr: "4px", height: 44, flex: "none", "&:focus-within": { borderColor: tokens.ink, outline: `2px solid ${tokens.electronics}`, outlineOffset: 1 } }}>
        <InputBase value={text} onChange={(e) => setText(e.target.value)} placeholder="Nhắn cho Nova…" inputProps={{ "aria-label": "Tin nhắn gửi Trợ lý Nova" }} sx={{ flex: 1, fontSize: 14, "& input:focus-visible": { outline: "none" }, "& input::placeholder": { opacity: 1, color: tokens.muted } }} />
        <IconButton type="submit" disabled={!text.trim() || sending} aria-label="Gửi" sx={{ width: 34, height: 34, background: tokens.ink, color: tokens.white, "&:hover": { background: tokens.inkHover }, "&.Mui-disabled": { background: tokens.hairline, color: tokens.muted } }}>
          <Send fontSize="small" />
        </IconButton>
      </Box>
    </Box>
  );
}

/** Floating chat bubble: the panel opens above the button, without a backdrop, so the page stays usable behind it. */
export function ChatLauncher() {
  const { open, setOpen, framedVisible, messages, sending } = useChat();
  const panelRef = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(0);
  const replies = messages.filter((m) => m.role === "assistant" && m.content).length;
  useEffect(() => { if (open && !sending) setSeen(replies); }, [open, sending, replies]);
  const unread = !open && !sending && replies > seen;
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => panelRef.current?.querySelector<HTMLInputElement>("input")?.focus(), 120);
    return () => window.clearTimeout(t);
  }, [open]);
  const hidden = framedVisible && !open;
  return (
    <>
      <Grow in={open} style={{ transformOrigin: "bottom right" }} unmountOnExit>
        <Box ref={panelRef} role="dialog" aria-modal="false" aria-label="Trợ lý Nova"
          onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
          sx={{ position: "fixed", right: { xs: 16, md: 32 }, bottom: { xs: 80, md: 92 }, zIndex: 1300, width: 400, maxWidth: "calc(100vw - 32px)",
            height: "min(620px, calc(100dvh - 140px))", display: "flex", flexDirection: "column", background: tokens.white,
            border: `1.5px solid ${tokens.ink}`, borderRadius: "12px", boxShadow: "0 24px 60px rgba(17,17,17,.18)", overflow: "hidden" }}>
          <ChatPanel onClose={() => setOpen(false)} minimal />
        </Box>
      </Grow>
      <Fab variant="extended" aria-label={open ? "Thu nhỏ Trợ lý Nova" : "Mở Trợ lý Nova"} aria-expanded={open} onClick={() => setOpen(!open)}
        sx={{ position: "fixed", right: { xs: 16, md: 32 }, bottom: { xs: 16, md: 28 }, zIndex: 1300, background: tokens.ink, color: tokens.white, borderRadius: "24px", height: 48, minWidth: 48,
          width: { xs: 48, sm: open ? 48 : "auto" }, px: { xs: 0, sm: open ? 0 : 2.5 }, textTransform: "none", fontWeight: 600, display: hidden ? "none" : "inline-flex", "&:hover": { background: tokens.inkHover }, gap: { sm: 1 } }}>
        {open ? <Close fontSize="small" /> : <ChatIcon fontSize="small" />}
        {!open && <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>Trợ lý Nova</Box>}
        {unread && <Box component="span" aria-label="Có trả lời mới" sx={{ position: "absolute", top: 2, right: 4, width: 12, height: 12, borderRadius: "50%", background: tokens.error, border: `2px solid ${tokens.white}` }} />}
      </Fab>
    </>
  );
}

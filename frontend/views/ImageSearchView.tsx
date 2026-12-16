import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import InputBase from "@mui/material/InputBase";
import Tooltip from "@mui/material/Tooltip";
import Search from "@mui/icons-material/Search";
import PhotoCamera from "@mui/icons-material/PhotoCameraOutlined";
import { imageSearch, useToast } from "../lib/state";
import { tokens } from "../lib/theme";
import VoiceSearchView from "./VoiceSearchView";

export type SearchMode = "text" | "image" | "voice";

export function pickImage(input: HTMLInputElement | null) { input?.click(); }

export default function SearchBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const params = new URLSearchParams(location.search);
  const onSearch = location.pathname === "/search";
  const [mode, setMode] = useState<SearchMode>(onSearch && params.get("mode") === "image" ? "image" : onSearch && params.get("mode") === "voice" ? "voice" : "text");
  const [text, setText] = useState(onSearch ? params.get("q") ?? "" : "");
  const [listening, setListening] = useState(false);
  const [stopVoiceTick, setStopVoiceTick] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  // Keep the field in step with the URL when the user navigates elsewhere (back button, shelf links).
  useEffect(() => {
    if (!onSearch) return;
    const p = new URLSearchParams(location.search);
    setText(p.get("q") ?? "");
    const m = p.get("mode");
    setMode(m === "image" || m === "voice" ? m : "text");
  }, [location.search, onSearch]);

  useEffect(() => {
    const open = () => fileRef.current?.click();
    window.addEventListener("nova:pick-image", open);
    return () => window.removeEventListener("nova:pick-image", open);
  }, []);

  const submit = (m: SearchMode = mode, q = text) => {
    const t = q.trim();
    if (!t) return;
    navigate(`/search?q=${encodeURIComponent(t)}${m === "voice" ? "&mode=voice" : ""}`);
  };

  const handleListeningChange = useCallback((v: boolean) => setListening(v), []);
  const onCamera = () => { setStopVoiceTick((n) => n + 1); fileRef.current?.click(); };

  const onFile = (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) { toast.show("Tệp được chọn không phải là ảnh. Hãy chọn tệp JPG, PNG hoặc WebP.", "warning"); return; }
    imageSearch.set(f);
    navigate(`/search?mode=image&t=${Date.now()}`);
  };

  const placeholder = listening ? "Đang nghe, bạn cứ nói…" : "Tìm sách, tai nghe, áo thun…";
  const tool = { width: 36, height: 36, flex: "none", color: tokens.ink, "&:hover": { background: tokens.stone } };

  return (
    <Box sx={{ flex: 1, maxWidth: 680, minWidth: 0 }}>
      <Box component="form" role="search" onSubmit={(e) => { e.preventDefault(); submit(); }}
        sx={{ display: "flex", alignItems: "center", gap: 0.5, height: 44, border: `1.5px solid ${tokens.ink}`, borderRadius: "24px", pl: 1.75, pr: "4px", background: tokens.white,
          "&:focus-within": { outline: `2px solid ${tokens.electronics}`, outlineOffset: 2 } }}>
        <Search aria-hidden sx={{ fontSize: 20, color: tokens.muted, flex: "none", mr: 0.5 }} />
        {listening && (
          <Box aria-hidden sx={{ width: 10, height: 10, borderRadius: "50%", background: tokens.error, flex: "none", animation: "novaPulse 1.1s ease-in-out infinite",
            "@keyframes novaPulse": { "0%,100%": { transform: "scale(1)", opacity: 1 }, "50%": { transform: "scale(1.6)", opacity: 0.45 } } }} />
        )}
        <InputBase value={text} onChange={(e) => { setText(e.target.value); if (!listening) setMode("text"); }} placeholder={placeholder}
          inputProps={{ "aria-label": mode === "voice" ? "Nội dung nhận được từ giọng nói, có thể chỉnh sửa" : "Tìm sản phẩm", "data-attr": "searchQuery" }}
          sx={{ flex: 1, minWidth: 0, fontSize: 15, "& input:focus-visible": { outline: "none" }, "& input::placeholder": { opacity: 1, color: tokens.muted } }} />
        <Tooltip title="Tìm bằng ảnh">
          <IconButton onClick={onCamera} aria-label="Tìm bằng ảnh" sx={tool}><PhotoCamera sx={{ fontSize: 21 }} /></IconButton>
        </Tooltip>
        <VoiceSearchView
          listening={listening}
          stopTrigger={stopVoiceTick}
          onListeningChange={handleListeningChange}
          onStart={() => setMode("voice")}
          onTranscript={setText}
          onUnsupported={() => setMode("text")}
        />
        <Box aria-hidden sx={{ width: "1px", height: 22, background: tokens.hairline, mx: 0.5, flex: "none" }} />
        <Tooltip title="Tìm kiếm">
          <IconButton type="submit" aria-label="Tìm kiếm" sx={{ background: tokens.ink, color: tokens.white, width: 36, height: 36, flex: "none", "&:hover": { background: tokens.inkHover } }}>
            <Search sx={{ fontSize: 20 }} />
          </IconButton>
        </Tooltip>
      </Box>
      <input ref={fileRef} type="file" accept="image/*" hidden data-attr="searchImage" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
    </Box>
  );
}

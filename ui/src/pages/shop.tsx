// Search Products: HomeView, ImageSearchView, VoiceSearchView, SearchResultView, ProductDetailView.
import { useEffect, useRef, useState } from "react";
import {
  Box, Button, ButtonGroup, Card, CardActionArea, CardMedia, Chip, CircularProgress, Fade, IconButton, Input, InputBase, LinearProgress,
  Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, ToggleButton, ToggleButtonGroup,
  Tooltip, Typography,
} from "@mui/material";
import { imgOf, left, money, useView, variantName, type E } from "../nova";
import { Btn, Empty, Note, ProductCard, productGrid, SelectField, Sign, Stars, T } from "../kit";
import { Icon } from "../icons";
import { ShopShell } from "../shell";
import { C, ease, enter, fadeIn, float, lift, mono, ripple, rise, slideLeft, wave, zoomIn } from "../theme";

const CHIPS = ["Tai nghe", "Máy ảnh", "Loa", "Đồng hồ thông minh", "Máy tính bảng", "Bàn phím"];

const roundBtn = {
  minWidth: 0, minHeight: 44, px: { xs: 1.5, md: 2 }, flexShrink: 0, bgcolor: C.soft, color: C.moss, fontWeight: 700,
  "& .MuiButton-startIcon": { mr: { xs: 0, md: 1 }, ml: { xs: 0, md: -0.5 } },
  "&:hover": { bgcolor: C.lime },
};
const wideOnly = { display: { xs: "none", md: "inline" } };

// ------------------------------------------------------------------ HomeView
export function HomeView() {
  const v = useView();
  const featured = v.rows("outsubFeaturedList");
  const art = featured.filter((p) => String(p.images?.[0]?.url ?? "").startsWith("/products/")).slice(0, 3);
  return (
    <ShopShell search={false} bare>
      <Paper
        elevation={0}
        sx={{
          position: "relative", overflow: "hidden", mt: 1, borderRadius: 8, bgcolor: C.moss, color: "#fff",
          display: "grid", gridTemplateColumns: { lg: "minmax(0,1.25fr) minmax(0,0.75fr)" },
        }}
      >
        <Box sx={{ position: "relative", px: { xs: 3.5, sm: 7 }, py: { xs: 6, sm: 8 } }}>
          <Typography variant="h1" sx={{ fontSize: { xs: 44, sm: 64 }, lineHeight: 0.98, ...enter(1, rise, 700) }}>
            <Box component="span" sx={{ display: "block" }}>Khám phá thiết bị</Box>
            <Box component="span" sx={{ display: "block", color: C.lime }}>hợp với bạn.</Box>
          </Typography>
          <Typography sx={{ mt: 2.5, maxWidth: 520, color: "rgba(255,255,255,.8)", ...enter(2) }}>
            Gõ điều bạn cần, nói bằng tiếng Việt hoặc tải lên một bức ảnh. Nova tìm sản phẩm phù hợp trong vài giây.
          </Typography>
          <Paper
            elevation={0}
            sx={{
              mt: 4, display: "flex", alignItems: "center", gap: 1, borderRadius: 999, py: 1, pl: 2.5, pr: 1,
              boxShadow: "0 24px 50px -18px rgba(0,0,0,.55)", ...enter(3),
            }}
          >
            <Icon name="search" size={20} sx={{ color: C.mut }} />
            <InputBase
              data-attr="inKeyword" value={v.val("inKeyword")} onChange={(e) => v.set("inKeyword", e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && v.act("subSearch")}
              placeholder="vd. tai nghe chống ồn" sx={{ flex: 1, minWidth: 0, fontSize: { xs: 16, sm: 17 }, fontWeight: 500 }}
            />
            <T n="inKeyword" />
            <Tooltip title="Tìm bằng giọng nói"><Button data-attr="subSearchByVoice" onClick={() => v.act("subSearchByVoice")} startIcon={<Icon name="mic" />} sx={roundBtn} aria-label="Tìm bằng giọng nói"><Box component="span" sx={wideOnly}>Giọng nói</Box><T n="subSearchByVoice" /></Button></Tooltip>
            <Tooltip title="Tìm bằng hình ảnh"><Button data-attr="subSearchByImage" onClick={() => v.act("subSearchByImage")} startIcon={<Icon name="camera" />} sx={roundBtn} aria-label="Tìm bằng hình ảnh"><Box component="span" sx={wideOnly}>Hình ảnh</Box><T n="subSearchByImage" /></Button></Tooltip>
            <Btn attr="subSearch" tone="lime" onClick={() => v.act("subSearch")} sx={{ display: { xs: "none", sm: "inline-flex" } }}>Tìm kiếm</Btn>
          </Paper>
          <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1, mt: 2.5 }}>
            {CHIPS.map((c, i) => (
              <Chip
                key={c} label={c} clickable onClick={() => v.act("subSearch", { inKeyword: c })}
                sx={{
                  color: "#fff", bgcolor: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.25)", fontWeight: 600,
                  "&:hover": { bgcolor: C.lime, color: C.moss, borderColor: C.lime },
                }}
              />
            ))}
          </Stack>
        </Box>
        <Box sx={{ display: { xs: "none", lg: "grid" }, gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 1.5, p: 2.5, pl: 0 }}>
          {art.map((p, i) => (
            <CardMedia
              key={p.id} image={imgOf(p)} title={p.name}
              sx={{ borderRadius: 6, gridRow: i === 0 ? "span 2" : undefined, minHeight: 160, ...enter(i + 1, zoomIn, 900), transition: `transform .6s ${ease}`, "&:hover": { transform: "scale(1.03)" } }}
            />
          ))}
        </Box>
      </Paper>

      <Box component="section" sx={{ mt: 7 }}>
        <Stack direction="row" sx={{ alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 1.5, mb: 3 }}>
          <Typography variant="h4" component="h2" sx={{ fontSize: 30 }}>Sản phẩm nổi bật còn hàng<T n="outsubFeaturedList" /></Typography>
          <Typography variant="body2" color="text.secondary">Bán chạy và được xem nhiều nhất</Typography>
        </Stack>
        <Box sx={productGrid}>
          {featured.map((p, i) => <ProductCard key={p.id} p={p} index={i} attr="outsubFeaturedList" onOpen={() => v.act(`outsubFeaturedList:${i}`)} />)}
        </Box>
      </Box>
    </ShopShell>
  );
}

// ------------------------------------------------------------------ ImageSearchView
export function ImageSearchView() {
  const v = useView();
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState("");
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const pick = (f: File | undefined) => {
    if (!f) return;
    setFile(f);
    setUrl(URL.createObjectURL(f));
  };
  return (
    <ShopShell crumb={["Trang chủ", "Tìm bằng hình ảnh"]}>
      <Box sx={{ mx: "auto", maxWidth: 720 }}>
        <Box sx={{ mb: 3, textAlign: "center" }}>
          <Typography variant="h3" component="h1" sx={{ mt: 1, fontSize: 36, textWrap: "balance" }}>Tải ảnh, tìm sản phẩm tương tự</Typography>
          <Typography color="text.secondary" sx={{ mt: 0.75 }}>Ảnh được phân tích bằng mạng MobileNet v2; chỉ hiện sản phẩm giống từ 65% trở lên.</Typography>
        </Box>
        <Card sx={{ p: { xs: 3, sm: 4 } }}>
          <Input type="file" inputRef={input} inputProps={{ accept: "image/*" }} onChange={(e) => pick((e.target as HTMLInputElement).files?.[0])} sx={{ display: "none" }} />
          <CardActionArea
            data-attr="inImage"
            onClick={() => input.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
            onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files[0]); }}
            sx={{
              position: "relative", minHeight: 300, borderRadius: 5, overflow: "hidden", display: "grid", placeItems: "center",
              border: "2px dashed", borderColor: over ? C.moss : "#cfd2c8", bgcolor: over ? "#f3f6ee" : C.paper,
              transition: "border-color .25s, background-color .25s", "&:hover": { borderColor: C.moss },
            }}
          >
            {url ? (
              <CardMedia key={url} image={url} title="Ảnh đã chọn" sx={{ position: "absolute", inset: 12, backgroundSize: "contain", ...enter(0, zoomIn, 450) }} />
            ) : (
              <Stack spacing={1} sx={{ alignItems: "center", color: "text.secondary", animation: `${fadeIn} .4s both` }}>
                <Sign icon="upload" size={64} sx={{ animation: `${float} 2.4s ease-in-out infinite` }} />
                <Typography sx={{ mt: 1, fontWeight: 700, color: "text.primary" }}>Kéo thả hoặc bấm để chọn ảnh</Typography>
                <Typography variant="body2">JPG, PNG, WebP</Typography>
              </Stack>
            )}
            <Fade in={v.busy && Boolean(file)} unmountOnExit>
              <Stack spacing={1.5} sx={{ alignItems: "center", justifyContent: "center", position: "absolute", inset: 0, bgcolor: "rgba(255,255,255,.72)", backdropFilter: "blur(4px)" }}>
                <CircularProgress />
                <Typography sx={{ fontWeight: 700, color: C.moss }}>Đang phân tích ảnh…</Typography>
              </Stack>
            </Fade>
          </CardActionArea>
          <T n="inImage" />
          <Box sx={{ mt: 2 }}><Note text={v.text("outMessage")} /></Box>
          <Btn attr="subUpload" icon="search" fullWidth sx={{ mt: 2 }} disabled={!file} onClick={() => file && v.act("subUpload", { inImage: file })}>Tìm sản phẩm tương tự</Btn>
        </Card>
      </Box>
    </ShopShell>
  );
}

// ------------------------------------------------------------------ VoiceSearchView
type Rec = { lang: string; interimResults: boolean; start(): void; stop(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };

export function VoiceSearchView() {
  const v = useView();
  const [text, setText] = useState(v.text("outRecognizedText"));
  const [status, setStatus] = useState(v.text("outListeningStatus"));
  const [on, setOn] = useState(false);
  const rec = useRef<Rec | null>(null);
  const finalText = useRef("");
  useEffect(() => {
    const W = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    const SR = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!SR) { setStatus("Trình duyệt không hỗ trợ nhận dạng giọng nói. Hãy gõ câu cần tìm vào ô bên dưới."); return; }
    const r = new SR();
    r.lang = "vi-VN";
    r.interimResults = true;
    r.onresult = (e) => {
      let t = "";
      for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
      setText(t);
      if (e.results[e.results.length - 1].isFinal) finalText.current = t;
    };
    r.onerror = (e) => setStatus(e.error === "not-allowed" ? "Bạn chưa cho phép dùng micro." : "Không nghe rõ, bấm micro để nói lại.");
    r.onend = () => {
      setOn(false);
      if (finalText.current) { setStatus(`Đang tìm “${finalText.current}”…`); v.act("subStop", { outRecognizedText: finalText.current }); }
    };
    rec.current = r;
    const t = setTimeout(() => start(), 350);
    return () => { clearTimeout(t); r.onend = null; try { r.stop(); } catch { /* not started */ } };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  function start() {
    if (!rec.current) return;
    finalText.current = "";
    try { rec.current.start(); setOn(true); setStatus("Đang nghe… hãy nói tên sản phẩm bạn cần."); } catch { /* already listening */ }
  }
  return (
    <ShopShell crumb={["Trang chủ", "Tìm bằng giọng nói"]}>
      <Box sx={{ mx: "auto", maxWidth: 640, textAlign: "center" }}>
        <Box>
          <Typography variant="h3" component="h1" sx={{ mt: 1, fontSize: 36 }}>Nói điều bạn cần</Typography>
          <Typography color="text.secondary" sx={{ mt: 0.75 }}>Nhận dạng tiếng Việt ngay trên trình duyệt (Chrome, Edge).</Typography>
        </Box>
        <Card sx={{ mt: 4, p: 4, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
          <Box sx={{ position: "relative", width: 160, height: 160, display: "grid", placeItems: "center" }}>
            {on && [0, 1, 2].map((i) => (
              <Box key={i} sx={{ position: "absolute", inset: 0, borderRadius: "50%", bgcolor: "rgba(38,56,43,.15)", animation: `${ripple} 2s ease-out infinite`, animationDelay: `${i * 0.6}s` }} />
            ))}
            <IconButton
              aria-label="Bắt đầu nghe" onClick={start}
              sx={{ width: 128, height: 128, bgcolor: C.moss, color: C.lime, fontSize: 40, fontWeight: 800, boxShadow: lift, "&:hover": { bgcolor: C.mossDark } }}
            >
              <Icon name="mic" size={48} />
            </IconButton>
          </Box>
          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", height: 32 }} aria-hidden>
            {Array.from({ length: 11 }).map((_, i) => (
              <Box key={i} sx={{
                width: 6, height: 10 + ((i * 7) % 22), borderRadius: 3, bgcolor: C.moss, transformOrigin: "center",
                transform: "scaleY(.35)", animation: on ? `${wave} ${0.9 + (i % 4) * 0.15}s ease-in-out infinite` : "none",
              }} />
            ))}
          </Stack>
          <Typography data-attr="outListeningStatus" sx={{ fontWeight: 650 }}>{status}<T n="outListeningStatus" /></Typography>
          <TextField
            data-attr="outRecognizedText" fullWidth label={<>Câu nhận dạng được (có thể sửa)<T n="outRecognizedText" /></>}
            value={text} onChange={(e) => setText(e.target.value)} placeholder="Câu bạn nói sẽ hiện ở đây"
            slotProps={{ inputLabel: { shrink: true }, htmlInput: { style: { textAlign: "center", fontSize: 20, fontWeight: 700 } } }}
          />
          <Box sx={{ width: "100%" }}><Note text={v.text("outMessage")} /></Box>
          <Btn attr="subStop" icon="search" fullWidth size="large" onClick={() => v.act("subStop", { outRecognizedText: text })}>Dừng và tìm kiếm</Btn>
        </Card>
      </Box>
    </ShopShell>
  );
}

// ------------------------------------------------------------------ SearchResultView
export function SearchResultView() {
  const v = useView();
  const rows = v.rows("outsubResultList");
  return (
    <ShopShell crumb={["Trang chủ", "Kết quả tìm kiếm"]}>
      <Stack direction="row" sx={{ alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 1.5, mt: 1, mb: 2.5 }}>
        <Box>
          <Typography variant="h3" component="h1" sx={{ fontSize: 34 }}>Kết quả tìm kiếm</Typography>
          <Typography color="text.secondary" data-attr="outMessage">{v.text("outMessage")}<T n="outMessage" /></Typography>
        </Box>
        <Chip icon={<Icon name="sparkle" size={16} />} label="Xếp hạng bởi AI-2" variant="outlined" sx={{ bgcolor: "#fff", borderColor: C.line, "& .MuiChip-icon": { color: C.moss, ml: 1 } }} />
      </Stack>
      <Card sx={{ mb: 3.5, p: 2, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.5 }}>
        <SelectField attr="inBrand" label="Thương hiệu" options={v.options("inBrand")} sx={{ flex: 1, minWidth: 200 }} />
        <SelectField attr="inPriceRange" label="Khoảng giá" options={v.options("inPriceRange")} sx={{ flex: 1, minWidth: 200 }} />
        <SelectField attr="inSortBy" label="Sắp xếp" options={v.options("inSortBy")} sx={{ flex: 1, minWidth: 200 }} />
        <Btn attr="subFilter" icon="sliders" onClick={() => v.act("subFilter")}>Lọc</Btn>
      </Card>
      {rows.length ? (
        <Box sx={productGrid} data-attr="outsubResultList">
          {rows.map((p, i) => <ProductCard key={p.id} p={p} index={i} onOpen={() => v.act(`outsubResultList:${i}`)} />)}
        </Box>
      ) : (
        <Empty icon="search">
          <Typography sx={{ fontWeight: 700, color: "text.primary" }}>Không có sản phẩm phù hợp</Typography>
          <Typography variant="body2">Thử từ khóa khác, bỏ bớt bộ lọc, hoặc tìm bằng hình ảnh.</Typography>
        </Empty>
      )}
      <T n="outsubResultList" />
    </ShopShell>
  );
}

// ------------------------------------------------------------------ ProductDetailView
function SectionTitle({ title, note, attr }: { title: string; note?: string; attr?: string }) {
  return (
    <Box sx={{ mb: 2 }}>
      <Typography variant="h5" component="h2" sx={{ fontSize: 26 }}>{title}{attr && <T n={attr} />}</Typography>
      {note && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{note}</Typography>}
    </Box>
  );
}

const SPEC_LABELS: Record<string, string> = {
  "Product Dimensions": "Kích thước", "Item Weight": "Khối lượng", "Item model number": "Mã sản phẩm",
  "Batteries": "Pin", "Is Discontinued By Manufacturer": "Ngừng sản xuất", "Department": "Danh mục",
  "Manufacturer": "Nhà sản xuất", "Brand": "Thương hiệu", "Compatible Devices": "Thiết bị tương thích",
  "Connectivity Technology": "Công nghệ kết nối", "Keyboard Description": "Mô tả bàn phím",
  "Recommended Uses For Product": "Nhu cầu sử dụng", "Special Feature": "Tính năng nổi bật",
  "Color": "Màu sắc", "Operating System": "Hệ điều hành", "Number of Keys": "Số phím",
  "Keyboard backlighting color support": "Đèn nền bàn phím", "Screen Size": "Kích thước màn hình",
  "Standing screen display size": "Kích thước màn hình", "Max Screen Resolution": "Độ phân giải tối đa",
  "RAM": "RAM", "Memory Speed": "Tốc độ RAM", "Hard Drive": "Ổ cứng", "Processor": "Bộ xử lý",
  "Chipset": "Chipset", "Battery Life": "Thời lượng pin", "Battery Type": "Loại pin",
  "Power Source": "Nguồn điện", "Voltage": "Điện áp", "Wattage": "Công suất",
  "Wireless Communication Technology": "Kết nối không dây", "Bluetooth": "Bluetooth",
  "Form Factor": "Kiểu dáng", "Model Name": "Tên model", "Model Number": "Mã model",
  "Series": "Dòng sản phẩm", "Country of Origin": "Xuất xứ", "Date First Available": "Ngày ra mắt",
  "Best Sellers Rank": "Xếp hạng bán chạy", "Customer Reviews": "Đánh giá",
  "Are Batteries Included": "Kèm pin", "Battery Cell Composition": "Loại pin",
  "Noise Cancellation": "Chống ồn", "Headphones Jack": "Cổng tai nghe",
  "Microphone Form Factor": "Kiểu micro", "Water Resistance Level": "Khả năng chống nước",
  "Built-In Media": "Phụ kiện kèm theo", "Human Interface Input": "Cách nhập liệu",
  "Movement Detection Technology": "Cảm biến chuyển động", "Scanner Resolution": "Độ phân giải quét",
  "Max Number of Supported Devices": "Số thiết bị hỗ trợ", "Total USB Ports": "Cổng USB",
  "Hardware Interface": "Giao diện phần cứng", "Compatible Phone Models": "Dòng điện thoại tương thích",
};

function specRows(specifications: unknown): [string, string][] {
  if (specifications && typeof specifications === "object" && !Array.isArray(specifications)) {
    const rows = Object.entries(specifications as Record<string, unknown>)
      .filter(([, value]) => value !== null && value !== undefined && String(value).trim() !== "")
      .map(([key, value]) => [SPEC_LABELS[key] ?? key, String(value)] as [string, string]);
    return rows.length ? rows : [["Thông số", "Đang cập nhật"]];
  }
  if (typeof specifications !== "string" || !specifications.trim()) return [["Thông số", "Đang cập nhật"]];
  let data: unknown;
  try { data = JSON.parse(specifications); } catch { return [["Thông số", specifications]]; }
  return specRows(data);
}

export function ProductDetailView() {
  const v = useView();
  const p = v.data<E>("outProductInfo");
  const variants = v.rows("outVariantList");
  const reviews = v.rows("outReviewList");
  const similar = v.rows("outsubSimilarList");
  const [img, setImg] = useState(0);
  const [shown, setShown] = useState(6);                // reviews shown; written reviews first, newest first
  if (!p) return <ShopShell><Empty>{v.text("outMessage") || "Không tìm thấy sản phẩm."}</Empty></ShopShell>;
  const sel = variants.find((x) => String(x.id) === v.val("inVariant")) ?? variants[0];
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const qty = Math.max(1, Number(v.val("inQuantity")) || 1);
  const images: E[] = p.images?.length ? p.images : [{ url: imgOf(p) }];
  return (
    <ShopShell crumb={["Trang chủ", "Kết quả tìm kiếm", p.name]}>
      <Box sx={{ display: "grid", gap: 5, alignItems: "start", gridTemplateColumns: { lg: "1.05fr 0.95fr" } }}>
        <Box>
          <Card sx={{ position: "relative", aspectRatio: "1 / 1", border: 0, borderRadius: 7.5 }}>
            <CardMedia key={img} image={images[img]?.url} title={p.name} sx={{ position: "absolute", inset: 0, animation: `${fadeIn} .45s ${ease} both` }} />
            <T n="outProductInfo" sx={{ position: "absolute", left: 12, top: 12 }} />
          </Card>
          {images.length > 1 && (
            <Stack direction="row" spacing={1.25} sx={{ mt: 1.5 }}>
              {images.map((im, i) => (
                <CardActionArea key={i} onClick={() => setImg(i)}
                  sx={{ width: 80, height: 80, borderRadius: 4, overflow: "hidden", border: "2px solid", borderColor: i === img ? C.moss : "transparent", opacity: i === img ? 1 : 0.7, transition: "all .2s", "&:hover": { opacity: 1 } }}>
                  <CardMedia image={im.url} sx={{ width: "100%", height: "100%" }} />
                </CardActionArea>
              ))}
            </Stack>
          )}
        </Box>

        <Card sx={{ p: 3.5, borderRadius: 7.5, position: { lg: "sticky" }, top: { lg: 96 } }}>
          <Typography variant="h3" component="h1" title={p.name}
            sx={{ fontSize: p.name.length > 60 ? 24 : 34, lineHeight: 1.2, textWrap: "balance", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{p.name}</Typography>
          <Typography sx={{ mt: 0.75, color: "text.secondary" }}>{p.brand?.name} · {p.category?.name}</Typography>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", mt: 1, color: "text.secondary", fontSize: 14 }}>
            {reviews.length ? <><Stars n={avg} /><Typography variant="body2">{avg.toFixed(1)} · {reviews.length} đánh giá</Typography></> : <Typography variant="body2">Chưa có đánh giá</Typography>}
          </Stack>
          <Typography key={sel?.id} sx={{ mt: 2.5, fontSize: 32, fontWeight: 800, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", ...enter(0, fadeIn, 300) }}>{money(sel?.price)}</Typography>
          <Typography sx={{ mt: 1, fontSize: 15, color: "#4a4e47" }}>{p.description}</Typography>

          <Typography sx={{ mt: 3, mb: 1.25, fontWeight: 700 }}>Phiên bản<T n="inVariant" /></Typography>
          <ToggleButtonGroup
            data-attr="inVariant" exclusive value={v.val("inVariant")} onChange={(_, val) => val && v.set("inVariant", String(val))}
            sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.25, "& .MuiToggleButtonGroup-grouped": { m: 0, border: `1.5px solid ${C.line} !important`, borderRadius: "16px !important" } }}
          >
            {variants.map((x) => {
              const n = left(x);
              return (
                <ToggleButton key={x.id} value={String(x.id)} disabled={n <= 0}
                  sx={{
                    display: "block", textAlign: "left", textTransform: "none", px: 2, py: 1.5, color: "text.primary", transition: `all .25s ${ease}`,
                    "&.Mui-selected": { bgcolor: "#f3f6ee", borderColor: `${C.moss} !important`, boxShadow: `inset 0 0 0 1px ${C.moss}` },
                    "&.Mui-selected:hover": { bgcolor: "#eaf0e2" },
                  }}>
                  <Typography sx={{ fontWeight: 700 }}>{variantName(x) || "Tiêu chuẩn"}</Typography>
                  <Typography sx={{ fontSize: 12.5, color: "text.secondary" }}>{money(x.price)} · {n > 0 ? `còn ${n}` : "hết hàng"}</Typography>
                </ToggleButton>
              );
            })}
          </ToggleButtonGroup>

          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mt: 3 }}>
            <Paper variant="outlined" data-attr="inQuantity" sx={{ display: "flex", alignItems: "center", height: 46, borderRadius: 999, borderColor: C.line, borderWidth: 1.5, px: 0.5 }}>
              <IconButton size="small" aria-label="Giảm số lượng" disabled={qty <= 1} onClick={() => v.set("inQuantity", String(Math.max(1, qty - 1)))}><Icon name="minus" size={16} /></IconButton>
              <Typography aria-live="polite" sx={{ width: 32, textAlign: "center", fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{qty}</Typography>
              <IconButton size="small" aria-label="Tăng số lượng" onClick={() => v.set("inQuantity", String(qty + 1))}><Icon name="plus" size={16} /></IconButton>
            </Paper>
            <T n="inQuantity" />
            <Btn attr="subAddToCart" icon="bag" sx={{ flex: 1 }} onClick={() => v.act("subAddToCart")}>Thêm vào giỏ hàng</Btn>
          </Stack>
          <Box sx={{ mt: 1.5 }}><Note text={v.text("outMessage")} /></Box>
          <Box sx={{ mt: 3, pt: 2.5, borderTop: `1px solid ${C.line}`, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 1.5 }}>
            {([["shield", "Bảo hành chính hãng của nhà sản xuất"], ["truck", "Giao nhanh, thu tiền khi nhận"], ["refresh", "Đổi trả trong 7 ngày"]] as const).map(([s, t]) => (
              <Stack key={t} spacing={0.75}><Sign icon={s} size={32} tone="soft" /><Typography sx={{ fontSize: 12.5, color: "text.secondary" }}>{t}</Typography></Stack>
            ))}
          </Box>
        </Card>
      </Box>

      <Box sx={{ mt: 7, display: "grid", gap: 3, gridTemplateColumns: { lg: "1fr 1fr" } }}>
        <Box>
          <SectionTitle title="Phiên bản và tồn kho" attr="outVariantList" />
          <TableContainer component={Card}>
            <Table size="small">
              <TableHead><TableRow><TableCell>SKU</TableCell><TableCell>Phiên bản</TableCell><TableCell align="right">Giá</TableCell><TableCell align="right">Còn</TableCell></TableRow></TableHead>
              <TableBody>
                {variants.map((x) => (
                  <TableRow key={x.id} hover>
                    <TableCell sx={{ fontFamily: mono, fontSize: 12 }}>{x.sku}</TableCell><TableCell>{variantName(x)}</TableCell>
                    <TableCell align="right">{money(x.price)}</TableCell><TableCell align="right" sx={{ fontWeight: 700 }}>{left(x)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
        <Box>
          <SectionTitle title="Mô tả và thông số" />
          <TableContainer component={Card}>
            <Table size="small">
              <TableBody>
                {([["Danh mục", p.category?.name], ["Thương hiệu", p.brand?.name], ["Mô tả", p.description]] as [string, unknown][]).map(([k, val]) => (
                  <TableRow key={k}><TableCell sx={{ width: 140, color: "text.secondary" }}>{k}</TableCell><TableCell>{val == null ? "" : String(val)}</TableCell></TableRow>
                ))}
                {specRows(p.specifications).map(([k, val], i) => (
                  <TableRow key={`spec-${i}`}><TableCell sx={{ width: 140, color: "text.secondary" }}>{k}</TableCell><TableCell>{val}</TableCell></TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Box>

      <Box component="section" sx={{ mt: 7 }}>
        <SectionTitle title="Đánh giá" attr="outReviewList" />
        {reviews.length ? (
          <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { lg: "320px 1fr" } }}>
            <Card sx={{ p: 3, display: "flex", alignItems: "center", gap: 2.5 }}>
              <Box>
                <Typography sx={{ fontSize: 52, fontWeight: 800, lineHeight: 1, letterSpacing: "-0.04em" }}>{avg.toFixed(1)}</Typography>
                <Stars n={avg} />
                <Typography sx={{ fontSize: 12, color: "text.secondary" }}>{reviews.length} đánh giá</Typography>
              </Box>
              <Stack spacing={0.75} sx={{ flex: 1 }}>
                {[5, 4, 3, 2, 1].map((s) => {
                  const c = reviews.filter((r) => r.rating === s).length;
                  return (
                    <Stack key={s} direction="row" spacing={1} sx={{ alignItems: "center" }}>
                      <Typography sx={{ width: 36, fontSize: 12 }}>{s} sao</Typography>
                      <LinearProgress variant="determinate" value={(c / reviews.length) * 100}
                        sx={{ flex: 1, height: 8, borderRadius: 4, bgcolor: C.soft, "& .MuiLinearProgress-bar": { bgcolor: C.star, borderRadius: 4 } }} />
                      <Typography sx={{ width: 16, fontSize: 12, textAlign: "right" }}>{c}</Typography>
                    </Stack>
                  );
                })}
              </Stack>
            </Card>
            <Box sx={{ display: "grid", gap: 1.5, gridTemplateColumns: { sm: "1fr 1fr" } }}>
              {[...reviews].sort((a, b) => Number(Boolean(b.comment)) - Number(Boolean(a.comment)) || String(b.createdAt).localeCompare(String(a.createdAt)))
                .slice(0, shown).map((r) => (
                <Card key={r.id} sx={{ p: 2.5 }}>
                  <Stars n={r.rating} />
                  {r.comment && <Typography sx={{ mt: 1 }}>{r.comment}</Typography>}
                  <Typography sx={{ mt: 1, fontSize: 12, color: "text.secondary" }}>Khách đã mua · {new Date(r.createdAt).toLocaleDateString("vi-VN")}</Typography>
                </Card>
              ))}
              {shown < reviews.length && (
                <Btn tone="ghost" sx={{ gridColumn: { sm: "span 2" }, justifySelf: "center" }} onClick={() => setShown(shown + 6)}>
                  Xem thêm đánh giá ({reviews.length - shown})
                </Btn>
              )}
            </Box>
          </Box>
        ) : <Empty icon="star">Sản phẩm chưa có đánh giá.</Empty>}
      </Box>

      <Box component="section" sx={{ mt: 7 }}>
        <SectionTitle title="Sản phẩm tương tự còn hàng" note="Gợi ý bởi AI-1 theo sản phẩm bạn đang xem" attr="outsubSimilarList" />
        {similar.length ? (
          <Box sx={productGrid}>
            {similar.map((x, i) => <ProductCard key={x.id} p={x} index={i} onOpen={() => v.act(`outsubSimilarList:${i}`)} />)}
          </Box>
        ) : <Empty icon="sparkle">Chưa có gợi ý cho sản phẩm này.</Empty>}
      </Box>
    </ShopShell>
  );
}

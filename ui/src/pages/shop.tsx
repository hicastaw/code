// Search Products: HomeView, ImageSearchView, VoiceSearchView, SearchResultView, ProductDetailView.
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Box, Card, CardActionArea, CardMedia, CircularProgress, Fade, IconButton, Input, InputBase, LinearProgress, Pagination,
  Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from "@mui/material";
import { imgOf, left, money, useView, variantName, type E } from "../nova";
import { Btn, Empty, Note, ProductCard, productGrid, SelectField, Sign, Stars, T } from "../kit";
import { Icon } from "../icons";
import { HeaderField, ShopShell } from "../shell";
import { C, ease, enter, fadeIn, mono, ripple, wave, zoomIn } from "../theme";

function Panel({ title, note, attr, children, sx }: { title: string; note?: string; attr?: string; children: ReactNode; sx?: object }) {
  return (
    <Box component="section" sx={{ mt: 4, ...sx }}>
      <Stack direction="row" sx={{ alignItems: "baseline", justifyContent: "space-between", flexWrap: "wrap", gap: 1, mb: 1.5 }}>
        <Typography variant="h5" component="h2">{title}{attr && <T n={attr} />}</Typography>
        {note && <Typography sx={{ fontSize: 14, color: "text.secondary" }}>{note}</Typography>}
      </Stack>
      {children}
    </Box>
  );
}

export function HomeView() {
  const v = useView();
  const featured = v.rows("outsubFeaturedList");
  const lead = featured.find((p) => String(p.images?.[0]?.url ?? "").startsWith("/products/")) ?? featured[0];
  const leadIndex = featured.indexOf(lead);
  return (
    <ShopShell bare searchSlot={
      <HeaderField>
        <Icon name="search" sx={{ color: C.mut }} />
        <InputBase
          data-attr="inKeyword" value={v.val("inKeyword")} onChange={(e) => v.set("inKeyword", e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && v.act("subSearch")} inputProps={{ "aria-label": "Từ khóa" }}
          placeholder="Bạn tìm gì hôm nay?" sx={{ flex: 1, minWidth: 0, fontSize: 15 }}
        />
        <T n="inKeyword" />
        <Btn attr="subSearch" tone="dark" onClick={() => v.act("subSearch")} sx={{ minHeight: 34, px: 2, borderRadius: "4px" }}>Tìm</Btn>
      </HeaderField>
    }>
      <Paper elevation={0} sx={{ mt: 3, display: "grid", gridTemplateColumns: { xs: "1fr", md: "28px 1fr 1fr" }, minHeight: { md: 300 }, overflow: "hidden", ...enter(0) }}>
        <Box sx={{ bgcolor: C.cobalt, height: { xs: 12, md: "auto" } }} />
        {lead && (
          <CardActionArea onClick={() => v.act(`outsubFeaturedList:${leadIndex}`)} aria-label={lead.name}
            sx={{ bgcolor: C.paper, borderRight: { md: `1px solid ${C.line}` }, borderBottom: { xs: `1px solid ${C.line}`, md: 0 } }}>
            <CardMedia image={imgOf(lead)} title={lead.name} sx={{ height: { xs: 180, md: 260 }, mx: 4, backgroundSize: "contain", mixBlendMode: "multiply" }} />
          </CardActionArea>
        )}
        <Stack sx={{ p: { xs: 2.5, md: 4.5 }, justifyContent: "space-between", gap: 3 }}>
          <Box>
            <Typography variant="h1" sx={{ fontSize: { xs: 28, md: 40 } }}>
              Chụp món bạn thích, Nova tìm ra ngay.
            </Typography>
            <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1, mt: 2.5 }}>
              <Btn attr="subSearchByImage" tone="outline" icon="camera" onClick={() => v.act("subSearchByImage")}>Tìm bằng hình ảnh</Btn>
              <Btn attr="subSearchByVoice" tone="outline" icon="mic" onClick={() => v.act("subSearchByVoice")}>Tìm bằng giọng nói</Btn>
            </Stack>
          </Box>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, borderTop: `2px solid ${C.ink}` }}>
            {([["Hơn 300", "sản phẩm chính hãng"], ["Nói là tìm", "hiểu tiếng Việt"], ["Trả tiền khi nhận", "hoặc qua VNPay"]] as const).map(([k, t]) => (
              <Box key={k} sx={{ pt: 1.25, pr: 1 }}>
                <Typography sx={{ fontWeight: 700, fontSize: 15 }}>{k}</Typography>
                <Typography sx={{ fontSize: 13, color: "text.secondary" }}>{t}</Typography>
              </Box>
            ))}
          </Box>
        </Stack>
      </Paper>

      <Panel title="Sản phẩm nổi bật" note="Nhiều người mua và xem nhất, đang có hàng" attr="outsubFeaturedList">
        <Box sx={productGrid}>
          {featured.map((p, i) => <ProductCard key={p.id} p={p} index={i} attr="outsubFeaturedList" onOpen={() => v.act(`outsubFeaturedList:${i}`)} />)}
        </Box>
      </Panel>
    </ShopShell>
  );
}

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
          <Typography variant="h3" component="h1" sx={{ mt: 1 }}>Tìm sản phẩm bằng hình ảnh</Typography>
          <Typography sx={{ color: "text.secondary", mt: 0.75 }}>Tải lên ảnh món đồ bạn thấy, Nova sẽ tìm những sản phẩm trông giống nhất.</Typography>
        </Box>
        <Card sx={{ p: { xs: 3, sm: 4 } }}>
          <Input type="file" inputRef={input} inputProps={{ accept: "image/*" }} onChange={(e) => pick((e.target as HTMLInputElement).files?.[0])} sx={{ display: "none" }} />
          <CardActionArea
            data-attr="inImage"
            onClick={() => input.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
            onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files[0]); }}
            sx={{
              position: "relative", minHeight: 300, borderRadius: 2, overflow: "hidden", display: "grid", placeItems: "center",
              border: "2px dashed", borderColor: over ? C.ink : C.edge, bgcolor: over ? C.tint : C.paper,
              transition: "border-color .25s, background-color .25s", "&:hover": { borderColor: C.ink },
            }}
          >
            {url ? (
              <CardMedia key={url} image={url} title="Ảnh đã chọn" sx={{ position: "absolute", inset: 12, backgroundSize: "contain", ...enter(0, zoomIn, 450) }} />
            ) : (
              <Stack spacing={1} sx={{ alignItems: "center", color: "text.secondary", animation: `${fadeIn} .4s both` }}>
                <Sign icon="upload" size={64} />
                <Typography sx={{ mt: 1, fontWeight: 700, color: "text.primary" }}>Kéo ảnh vào đây hoặc bấm để chọn</Typography>
                <Typography variant="body2">Ảnh JPG, PNG hoặc WebP</Typography>
              </Stack>
            )}
            <Fade in={v.busy && Boolean(file)} unmountOnExit>
              <Stack spacing={1.5} sx={{ alignItems: "center", justifyContent: "center", position: "absolute", inset: 0, bgcolor: C.frost, backdropFilter: "blur(4px)" }}>
                <CircularProgress />
                <Typography sx={{ fontWeight: 700, color: C.ink }}>Đang tìm sản phẩm giống ảnh…</Typography>
              </Stack>
            </Fade>
          </CardActionArea>
          <T n="inImage" />
          <Box sx={{ mt: 2 }}><Note text={v.text("outMessage")} /></Box>
          <Btn attr="subUpload" icon="search" fullWidth sx={{ mt: 2 }} disabled={!file} onClick={() => file && v.act("subUpload", { inImage: file })}>Tìm sản phẩm giống ảnh này</Btn>
        </Card>
      </Box>
    </ShopShell>
  );
}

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
    if (!SR) { setStatus("Trình duyệt này chưa nghe được giọng nói. Bạn gõ điều cần tìm vào ô bên dưới nhé."); return; }
    const r = new SR();
    r.lang = "vi-VN";
    r.interimResults = true;
    r.onresult = (e) => {
      let t = "";
      for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
      setText(t);
      if (e.results[e.results.length - 1].isFinal) finalText.current = t;
    };
    r.onerror = (e) => setStatus(e.error === "not-allowed" ? "Nova chưa được dùng micro. Bạn cho phép micro trên trình duyệt rồi bấm micro để nói lại." : "Nova chưa nghe rõ. Bấm micro và nói lại nhé.");
    r.onend = () => {
      setOn(false);
      if (finalText.current) { setStatus(`Đang tìm “${finalText.current}”…`); v.act("subStop", { outRecognizedText: finalText.current }); }
    };
    rec.current = r;
    const t = setTimeout(() => start(), 350);
    return () => { clearTimeout(t); r.onend = null; try { r.stop(); } catch { /* not started */ } };
  }, []);
  function start() {
    if (!rec.current) return;
    finalText.current = "";
    try { rec.current.start(); setOn(true); setStatus("Nova đang nghe, mời bạn nói tên sản phẩm cần tìm."); } catch { /* already listening */ }
  }
  return (
    <ShopShell crumb={["Trang chủ", "Tìm bằng giọng nói"]}>
      <Box sx={{ mx: "auto", maxWidth: 640, textAlign: "center" }}>
        <Box>
          <Typography variant="h3" component="h1" sx={{ mt: 1 }}>Tìm bằng giọng nói</Typography>
          <Typography sx={{ color: "text.secondary", mt: 0.75 }}>Bấm micro rồi nói tên sản phẩm, ví dụ “tai nghe chống ồn”.</Typography>
        </Box>
        <Card sx={{ mt: 4, p: 4, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
          <Box sx={{ position: "relative", width: 160, height: 160, display: "grid", placeItems: "center" }}>
            {on && [0, 1, 2].map((i) => (
              <Box key={i} sx={{ position: "absolute", inset: 0, borderRadius: "50%", bgcolor: C.veil, animation: `${ripple} 2s ease-out infinite`, animationDelay: `${i * 0.6}s` }} />
            ))}
            <IconButton
              aria-label="Bấm để nói" onClick={start}
              sx={{ width: 128, height: 128, bgcolor: C.cobalt, color: C.white, "&:hover": { bgcolor: C.cobaltDeep } }}
            >
              <Icon name="mic" size={48} />
            </IconButton>
          </Box>
          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", height: 32 }} aria-hidden>
            {Array.from({ length: 11 }).map((_, i) => (
              <Box key={i} sx={{
                width: 6, height: 10 + ((i * 7) % 22), borderRadius: 3, bgcolor: C.ink, transformOrigin: "center",
                transform: "scaleY(.35)", animation: on ? `${wave} ${0.9 + (i % 4) * 0.15}s ease-in-out infinite` : "none",
              }} />
            ))}
          </Stack>
          <Typography data-attr="outListeningStatus" sx={{ fontWeight: 500 }}>{status}<T n="outListeningStatus" /></Typography>
          <TextField
            data-attr="outRecognizedText" fullWidth label={<>Bạn vừa nói<T n="outRecognizedText" /></>}
            value={text} onChange={(e) => setText(e.target.value)} placeholder="Lời bạn nói sẽ hiện ở đây"
            slotProps={{ inputLabel: { shrink: true }, htmlInput: { style: { textAlign: "center", fontSize: 20, fontWeight: 700 } } }}
          />
          <Box sx={{ width: "100%" }}><Note text={v.text("outMessage")} /></Box>
          <Btn attr="subStop" icon="search" fullWidth size="large" onClick={() => v.act("subStop", { outRecognizedText: text })}>Dừng nghe và tìm</Btn>
        </Card>
      </Box>
    </ShopShell>
  );
}

export function SearchResultView() {
  const v = useView();
  const rows = v.rows("outsubResultList");
  return (
    <ShopShell crumb={["Trang chủ", "Kết quả tìm kiếm"]}>
      <Stack direction="row" sx={{ alignItems: "baseline", flexWrap: "wrap", columnGap: 1, mt: 0.5, mb: 1.5 }}>
        <Typography variant="h3" component="h1">Kết quả tìm kiếm</Typography>
        <Typography sx={{ color: "text.secondary" }} data-attr="outMessage">· {v.text("outMessage")}<T n="outMessage" /></Typography>
      </Stack>
      <Card sx={{ mb: 1.5, p: 2, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.5 }}>
        <SelectField attr="inBrand" label="Thương hiệu" options={v.options("inBrand")} sx={{ flex: 1, minWidth: 200 }} />
        <SelectField attr="inPriceRange" label="Khoảng giá" options={v.options("inPriceRange")} sx={{ flex: 1, minWidth: 200 }} />
        <SelectField attr="inSortBy" label="Sắp xếp" options={v.options("inSortBy")} sx={{ flex: 1, minWidth: 200 }} />
        <Btn attr="subFilter" tone="outline" icon="sliders" onClick={() => v.act("subFilter")}>Lọc kết quả</Btn>
      </Card>
      {rows.length ? (
        <Box sx={productGrid} data-attr="outsubResultList">
          {rows.map((p, i) => <ProductCard key={p.id} p={p} index={i} onOpen={() => v.act(`outsubResultList:${i}`)} />)}
        </Box>
      ) : (
        <Empty icon="search">
          <Typography sx={{ fontWeight: 700, color: "text.primary" }}>Không có sản phẩm phù hợp</Typography>
          <Typography variant="body2">Bạn thử từ khóa khác, bỏ bớt bộ lọc hoặc tìm bằng hình ảnh.</Typography>
        </Empty>
      )}
      <T n="outsubResultList" />
    </ShopShell>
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
  "Number Of Items": "Số lượng trong hộp", "Number of Items": "Số lượng trong hộp", "Item Package Quantity": "Số lượng trong gói",
  "Style": "Kiểu", "Material": "Chất liệu", "Size": "Kích cỡ", "Ear Placement": "Kiểu đeo", "Cable Feature": "Dây cáp",
  "Control Type": "Kiểu điều khiển", "Audio Driver Size": "Kích thước màng loa", "Frequency Response": "Dải tần",
  "Impedance": "Trở kháng", "Included Components": "Trong hộp có", "Warranty Description": "Bảo hành",
  "Item Dimensions LxWxH": "Kích thước", "Package Dimensions": "Kích thước đóng gói", "Connector Type": "Cổng kết nối",
  "Speaker Maximum Output Power": "Công suất loa tối đa", "Speaker Type": "Loại loa", "Mounting Type": "Kiểu lắp đặt",
  "Display Type": "Loại màn hình", "Resolution": "Độ phân giải", "Optical Zoom": "Zoom quang học",
  "Effective Still Resolution": "Độ phân giải ảnh", "Video Capture Resolution": "Độ phân giải video",
  "Compatible Platform": "Nền tảng tương thích", "Graphics Coprocessor": "Card đồ họa", "Weight": "Khối lượng",
};

function specRows(specifications: unknown): [string, string][] {
  if (specifications && typeof specifications === "object" && !Array.isArray(specifications)) {
    const rows = Object.entries(specifications as Record<string, unknown>)
      .filter(([, value]) => value !== null && value !== undefined && String(value).trim() !== "")
      .map(([key, value]) => [SPEC_LABELS[key] ?? key, ({ No: "Không", Yes: "Có" } as Record<string, string>)[String(value)] ?? String(value)] as [string, string]);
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
  const [page, setPage] = useState(1);
  const [more, setMore] = useState(false);
  if (!p) return <ShopShell><Empty>{v.text("outMessage") || "Không tìm thấy sản phẩm."}</Empty></ShopShell>;
  const sel = variants.find((x) => String(x.id) === v.val("inVariant")) ?? variants[0];
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const qty = Math.max(1, Number(v.val("inQuantity")) || 1);
  const images: E[] = p.images?.length ? p.images : [{ url: imgOf(p) }];
  const sorted = [...reviews].sort((a, b) => Number(Boolean(b.comment)) - Number(Boolean(a.comment)) || String(b.createdAt).localeCompare(String(a.createdAt)));
  return (
    <ShopShell crumb={["Trang chủ", p.category?.name ?? "Sản phẩm", p.name]}>
      <Box data-attr="outProductInfo" sx={{ mt: 2, display: "grid", gap: 2, alignItems: "start", gridTemplateColumns: { md: "7fr 5fr" } }}>
        <Paper elevation={0} sx={{ p: 2, borderRadius: 2, bgcolor: C.paper, position: { lg: "sticky" }, top: { lg: 96 } }}>
          <Box sx={{ position: "relative", aspectRatio: "4 / 3" }}>
            <CardMedia key={img} image={images[img]?.url} title={p.name} sx={{ position: "absolute", inset: 0, backgroundSize: "contain", mixBlendMode: "multiply", animation: `${fadeIn} .3s ${ease} both` }} />
            <T n="outProductInfo" sx={{ position: "absolute", left: 0, top: 0 }} />
          </Box>
          {images.length > 1 && (
            <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
              {images.map((im, i) => (
                <CardActionArea key={i} onClick={() => setImg(i)} aria-label={`Ảnh ${i + 1}`}
                  sx={{ width: 64, height: 64, borderRadius: 1.5, border: "1px solid", borderColor: i === img ? C.ink : C.line }}>
                  <CardMedia image={im.url} sx={{ width: "100%", height: "100%", backgroundSize: "contain" }} />
                </CardActionArea>
              ))}
            </Stack>
          )}
        </Paper>

        <Paper elevation={0} sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 2, position: { md: "sticky" }, top: { md: 84 } }}>
          <Typography variant="h3" component="h1" sx={{ fontSize: { xs: 18, md: 20 }, fontWeight: 600, lineHeight: 1.35, letterSpacing: "-0.01em" }}>{p.name}</Typography>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap", mt: 0.75, mb: 2, pb: 2, borderBottom: `1px solid ${C.line}`, color: "text.secondary" }}>
            <Typography sx={{ fontSize: 14, fontWeight: 600, color: C.ink }}>{p.brand?.name}</Typography>
            {reviews.length ? <><Stars n={avg} /><Typography sx={{ fontSize: 14 }}>{avg.toFixed(1)} · {reviews.length.toLocaleString("vi-VN")} đánh giá</Typography></> : <Typography sx={{ fontSize: 14 }}>Chưa có đánh giá</Typography>}
          </Stack>
          <Typography key={sel?.id} sx={{ fontSize: 28, fontWeight: 700, letterSpacing: "-0.02em", color: C.ink, fontVariantNumeric: "tabular-nums", ...enter(0, fadeIn, 200) }}>{money(sel?.price)}</Typography>
          <Typography sx={{ mt: 2, mb: 1, fontWeight: 700, fontSize: 15 }}>Chọn phiên bản<T n="inVariant" /></Typography>
          <ToggleButtonGroup
            data-attr="inVariant" exclusive value={v.val("inVariant")} onChange={(_, val) => val && v.set("inVariant", String(val))}
            sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1, "& .MuiToggleButtonGroup-grouped": { m: 0, border: `1px solid ${C.line} !important`, borderRadius: "6px !important" } }}
          >
            {variants.map((x) => {
              const n = left(x);
              return (
                <ToggleButton key={x.id} value={String(x.id)} disabled={n <= 0}
                  sx={{
                    display: "block", textAlign: "left", textTransform: "none", px: 1.5, py: 1, color: "text.primary",
                    "&.Mui-selected": { bgcolor: C.tint, borderColor: `${C.cobalt} !important`, boxShadow: `inset 0 0 0 1px ${C.cobalt}` },
                    "&.Mui-selected:hover": { bgcolor: C.tint },
                  }}>
                  <Typography sx={{ fontWeight: 500, fontSize: 14 }}>{variantName(x) || "Tiêu chuẩn"}</Typography>
                  <Typography sx={{ fontSize: 13, color: n > 0 ? C.ink : "text.secondary", fontWeight: 600 }}>{n > 0 ? money(x.price) : "Hết hàng"}</Typography>
                </ToggleButton>
              );
            })}
          </ToggleButtonGroup>

          <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", mt: 2.5 }}>
            <Typography sx={{ fontSize: 14, color: "text.secondary" }}>Số lượng</Typography>
            <Paper variant="outlined" data-attr="inQuantity" sx={{ display: "flex", alignItems: "center", height: 38, borderRadius: 1.5, px: 0.25 }}>
              <IconButton size="small" aria-label="Giảm số lượng" disabled={qty <= 1} onClick={() => v.set("inQuantity", String(Math.max(1, qty - 1)))}><Icon name="minus" size={16} /></IconButton>
              <Typography aria-live="polite" sx={{ width: 32, textAlign: "center", fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{qty}</Typography>
              <IconButton size="small" aria-label="Tăng số lượng" onClick={() => v.set("inQuantity", String(qty + 1))}><Icon name="plus" size={16} /></IconButton>
            </Paper>
            <T n="inQuantity" />
          </Stack>
          <Btn attr="subAddToCart" icon="bag" fullWidth size="large" sx={{ mt: 2, flexDirection: "row" }} onClick={() => v.act("subAddToCart")}>
            Thêm vào giỏ hàng
          </Btn>
          <Box sx={{ mt: 1.5 }}><Note text={v.text("outMessage")} /></Box>
          <Box sx={{ mt: 2, border: `1px solid ${C.line}`, borderRadius: 1.5 }}>
            <Typography sx={{ px: 1.5, py: 1, fontWeight: 600, fontSize: 14, bgcolor: C.paper, borderBottom: `1px solid ${C.line}` }}>Giao hàng và thanh toán</Typography>
            {([["truck", "Giao toàn quốc qua Giao Hàng Nhanh (GHN)"], ["cash", "Trả tiền mặt khi nhận hàng"], ["card", "Hoặc thanh toán online qua VNPay: thẻ ATM, Visa, mã QR"]] as const).map(([i, t]) => (
              <Stack key={t} direction="row" spacing={1} sx={{ alignItems: "center", px: 1.5, py: 0.9, fontSize: 14 }}>
                <Icon name={i} size={18} sx={{ color: C.cobalt }} /><Typography sx={{ fontSize: 14 }}>{t}</Typography>
              </Stack>
            ))}
          </Box>
        </Paper>
      </Box>

      <Box sx={{ display: "grid", gap: 1.5, alignItems: "start", gridTemplateColumns: { md: "7fr 5fr" } }}>
        <Box>
          <Panel title="Mô tả sản phẩm">
            <Typography sx={{ fontSize: 15, lineHeight: 1.7, ...(more ? {} : { display: "-webkit-box", WebkitLineClamp: 5, WebkitBoxOrient: "vertical", overflow: "hidden" }) }}>{p.description || "Đang cập nhật."}</Typography>
            {(p.description ?? "").length > 400 && (
              <Box sx={{ textAlign: "center", mt: 1 }}>
                <Btn tone="ghost" size="small" onClick={() => setMore(!more)}>{more ? "Thu gọn" : "Xem thêm"}</Btn>
              </Box>
            )}
          </Panel>
          <Panel title="Đánh giá" attr="outReviewList" note={reviews.length ? `${reviews.length.toLocaleString("vi-VN")} đánh giá từ khách đã mua` : undefined}>
            {reviews.length ? (
              <>
                <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { sm: "180px 1fr" }, alignItems: "center", pb: 2, borderBottom: `1px solid ${C.line}` }}>
                  <Box sx={{ textAlign: "center" }}>
                    <Typography sx={{ fontSize: 40, fontWeight: 700, lineHeight: 1 }}>{avg.toFixed(1)}<Box component="span" sx={{ fontSize: 18, color: "text.secondary" }}>/5</Box></Typography>
                    <Stars n={avg} />
                  </Box>
                  <Stack spacing={0.5}>
                    {[5, 4, 3, 2, 1].map((s) => {
                      const c = reviews.filter((r) => r.rating === s).length;
                      return (
                        <Stack key={s} direction="row" spacing={1} sx={{ alignItems: "center" }}>
                          <Stack direction="row" spacing={0.25} sx={{ width: 36, alignItems: "center" }}><Typography sx={{ fontSize: 13 }}>{s}</Typography><Icon name="star" size={13} sx={{ color: C.ink }} /></Stack>
                          <LinearProgress variant="determinate" value={(c / reviews.length) * 100}
                            sx={{ flex: 1, height: 6, borderRadius: 3, bgcolor: C.soft, "& .MuiLinearProgress-bar": { bgcolor: C.ink, borderRadius: 3 } }} />
                          <Typography sx={{ minWidth: 48, fontSize: 13, textAlign: "right", color: "text.secondary", fontVariantNumeric: "tabular-nums" }}>{c.toLocaleString("vi-VN")}</Typography>
                        </Stack>
                      );
                    })}
                  </Stack>
                </Box>
                {sorted.slice((page - 1) * 6, page * 6).map((r) => (
                  <Box key={r.id} sx={{ py: 1.5, borderBottom: `1px solid ${C.line}` }}>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                      <Typography sx={{ fontWeight: 600, fontSize: 14 }}>Khách đã mua</Typography>
                      <Typography sx={{ fontSize: 13, color: "text.secondary" }}>{new Date(r.createdAt).toLocaleDateString("vi-VN")}</Typography>
                    </Stack>
                    <Stars n={r.rating} />
                    {r.comment && <Typography sx={{ mt: 0.5, fontSize: 14 }}>{r.comment}</Typography>}
                  </Box>
                ))}
                {reviews.length > 6 && (
                  <Pagination count={Math.ceil(reviews.length / 6)} page={page} onChange={(_, n) => setPage(n)} shape="rounded" color="primary"
                    sx={{ mt: 2, display: "flex", justifyContent: "center" }}
                    getItemAriaLabel={(t, n) => t === "page" ? `Trang đánh giá ${n}` : t === "next" ? "Trang sau" : "Trang trước"} />
                )}
              </>
            ) : <Empty icon="star">Sản phẩm chưa có đánh giá.</Empty>}
          </Panel>
        </Box>
        <Box>
          <Panel title="Thông số kỹ thuật">
            <TableContainer sx={{ border: `2px solid ${C.ink}`, borderRadius: "4px", "& .MuiTableCell-root": { borderColor: C.line } }}>
              <Table size="small">
                <TableBody>
                  {([["Danh mục", p.category?.name ?? ""], ["Thương hiệu", p.brand?.name ?? ""], ...specRows(p.specifications).filter(([k]) => k !== "Danh mục" && k !== "Thương hiệu")] as [string, string][]).map(([k, val], i) => (
                    <TableRow key={i}>
                      <TableCell sx={{ width: 170, color: "text.secondary", fontSize: 14 }}>{k}</TableCell><TableCell sx={{ fontSize: 14 }}>{val}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Panel>
          <Panel title="Các phiên bản" attr="outVariantList">
            <TableContainer sx={{ border: `1px solid ${C.line}`, borderRadius: 1.5 }}>
              <Table size="small">
                <TableHead><TableRow><TableCell>Mã hàng</TableCell><TableCell>Phiên bản</TableCell><TableCell align="right">Giá</TableCell><TableCell align="right">Còn lại</TableCell></TableRow></TableHead>
                <TableBody>
                  {variants.map((x) => (
                    <TableRow key={x.id}>
                      <TableCell sx={{ fontFamily: mono, fontSize: 12 }}>{x.sku}</TableCell><TableCell>{variantName(x)}</TableCell>
                      <TableCell align="right">{money(x.price)}</TableCell><TableCell align="right">{left(x)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Panel>
        </Box>
      </Box>

      <Panel title="Khách mua sản phẩm này cũng mua" attr="outsubSimilarList">
        {similar.length ? (
          <Box sx={productGrid}>
            {similar.map((x, i) => <ProductCard key={x.id} p={x} index={i} onOpen={() => v.act(`outsubSimilarList:${i}`)} />)}
          </Box>
        ) : <Empty icon="sparkle">Chưa có gợi ý cho sản phẩm này.</Empty>}
      </Panel>
    </ShopShell>
  );
}

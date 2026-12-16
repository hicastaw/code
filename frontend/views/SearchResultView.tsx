import { useEffect, useMemo, useState } from "react";
import { Link as RouterLink, useSearchParams } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import FormControl from "@mui/material/FormControl";
import MenuItem from "@mui/material/MenuItem";
import Pagination from "@mui/material/Pagination";
import Select from "@mui/material/Select";
import Slider from "@mui/material/Slider";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Tune from "@mui/icons-material/TuneOutlined";
import { ApiClient } from "../api/ApiClient";
import type { Facets, Product, ProductPage, ProductQuery, ProductType } from "../api/types";
import { Container, EmptyState, ErrorState, GridSkeleton } from "../lib/kit";
import { ProductCard } from "../lib/Product";
import { CategoryThumb, ShelfIcon, useCategories } from "../lib/Catalog";
import { imageSearch } from "../lib/state";
import { useAsync } from "../lib/useAsync";
import { vnd } from "../lib/format";
import { shelfColor, shelfName, tokens } from "../lib/theme";

const SIZE = 12;
const sorts: { v: NonNullable<ProductQuery["sort"]>; l: string }[] = [
  { v: "relevance", l: "Liên quan nhất" }, { v: "price_asc", l: "Giá thấp đến cao" }, { v: "price_desc", l: "Giá cao đến thấp" },
  { v: "newest", l: "Mới nhất" }, { v: "bestseller", l: "Bán chạy nhất" }, { v: "rating", l: "Đánh giá cao" },
];

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Box sx={{ py: 2, borderTop: `1px solid ${tokens.hairline}` }}>
      <Typography variant="subtitle2" component="h3" sx={{ mb: 1.25 }}>{title}</Typography>
      {children}
    </Box>
  );
}

function Filters({ params, set, facets, ownType }: { params: URLSearchParams; set: (patch: Record<string, string | null>) => void; facets?: Facets; ownType: boolean }) {
  const range = facets?.priceRange ?? { min: 0, max: 0 };
  const lo = Number(params.get("minPrice") || range.min), hi = Number(params.get("maxPrice") || range.max);
  const [val, setVal] = useState<number[]>([lo, hi]);
  const [min, setMin] = useState(params.get("minPrice") ?? "");
  const [max, setMax] = useState(params.get("maxPrice") ?? "");
  useEffect(() => { setVal([lo, hi]); setMin(params.get("minPrice") ?? ""); setMax(params.get("maxPrice") ?? ""); }, [lo, hi, params]);
  const type = params.get("type");
  const cat = params.get("categoryId");
  const cats = useCategories();
  const catInfo = useMemo(() => new Map((cats ?? []).map((c) => [c.id, c])), [cats]);
  const hasRange = range.max > range.min;
  const step = Math.max(1000, Math.round((range.max - range.min) / 100 / 1000) * 1000);
  return (
    <Box>
      <FilterGroup title="Kệ hàng">
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
          {([null, "book", "electronics", "clothes"] as (ProductType | null)[]).map((t) => (
            <Chip key={t ?? "all"} clickable label={t ? shelfName[t] : "Tất cả"} onClick={() => set({ type: t, categoryId: null, page: null })}
              icon={t ? <ShelfIcon type={t} size={16} color={type === t ? tokens.white : undefined} sx={{ ml: "8px !important" }} /> : undefined}
              variant={type === t || (!type && !t) ? "filled" : "outlined"} aria-pressed={type === t || (!type && !t)}
              sx={{ ...(type === t || (!type && !t) ? { background: tokens.ink, color: tokens.white, "&:hover": { background: tokens.ink } } : { borderColor: tokens.line }), height: 32 }} />
          ))}
        </Box>
      </FilterGroup>
      {ownType && !!facets?.categories.length && (
        <FilterGroup title="Danh mục">
          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.25 }}>
            {facets.categories.map((c) => (
              <Box key={c.id} component="button" type="button" aria-pressed={cat === String(c.id)} onClick={() => set({ categoryId: cat === String(c.id) ? null : String(c.id), page: null })}
                sx={{ all: "unset", cursor: "pointer", display: "flex", alignItems: "center", gap: 1.25, px: 0.75, py: 0.5, borderRadius: "6px", fontSize: 14, fontWeight: cat === String(c.id) ? 700 : 500, background: cat === String(c.id) ? tokens.stone : "transparent", "&:hover": { background: tokens.stone }, "&:focus-visible": { outline: `2px solid ${tokens.electronics}` } }}>
                <CategoryThumb cat={{ name: c.name, type: catInfo.get(c.id)?.type ?? (type as ProductType), image: catInfo.get(c.id)?.image }} size={32} />
                <Box component="span" sx={{ flex: 1 }}>{c.name}</Box><Box component="span" className="num" sx={{ color: tokens.muted }}>{c.count}</Box>
              </Box>
            ))}
          </Box>
        </FilterGroup>
      )}
      <FilterGroup title="Khoảng giá">
        {hasRange ? (
          <Slider value={val} min={range.min} max={range.max} step={step} onChange={(_, v) => setVal(v as number[])}
            onChangeCommitted={(_, v) => { const [a, b] = v as number[]; set({ minPrice: a > range.min ? String(a) : null, maxPrice: b < range.max ? String(b) : null, page: null }); }}
            valueLabelDisplay="auto" valueLabelFormat={vnd} getAriaLabel={() => "Khoảng giá"} sx={{ mx: 1, width: "calc(100% - 16px)" }} />
        ) : null}
        <Box sx={{ display: "flex", gap: 1, alignItems: "center", mt: 1 }}>
          <TextField value={min} onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))} placeholder="Từ" slotProps={{ htmlInput: { inputMode: "numeric", "aria-label": "Giá thấp nhất" } }} />
          <Box component="span" aria-hidden>–</Box>
          <TextField value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))} placeholder="Đến" slotProps={{ htmlInput: { inputMode: "numeric", "aria-label": "Giá cao nhất" } }} />
        </Box>
        <Button size="small" variant="outlined" color="primary" sx={{ mt: 1.25 }} onClick={() => set({ minPrice: min || null, maxPrice: max || null, page: null })}>Áp dụng</Button>
      </FilterGroup>
    </Box>
  );
}

export default function Search() {
  const [params, setParams] = useSearchParams();
  const mode = params.get("mode") === "image" ? "image" : params.get("mode") === "voice" ? "voice" : "text";
  const q = params.get("q") ?? "";
  const page = Number(params.get("page") || 1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const set = (patch: Record<string, string | null>) => {
    const n = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) { if (v === null || v === "") n.delete(k); else n.set(k, v); }
    setParams(n);
  };

  // image search: the File is handed over in memory by the header search bar
  const file = useMemo(() => (mode === "image" ? imageSearch.take() : null), [mode, params.get("t")]); // eslint-disable-line react-hooks/exhaustive-deps
  const [kept, setKept] = useState<File | null>(null);
  useEffect(() => { if (file) setKept(file); }, [file]);
  const thumb = useMemo(() => (kept ? URL.createObjectURL(kept) : null), [kept]);
  useEffect(() => () => { if (thumb) URL.revokeObjectURL(thumb); }, [thumb]);

  const query: ProductQuery = {
    q: q || undefined, type: (params.get("type") as ProductType) || undefined, categoryId: Number(params.get("categoryId")) || undefined,
    minPrice: Number(params.get("minPrice")) || undefined, maxPrice: Number(params.get("maxPrice")) || undefined,
    sort: (params.get("sort") as ProductQuery["sort"]) || undefined, page, size: SIZE,
  };
  const res = useAsync<ProductPage | { items: Product[]; total: number; page: number; size: number; facets?: undefined } | null>(async () => {
    if (mode === "image") {
      if (!kept) return null;
      const r = await ApiClient.searchByImage(kept);
      const items = [...r.items].sort((a, b) => (b.similarity ?? 0) - (a.similarity ?? 0));
      return { items, total: items.length, page: 1, size: items.length };
    }
    if (mode === "voice" && q) {
      const r = await ApiClient.searchByText(q);
      return { items: r.items, total: r.items.length, page: 1, size: r.items.length };
    }
    return ApiClient.listProducts(query);
  }, [mode, kept, q, params.toString()]); // eslint-disable-line react-hooks/exhaustive-deps

  const facets = (res.data as ProductPage | null)?.facets;
  const [lastFacets, setLastFacets] = useState<Facets | undefined>();
  useEffect(() => { if (facets) setLastFacets(facets); }, [facets]);
  const items = res.data?.items ?? [];
  const total = res.data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / SIZE));
  const type = params.get("type") as ProductType | null;
  const ai = mode !== "text";
  const heading = mode === "image" ? "Kết quả tìm bằng ảnh" : q ? `Kết quả cho “${q}”` : type ? shelfName[type] : "Tất cả sản phẩm";
  const active = ["type", "categoryId", "minPrice", "maxPrice"].filter((k) => params.get(k)).length;

  return (
    <Container sx={{ py: { xs: 2.5, md: 4 } }}>
      <Box sx={{ display: "flex", alignItems: "flex-end", gap: 2, flexWrap: "wrap", mb: 2.5 }}>
        <Box sx={{ flex: { xs: "1 1 100%", sm: 1 }, flexBasis: { xs: "100%", sm: 0 }, minWidth: 0 }}>
          <Typography variant="h3" component="h1" sx={{ fontSize: { xs: "1.5rem", md: "2.25rem" }, display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
            {type && !q && <Box aria-hidden component="span" sx={{ width: 44, height: 44, borderRadius: "8px", background: shelfColor[type as ProductType], display: "inline-flex", alignItems: "center", justifyContent: "center" }}><ShelfIcon type={type as ProductType} size={26} color={tokens.white} /></Box>}
            {heading}
          </Typography>
          <Typography color="text.secondary" className="num" aria-live="polite" sx={{ mt: 0.5 }}>
            {res.loading ? "Đang tìm…" : res.error ? "" : `${total.toLocaleString("vi-VN")} kết quả${mode === "voice" ? " (tìm theo giọng nói)" : ""}`}
          </Typography>
        </Box>
        {!ai && (
          <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
            <Button variant="outlined" color="primary" size="small" startIcon={<Tune fontSize="small" />} onClick={() => setFiltersOpen(true)} sx={{ display: { md: "none" } }}>
              Bộ lọc{active ? ` (${active})` : ""}
            </Button>
            <FormControl size="small" sx={{ minWidth: 190 }}>
              <Select value={params.get("sort") ?? "relevance"} onChange={(e) => set({ sort: e.target.value === "relevance" ? null : e.target.value, page: null })} inputProps={{ "aria-label": "Sắp xếp" }} sx={{ borderRadius: "24px", fontWeight: 600 }}>
                {sorts.map((s) => <MenuItem key={s.v} value={s.v}>{s.l}</MenuItem>)}
              </Select>
            </FormControl>
          </Box>
        )}
      </Box>

      {mode === "image" && (
        <Box sx={{ display: "flex", gap: 2, alignItems: "center", p: 1.5, mb: 3, border: `1.5px solid ${tokens.ink}`, borderRadius: "6px" }}>
          <Box sx={{ width: 72, height: 72, borderRadius: "3px", background: tokens.stone, overflow: "hidden", flex: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {thumb ? <Box component="img" src={thumb} alt="Ảnh bạn đã tải lên" sx={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <Typography variant="caption" color="text.secondary">Chưa có ảnh</Typography>}
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontWeight: 700 }}>{kept ? kept.name : "Chưa chọn ảnh"}</Typography>
            <Typography variant="body2" color="text.secondary">Các sản phẩm bên dưới được xếp theo độ giống với ảnh của bạn.</Typography>
          </Box>
          <Button variant="outlined" color="primary" size="small" onClick={() => window.dispatchEvent(new Event("nova:pick-image"))}>Đổi ảnh</Button>
        </Box>
      )}

      <Box sx={{ display: "grid", gap: { md: 5 }, gridTemplateColumns: { xs: "minmax(0,1fr)", md: ai ? "minmax(0,1fr)" : "240px minmax(0,1fr)" } }}>
        {!ai && <Box sx={{ display: { xs: "none", md: "block" } }}><Filters params={params} set={set} facets={facets ?? lastFacets} ownType={!!type} /></Box>}
        <Box>
          {res.error ? <ErrorState error={res.error} onRetry={res.reload} /> : res.loading ? <GridSkeleton n={8} /> : mode === "image" && !kept ? (
            <EmptyState title="Chọn một ảnh để bắt đầu" text="Chụp hoặc tải lên ảnh một sản phẩm bạn thích, Nova sẽ tìm những sản phẩm giống nhất." action={<Button variant="contained" onClick={() => window.dispatchEvent(new Event("nova:pick-image"))}>Chọn ảnh</Button>} />
          ) : items.length === 0 ? (
            <EmptyState title="Không có sản phẩm phù hợp" text={q ? `Nova không tìm thấy kết quả cho “${q}”. Thử từ khoá ngắn hơn, bỏ bớt bộ lọc hoặc hỏi Trợ lý Nova.` : "Bỏ bớt bộ lọc để xem thêm sản phẩm."}
              action={<Button variant="outlined" color="primary" component={RouterLink} to="/search">Xoá bộ lọc</Button>} />
          ) : (
            <>
              <Box sx={{ display: "grid", gap: { xs: 2, md: 3 }, columnGap: 2, gridTemplateColumns: { xs: "repeat(2, minmax(0,1fr))", md: "repeat(3, minmax(0,1fr))", lg: ai ? "repeat(5, minmax(0,1fr))" : "repeat(4, minmax(0,1fr))" } }}>
                {items.map((p) => <ProductCard key={p.id} product={p} />)}
              </Box>
              {!ai && pages > 1 && (
                <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
                  <Pagination count={pages} page={page} onChange={(_, p) => { set({ page: p > 1 ? String(p) : null }); window.scrollTo({ top: 0 }); }} shape="rounded" />
                </Box>
              )}
            </>
          )}
        </Box>
      </Box>

      <Drawer anchor="bottom" open={filtersOpen} onClose={() => setFiltersOpen(false)} slotProps={{ paper: { sx: { borderRadius: "6px 6px 0 0", maxHeight: "85dvh", p: 2.5 } } }}>
        <Typography variant="h5" sx={{ mb: 1 }}>Bộ lọc</Typography>
        <Filters params={params} set={set} facets={facets ?? lastFacets} ownType={!!type} />
        <Divider sx={{ my: 1 }} />
        <Button variant="contained" onClick={() => setFiltersOpen(false)}>Xem {total} kết quả</Button>
      </Drawer>
    </Container>
  );
}

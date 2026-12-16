import { useEffect, useMemo } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import ArrowForward from "@mui/icons-material/ArrowForward";
import PhotoCamera from "@mui/icons-material/PhotoCameraOutlined";
import { keyframes } from "@mui/material/styles";
import { ApiClient } from "../api/ApiClient";
import type { HomeData, Product, ProductType } from "../api/types";
import { Container, ErrorState, GridSkeleton, SectionHead } from "../lib/kit";
import { ShelfIcon } from "../lib/Catalog";
import { ProductCard, ProductImage, Silhouette } from "../lib/Product";
import { useAsync } from "../lib/useAsync";
import { shortName, vnd } from "../lib/format";
import { shelfColor, shelfName, shelfStageTint, tokens } from "../lib/theme";

// The one orchestrated moment: the page assembles itself in a single staggered sweep.
const rise = keyframes`from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; }`;
const reveal = keyframes`from { clip-path: inset(0 0 100% 0); } to { clip-path: inset(0 0 0 0); }`;
const enter = (i: number) => ({ animation: `${rise} 700ms cubic-bezier(.16,1,.3,1) ${i * 80}ms backwards` });

const handle = {
  content: '""', position: "absolute" as const, top: 14, width: 68, height: 22, borderRadius: "24px", background: tokens.white, boxShadow: "inset 0 2px 0 rgba(0,0,0,.18)",
};

/** Hero: the headline on the left, a worked example of image search on the right
 *  (the photo you take -> products of the same kind that Nova has), so picture and words tell one story. */
function Hero({ featured }: { featured: Product }) {
  const toImage = () => window.dispatchEvent(new Event("nova:pick-image"));
  const similar = useAsync(() => ApiClient.listProducts({ categoryId: featured.category.id, sort: "rating", size: 4 }), [featured.id]);
  const matches = (similar.data?.items ?? []).filter((p) => p.id !== featured.id).slice(0, 2);
  return (
    <Box sx={{ position: "relative", background: tokens.electronics, color: tokens.white, borderRadius: "6px", overflow: "hidden",
      px: { xs: 3, md: 7 }, pt: { xs: 9, md: "72px" }, pb: { xs: 3, md: "56px" },
      display: "grid", gridTemplateColumns: { xs: "minmax(0,1fr)", md: "minmax(0,1fr) minmax(0,1fr)" }, columnGap: 6, rowGap: 4, alignItems: "center",
      animation: `${reveal} 800ms cubic-bezier(.16,1,.3,1) backwards`, "&::before": { ...handle, right: { xs: 24, md: 56 } } }}>
      <Box>
        <Typography variant="h1" component="h1" sx={{ fontSize: { xs: "2rem", md: "3.375rem" }, maxWidth: 480, textWrap: "balance", ...enter(2) }}>
          Tìm bằng chữ, bằng ảnh, hay chỉ cần nói.
        </Typography>
        <Typography sx={{ mt: 2.25, fontSize: 16, maxWidth: 420, color: tokens.blueOnPanel, ...enter(3) }}>
          Chụp một món bạn thích, Nova tìm những sản phẩm giống nhất trong cửa hàng.
        </Typography>
        <Box sx={{ mt: 3.5, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 0.5, ...enter(4) }}>
          <Button variant="contained" onClick={toImage} startIcon={<PhotoCamera />} sx={{ background: tokens.ink, py: 1.5, px: 3.25 }}>Thử tìm bằng ảnh</Button>
          <Button component={RouterLink} to="/search?type=electronics" endIcon={<ArrowForward fontSize="small" />} sx={{ color: tokens.white, "&:hover": { background: "rgba(255,255,255,.12)" } }}>Xem Điện tử</Button>
        </Box>
      </Box>

      <Box aria-label="Ví dụ tìm bằng ảnh" sx={{ display: "flex", alignItems: "center", gap: { xs: 1.5, md: 2 }, justifySelf: { md: "end" }, width: "100%", maxWidth: 560, ...enter(4) }}>
        {/* the photo the customer takes */}
        <Box component={RouterLink} to={`/products/${featured.id}`} aria-label={`Ảnh mẫu: ${featured.name}`}
          sx={{ position: "relative", flex: "0 0 46%", aspectRatio: "4 / 5", borderRadius: "10px", background: shelfStageTint.electronics, display: "flex", alignItems: "center", justifyContent: "center", p: 2.5, textDecoration: "none" }}>
          {featured.image ? <ProductImage product={featured} scale={1} sx={{ maxHeight: "100%" }} /> : <Silhouette product={featured} scale={1} />}
          {(["tl", "tr", "bl", "br"] as const).map((c) => (
            <Box key={c} aria-hidden sx={{ position: "absolute", width: 22, height: 22, borderColor: tokens.ink, borderStyle: "solid", borderWidth: 0,
              ...(c[0] === "t" ? { top: 10, borderTopWidth: 3 } : { bottom: 10, borderBottomWidth: 3 }),
              ...(c[1] === "l" ? { left: 10, borderLeftWidth: 3 } : { right: 10, borderRightWidth: 3 }),
              borderRadius: c === "tl" ? "6px 0 0 0" : c === "tr" ? "0 6px 0 0" : c === "bl" ? "0 0 0 6px" : "0 0 6px 0" }} />
          ))}
          <Box sx={{ position: "absolute", left: 12, bottom: -14, display: "flex", alignItems: "center", gap: 0.75, background: tokens.ink, color: tokens.white, borderRadius: "24px", px: 1.25, py: 0.5, fontSize: 12, fontWeight: 700 }}>
            <PhotoCamera sx={{ fontSize: 15 }} /> Ảnh bạn chụp
          </Box>
        </Box>

        <Box aria-hidden sx={{ flex: "none", width: 36, height: 36, borderRadius: "50%", background: tokens.white, color: tokens.electronics, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ArrowForward sx={{ fontSize: 20 }} />
        </Box>

        {/* what Nova finds: products of the same category, best rated first */}
        <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 1.25 }}>
          <Typography sx={{ fontSize: 13, fontWeight: 700, color: tokens.blueOnPanel }}>Nova tìm thấy trong cửa hàng</Typography>
          {(matches.length ? matches : [null, null]).map((p, i) => p ? (
            <Box key={p.id} component={RouterLink} to={`/products/${p.id}`}
              sx={{ display: "flex", gap: 1.25, alignItems: "center", background: tokens.white, color: tokens.ink, borderRadius: "8px", p: 1, textDecoration: "none",
                transition: "transform 160ms cubic-bezier(.16,1,.3,1)", "&:hover": { transform: "translateX(3px)" } }}>
              <Box sx={{ width: 56, height: 64, flex: "none", borderRadius: "6px", background: tokens.stone, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                <ProductImage product={p} scale={0.6} />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontSize: 13, fontWeight: 700, lineHeight: 1.3, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{shortName(p.name)}</Typography>
                <Typography className="num" sx={{ fontSize: 13, fontWeight: 600, color: tokens.muted }}>{vnd(p.price)}</Typography>
              </Box>
            </Box>
          ) : <Skeleton key={i} variant="rectangular" height={80} sx={{ borderRadius: "8px", bgcolor: "rgba(255,255,255,.18)" }} />)}
          <Box component={RouterLink} to={`/search?type=electronics&categoryId=${featured.category.id}`}
            sx={{ fontSize: 13, fontWeight: 700, color: tokens.white, textDecoration: "none", borderBottom: "1.5px solid rgba(255,255,255,.6)", alignSelf: "flex-start", mt: 0.25 }}>
            Xem tất cả {featured.category.name.toLowerCase()}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

function BagTile({ type, items }: { type: ProductType; items: Product[] }) {
  const cats = [...new Set(items.map((p) => p.category.name))].slice(0, 3).join(", ");
  return (
    <Box component={RouterLink} to={`/search?type=${type}`} sx={{ position: "relative", display: "block", height: { xs: 168, md: 200 }, background: shelfColor[type], color: tokens.white, borderRadius: "6px", overflow: "hidden", textDecoration: "none", px: 3.5, pt: "62px",
      "&::before": { ...handle, left: "50%", ml: "-34px" }, transition: "transform 160ms cubic-bezier(.16,1,.3,1)", "&:active": { transform: "scale(.985)" },
      "&:hover .go": { borderBottomWidth: 3 } }}>
      <Typography variant="h2" component="h2" sx={{ fontSize: { xs: "1.5rem", md: "1.75rem" }, letterSpacing: "-0.03em" }}>{shelfName[type]}</Typography>
      <Typography sx={{ fontSize: 13, mt: 0.5, color: tokens.white, maxWidth: { xs: "50%", md: "calc(100% - 210px)" } }}>{cats}</Typography>
      <Box className="go" component="span" sx={{ position: "absolute", left: 28, bottom: 22, fontWeight: 600, fontSize: 13, borderBottom: `1.5px solid ${tokens.white}`, display: "inline-flex", alignItems: "center", gap: 0.5 }}>Xem {shelfName[type]} <ArrowForward sx={{ fontSize: 15 }} /></Box>
      <Box sx={{ position: "absolute", right: 24, bottom: 0, display: "flex", alignItems: "flex-end", gap: 1.5 }}>
        {items.slice(0, 2).map((p, i) => (
          <Box key={p.id} aria-hidden sx={{ width: i ? 92 : 80, height: i ? 124 : 106, background: tokens.white, borderRadius: "3px 3px 0 0", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", p: 0.75 }}>
            <ProductImage product={p} scale={0.42} />
          </Box>
        ))}
      </Box>
    </Box>
  );
}

function Shelf({ id, title, items, to, icon }: { id?: string; title: string; items: Product[]; to: string; icon?: React.ReactNode }) {
  if (!items.length) return null;
  return (
    <Box id={id} component="section" sx={{ scrollMarginTop: 120, mt: { xs: 5, md: 7 } }}>
      <SectionHead title={title} to={to} icon={icon} />
      <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "minmax(0,1fr)", md: "repeat(2, minmax(0,1fr))", lg: "repeat(4, minmax(0,1fr))" } }}>
        {items.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} variant="row" />)}
      </Box>
    </Box>
  );
}

/** Big-photo horizontal scroller (snap): the lively shelf. */
function BigShelf({ id, title, items, to }: { id?: string; title: string; items: Product[]; to: string }) {
  if (!items.length) return null;
  return (
    <Box id={id} component="section" sx={{ scrollMarginTop: 120, mt: { xs: 5, md: 7 } }}>
      <SectionHead title={title} to={to} />
      <Box tabIndex={0} aria-label={`${title}, cuộn ngang để xem thêm`} sx={{ display: "flex", gap: 2, overflowX: "auto", scrollSnapType: "x proximity", pb: 1.5 }}>
        {items.map((p) => (
          <Box key={p.id} sx={{ flex: "none", width: { xs: 240, md: 300 }, scrollSnapAlign: "start" }}>
            <ProductCard product={p} />
          </Box>
        ))}
      </Box>
    </Box>
  );
}

export default function Home() {
  const { data, loading, error, reload } = useAsync<HomeData>(() => ApiClient.getHome(), []);
  const loc = useLocation();
  useEffect(() => {
    if (data && loc.hash) document.getElementById(loc.hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
  }, [data, loc.hash]);

  // every product appears once on the page: hero, tiles, Bán chạy, Mới về, shelves (in that order of priority)
  const plan = useMemo(() => {
    if (!data) return null;
    const used = new Set<number>([data.featured.id]);
    const take = (list: Product[], n: number) => list.filter((p) => !used.has(p.id)).slice(0, n).map((p) => { used.add(p.id); return p; });
    const shelfItems = (t: ProductType) => data.shelves.find((s) => s.type === t)?.items ?? [];
    const tiles = { book: take(shelfItems("book"), 2), electronics: take(shelfItems("electronics"), 2), clothes: take(shelfItems("clothes"), 2) };
    const best = take(data.bestSellers, 6);
    const fresh = take(data.newArrivals, 4);
    const shelves = data.shelves.map((s) => ({ ...s, items: take(s.items, 4) }));
    return { tiles, best, fresh, shelves };
  }, [data]);

  return (
    <Container sx={{ pt: { xs: 2, md: 3 } }}>
      {loading && !data && (
        <Box aria-busy="true" aria-label="Đang tải trang chủ">
          <Skeleton variant="rectangular" sx={{ height: { xs: 360, lg: 400 }, borderRadius: "6px" }} />
          <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: "repeat(3,1fr)" }, mt: 2 }}>
            {[0, 1, 2].map((i) => <Skeleton key={i} variant="rectangular" sx={{ height: 200, borderRadius: "6px" }} />)}
          </Box>
          <Box sx={{ mt: 5 }}><GridSkeleton n={4} row /></Box>
        </Box>
      )}
      {error && !data ? <ErrorState error={error} onRetry={reload} /> : null}
      {data && plan && (
        <>
          <Hero featured={data.featured} />
          <Box component="section" aria-label="Ba kệ hàng" sx={{ mt: 2, display: "grid", gap: 2, gridTemplateColumns: { xs: "minmax(0,1fr)", md: "repeat(3, minmax(0,1fr))" }, ...enter(6) }}>
            {(["book", "electronics", "clothes"] as ProductType[]).map((t) => (
              <BagTile key={t} type={t} items={plan.tiles[t]} />
            ))}
          </Box>
          <BigShelf id="ban-chay" title="Bán chạy" items={plan.best} to="/search?sort=bestseller" />
          <Shelf id="moi-ve" title="Mới về" items={plan.fresh} to="/search?sort=newest" />
          {plan.shelves.map((s) => <Shelf key={s.type} title={s.title} items={s.items} to={`/search?type=${s.type}`} icon={<ShelfIcon type={s.type} size={24} />} />)}
        </>
      )}
    </Container>
  );
}

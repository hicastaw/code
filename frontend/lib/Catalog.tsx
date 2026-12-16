// Shelf icons and category assets (17/11): every shelf has an icon, every category a cover photo
// (photo of its best rated product, served by GET /api/products/categories).
import { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Popover from "@mui/material/Popover";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import type { SvgIconProps } from "@mui/material/SvgIcon";
import AutoStories from "@mui/icons-material/AutoStoriesOutlined";
import Headphones from "@mui/icons-material/HeadphonesOutlined";
import Checkroom from "@mui/icons-material/CheckroomOutlined";
import GridView from "@mui/icons-material/GridViewOutlined";
import ExpandMore from "@mui/icons-material/ExpandMore";
import { ApiClient } from "../api/ApiClient";
import type { Category, ProductType } from "../api/types";
import { shelfColor, shelfName, shelfStageTint, tokens } from "./theme";

const SHELF_ICON: Record<ProductType, typeof AutoStories> = { book: AutoStories, electronics: Headphones, clothes: Checkroom };
export const SHELVES: ProductType[] = ["book", "electronics", "clothes"];

/** Shelf icon in the shelf colour (replaces the old colour dot). */
export function ShelfIcon({ type, size = 18, color, ...rest }: { type: ProductType; size?: number; color?: string } & Omit<SvgIconProps, "color">) {
  const I = SHELF_ICON[type];
  return <I aria-hidden {...rest} sx={{ fontSize: size, color: color ?? shelfColor[type], flex: "none", ...(rest.sx as object) }} />;
}

/* ---------- categories, loaded once per page load ---------- */
let cache: Category[] | null = null;
let pending: Promise<Category[]> | null = null;
function loadCategories(): Promise<Category[]> {
  if (cache) return Promise.resolve(cache);
  pending ??= ApiClient.listCategories().then((c) => (cache = c)).finally(() => { pending = null; });
  return pending;
}
export function useCategories(): Category[] | null {
  const [cats, setCats] = useState<Category[] | null>(cache);
  useEffect(() => {
    let alive = true;
    loadCategories().then((c) => { if (alive) setCats(c); }, () => { if (alive) setCats([]); });
    return () => { alive = false; };
  }, []);
  return cats;
}

/** Square category thumbnail: the cover photo on the shelf tint. */
export function CategoryThumb({ cat, size = 40 }: { cat: Pick<Category, "type" | "image" | "name">; size?: number }) {
  return (
    <Box aria-hidden sx={{ width: size, height: size, flex: "none", borderRadius: "6px", background: shelfStageTint[cat.type], display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      {cat.image
        ? <Box component="img" src={cat.image} alt="" loading="lazy" sx={{ width: "82%", height: "82%", objectFit: "contain", mixBlendMode: "multiply" }} />
        : <ShelfIcon type={cat.type} size={size * 0.5} />}
    </Box>
  );
}

/** "Danh mục" button in the shelf bar: a three-column panel, one column per shelf, each category with its photo. */
export function CategoryMenu() {
  const cats = useCategories();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const close = () => setAnchor(null);
  return (
    <>
      <Button onClick={(e) => setAnchor(e.currentTarget)} startIcon={<GridView sx={{ fontSize: 18 }} />} endIcon={<ExpandMore sx={{ fontSize: 18, transition: "transform 160ms", transform: anchor ? "rotate(180deg)" : "none" }} />}
        aria-haspopup="dialog" aria-expanded={!!anchor}
        sx={{ height: 32, px: 1.5, fontSize: 14, fontWeight: 700, color: tokens.white, background: tokens.ink, borderRadius: "6px", flex: "none", "&:hover": { background: tokens.inkHover } }}>
        Danh mục
      </Button>
      <Popover open={!!anchor} anchorEl={anchor} onClose={close} anchorOrigin={{ vertical: "bottom", horizontal: "left" }} transformOrigin={{ vertical: -8, horizontal: "left" }}
        slotProps={{ paper: { sx: { borderRadius: "8px", border: `1px solid ${tokens.hairline}`, boxShadow: "0 18px 48px rgba(17,17,17,.14)", width: 900, maxWidth: "calc(100vw - 32px)" } } }}>
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)" }} role="dialog" aria-label="Danh mục sản phẩm">
          {SHELVES.map((t, i) => {
            const list = (cats ?? []).filter((c) => c.type === t);
            return (
              <Box key={t} sx={{ p: 2.5, borderLeft: i ? `1px solid ${tokens.hairline}` : 0 }}>
                <Box component={RouterLink} to={`/search?type=${t}`} onClick={close}
                  sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5, textDecoration: "none", color: tokens.ink, "&:hover .go": { borderColor: tokens.ink } }}>
                  <Box sx={{ width: 32, height: 32, borderRadius: "6px", background: shelfColor[t], display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <ShelfIcon type={t} size={18} color={tokens.white} />
                  </Box>
                  <Typography sx={{ fontWeight: 800, fontSize: 16 }}>{shelfName[t]}</Typography>
                  <Box className="go" component="span" sx={{ ml: "auto", fontSize: 12, fontWeight: 600, borderBottom: "1.5px solid transparent" }}>Xem tất cả</Box>
                </Box>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.25 }}>
                  {!cats && [0, 1, 2, 3].map((k) => <Skeleton key={k} height={44} />)}
                  {list.map((c) => (
                    <Box key={c.id} component={RouterLink} to={`/search?type=${t}&categoryId=${c.id}`} onClick={close}
                      sx={{ display: "flex", alignItems: "center", gap: 1.25, px: 0.75, py: 0.5, borderRadius: "6px", textDecoration: "none", color: tokens.ink, "&:hover": { background: tokens.stone }, "&:focus-visible": { outline: `2px solid ${tokens.electronics}` } }}>
                      <CategoryThumb cat={c} size={40} />
                      <Box component="span" sx={{ fontSize: 14, fontWeight: 600, flex: 1, minWidth: 0 }}>{c.name}</Box>
                      <Box component="span" className="num" sx={{ fontSize: 12, color: tokens.muted }}>{c.count}</Box>
                    </Box>
                  ))}
                </Box>
              </Box>
            );
          })}
        </Box>
      </Popover>
    </>
  );
}

/** Home: "Mua theo danh mục", every category as a photo tile, grouped by shelf. */
export function CategoryStrip() {
  const cats = useCategories();
  if (cats && !cats.length) return null;
  return (
    <Box component="section" aria-labelledby="mua-theo-danh-muc">
      <Typography id="mua-theo-danh-muc" variant="h4" component="h2" sx={{ fontSize: { xs: "1.25rem", md: "1.375rem" }, mb: 2 }}>Mua theo danh mục</Typography>
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(124px, 1fr))", gap: 1.5 }}>
        {!cats && Array.from({ length: 11 }, (_, k) => <Skeleton key={k} variant="rectangular" height={150} sx={{ borderRadius: "8px" }} />)}
        {(cats ?? []).map((c) => (
          <Box key={c.id} component={RouterLink} to={`/search?type=${c.type}&categoryId=${c.id}`}
            sx={{ display: "flex", flexDirection: "column", textDecoration: "none", color: tokens.ink, borderRadius: "8px", overflow: "hidden", border: `1px solid ${tokens.hairline}`,
              transition: "transform 160ms cubic-bezier(.16,1,.3,1), border-color 160ms", "&:hover": { transform: "translateY(-2px)", borderColor: shelfColor[c.type] },
              "&:focus-visible": { outline: `2px solid ${tokens.electronics}`, outlineOffset: 2 } }}>
            <Box sx={{ position: "relative", height: 104, background: shelfStageTint[c.type], display: "flex", alignItems: "center", justifyContent: "center" }}>
              {c.image && <Box component="img" src={c.image} alt="" loading="lazy" sx={{ height: "84%", maxWidth: "84%", objectFit: "contain", mixBlendMode: "multiply" }} />}
              <Box sx={{ position: "absolute", left: 8, top: 8, width: 24, height: 24, borderRadius: "6px", background: tokens.white, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <ShelfIcon type={c.type} size={15} />
              </Box>
            </Box>
            <Box sx={{ px: 1.25, py: 1 }}>
              <Typography sx={{ fontSize: 13, fontWeight: 700, lineHeight: 1.25 }}>{c.name}</Typography>
              <Typography className="num" sx={{ fontSize: 12, color: tokens.muted }}>{c.count} sản phẩm</Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

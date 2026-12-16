import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Rating from "@mui/material/Rating";
import Typography from "@mui/material/Typography";
import type { SxProps, Theme } from "@mui/material/styles";
import AddShoppingCart from "@mui/icons-material/AddShoppingCartOutlined";
import { imageUrl } from "../api/ApiClient";
import type { Product, ProductType } from "../api/types";
import { useCart } from "./state";
import { shelfColor, shelfName, shelfStageTint, tokens } from "./theme";
import { ShelfIcon } from "./Catalog";
import { similarityPct, vnd } from "./format";

type Shape = "book" | "headphones" | "reader" | "powerbank" | "speaker" | "mouse" | "drive" | "jeans" | "tee";
function shapeOf(p: Pick<Product, "type" | "name" | "category">): Shape {
  const t = `${p.name} ${p.category.name}`.toLowerCase();
  if (p.type === "book") return "book";
  if (p.type === "electronics") {
    if (/headphone|tai nghe/.test(t)) return "headphones";
    if (/power|sạc|charger/.test(t)) return "powerbank";
    if (/speaker|loa/.test(t)) return "speaker";
    if (/mouse|chuột/.test(t)) return "mouse";
    if (/ssd|drive|ổ cứng/.test(t)) return "drive";
    return "reader";
  }
  return /jean|pant|chino|short|quần/.test(t) ? "jeans" : "tee";
}

/** Drawn stand-in for a product photo (department-store silhouette), used until/unless the real image loads. */
export function Silhouette({ product, scale = 1, color = tokens.ink, opacity = 1 }: { product: Pick<Product, "type" | "name" | "category">; scale?: number; color?: string; opacity?: number }) {
  const s = shapeOf(product);
  const base = { background: color, opacity, position: "relative" as const, flex: "none" };
  const inner = (sx: object) => ({ content: '""', position: "absolute" as const, ...sx });
  const shapes: Record<Exclude<Shape, "headphones">, { w: number; h: number; sx: object }> = {
    book: { w: 78, h: 112, sx: { borderRadius: "2px 5px 5px 2px", "&::after": inner({ left: 8, top: 0, bottom: 0, width: 2, background: "rgba(255,255,255,.25)" }) } },
    reader: { w: 76, h: 108, sx: { borderRadius: "9px", "&::after": inner({ inset: "8px 8px 20px", background: "#2a2a2a", borderRadius: "3px" }) } },
    powerbank: { w: 50, h: 96, sx: { borderRadius: "24px", "&::after": inner({ left: 14, top: 10, width: 22, height: 4, borderRadius: 2, background: "#3a3a3a" }) } },
    speaker: { w: 96, h: 56, sx: { borderRadius: "28px", "&::after": inner({ left: 18, top: 24, width: 60, height: 4, borderRadius: 2, background: "#3a3a3a" }) } },
    mouse: { w: 56, h: 84, sx: { borderRadius: "28px 28px 24px 24px", "&::after": inner({ left: 27, top: 0, width: 2, height: 34, background: "rgba(255,255,255,.25)" }) } },
    drive: { w: 64, h: 88, sx: { borderRadius: "8px", "&::after": inner({ left: 10, bottom: 12, width: 44, height: 4, borderRadius: 2, background: "#3a3a3a" }) } },
    jeans: { w: 86, h: 132, sx: { clipPath: "polygon(0 0,100% 0,100% 100%,56% 100%,50% 32%,44% 100%,0 100%)" } },
    tee: { w: 110, h: 104, sx: { clipPath: "polygon(26% 0,40% 7%,60% 7%,74% 0,100% 24%,86% 42%,76% 32%,76% 100%,24% 100%,24% 32%,14% 42%,0 24%)" } },
  };
  if (s === "headphones") {
    return (
      <Box aria-hidden sx={{ width: 170 * scale, height: 130 * scale, border: `${20 * scale}px solid ${color}`, borderBottom: 0, borderRadius: "100px 100px 0 0", position: "relative", mt: `${-30 * scale}px`, opacity, flex: "none",
        "&::before, &::after": { content: '""', position: "absolute", bottom: -56 * scale, width: 40 * scale, height: 92 * scale, borderRadius: `${20 * scale}px`, background: color },
        "&::before": { left: -30 * scale }, "&::after": { right: -30 * scale } }} />
    );
  }
  const d = shapes[s];
  return <Box aria-hidden sx={{ ...base, width: d.w * scale, height: d.h * scale, ...d.sx }} />;
}

export function ProductImage({ product, scale = 0.9, sx }: { product: Product; scale?: number; sx?: SxProps<Theme> }) {
  const [failed, setFailed] = useState(false);
  const src = imageUrl(product.image);
  if (src && !failed) {
    return <Box component="img" src={src} alt={product.name} loading="lazy" onError={() => setFailed(true)} sx={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", mixBlendMode: "multiply", ...sx }} />;
  }
  return <Silhouette product={product} scale={scale} />;
}

/** Stone stage whose 4px top edge carries the shelf colour. */
export function ProductStage({ product, scale, sx, tint = false }: { product: Product; scale?: number; sx?: SxProps<Theme>; tint?: boolean }) {
  return (
    <Box role="img" aria-label={product.name}
      sx={{ background: tint ? shelfStageTint[product.type] : tokens.stone, borderTop: `4px solid ${shelfColor[product.type]}`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", p: 1.5, ...(sx as object) }}>
      <ProductImage product={product} scale={scale} />
    </Box>
  );
}

export function ShelfDot({ type, label = false, size = 10 }: { type: ProductType; label?: boolean; size?: number }) {
  return (
    <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}>
      <ShelfIcon type={type} size={Math.max(14, size + 6)} />
      {label && <Box component="span">{shelfName[type]}</Box>}
    </Box>
  );
}

export function RatingLine({ rating, size = "small" }: { rating: Product["rating"]; size?: "small" | "medium" }) {
  if (!rating || !rating.count) return <Typography variant="caption" color="text.secondary">Chưa có đánh giá</Typography>;
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
      <Rating value={rating.average} precision={0.1} readOnly size={size} sx={{ color: tokens.ink }} aria-label={`${rating.average} trên 5 sao`} />
      <Typography variant="caption" color="text.secondary" className="num">{rating.average.toFixed(1)} ({rating.count.toLocaleString("vi-VN")})</Typography>
    </Box>
  );
}

function subline(p: Product): string {
  if (p.type === "book") return p.facts[0] ?? p.category.name;
  return p.category.name;
}

export function ProductCard({ product, variant = "tile" }: { product: Product; variant?: "row" | "tile" }) {
  const { add, busy } = useCart();
  const out = product.available <= 0;
  const link = `/products/${product.id}`;
  const text = (
    <Box sx={{ minWidth: 0 }}>
      <Typography component="span" sx={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", fontWeight: 600, lineHeight: 1.35, ".card:hover &": { textDecoration: "underline", textUnderlineOffset: "3px" } }}>{product.name}</Typography>
      <Typography component="span" variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.25 }}>{subline(product)}</Typography>
      <Typography component="span" className="num" sx={{ display: "block", mt: 0.5, fontWeight: 700 }}>{vnd(product.price)}</Typography>
      {product.similarity !== undefined && (
        <Typography component="span" variant="caption" className="num" sx={{ display: "inline-block", mt: 0.5, px: 1, py: 0.25, borderRadius: "24px", background: tokens.ink, color: tokens.white, fontWeight: 600 }}>
          Giống {similarityPct(product.similarity)}%
        </Typography>
      )}
      {out && <Typography component="span" variant="caption" sx={{ display: "block", mt: 0.5, color: "text.secondary", fontWeight: 600 }}>Hết hàng</Typography>}
    </Box>
  );

  if (variant === "row") {
    return (
      <Box className="card" component={RouterLink} to={link} sx={{ display: "flex", gap: 1.75, alignItems: "center", textDecoration: "none", color: "inherit", transition: "transform 120ms cubic-bezier(.16,1,.3,1)", "&:active": { transform: "scale(.985)" } }}>
        <ProductStage product={product} scale={0.7} sx={{ width: 110, height: 130, flex: "none" }} />
        {text}
      </Box>
    );
  }
  return (
    <Box className="card" sx={{ display: "flex", flexDirection: "column", gap: 1.25, minWidth: 0 }}>
      <Box component={RouterLink} to={link} sx={{ display: "flex", flexDirection: "column", gap: 1.25, textDecoration: "none", color: "inherit", flex: 1, transition: "transform 120ms cubic-bezier(.16,1,.3,1)", "&:active": { transform: "scale(.985)" } }}>
        <ProductStage product={product} scale={0.85} sx={{ aspectRatio: "1 / 1", width: "100%" }} />
        {text}
      </Box>
      <Button size="small" variant="outlined" color="primary" startIcon={<AddShoppingCart fontSize="small" />} disabled={out || busy.has(product.id)} onClick={() => void add(product)} sx={{ alignSelf: "flex-start" }}>
        Thêm vào giỏ
      </Button>
    </Box>
  );
}

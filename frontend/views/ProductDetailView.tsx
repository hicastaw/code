import { useState } from "react";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Rating from "@mui/material/Rating";
import Skeleton from "@mui/material/Skeleton";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import Add from "@mui/icons-material/Add";
import Remove from "@mui/icons-material/Remove";
import { ApiClient, ApiError } from "../api/ApiClient";
import type { ProductDetail as PD } from "../api/types";
import { Container, EmptyState, ErrorState, SectionHead } from "../lib/kit";
import { ProductStage, RatingLine } from "../lib/Product";
import { useAsync } from "../lib/useAsync";
import { dateOnly, genderLabel, vnd } from "../lib/format";
import { useCart } from "../lib/state";
import { shelfName, tokens } from "../lib/theme";

/** Long marketplace titles get a smaller size so the heading stays within about four lines. */
function titleSize(name: string) {
  const n = name.length;
  if (n <= 48) return { xs: "1.75rem", md: "2.25rem" };
  if (n <= 90) return { xs: "1.375rem", md: "1.75rem" };
  return { xs: "1.125rem", md: "1.375rem" };
}

function facts(p: PD): [string, string][] {
  const r: [string, string | number | null | undefined][] =
    p.type === "book"
      ? [["Tác giả", p.author], ["Nhà xuất bản", p.publisher], ["ISBN", p.isbn], ["Số trang", p.pageCount ? `${p.pageCount} trang` : null]]
      : p.type === "electronics"
        ? [["Model", p.model], ["Dung lượng", p.storageGb ? `${p.storageGb} GB` : null], ["Kết nối", p.connectivity]]
        : [["Kích cỡ", p.size], ["Chất liệu", p.material], ["Giới tính", p.gender ? genderLabel(p.gender) : p.gender]];
  r.push(["Danh mục", p.category.name], ["Màu sắc", p.color], ["Mã SKU", p.sku]);
  if (p.name.length > 90) r.unshift(["Tên đầy đủ", p.name]);
  return r.filter(([, v]) => v !== null && v !== undefined && v !== "").map(([k, v]) => [k, String(v)]);
}

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add, busy } = useCart();
  const [qty, setQty] = useState(1);
  const { data: p, loading, error, reload } = useAsync<PD>(() => ApiClient.getProduct(Number(id)), [id]);

  if (error instanceof ApiError && error.status === 404) {
    return <Container sx={{ py: 6 }}><EmptyState title="Không tìm thấy sản phẩm" text="Sản phẩm này không còn trong cửa hàng." action={<Button component={RouterLink} to="/search" variant="contained">Xem tất cả sản phẩm</Button>} /></Container>;
  }
  if (error) return <Container sx={{ py: 4 }}><ErrorState error={error} onRetry={reload} /></Container>;
  if (loading || !p) {
    return (
      <Container sx={{ py: 4, display: "grid", gap: 5, gridTemplateColumns: { xs: "1fr", md: "1.1fr 1fr" } }} >
        <Skeleton variant="rectangular" sx={{ aspectRatio: "1/1", height: "auto", borderRadius: "6px" }} aria-busy="true" />
        <Box><Skeleton width="30%" /><Skeleton height={48} /><Skeleton height={48} width="60%" /><Skeleton height={36} width="35%" sx={{ mt: 2 }} /><Skeleton height={120} sx={{ mt: 3 }} /></Box>
      </Container>
    );
  }
  const max = Math.max(0, p.available);
  const out = max <= 0;
  const q = Math.min(Math.max(1, qty), Math.max(1, max));
  const buyNow = async () => { if (await add(p, q)) navigate("/cart"); };

  return (
    <Container sx={{ pt: { xs: 2, md: 4 } }}>
      <Box component="nav" aria-label="Đường dẫn" sx={{ display: "flex", gap: 1, alignItems: "center", fontSize: 13, color: tokens.muted, mb: 2.5, flexWrap: "wrap" }}>
        <RouterLink to="/">Trang chủ</RouterLink>/<RouterLink to={`/search?type=${p.type}`}>{shelfName[p.type]}</RouterLink>/<RouterLink to={`/search?type=${p.type}&categoryId=${p.category.id}`}>{p.category.name}</RouterLink>
      </Box>
      <Box sx={{ display: "grid", gap: { xs: 3, md: 6 }, gridTemplateColumns: { xs: "minmax(0,1fr)", md: "minmax(0,1.1fr) minmax(0,1fr)" }, alignItems: "start" }}>
        <Box sx={{ position: { md: "sticky" }, top: { md: 140 } }}>
          <ProductStage product={p} scale={2.2} sx={{ aspectRatio: { xs: "1 / 1", md: "5 / 4" }, width: "100%", minHeight: 280, borderRadius: "0 0 6px 6px" }} />
        </Box>
        <Box>
          <Typography variant="h2" component="h1" title={p.name} sx={{ fontSize: titleSize(p.name), textWrap: "balance", overflowWrap: "anywhere", display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 4, overflow: "hidden" }}>{p.name}</Typography>
          <Box sx={{ mt: 1.5 }}><RatingLine rating={p.rating} size="medium" /></Box>
          <Typography className="num" data-attr="price" sx={{ fontWeight: 800, fontSize: 32, letterSpacing: "-0.02em", mt: 2.5 }}>{vnd(p.price)}</Typography>
          <Typography sx={{ mt: 0.5, fontWeight: 600, color: out ? tokens.muted : tokens.ink }}>
            {out ? "Tạm hết hàng" : `Còn ${max} sản phẩm có thể đặt`}
          </Typography>

          <Box sx={{ display: "flex", alignItems: "center", gap: 2.5, mt: 3, flexWrap: "wrap" }}>
            <Typography sx={{ fontWeight: 600 }} id="qty-label">Số lượng</Typography>
            <Box role="group" aria-labelledby="qty-label" sx={{ display: "inline-flex", alignItems: "center", border: `1.5px solid ${tokens.ink}`, borderRadius: "24px" }}>
              <IconButton onClick={() => setQty(q - 1)} disabled={out || q <= 1} aria-label="Giảm số lượng"><Remove fontSize="small" /></IconButton>
              <Typography className="num" sx={{ minWidth: 36, textAlign: "center", fontWeight: 700 }} aria-live="polite">{out ? 0 : q}</Typography>
              <IconButton onClick={() => setQty(q + 1)} disabled={out || q >= max} aria-label="Tăng số lượng"><Add fontSize="small" /></IconButton>
            </Box>
          </Box>
          <Box sx={{ display: "flex", gap: 1.5, mt: 3, flexWrap: "wrap" }}>
            <Button variant="outlined" color="primary" disabled={out || busy.has(p.id)} onClick={() => void add(p, q)} sx={{ flex: { xs: 1, sm: "none" }, px: 3.5 }}>Thêm vào giỏ</Button>
            <Button variant="contained" color="primary" disabled={out || busy.has(p.id)} onClick={() => void buyNow()} sx={{ flex: { xs: 1, sm: "none" }, px: 3.5 }}>Mua ngay</Button>
          </Box>

          <Typography variant="h5" component="h2" sx={{ mt: 5, mb: 1.5 }}>Thông tin chi tiết</Typography>
          <Table size="small" aria-label="Thông tin chi tiết sản phẩm" sx={{ border: `1px solid ${tokens.hairline}`, borderRadius: "6px", borderCollapse: "separate", overflow: "hidden" }}>
            <TableBody>
              {facts(p).map(([k, v]) => (
                <TableRow key={k}>
                  <TableCell component="th" scope="row" sx={{ width: "36%", fontWeight: 600, color: tokens.muted, background: tokens.stone }}>{k}</TableCell>
                  <TableCell sx={{ fontWeight: 500 }}>{v}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {p.description && (
            <>
              <Typography variant="h5" component="h2" sx={{ mt: 4, mb: 1 }}>Mô tả</Typography>
              <Typography sx={{ maxWidth: "65ch", lineHeight: 1.65 }}>{p.description}</Typography>
            </>
          )}
        </Box>
      </Box>

      <Box component="section" sx={{ mt: { xs: 6, md: 9 }, maxWidth: 820 }} aria-label="Đánh giá">
        <SectionHead title="Đánh giá của khách hàng" />
        {p.rating.count > 0 && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
            <Typography className="num" sx={{ fontSize: 40, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1 }}>{p.rating.average.toFixed(1)}</Typography>
            <Box><Rating value={p.rating.average} precision={0.1} readOnly sx={{ color: tokens.ink }} /><Typography variant="caption" component="div" color="text.secondary">{p.rating.count.toLocaleString("vi-VN")} đánh giá</Typography></Box>
          </Box>
        )}
        {p.reviews.length === 0 ? <EmptyState title="Chưa có đánh giá" text="Sản phẩm này chưa có đánh giá nào." /> : (
          <Box sx={{ display: "flex", flexDirection: "column" }}>
            {p.reviews.map((r, i) => (
              <Box key={i} sx={{ py: 2.25, borderTop: `1px solid ${tokens.hairline}` }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
                  <Rating value={r.rating} readOnly size="small" sx={{ color: tokens.ink }} />
                  <Typography sx={{ fontWeight: 600 }}>{r.customerName}</Typography>
                  <Typography variant="caption" color="text.secondary" className="num">{dateOnly(r.createdAt)}</Typography>
                </Box>
                <Typography sx={{ mt: 0.75, maxWidth: "65ch" }}>{r.comment}</Typography>
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </Container>
  );
}

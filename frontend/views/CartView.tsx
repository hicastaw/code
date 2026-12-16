import { useEffect } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Add from "@mui/icons-material/Add";
import Remove from "@mui/icons-material/Remove";
import Delete from "@mui/icons-material/DeleteOutlineOutlined";
import { Container, EmptyState, KV, PageTitle, TableSkeleton } from "../lib/kit";
import { ProductStage } from "../lib/Product";
import { useCart } from "../lib/state";
import { vnd } from "../lib/format";
import { tokens } from "../lib/theme";
import type { CartItem } from "../api/types";

function Qty({ item }: { item: CartItem }) {
  const { update, busy } = useCart();
  const b = busy.has(item.id);
  return (
    <Box role="group" aria-label={`Số lượng ${item.product.name}`} sx={{ display: "inline-flex", alignItems: "center", border: `1.5px solid ${tokens.ink}`, borderRadius: "24px", opacity: b ? 0.6 : 1 }}>
      <IconButton size="small" disabled={b || item.quantity <= 1} onClick={() => void update(item.id, item.quantity - 1)} aria-label="Giảm số lượng"><Remove fontSize="small" /></IconButton>
      <Typography className="num" sx={{ minWidth: 30, textAlign: "center", fontWeight: 700 }}>{item.quantity}</Typography>
      <IconButton size="small" disabled={b || item.quantity >= item.product.available} onClick={() => void update(item.id, item.quantity + 1)} aria-label="Tăng số lượng"><Add fontSize="small" /></IconButton>
    </Box>
  );
}

// CartView: outItemList, outSubtotal, subCheckout
export default function Cart() {
  const { cart, loading, refresh, remove, busy } = useCart();
  const navigate = useNavigate();
  useEffect(() => { void refresh(); }, [refresh]);
  const empty = !loading && (!cart || cart.items.length === 0);
  return (
    <Container sx={{ py: { xs: 2.5, md: 4 } }}>
      <PageTitle sub={cart && cart.itemCount ? <span className="num">{cart.itemCount} món trong giỏ</span> : undefined}>Giỏ hàng</PageTitle>
      {loading && !cart ? <TableSkeleton rows={3} cols={4} /> : empty ? (
        <EmptyState title="Giỏ hàng đang trống" text="Chọn một vài sản phẩm từ ba kệ Sách, Điện tử và Quần áo, chúng sẽ nằm ở đây." action={<Button component={RouterLink} to="/" variant="contained">Tiếp tục mua sắm</Button>} />
      ) : cart && (
        <Box sx={{ display: "grid", gap: { xs: 3, lg: 6 }, gridTemplateColumns: { xs: "minmax(0,1fr)", lg: "minmax(0,1fr) 360px" }, alignItems: "start" }}>
          <Box data-attr="outItemList" component="ul" sx={{ listStyle: "none", m: 0, p: 0 }} aria-label="Sản phẩm trong giỏ">
            {cart.items.map((it) => (
              <Box component="li" key={it.id} sx={{ display: "grid", gridTemplateColumns: { xs: "84px minmax(0,1fr)", sm: "96px minmax(0,1fr) auto auto" }, gap: { xs: 1.5, sm: 2.5 }, alignItems: "center", py: 2.25, borderTop: `1px solid ${tokens.hairline}`, "&:last-of-type": { borderBottom: `1px solid ${tokens.hairline}` } }}>
                <Box component={RouterLink} to={`/products/${it.product.id}`} sx={{ display: "block" }}><ProductStage product={it.product} scale={0.36} sx={{ width: { xs: 84, sm: 96 }, height: { xs: 100, sm: 112 } }} /></Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography component={RouterLink} to={`/products/${it.product.id}`} sx={{ fontWeight: 600, textDecoration: "none", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{it.product.name}</Typography>
                  <Typography variant="caption" color="text.secondary" className="num">{vnd(it.product.price)} / sản phẩm</Typography>
                  <Box sx={{ display: { xs: "flex", sm: "none" }, alignItems: "center", justifyContent: "space-between", mt: 1 }}>
                    <Qty item={it} />
                    <Typography className="num" sx={{ fontWeight: 700 }}>{vnd(it.subtotal)}</Typography>
                  </Box>
                </Box>
                <Box sx={{ display: { xs: "none", sm: "flex" }, alignItems: "center", gap: 2.5 }}>
                  <Qty item={it} />
                  <Typography className="num" sx={{ fontWeight: 700, minWidth: 110, textAlign: "right" }}>{vnd(it.subtotal)}</Typography>
                </Box>
                <IconButton onClick={() => void remove(it.id)} disabled={busy.has(it.id)} aria-label={`Xoá ${it.product.name} khỏi giỏ`} sx={{ gridColumn: { xs: "auto", sm: "auto" }, display: { xs: "none", sm: "inline-flex" } }}><Delete /></IconButton>
                <Button size="small" color="primary" startIcon={<Delete fontSize="small" />} onClick={() => void remove(it.id)} disabled={busy.has(it.id)} sx={{ display: { xs: "inline-flex", sm: "none" }, gridColumn: "1 / -1", justifySelf: "start" }}>Xoá khỏi giỏ</Button>
              </Box>
            ))}
          </Box>
          <Box sx={{ border: `1.5px solid ${tokens.ink}`, borderRadius: "6px", p: 3, position: { lg: "sticky" }, top: { lg: 140 } }}>
            <Typography variant="h5" component="h2" sx={{ mb: 1 }}>Tóm tắt</Typography>
            <KV k={`Tạm tính (${cart.itemCount} món)`} v={<span data-attr="outSubtotal">{vnd(cart.subtotal)}</span>} strong />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Mã giảm giá và phương thức thanh toán được chọn ở bước tiếp theo.</Typography>
            <Button data-attr="subCheckout" fullWidth variant="contained" color="primary" size="large" sx={{ mt: 2.5 }} onClick={() => navigate("/checkout")}>Thanh toán</Button>
            <Button fullWidth component={RouterLink} to="/" sx={{ mt: 1 }} color="primary">Tiếp tục mua sắm</Button>
          </Box>
        </Box>
      )}
    </Container>
  );
}

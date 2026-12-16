import { Link as RouterLink } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { useAuth } from "./state";
import { homeFor } from "./format";
import { tokens } from "./theme";
import { Container } from "./kit";

function Block({ code, title, text, color }: { code: string; title: string; text: string; color: string }) {
  const { user } = useAuth();
  return (
    <Container sx={{ py: { xs: 5, md: 9 } }}>
      <Box sx={{ position: "relative", background: color, color: tokens.white, borderRadius: "6px", p: { xs: 3, md: 7 }, maxWidth: 760, mx: "auto", overflow: "hidden",
        "&::before": { content: '""', position: "absolute", top: 14, right: 40, width: 68, height: 22, borderRadius: "24px", background: tokens.white, boxShadow: "inset 0 2px 0 rgba(0,0,0,.18)" } }}>
        <Typography className="num" sx={{ fontWeight: 800, fontSize: { xs: 56, md: 88 }, letterSpacing: "-0.04em", lineHeight: 1 }}>{code}</Typography>
        <Typography variant="h3" component="h1" sx={{ mt: 1.5, fontSize: { xs: "1.5rem", md: "2rem" } }}>{title}</Typography>
        <Typography sx={{ mt: 1.5, maxWidth: 460, color: tokens.white }}>{text}</Typography>
        <Box sx={{ mt: 3, display: "flex", gap: 1.5, flexWrap: "wrap" }}>
          <Button component={RouterLink} to={user ? homeFor(user.role) : "/"} variant="contained" sx={color === tokens.ink ? { background: tokens.white, color: tokens.ink, "&:hover": { background: tokens.stone } } : { background: tokens.ink }}>Về trang chủ</Button>
          {!user && <Button component={RouterLink} to="/login" variant="outlined" sx={{ color: tokens.white, borderColor: tokens.white, "&:hover": { background: "rgba(255,255,255,.12)", borderColor: tokens.white } }}>Đăng nhập</Button>}
        </Box>
      </Box>
    </Container>
  );
}

export const ForbiddenPage = () => (
  <Block code="403" color={tokens.ink} title="Bạn không có quyền vào trang này"
    text="Tài khoản hiện tại không được phép xem nội dung này. Hãy đăng nhập bằng tài khoản có vai trò phù hợp." />
);
export const NotFoundPage = () => (
  <Block code="404" color={tokens.electronics} title="Không tìm thấy trang"
    text="Đường dẫn có thể đã thay đổi hoặc sản phẩm không còn tồn tại. Quay lại cửa hàng để tiếp tục mua sắm." />
);

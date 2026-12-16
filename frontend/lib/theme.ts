import { createTheme, type Shadows } from "@mui/material/styles";
import type { ProductType } from "../api/types";

export const tokens = {
  white: "#ffffff",
  stone: "#f5f5f3",
  hairline: "#e8e8e6",
  ink: "#111111",
  muted: "#6b6b6b",
  book: "#1f6f4a",
  electronics: "#2546f0",
  clothes: "#e8467c",
  error: "#b3261e",
  errorTint: "#fbe1df",
  inkHover: "#2b2b2b",
  line: "#cfcfcc",
  lineStrong: "#8a8a87",
  blueOnPanel: "#dfe5ff",
  statusPending: { bg: "#fdf0d0", fg: "#6b4300" },
  statusProgress: { bg: "#e4e9fd", fg: "#1a2f9e" },
  statusSuccess: { bg: "#d9f0e2", fg: "#12502f" },
  statusDanger: { bg: "#fbe1df", fg: "#8c1d18" },
} as const;

export const shelfColor: Record<ProductType, string> = {
  book: tokens.book,
  electronics: tokens.electronics,
  clothes: tokens.clothes,
};
export const shelfName: Record<ProductType, string> = { book: "Sách", electronics: "Điện tử", clothes: "Quần áo" };
export const shelfStageTint: Record<ProductType, string> = { book: "#e6f0ea", electronics: "#e8ecfd", clothes: "#fbe7ef" };

const font = '"Be Vietnam Pro", system-ui, -apple-system, "Segoe UI", sans-serif';
const noShadows = Array(25).fill("none") as Shadows;

export const theme = createTheme({
  cssVariables: false,
  palette: {
    mode: "light",
    primary: { main: tokens.ink, contrastText: tokens.white },
    secondary: { main: tokens.electronics, contrastText: tokens.white },
    success: { main: tokens.statusSuccess.fg, light: tokens.statusSuccess.bg, dark: tokens.statusSuccess.fg, contrastText: tokens.white },
    warning: { main: tokens.statusPending.fg, light: tokens.statusPending.bg, dark: tokens.statusPending.fg, contrastText: tokens.white },
    info: { main: tokens.statusProgress.fg, light: tokens.statusProgress.bg, dark: tokens.statusProgress.fg, contrastText: tokens.white },
    error: { main: tokens.error, light: tokens.errorTint, dark: tokens.error, contrastText: tokens.white },
    background: { default: tokens.white, paper: tokens.white },
    text: { primary: tokens.ink, secondary: tokens.muted },
    divider: tokens.hairline,
  },
  shape: { borderRadius: 6 },
  shadows: noShadows,
  typography: {
    fontFamily: font,
    fontSize: 14,
    h1: { fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.06, fontSize: "3.375rem" },
    h2: { fontWeight: 800, letterSpacing: "-0.035em", lineHeight: 1.1, fontSize: "2.25rem" },
    h3: { fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.15, fontSize: "1.75rem" },
    h4: { fontWeight: 800, letterSpacing: "-0.025em", lineHeight: 1.2, fontSize: "1.375rem" },
    h5: { fontWeight: 700, letterSpacing: "-0.01em", fontSize: "1.125rem" },
    h6: { fontWeight: 700, fontSize: "1rem" },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600, fontSize: "0.8125rem" },
    body1: { fontSize: "0.9375rem", lineHeight: 1.5 },
    body2: { fontSize: "0.875rem", lineHeight: 1.45 },
    caption: { fontSize: "0.75rem", lineHeight: 1.4 },
    button: { fontWeight: 600, textTransform: "none", letterSpacing: 0 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { textRendering: "optimizeLegibility", WebkitFontSmoothing: "antialiased" },
        "::selection": { background: tokens.electronics, color: tokens.white },
        "*": { scrollbarColor: `${tokens.hairline} transparent`, scrollbarWidth: "thin" },
        "*::-webkit-scrollbar": { width: 10, height: 10 },
        "*::-webkit-scrollbar-thumb": { background: tokens.hairline, borderRadius: 6, border: `2px solid ${tokens.white}` },
        "input, textarea": { caretColor: tokens.electronics },
        a: { color: "inherit", textUnderlineOffset: "3px" },
        ":focus-visible": { outline: `2px solid ${tokens.electronics}`, outlineOffset: 2 },
        "table, .num": { fontVariantNumeric: "tabular-nums" },
        "@media (prefers-reduced-motion: reduce)": {
          "*, *::before, *::after": {
            animationDuration: "0.001ms !important",
            animationIterationCount: "1 !important",
            transitionDuration: "0.001ms !important",
            scrollBehavior: "auto !important",
          },
        },
      },
    },
    MuiButtonBase: { defaultProps: { disableRipple: true } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 24,
          paddingInline: 22,
          minHeight: 44,
          transition: "transform 120ms cubic-bezier(.16,1,.3,1), background-color 160ms, border-color 160ms",
          "&:active:not(:disabled)": { transform: "scale(.97)" },
        },
        sizeSmall: { minHeight: 32, paddingInline: 14, borderRadius: 24, fontSize: 13 },
      },
      variants: [
        { props: { variant: "outlined", color: "primary" }, style: { borderColor: tokens.ink, borderWidth: 1.5, "&:hover": { borderWidth: 1.5, background: tokens.stone, borderColor: tokens.ink } } },
        { props: { variant: "contained", color: "primary" }, style: { "&:hover": { background: tokens.inkHover }, "&.Mui-disabled": { background: tokens.hairline, color: tokens.muted } } },
        { props: { variant: "text", color: "primary" }, style: { "&:hover": { background: tokens.stone } } },
      ],
    },
    MuiIconButton: {
      styleOverrides: { root: { transition: "transform 120ms cubic-bezier(.16,1,.3,1)", "&:active": { transform: "scale(.93)" } } },
    },
    MuiPaper: { defaultProps: { elevation: 0 }, styleOverrides: { root: { backgroundImage: "none" }, outlined: { borderColor: tokens.hairline } } },
    MuiMenu: { styleOverrides: { paper: { border: `1px solid ${tokens.hairline}`, borderRadius: 6 } } },
    MuiPopover: { styleOverrides: { paper: { border: `1px solid ${tokens.hairline}` } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 6, border: `1px solid ${tokens.ink}` } } },
    MuiDialogTitle: { styleOverrides: { root: { fontWeight: 800, letterSpacing: "-0.02em", fontSize: "1.25rem" } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 600, borderRadius: 24 }, sizeSmall: { height: 24, fontSize: 12 } } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          background: tokens.white,
          "& .MuiOutlinedInput-notchedOutline": { borderColor: tokens.line },
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: tokens.ink },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: tokens.ink, borderWidth: 1.5 },
        },
        input: { "&::placeholder": { color: tokens.muted, opacity: 1 } },
      },
    },
    MuiInputLabel: { styleOverrides: { root: { color: tokens.muted, "&.Mui-focused": { color: tokens.ink } } } },
    MuiTextField: { defaultProps: { size: "small" } },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 600,
          border: 0,
          borderRadius: 24,
          color: tokens.muted,
          "&.Mui-selected": { background: tokens.ink, color: tokens.white, "&:hover": { background: tokens.ink } },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: tokens.hairline, padding: "10px 14px" },
        head: { fontWeight: 700, fontSize: 12, color: tokens.muted, background: tokens.stone, whiteSpace: "nowrap" },
      },
    },
    MuiSkeleton: { defaultProps: { animation: "wave" }, styleOverrides: { root: { background: tokens.stone } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 6, fontWeight: 500, alignItems: "center" } } },
    MuiTab: { styleOverrides: { root: { textTransform: "none", fontWeight: 600, minHeight: 44 } } },
    MuiTabs: { styleOverrides: { indicator: { height: 3, background: tokens.ink } } },
    MuiPaginationItem: {
      styleOverrides: { root: { fontWeight: 600, "&.Mui-selected": { background: tokens.ink, color: tokens.white, "&:hover": { background: tokens.ink } } } },
    },
    MuiSlider: { styleOverrides: { root: { color: tokens.ink } } },
    MuiRadio: { styleOverrides: { root: { color: tokens.lineStrong, "&.Mui-checked": { color: tokens.ink } } } },
    MuiCheckbox: { styleOverrides: { root: { color: tokens.lineStrong, "&.Mui-checked": { color: tokens.ink } } } },
  },
});

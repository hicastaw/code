// MUI theme of Nova ("Hộp sản phẩm", DESIGN.md): white ground, ink text and prices, one cobalt for brand and action, Inter.
import { createTheme, keyframes } from "@mui/material/styles";

/** ?shot: no animations, for the report screenshots. */
export const SHOT = new URLSearchParams(location.search).has("shot");

export const C = {
  white: "#ffffff", black: "#000000", ink: "#111418", inkSoft: "#30353d", mut: "#5c6370",
  line: "#e1e4e8", edge: "#9aa1ab", soft: "#f1f3f5", paper: "#fafafa",
  cobalt: "#2b44d6", cobaltDeep: "#1f33a8", cobaltLight: "#4a5fe0", cobaltPale: "#c7d0ff", tint: "#eef1fd", tintHover: "#e1e6fb",
  ok: "#047857", okBg: "#e6f6ef", err: "#c81e1e", errBg: "#fdecec", errLine: "#f7c6c6", warn: "#8a5300", warnBg: "#fbf3e4",
  star: "#e08a00", onDarkMuted: "#c3c9d1", veil: "rgba(17,20,24,0.12)", frost: "rgba(255,255,255,0.8)",
} as const;

export const ease = "cubic-bezier(0.22, 1, 0.36, 1)";
export const pop = "0 24px 60px -16px rgba(17, 24, 39, 0.35)";

export const rise = keyframes`from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; }`;
export const fadeIn = keyframes`from { opacity: 0; } to { opacity: 1; }`;
export const zoomIn = keyframes`from { opacity: 0; transform: scale(0.96); } to { opacity: 1; transform: none; }`;
export const ripple = keyframes`from { transform: scale(0.75); opacity: 0.65; } to { transform: scale(1.55); opacity: 0; }`;
export const wave = keyframes`0%, 100% { transform: scaleY(0.35); } 50% { transform: scaleY(1); }`;
export const pulse = keyframes`0%, 100% { opacity: 1; } 50% { opacity: 0.45; }`;

/** Entrance animation; the i-th item of a list starts a little later. */
export const enter = (i = 0, anim = rise, ms = 360) => ({
  animation: `${anim} ${ms}ms ${ease} both`,
  animationDelay: `${Math.min(i, 10) * 35}ms`,
});

const font = `Inter, Roboto, "Segoe UI", Arial, sans-serif`;
export const mono = '"Roboto Mono", Consolas, monospace';

export const theme = createTheme({
  palette: {
    primary: { main: C.cobalt, dark: C.cobaltDeep, light: C.cobaltLight, contrastText: C.white },
    success: { main: C.ok, light: C.okBg },
    error: { main: C.err, light: C.errBg },
    warning: { main: C.warn, light: C.warnBg },
    info: { main: C.cobaltDeep, light: C.tint },
    background: { default: C.white, paper: C.white },
    text: { primary: C.ink, secondary: C.mut },
    divider: C.line,
  },
  shape: { borderRadius: 2 },
  typography: {
    fontFamily: font,
    fontSize: 15,
    h1: { fontSize: 40, fontWeight: 700, lineHeight: 1.1, letterSpacing: "-0.03em" },
    h2: { fontSize: 28, fontWeight: 700, lineHeight: 1.2, letterSpacing: "-0.02em" },
    h3: { fontSize: 28, fontWeight: 700, lineHeight: 1.2, letterSpacing: "-0.02em" },
    h4: { fontSize: 28, fontWeight: 700, lineHeight: 1.2, letterSpacing: "-0.02em" },
    h5: { fontSize: 20, fontWeight: 700, lineHeight: 1.3, letterSpacing: "-0.01em" },
    h6: { fontSize: 16, fontWeight: 600, lineHeight: 1.4 },
    subtitle1: { fontSize: 16, fontWeight: 600, lineHeight: 1.4 },
    subtitle2: { fontSize: 14, fontWeight: 600 },
    body1: { fontSize: 15, lineHeight: 1.55 },
    body2: { fontSize: 14, lineHeight: 1.5 },
    button: { textTransform: "none", fontWeight: 600, letterSpacing: 0 },
  },
  transitions: SHOT ? { create: () => "none", duration: { shortest: 0, shorter: 0, short: 0, standard: 0, complex: 0, enteringScreen: 0, leavingScreen: 0 } } : undefined,
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: { scrollBehavior: "smooth" },
        body: { WebkitFontSmoothing: "antialiased", fontFeatureSettings: '"cv11"' },
        "h1, h2, h3": { textWrap: "balance" },
        p: { textWrap: "pretty" },
        "::selection": { background: C.tintHover, color: C.ink },
        "*": { scrollbarColor: `${C.edge} transparent`, scrollbarWidth: "thin" },
        "input, textarea": { caretColor: C.cobalt },
        "::placeholder": { color: `${C.mut} !important`, opacity: "1 !important" },
        "@media (prefers-reduced-motion: reduce)": { "*, *::before, *::after": { animation: "none !important", transition: "none !important", scrollBehavior: "auto !important" } },
        ":focus-visible": { outline: `2px solid ${C.cobalt}`, outlineOffset: 2 },
        ".MuiButtonBase-root.Mui-focusVisible": { outline: `2px solid ${C.cobalt}`, outlineOffset: 2 },
        ".MuiTableCell-root, .MuiChip-label": { fontVariantNumeric: "tabular-nums" },
        ...(SHOT ? { "*, *::before, *::after": { animation: "none !important", transition: "none !important" } } : {}),
      },
    },
    MuiButtonBase: { defaultProps: { disableRipple: SHOT } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 6, paddingInline: 18, minHeight: 42, fontSize: 14, whiteSpace: "nowrap",
          transition: "background-color .15s, color .15s, border-color .15s, box-shadow .2s",
          "&.MuiButton-sizeSmall": { minHeight: 34, paddingInline: 12, fontSize: 13 },
          "&.MuiButton-sizeLarge": { minHeight: 52, paddingInline: 24, fontSize: 15 },
          "&.MuiButton-outlined, &.MuiButton-outlined:hover": { borderWidth: 1 },
        },
      },
    },
    MuiIconButton: { styleOverrides: { root: { transition: "background-color .15s" } } },
    MuiPaper: { styleOverrides: { rounded: { borderRadius: 4 }, elevation0: { border: `1px solid ${C.line}` } } },
    MuiAppBar: { styleOverrides: { root: { border: 0, borderBottom: `1px solid ${C.line}` } } },
    MuiCard: { defaultProps: { variant: "outlined" }, styleOverrides: { root: { borderColor: C.line, borderRadius: 4 } } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 6, background: C.white,
          "& .MuiOutlinedInput-notchedOutline": { borderColor: C.line },
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: C.edge },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: C.cobalt, borderWidth: 1.5 },
        },
      },
    },
    MuiInputLabel: { styleOverrides: { root: { fontWeight: 500 } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 500, borderRadius: 4 }, sizeSmall: { fontSize: 12 } } },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: C.line, paddingBlock: 12 },
        head: { background: C.paper, color: C.mut, fontSize: 13, fontWeight: 600 },
      },
    },
    MuiTableRow: { styleOverrides: { root: { transition: "background-color .15s" } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 6, boxShadow: pop, border: 0 } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 4, fontWeight: 500, alignItems: "center" } } },
    MuiTooltip: { styleOverrides: { tooltip: { background: C.ink, fontSize: 13, fontWeight: 500, borderRadius: 6 } } },
    MuiLinearProgress: { styleOverrides: { root: { background: "transparent" }, bar: { background: C.cobalt } } },
    MuiStepIcon: { styleOverrides: { root: { color: C.line, "&.Mui-active": { color: C.cobalt }, "&.Mui-completed": { color: C.cobalt }, "&:not(.Mui-active) .MuiStepIcon-text": { fill: C.ink } }, text: { fontWeight: 600 } } },
    MuiRating: { styleOverrides: { iconFilled: { color: C.star }, iconEmpty: { color: C.line } } },
    MuiTab: { styleOverrides: { root: { textTransform: "none", fontWeight: 600, fontSize: 14 } } },
  },
});

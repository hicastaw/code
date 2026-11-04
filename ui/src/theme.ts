// MUI theme of Nova: moss green and lime on cream, Be Vietnam Pro, soft rounded surfaces.
import { createTheme, keyframes } from "@mui/material/styles";

/** ?shot: no animations, for screenshots used to check the pages against the design. */
export const SHOT = new URLSearchParams(location.search).has("shot");

export const C = {
  moss: "#26382b", mossDark: "#1c2a20", mossLight: "#34503c", lime: "#eeff68",
  cream: "#f7f6f2", ink: "#1f2420", mut: "#5f645c", line: "#e3e1da", soft: "#f2f1ec", paper: "#fbfaf7",
  ok: "#067647", okBg: "#e7f7ee", err: "#b42318", errBg: "#ffefed", warn: "#8a4e05", warnBg: "#fff4dc",
  info: "#1d4ed8", infoBg: "#eaf1ff", violet: "#6d28d9", violetBg: "#f2ecff", star: "#c98a12",
} as const;

export const ease = "cubic-bezier(0.22, 1, 0.36, 1)";
export const lift = "0 18px 40px -12px rgba(38, 56, 43, 0.22)";
export const pop = "0 30px 80px -20px rgba(0, 0, 0, 0.35)";

// ------------------------------------------------------------------ keyframes
export const rise = keyframes`from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; }`;
export const fadeIn = keyframes`from { opacity: 0; } to { opacity: 1; }`;
export const zoomIn = keyframes`from { opacity: 0; transform: scale(0.94); } to { opacity: 1; transform: none; }`;
export const slideLeft = keyframes`from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: none; }`;
export const float = keyframes`0%, 100% { transform: translateY(0); } 50% { transform: translateY(-7px); }`;
export const ripple = keyframes`from { transform: scale(0.75); opacity: 0.65; } to { transform: scale(1.55); opacity: 0; }`;
export const wave = keyframes`0%, 100% { transform: scaleY(0.35); } 50% { transform: scaleY(1); }`;
export const pulse = keyframes`0%, 100% { opacity: 1; } 50% { opacity: 0.45; }`;
export const shine = keyframes`from { background-position: -200% 0; } to { background-position: 200% 0; }`;

/** sx of an element that rises into place, the i-th of a list a little later. */
export const enter = (i = 0, anim = rise, ms = 520) => ({
  animation: `${anim} ${ms}ms ${ease} both`,
  animationDelay: `${Math.min(i, 10) * 55}ms`,
});

const font = '"Be Vietnam Pro", system-ui, -apple-system, "Segoe UI", sans-serif';
export const mono = '"JetBrains Mono", ui-monospace, Consolas, monospace';

export const theme = createTheme({
  palette: {
    primary: { main: C.moss, dark: C.mossDark, light: C.mossLight, contrastText: "#fff" },
    secondary: { main: C.lime, contrastText: C.moss },
    success: { main: C.ok, light: C.okBg },
    error: { main: C.err, light: C.errBg },
    warning: { main: C.warn, light: C.warnBg },
    info: { main: C.info, light: C.infoBg },
    background: { default: C.cream, paper: "#fff" },
    text: { primary: C.ink, secondary: C.mut },
    divider: C.line,
  },
  shape: { borderRadius: 4 }, // sx borderRadius: n means n × 4px
  typography: {
    fontFamily: font,
    h1: { fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 1 },
    h2: { fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.08 },
    h3: { fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.1 },
    h4: { fontWeight: 800, letterSpacing: "-0.035em" },
    h5: { fontWeight: 800, letterSpacing: "-0.03em" },
    h6: { fontWeight: 700, letterSpacing: "-0.01em" },
    subtitle1: { fontWeight: 700 },
    subtitle2: { fontWeight: 700 },
    button: { textTransform: "none", fontWeight: 650, letterSpacing: 0 },
    overline: { fontWeight: 800, letterSpacing: "0.16em", lineHeight: 1.6, fontSize: 11.5, color: "#4a6150" },
  },
  transitions: SHOT ? { create: () => "none", duration: { shortest: 0, shorter: 0, short: 0, standard: 0, complex: 0, enteringScreen: 0, leavingScreen: 0 } } : undefined,
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: { scrollBehavior: "smooth" },
        body: { WebkitFontSmoothing: "antialiased" },
        "::selection": { background: C.lime, color: C.moss },
        "*": { scrollbarColor: `${C.line} transparent`, scrollbarWidth: "thin" },
        "input, textarea": { caretColor: C.moss },
        "::placeholder": { color: "#73776f !important", opacity: "1 !important" },
        ":focus-visible": { outline: `2px solid ${C.moss}`, outlineOffset: 2 },
        ".MuiButtonBase-root.Mui-focusVisible": { outline: `2px solid ${C.moss}`, outlineOffset: 2 },
        ".MuiTableCell-root, .MuiChip-label": { fontVariantNumeric: "tabular-nums" },
        ...(SHOT ? { "*, *::before, *::after": { animation: "none !important", transition: "none !important" } } : {}),
      },
    },
    MuiButtonBase: { defaultProps: { disableRipple: SHOT } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 999, paddingInline: 22, minHeight: 46, fontSize: 15, whiteSpace: "nowrap",
          transition: `background-color .2s, color .2s, border-color .2s, box-shadow .25s, transform .15s ${ease}`,
          "&:active": { transform: "scale(0.97)" },
          "&.MuiButton-sizeSmall": { minHeight: 36, paddingInline: 16, fontSize: 13.5 },
          "&.MuiButton-sizeLarge": { minHeight: 56, paddingInline: 28, fontSize: 16 },
          "&.MuiButton-containedPrimary": { boxShadow: "0 8px 20px -8px rgba(38,56,43,0.6)" },
          "&.MuiButton-containedPrimary:hover": { boxShadow: "0 12px 26px -8px rgba(38,56,43,0.7)" },
          "&.MuiButton-containedSecondary": { fontWeight: 800 },
          "&.MuiButton-containedSecondary:hover": { background: "#e2f350" },
          "&.MuiButton-outlined, &.MuiButton-outlined:hover": { borderWidth: 1.5 },
        },
      },
    },
    MuiIconButton: { styleOverrides: { root: { transition: `background-color .2s, transform .15s ${ease}`, "&:active": { transform: "scale(0.92)" } } } },
    MuiPaper: { styleOverrides: { rounded: { borderRadius: 16 } } },
    MuiCard: { defaultProps: { variant: "outlined" }, styleOverrides: { root: { borderColor: C.line, borderRadius: 22 } } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 14, background: "#fff", fontWeight: 500,
          transition: "box-shadow .2s",
          "& .MuiOutlinedInput-notchedOutline": { borderColor: C.line, borderWidth: 1.5 },
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#c8cbc1" },
          "&.Mui-focused": { boxShadow: "0 0 0 4px rgba(38,56,43,0.1)" },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: C.moss, borderWidth: 1.5 },
        },
      },
    },
    MuiInputLabel: { styleOverrides: { root: { fontWeight: 600 } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 700, borderRadius: 999 }, sizeSmall: { fontSize: 12 } } },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: "#efeee8", paddingBlock: 13 },
        head: { background: C.paper, color: C.mut, fontSize: 12, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em" },
      },
    },
    MuiTableRow: { styleOverrides: { root: { transition: "background-color .2s" } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 28, boxShadow: pop }, container: { backdropFilter: "blur(4px)" } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 16, fontWeight: 600, alignItems: "center" } } },
    MuiTooltip: { styleOverrides: { tooltip: { background: C.ink, fontSize: 12.5, fontWeight: 600, borderRadius: 8 } } },
    MuiLinearProgress: { styleOverrides: { root: { background: "transparent" }, bar: { background: C.lime } } },
    MuiStepIcon: { styleOverrides: { root: { color: C.line, "&.Mui-active": { color: C.moss }, "&.Mui-completed": { color: C.ok }, "&:not(.Mui-active) .MuiStepIcon-text": { fill: C.ink } }, text: { fontWeight: 700 } } },
    MuiRating: { styleOverrides: { iconFilled: { color: C.star }, iconEmpty: { color: "#dedcd4" } } },
  },
});

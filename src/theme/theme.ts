// Sumber: docs/DESIGN.md (bagian Token). Semua komponen membaca dari sini.
export const theme = {
  colors: {
    bg: "#0e1116",
    card: "#171b22",
    "card-raised": "#1f252e",
    line: "#262c36",
    "line-strong": "#5f6978",
    text: "#ffffff",
    "text-muted": "#a3acb9",
    "text-subtle": "#7c8696",
    primary: "#028ec5",
    "primary-pressed": "#0277a6",
    "primary-muted": "#0a3347",
    "on-primary": "#ffffff",
    "primary-ink": "#016a94",
    accent: "#d63694",
    "accent-muted": "#3b1230",
    "accent-text": "#f060b0",
    "danger-text": "#ff7b7b",
    "danger-muted": "#3a1519",
    "chart-1": "#028ec5",
    "chart-2": "#f2b84b",
    "chart-3": "#5fd0a0",
    "chart-4": "#ff8a4c",
    "chart-5": "#b8c4d6",
    "chart-6": "#a78bfa",
  },
  space: { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40 },
  size: { "tap-min": 48, "tap-comfort": 56, "tap-primary": 72, "nav-height": 72 },
  radius: { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 },
} as const;

export const fonts = {
  regular: "Montserrat_400Regular",
  medium: "Montserrat_500Medium",
  semibold: "Montserrat_600SemiBold",
  bold: "Montserrat_700Bold",
  heavy: "Montserrat_800ExtraBold",
} as const;

export type ColorToken = keyof typeof theme.colors;

// Gaya tipografi (DESIGN.md > Tipografi). Angka selalu tabular-nums.
const tabular = { fontVariant: ["tabular-nums" as const] };
export const type = {
  "num-hero": { fontFamily: fonts.heavy, fontSize: 52, lineHeight: 56, ...tabular },
  "num-xl": { fontFamily: fonts.bold, fontSize: 38, lineHeight: 42, ...tabular },
  "num-lg": { fontFamily: fonts.bold, fontSize: 26, lineHeight: 32, ...tabular },
  "num-md": { fontFamily: fonts.bold, fontSize: 20, lineHeight: 26, ...tabular },
  "title-xl": { fontFamily: fonts.bold, fontSize: 26, lineHeight: 32 },
  "title-lg": { fontFamily: fonts.bold, fontSize: 21, lineHeight: 28 },
  "title-md": { fontFamily: fonts.bold, fontSize: 17, lineHeight: 24 },
  "body-lg": { fontFamily: fonts.medium, fontSize: 16, lineHeight: 24 },
  body: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 22 },
  label: { fontFamily: fonts.bold, fontSize: 12, lineHeight: 16, textTransform: "uppercase" as const, letterSpacing: 0.6 },
  caption: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
  "button-lg": { fontFamily: fonts.bold, fontSize: 21, lineHeight: 28 },
  "button-md": { fontFamily: fonts.bold, fontSize: 18, lineHeight: 24 },
} as const;
export type TypeToken = keyof typeof type;

// Bayangan (DESIGN.md > Bayangan) untuk RN (Android memakai elevation).
export const shadow = {
  sheet: { shadowColor: "#000", shadowOffset: { width: 0, height: -8 }, shadowOpacity: 0.45, shadowRadius: 24, elevation: 16 },
  lift: { shadowColor: "#000", shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.55, shadowRadius: 28, elevation: 20 },
  glowPrimary: { shadowColor: theme.colors.primary, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.35, shadowRadius: 28, elevation: 10 },
} as const;

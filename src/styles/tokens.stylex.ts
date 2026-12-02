import * as stylex from "@stylexjs/stylex";

/**
 * 設計系統變數（和紙與墨色 Washi & Sumi Editorial Studybook）
 * 須以具名匯出定義於 .stylex.ts 檔案中，供 StyleX 編譯器靜態抽取 CSS Variables。
 */
export const colors = stylex.defineVars({
  bgPage: "hsl(38, 33%, 96%)",
  bgSurface: "hsl(40, 44%, 99%)",
  bgSurfaceTranslucent: "hsla(40, 44%, 99%, 0.94)",
  bgSurfaceSubtle: "hsl(37, 26%, 93%)",
  bgSurfaceHover: "hsl(36, 30%, 91%)",
  bgRowHover: "hsla(38, 33%, 96%, 0.65)",
  bgRowMastered: "hsla(146, 32%, 95%, 0.45)",
  bgHeaderStrip: "hsla(38, 33%, 96%, 0.72)",
  bgBackdrop: "hsla(24, 15%, 10%, 0.42)",

  borderHairline: "hsl(34, 18%, 86%)",
  borderStrong: "hsl(32, 16%, 76%)",
  borderFocus: "hsl(214, 46%, 34%)",

  textPrimary: "hsl(24, 15%, 15%)",
  textSecondary: "hsl(25, 11%, 38%)",
  textMuted: "hsl(28, 9%, 52%)",
  textInverse: "hsl(40, 44%, 98%)",

  indigo: "hsl(214, 46%, 30%)",
  indigoHover: "hsl(214, 50%, 24%)",
  indigoSoft: "hsl(214, 38%, 94%)",
  indigoSoftHover: "hsla(214, 42%, 88%, 0.9)",
  indigoBorder: "hsla(214, 46%, 30%, 0.28)",
  indigoBorderSoft: "hsla(214, 46%, 30%, 0.22)",

  vermilion: "hsl(9, 64%, 47%)",
  vermilionSoft: "hsl(10, 62%, 95%)",
  vermilionText: "hsl(9, 55%, 30%)",

  matcha: "hsl(146, 35%, 34%)",
  matchaSoft: "hsl(146, 32%, 93%)",
  matchaBorder: "hsla(146, 35%, 34%, 0.35)",
  matchaText: "hsl(146, 40%, 22%)",

  amberSoft: "hsl(36, 75%, 93%)",
  amberText: "hsl(32, 50%, 26%)",
  amberBadgeText: "hsl(30, 58%, 30%)",
});

export const fonts = stylex.defineVars({
  serif: '"Noto Serif TC", "Noto Serif JP", "Songti TC", "Yu Mincho", serif',
  sans: '"Noto Sans TC", "Noto Sans JP", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  jp: '"Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif',
  mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
});

export const fontSizes = stylex.defineVars({
  xs: "0.75rem",
  sm: "0.875rem",
  base: "1rem",
  lg: "1.125rem",
  xl: "1.35rem",
  xxl: "1.75rem",
});

export const spacing = stylex.defineVars({
  s1: "0.25rem",
  s2: "0.5rem",
  s3: "0.75rem",
  s4: "1rem",
  s5: "1.25rem",
  s6: "1.5rem",
  s8: "2rem",
  s10: "2.5rem",
  s12: "3rem",
});

export const radii = stylex.defineVars({
  sm: "6px",
  md: "10px",
  lg: "14px",
  pill: "999px",
});

export const shadows = stylex.defineVars({
  xs: "0 1px 2px hsla(24, 24%, 15%, 0.05)",
  sm: "0 2px 6px hsla(24, 24%, 15%, 0.06), 0 1px 2px hsla(24, 24%, 15%, 0.04)",
  md: "0 10px 26px -6px hsla(24, 24%, 15%, 0.09), 0 3px 8px -2px hsla(24, 24%, 15%, 0.05)",
  cardFlip:
    "0 16px 36px -10px hsla(24, 24%, 15%, 0.13), 0 4px 12px -4px hsla(24, 24%, 15%, 0.06)",
  seal: "inset 0 0 0 2px hsla(40, 44%, 99%, 0.25), 0 1px 2px hsla(24, 24%, 15%, 0.05)",
});

export const breakpoints = stylex.defineConsts({
  tabletLandscape: "@media (max-width: 1180px) and (min-width: 1025px)",
  tablet: "@media (max-width: 1024px)",
  tabletCompact: "@media (max-width: 900px)",
  tabletTouch: "@media (max-width: 768px)",
  hoverNone: "@media (hover: none)",
  mobile: "@media (max-width: 680px)",
  smallMobile: "@media (max-width: 380px)",
});

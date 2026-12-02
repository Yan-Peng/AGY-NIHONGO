import type { CSSProperties } from "react";

interface StyleXPropsResult {
  readonly className?: string;
  readonly style?: Readonly<Record<string, string | number>>;
}

/**
 * 將 stylex.props(...) 編譯結果與語意／測試用途的 className 安全合併，
 * 讓元件保有靜態編譯原子 CSS，同時維持既有的 DOM class 查詢相容性。
 */
export function withClass(
  sx: StyleXPropsResult,
  ...extraClasses: Array<string | false | null | undefined>
): { className?: string; style?: CSSProperties } {
  const merged = [...extraClasses.filter(Boolean), sx.className]
    .filter(Boolean)
    .join(" ");

  if (sx.style) {
    return {
      className: merged || undefined,
      style: sx.style as CSSProperties,
    };
  }

  return {
    className: merged || undefined,
  };
}

import * as stylex from "@stylexjs/stylex";
import type { SyllabusItem } from "../types/lesson";
import {
  breakpoints,
  colors,
  fonts,
  fontSizes,
  radii,
  shadows,
  spacing,
} from "../styles/tokens.stylex";
import { sharedStyles } from "../styles/shared";
import { withClass } from "../styles/cx";

const upcomingStyles = stylex.create({
  card: {
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: colors.borderHairline,
    borderRadius: {
      default: radii.lg,
      [breakpoints.mobile]: radii.md,
    },
    paddingTop: {
      default: spacing.s8,
      [breakpoints.mobile]: spacing.s5,
    },
    paddingBottom: {
      default: spacing.s8,
      [breakpoints.mobile]: spacing.s5,
    },
    paddingLeft: {
      default: spacing.s8,
      [breakpoints.mobile]: spacing.s5,
    },
    paddingRight: {
      default: spacing.s8,
      [breakpoints.mobile]: spacing.s5,
    },
    boxShadow: shadows.xs,
  },
  badge: {
    display: "inline-block",
    paddingTop: 4,
    paddingBottom: 4,
    paddingLeft: 12,
    paddingRight: 12,
    borderRadius: radii.pill,
    backgroundColor: colors.amberSoft,
    color: colors.amberBadgeText,
    fontSize: fontSizes.xs,
    fontWeight: 700,
    marginBottom: spacing.s4,
  },
  heading: {
    fontSize: fontSizes.xl,
    marginBottom: spacing.s2,
  },
  lead: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
  },
  patterns: {
    display: "flex",
    flexWrap: "wrap",
    gap: spacing.s2,
    marginTop: spacing.s5,
    marginBottom: spacing.s5,
  },
  patternChip: {
    paddingTop: 6,
    paddingBottom: 6,
    paddingLeft: 14,
    paddingRight: 14,
    borderRadius: radii.sm,
    backgroundColor: colors.bgPage,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: colors.borderHairline,
    fontFamily: fonts.jp,
    fontSize: fontSizes.sm,
    fontWeight: 600,
    color: colors.indigo,
  },
  devHintBox: {
    marginTop: spacing.s6,
    paddingTop: spacing.s4,
    paddingBottom: spacing.s4,
    paddingLeft: spacing.s5,
    paddingRight: spacing.s5,
    borderRadius: radii.md,
    backgroundColor: colors.bgPage,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.borderStrong,
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },
  devHintTitle: {
    color: colors.textPrimary,
    display: "block",
    marginBottom: 6,
  },
  code: {
    fontFamily: fonts.mono,
    fontSize: "0.85em",
    paddingTop: 2,
    paddingBottom: 2,
    paddingLeft: 6,
    paddingRight: 6,
    borderRadius: 4,
    backgroundColor: colors.bgSurfaceSubtle,
    color: colors.textPrimary,
  },
  actions: {
    marginTop: spacing.s5,
    display: "flex",
    gap: spacing.s3,
    flexWrap: "wrap",
  },
});

interface UpcomingLessonProps {
  meta: SyllabusItem;
  onJumpToLesson: (lessonId: number) => void;
}

export function UpcomingLesson({ meta, onJumpToLesson }: UpcomingLessonProps) {
  const fileNum = String(meta.id).padStart(2, "0");

  return (
    <section {...withClass(stylex.props(upcomingStyles.card), "upcoming-card")}>
      <span {...stylex.props(upcomingStyles.badge)}>
        初級 I 課程大綱 · 待填入內容
      </span>
      <h2 {...stylex.props(upcomingStyles.heading)}>
        第 {meta.id} 課核心學習目標
      </h2>
      <p {...stylex.props(upcomingStyles.lead)}>
        本課已納入 25 課完整初級架構，以下是預計收錄的主要文法句型：
      </p>

      <div {...stylex.props(upcomingStyles.patterns)}>
        {meta.patterns.map((pattern) => (
          <span {...stylex.props(upcomingStyles.patternChip)} key={pattern}>
            {pattern}
          </span>
        ))}
      </div>

      <div {...stylex.props(upcomingStyles.devHintBox)}>
        <strong {...stylex.props(upcomingStyles.devHintTitle)}>
          如何快速擴充第 {meta.id} 課內容？
        </strong>
        1. 複製{" "}
        <code {...stylex.props(upcomingStyles.code)}>
          src/data/lesson-template.ts
        </code>{" "}
        為{" "}
        <code {...stylex.props(upcomingStyles.code)}>
          src/data/lesson-{fileNum}.ts
        </code>
        ，匯出{" "}
        <code {...stylex.props(upcomingStyles.code)}>lesson{fileNum}</code>{" "}
        並填入 <code {...stylex.props(upcomingStyles.code)}>vocab</code>、
        <code {...stylex.props(upcomingStyles.code)}>grammar</code> 與{" "}
        <code {...stylex.props(upcomingStyles.code)}>quiz</code>。<br />
        2. 在{" "}
        <code {...stylex.props(upcomingStyles.code)}>
          src/data/index.ts
        </code>{" "}
        匯入並註冊至 <code {...stylex.props(upcomingStyles.code)}>LESSONS</code>{" "}
        對應鍵值 <code {...stylex.props(upcomingStyles.code)}>{meta.id}</code>。
        <br />
        3. 儲存後 TypeScript 會自動檢查型別，並立即啟用本課所有互動模組。
      </div>

      <div {...stylex.props(upcomingStyles.actions)}>
        <button
          type="button"
          {...stylex.props(sharedStyles.btn, sharedStyles.btnPrimary)}
          id="jump-to-l1-btn"
          onClick={() => onJumpToLesson(1)}
        >
          回到第 1 課開始學習
        </button>
        <button
          type="button"
          {...stylex.props(sharedStyles.btn)}
          id="jump-to-l3-btn"
          onClick={() => onJumpToLesson(3)}
        >
          前往第 3 課（場所與價格）
        </button>
      </div>
    </section>
  );
}

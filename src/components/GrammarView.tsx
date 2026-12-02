import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { AudioButton, RubyText } from "@/components/Icons";
import { withClass } from "@/styles/cx";
import { sharedStyles } from "@/styles/shared";
import {
  breakpoints,
  colors,
  fonts,
  fontSizes,
  radii,
  shadows,
  spacing,
} from "@/styles/tokens.stylex";
import type { LessonContent } from "@/types/lesson";

const grammarStyles = stylex.create({
  toolbarLead: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },
  stack: {
    display: "flex",
    flexDirection: "column",
    gap: {
      default: spacing.s5,
      [breakpoints.mobile]: spacing.s4,
    },
  },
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
      default: spacing.s6,
      [breakpoints.tabletCompact]: spacing.s5,
      [breakpoints.mobile]: spacing.s4,
    },
    paddingBottom: {
      default: spacing.s6,
      [breakpoints.tabletCompact]: spacing.s5,
      [breakpoints.mobile]: spacing.s4,
    },
    paddingLeft: {
      default: spacing.s6,
      [breakpoints.tabletCompact]: spacing.s5,
      [breakpoints.mobile]: spacing.s4,
    },
    paddingRight: {
      default: spacing.s6,
      [breakpoints.tabletCompact]: spacing.s5,
      [breakpoints.mobile]: spacing.s4,
    },
    boxShadow: shadows.xs,
  },
  header: {
    display: "flex",
    alignItems: "flex-start",
    gap: {
      default: spacing.s4,
      [breakpoints.mobile]: spacing.s3,
    },
    marginBottom: {
      default: spacing.s4,
      [breakpoints.mobile]: spacing.s3,
    },
  },
  indexBadge: {
    width: 34,
    height: 34,
    borderRadius: radii.sm,
    backgroundColor: colors.indigoSoft,
    color: colors.indigo,
    fontFamily: fonts.serif,
    fontWeight: 700,
    fontSize: fontSizes.base,
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
  },
  patternTitle: {
    fontSize: {
      default: fontSizes.xl,
      [breakpoints.mobile]: "1.12rem",
    },
    marginBottom: 4,
  },
  subtitle: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },
  formula: {
    display: "inline-flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    maxWidth: "100%",
    width: {
      default: "auto",
      [breakpoints.mobile]: "100%",
    },
    paddingTop: 8,
    paddingBottom: 8,
    paddingLeft: {
      default: 14,
      [breakpoints.mobile]: 12,
    },
    paddingRight: {
      default: 14,
      [breakpoints.mobile]: 12,
    },
    borderRadius: radii.sm,
    backgroundColor: colors.bgPage,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: colors.borderHairline,
    fontFamily: fonts.jp,
    fontSize: {
      default: fontSizes.base,
      [breakpoints.mobile]: "0.92rem",
    },
    fontWeight: 600,
    color: colors.indigo,
    marginBottom: spacing.s4,
    overflowWrap: "anywhere",
  },
  explanation: {
    fontSize: {
      default: fontSizes.base,
      [breakpoints.mobile]: "0.94rem",
    },
    color: colors.textPrimary,
    marginBottom: spacing.s4,
    lineHeight: 1.75,
  },
  tip: {
    paddingTop: spacing.s3,
    paddingBottom: spacing.s3,
    paddingLeft: spacing.s4,
    paddingRight: spacing.s4,
    borderRadius: radii.sm,
    backgroundColor: colors.amberSoft,
    color: colors.amberText,
    fontSize: fontSizes.sm,
    marginBottom: spacing.s5,
    lineHeight: 1.6,
  },
  exampleList: {
    listStyle: "none",
    marginTop: 0,
    marginBottom: 0,
    marginLeft: 0,
    marginRight: 0,
    paddingTop: 0,
    paddingBottom: 0,
    paddingLeft: 0,
    paddingRight: 0,
    display: "flex",
    flexDirection: "column",
    gap: spacing.s3,
  },
  exampleItem: {
    display: "grid",
    gridTemplateColumns: {
      default: "38px minmax(0, 1fr)",
      [breakpoints.mobile]: "40px minmax(0, 1fr)",
    },
    alignItems: "start",
    gap: {
      default: spacing.s3,
      [breakpoints.mobile]: spacing.s2,
    },
    paddingTop: spacing.s3,
    paddingBottom: spacing.s3,
    paddingLeft: {
      default: spacing.s4,
      [breakpoints.mobile]: spacing.s3,
    },
    paddingRight: {
      default: spacing.s4,
      [breakpoints.mobile]: spacing.s3,
    },
    borderRadius: radii.md,
    backgroundColor: colors.bgPage,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: colors.borderHairline,
  },
  exampleBody: {
    minWidth: 0,
  },
  exampleJp: {
    fontSize: {
      default: "1.08rem",
      [breakpoints.mobile]: "1rem",
    },
    fontWeight: 500,
    color: colors.textPrimary,
    lineHeight: 1.8,
    overflowWrap: "anywhere",
  },
  exampleRomaji: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    fontFamily: fonts.mono,
    marginTop: 2,
    overflowWrap: "anywhere",
  },
  exampleZh: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    marginTop: 4,
    transitionProperty: "opacity, filter",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
  exampleZhBlurred: {
    filter: {
      default: "blur(6px)",
      ":hover": "none",
    },
    opacity: {
      default: 0.45,
      ":hover": 1,
    },
    userSelect: "none",
    cursor: "pointer",
  },
  exampleZhRevealed: {
    filter: "none",
    opacity: 1,
  },
});

interface GrammarViewProps {
  lesson: LessonContent;
  slowSpeech: boolean;
}

export function GrammarView({ lesson, slowSpeech }: GrammarViewProps) {
  const [hideTranslations, setHideTranslations] = useState(false);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});

  const handleToggleBlur = () => {
    setHideTranslations((prev) => !prev);
    setRevealedKeys({});
  };

  const handleToggleReveal = (key: string) => {
    if (!hideTranslations) return;
    setRevealedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div>
      <div {...stylex.props(sharedStyles.sectionToolbar)}>
        <p {...stylex.props(grammarStyles.toolbarLead)}>
          本課共整理 <strong>{lesson.grammar.length}</strong>{" "}
          項核心文法，點擊喇叭按鈕可聆聽例句發音。
        </p>

        <button
          type="button"
          {...stylex.props(
            sharedStyles.toggleChip,
            hideTranslations && sharedStyles.toggleChipActive,
          )}
          id="toggle-zh-blur-btn"
          aria-pressed={hideTranslations}
          onClick={handleToggleBlur}
        >
          <span
            {...stylex.props(
              sharedStyles.chipIndicator,
              hideTranslations && sharedStyles.chipIndicatorActive,
            )}
          />
          <span>遮蔽中文譯文（閱讀自測）</span>
        </button>
      </div>

      <div
        {...withClass(
          stylex.props(grammarStyles.stack),
          hideTranslations && "hide-translations",
        )}
        id="grammar-stack"
      >
        {lesson.grammar.map((item, idx) => (
          <article
            {...withClass(stylex.props(grammarStyles.card), "grammar-card")}
            id={item.id}
            key={item.id}
          >
            <header {...stylex.props(grammarStyles.header)}>
              <div {...stylex.props(grammarStyles.indexBadge)}>{idx + 1}</div>
              <div>
                <h2 {...stylex.props(grammarStyles.patternTitle)}>
                  {item.title}
                </h2>
                <p {...stylex.props(grammarStyles.subtitle)}>{item.subtitle}</p>
              </div>
            </header>

            <div {...stylex.props(grammarStyles.formula)}>
              <RubyText html={item.formula} />
            </div>

            <p {...stylex.props(grammarStyles.explanation)}>
              {item.explanation}
            </p>

            {item.tip && (
              <div {...stylex.props(grammarStyles.tip)}>
                <strong>學習提醒：</strong>
                {item.tip}
              </div>
            )}

            <ul {...stylex.props(grammarStyles.exampleList)}>
              {item.examples.map((ex, exIdx) => {
                const exKey = `${item.id}-ex-${exIdx}`;
                const isRevealed = Boolean(revealedKeys[exKey]);
                return (
                  <li {...stylex.props(grammarStyles.exampleItem)} key={exKey}>
                    <AudioButton
                      text={ex.kana}
                      slow={slowSpeech}
                      ariaLabel="朗讀例句"
                      title="朗讀例句"
                    />
                    <div {...stylex.props(grammarStyles.exampleBody)}>
                      <div
                        {...withClass(
                          stylex.props(grammarStyles.exampleJp),
                          "jp",
                        )}
                      >
                        <RubyText html={ex.ruby} />
                      </div>
                      <div
                        {...withClass(
                          stylex.props(grammarStyles.exampleRomaji),
                          "romaji-text",
                        )}
                      >
                        {ex.romaji}
                      </div>
                      <div
                        {...withClass(
                          stylex.props(
                            grammarStyles.exampleZh,
                            hideTranslations && grammarStyles.exampleZhBlurred,
                            isRevealed && grammarStyles.exampleZhRevealed,
                          ),
                          "example-zh",
                          isRevealed && "is-revealed",
                        )}
                        role={hideTranslations ? "button" : undefined}
                        tabIndex={hideTranslations ? 0 : undefined}
                        title={
                          hideTranslations
                            ? "點擊或滑鼠移上可查看譯文"
                            : undefined
                        }
                        onClick={() => handleToggleReveal(exKey)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            handleToggleReveal(exKey);
                          }
                        }}
                      >
                        {ex.zh}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}

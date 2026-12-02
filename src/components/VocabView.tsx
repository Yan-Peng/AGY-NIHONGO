import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { TouchEvent } from "react";
import * as stylex from "@stylexjs/stylex";
import type {
  LessonContent,
  VocabDisplayMode,
  VocabItem,
} from "../types/lesson";
import { speakJapanese, stripRubyMarkup } from "../utils/speech";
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
import { AudioButton, RubyText } from "./Icons";

const vocabStyles = stylex.create({
  emptyCard: {
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: colors.borderHairline,
    borderRadius: radii.lg,
    boxShadow: shadows.xs,
    textAlign: "center",
    paddingTop: spacing.s10,
    paddingBottom: spacing.s10,
    paddingLeft: spacing.s6,
    paddingRight: spacing.s6,
    color: colors.textSecondary,
  },
  tableWrap: {
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: colors.borderHairline,
    borderRadius: {
      default: radii.lg,
      [breakpoints.mobile]: radii.md,
    },
    boxShadow: shadows.xs,
    overflow: "hidden",
  },
  list: {
    listStyle: "none",
    marginTop: 0,
    marginBottom: 0,
    marginLeft: 0,
    marginRight: 0,
    paddingTop: 0,
    paddingBottom: 0,
    paddingLeft: 0,
    paddingRight: 0,
  },
  row: {
    display: "grid",
    gridTemplateColumns: {
      default: "44px minmax(170px, 1.25fr) minmax(150px, 1.15fr) auto auto",
      [breakpoints.tabletCompact]:
        "40px minmax(145px, 1.15fr) minmax(140px, 1fr) auto auto",
      [breakpoints.mobile]: "40px minmax(0, 1fr) auto",
    },
    alignItems: {
      default: "center",
      [breakpoints.mobile]: "start",
    },
    rowGap: {
      default: spacing.s4,
      [breakpoints.tabletCompact]: spacing.s3,
      [breakpoints.mobile]: spacing.s2,
    },
    columnGap: {
      default: spacing.s4,
      [breakpoints.tabletCompact]: spacing.s3,
    },
    paddingTop: {
      default: 14,
      [breakpoints.tabletCompact]: 13,
    },
    paddingBottom: {
      default: 14,
      [breakpoints.tabletCompact]: 13,
    },
    paddingLeft: {
      default: spacing.s5,
      [breakpoints.tabletCompact]: spacing.s4,
      [breakpoints.mobile]: spacing.s3,
    },
    paddingRight: {
      default: spacing.s5,
      [breakpoints.tabletCompact]: spacing.s4,
      [breakpoints.mobile]: spacing.s3,
    },
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: colors.borderHairline,
    backgroundColor: {
      default: "transparent",
      ":hover": colors.bgRowHover,
    },
    transitionProperty: "background-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowMastered: {
    backgroundColor: {
      default: colors.bgRowMastered,
      ":hover": colors.bgRowMastered,
    },
  },
  wordBlock: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
    minWidth: 0,
    gridColumn: {
      default: "auto",
      [breakpoints.mobile]: "2 / 4",
    },
  },
  jpMain: {
    fontSize: {
      default: "1.2rem",
      [breakpoints.mobile]: "1.12rem",
    },
    fontWeight: 600,
    color: colors.textPrimary,
    lineHeight: 1.5,
    overflowWrap: "anywhere",
  },
  romaji: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    fontFamily: fonts.mono,
    overflowWrap: "anywhere",
  },
  romajiLarge: {
    fontSize: fontSizes.sm,
  },
  meaningBlock: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
    minWidth: 0,
    gridColumn: {
      default: "auto",
      [breakpoints.mobile]: "2 / 4",
    },
  },
  meaning: {
    fontSize: fontSizes.base,
    fontWeight: 500,
    color: colors.textPrimary,
  },
  note: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },
  noteLarge: {
    fontSize: fontSizes.sm,
  },
  posCell: {
    gridColumn: {
      default: "auto",
      [breakpoints.mobile]: "2 / 3",
    },
    justifySelf: {
      default: "auto",
      [breakpoints.mobile]: "start",
    },
    alignSelf: "center",
  },
  masterCell: {
    gridColumn: {
      default: "auto",
      [breakpoints.mobile]: "3 / 4",
    },
    justifySelf: {
      default: "auto",
      [breakpoints.mobile]: "end",
    },
  },

  /* 3D Flashcard Stage */
  flashcardStage: {
    maxWidth: 600,
    marginTop: {
      default: spacing.s4,
      [breakpoints.mobile]: spacing.s2,
    },
    marginBottom: {
      default: spacing.s4,
      [breakpoints.mobile]: spacing.s2,
    },
    marginLeft: "auto",
    marginRight: "auto",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: {
      default: spacing.s5,
      [breakpoints.mobile]: spacing.s4,
    },
  },
  flashcardProgress: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.s3,
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },
  flashcardScene: {
    width: "100%",
    height: {
      default: 320,
      [breakpoints.mobile]: "clamp(310px, 48dvh, 380px)",
    },
    perspective: "1100px",
    touchAction: "pan-y",
  },
  flashcard: {
    width: "100%",
    height: "100%",
    position: "relative",
    transformStyle: "preserve-3d",
    transform: "rotateY(0deg)",
    transitionProperty: "transform",
    transitionDuration: "550ms",
    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
    cursor: "pointer",
  },
  flashcardFlipped: {
    transform: "rotateY(180deg)",
  },
  flashcardFace: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backfaceVisibility: "hidden",
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: colors.borderHairline,
    borderRadius: {
      default: radii.lg,
      [breakpoints.mobile]: radii.md,
    },
    boxShadow: shadows.cardFlip,
    paddingTop: {
      default: spacing.s6,
      [breakpoints.mobile]: spacing.s4,
    },
    paddingBottom: {
      default: spacing.s6,
      [breakpoints.mobile]: spacing.s4,
    },
    paddingLeft: {
      default: spacing.s8,
      [breakpoints.mobile]: spacing.s5,
    },
    paddingRight: {
      default: spacing.s8,
      [breakpoints.mobile]: spacing.s5,
    },
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    gap: spacing.s3,
  },
  flashcardBack: {
    transform: "rotateY(180deg)",
    backgroundImage:
      "linear-gradient(180deg, hsl(40, 44%, 99%) 0%, hsl(38, 36%, 97%) 100%)",
  },
  cardFaceHead: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexShrink: 0,
  },
  cardFaceBody: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    gap: spacing.s2,
    flexGrow: 1,
    minHeight: 0,
    overflowY: "auto",
    width: "100%",
  },
  cardJpLarge: {
    fontSize: "clamp(1.65rem, 4.5vw, 2.5rem)",
    fontWeight: 700,
    color: colors.textPrimary,
    lineHeight: 1.45,
    overflowWrap: "anywhere",
  },
  cardMeaningLarge: {
    fontFamily: fonts.serif,
    fontSize: "clamp(1.35rem, 3.8vw, 1.75rem)",
    fontWeight: 700,
    color: colors.indigo,
  },
  cardExampleBox: {
    marginTop: spacing.s2,
    paddingTop: spacing.s3,
    paddingBottom: spacing.s3,
    paddingLeft: spacing.s4,
    paddingRight: spacing.s4,
    borderRadius: radii.sm,
    backgroundColor: colors.bgSurfaceSubtle,
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    maxWidth: "100%",
    lineHeight: 1.7,
  },
  cardFaceFoot: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.s2,
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    flexShrink: 0,
  },
  flashcardControls: {
    width: "100%",
    display: {
      default: "flex",
      [breakpoints.mobile]: "grid",
    },
    gridTemplateColumns: {
      default: "none",
      [breakpoints.mobile]: "repeat(2, minmax(0, 1fr))",
    },
    alignItems: "center",
    justifyContent: "space-between",
    gap: {
      default: spacing.s3,
      [breakpoints.mobile]: spacing.s2,
    },
    flexWrap: "wrap",
  },
  fcNavBtn: {
    minHeight: {
      default: 40,
      [breakpoints.mobile]: 44,
    },
    width: {
      default: "auto",
      [breakpoints.mobile]: "100%",
    },
  },
  fcMasterBtn: {
    paddingTop: 9,
    paddingBottom: 9,
    paddingLeft: 16,
    paddingRight: 16,
    minHeight: {
      default: 40,
      [breakpoints.mobile]: 42,
    },
    fontSize: fontSizes.sm,
    gridColumn: {
      default: "auto",
      [breakpoints.mobile]: "1 / -1",
    },
    order: {
      default: 0,
      [breakpoints.mobile]: 3,
    },
    width: {
      default: "auto",
      [breakpoints.mobile]: "100%",
    },
  },
  kbdHintDesktop: {
    display: {
      default: "block",
      [breakpoints.tabletTouch]: "none",
      [breakpoints.hoverNone]: "none",
    },
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    textAlign: "center",
  },
  kbdHintTouch: {
    display: {
      default: "none",
      [breakpoints.tabletTouch]: "block",
      [breakpoints.hoverNone]: "block",
    },
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    textAlign: "center",
  },
  emptyNotice: {
    color: colors.textSecondary,
  },
});

interface VocabViewProps {
  lesson: LessonContent;
  slowSpeech: boolean;
  isMastered: (vocabId: string) => boolean;
  onToggleMastered: (vocabId: string) => void;
}

export function VocabView({
  lesson,
  slowSpeech,
  isMastered,
  onToggleMastered,
}: VocabViewProps) {
  const [mode, setMode] = useState<VocabDisplayMode>("list");
  const [posFilter, setPosFilter] = useState<string>("全部");
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [shuffledIds, setShuffledIds] = useState<string[] | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const posList = useMemo(
    () => [
      "全部",
      "未熟記",
      ...Array.from(new Set(lesson.vocab.map((v) => v.pos))),
    ],
    [lesson.vocab],
  );

  const filteredVocab = useMemo(() => {
    if (posFilter === "全部") return lesson.vocab;
    if (posFilter === "未熟記") {
      return lesson.vocab.filter((w) => !isMastered(w.id));
    }
    return lesson.vocab.filter((w) => w.pos === posFilter);
  }, [lesson.vocab, posFilter, isMastered]);

  const deck: VocabItem[] = useMemo(() => {
    const base = filteredVocab.length > 0 ? filteredVocab : lesson.vocab;
    if (!shuffledIds) return base;
    const map = new Map(base.map((item) => [item.id, item]));
    const ordered = shuffledIds
      .map((id) => map.get(id))
      .filter((item): item is VocabItem => Boolean(item));
    return ordered.length === base.length ? ordered : base;
  }, [filteredVocab, lesson.vocab, shuffledIds]);

  const safeCardIndex =
    deck.length > 0 ? Math.min(cardIndex, deck.length - 1) : 0;
  const activeCard = deck[safeCardIndex];

  const handleShuffle = useCallback(() => {
    const ids = deck.map((item) => item.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setShuffledIds(ids);
    setCardIndex(0);
    setIsFlipped(false);
  }, [deck]);

  const handleFilterChange = (nextPos: string) => {
    setPosFilter(nextPos);
    setShuffledIds(null);
    setCardIndex(0);
    setIsFlipped(false);
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    const touch = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy)) return;

    if (dx < 0 && safeCardIndex < deck.length - 1) {
      setCardIndex((prev) => Math.min(deck.length - 1, prev + 1));
      setIsFlipped(false);
    } else if (dx > 0 && safeCardIndex > 0) {
      setCardIndex((prev) => Math.max(0, prev - 1));
      setIsFlipped(false);
    }
  };

  useEffect(() => {
    if (mode !== "flashcard" || !activeCard) return;

    const onKeydown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName;
      if (activeTag === "INPUT" || activeTag === "TEXTAREA") return;

      if (e.code === "Space") {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setCardIndex((prev) => {
          if (prev < deck.length - 1) {
            setIsFlipped(false);
            return prev + 1;
          }
          return prev;
        });
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setCardIndex((prev) => {
          if (prev > 0) {
            setIsFlipped(false);
            return prev - 1;
          }
          return prev;
        });
      } else if (e.key.toLowerCase() === "r") {
        speakJapanese(activeCard.kana, { slow: slowSpeech });
      }
    };

    window.addEventListener("keydown", onKeydown);
    return () => window.removeEventListener("keydown", onKeydown);
  }, [mode, activeCard, deck.length, slowSpeech]);

  return (
    <div>
      <div {...stylex.props(sharedStyles.sectionToolbar)}>
        <div
          {...stylex.props(sharedStyles.segmentedControl)}
          role="group"
          aria-label="單字檢視模式"
        >
          <button
            type="button"
            {...stylex.props(
              sharedStyles.segmentedBtn,
              mode === "list" && sharedStyles.segmentedBtnActive,
            )}
            onClick={() => setMode("list")}
          >
            單字總表
          </button>
          <button
            type="button"
            {...stylex.props(
              sharedStyles.segmentedBtn,
              mode === "flashcard" && sharedStyles.segmentedBtnActive,
            )}
            onClick={() => {
              setMode("flashcard");
              setIsFlipped(false);
            }}
          >
            翻面字卡
          </button>
        </div>

        <div
          {...withClass(stylex.props(sharedStyles.filterGroup), "no-scrollbar")}
          aria-label="詞性與熟記篩選"
        >
          {posList.map((pos) => (
            <button
              key={pos}
              type="button"
              {...stylex.props(
                sharedStyles.filterPill,
                posFilter === pos && sharedStyles.filterPillActive,
              )}
              onClick={() => handleFilterChange(pos)}
            >
              {pos}
            </button>
          ))}
        </div>
      </div>

      {mode === "list" ? (
        filteredVocab.length === 0 ? (
          <div {...stylex.props(vocabStyles.emptyCard)}>
            <p>目前篩選條件下沒有符合的單字（恭喜！您已全部標記為熟記）。</p>
          </div>
        ) : (
          <div {...stylex.props(vocabStyles.tableWrap)}>
            <ul {...stylex.props(vocabStyles.list)}>
              {filteredVocab.map((item, idx) => {
                const mastered = isMastered(item.id);
                const isLast = idx === filteredVocab.length - 1;
                return (
                  <li
                    key={item.id}
                    {...withClass(
                      stylex.props(
                        vocabStyles.row,
                        isLast && vocabStyles.rowLast,
                        mastered && vocabStyles.rowMastered,
                      ),
                      "vocab-row",
                      mastered && "is-mastered",
                    )}
                  >
                    <AudioButton
                      text={item.kana}
                      slow={slowSpeech}
                      ariaLabel={`朗讀 ${item.kana}`}
                    />
                    <div {...stylex.props(vocabStyles.wordBlock)}>
                      <div
                        {...withClass(stylex.props(vocabStyles.jpMain), "jp")}
                      >
                        <RubyText html={item.ruby} />
                      </div>
                      <div
                        {...withClass(
                          stylex.props(vocabStyles.romaji),
                          "romaji-text",
                        )}
                      >
                        {item.romaji}
                      </div>
                    </div>
                    <div {...stylex.props(vocabStyles.meaningBlock)}>
                      <div {...stylex.props(vocabStyles.meaning)}>
                        {item.meaning}
                      </div>
                      {item.note && (
                        <div {...stylex.props(vocabStyles.note)}>
                          <RubyText html={item.note} />
                        </div>
                      )}
                    </div>
                    <span
                      {...stylex.props(
                        sharedStyles.posTag,
                        vocabStyles.posCell,
                      )}
                    >
                      {item.pos}
                    </span>
                    <button
                      type="button"
                      {...stylex.props(
                        sharedStyles.masterBtn,
                        mastered && sharedStyles.masterBtnActive,
                        vocabStyles.masterCell,
                      )}
                      aria-pressed={mastered}
                      onClick={() => onToggleMastered(item.id)}
                    >
                      {mastered ? "✓ 已熟記" : "標記熟記"}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )
      ) : activeCard ? (
        <div {...stylex.props(vocabStyles.flashcardStage)}>
          <div {...stylex.props(vocabStyles.flashcardProgress)}>
            <span>
              第 <strong>{safeCardIndex + 1}</strong> / {deck.length} 張字卡
            </span>
            <button
              type="button"
              {...stylex.props(
                sharedStyles.btn,
                sharedStyles.btnSubtle,
                sharedStyles.btnCompact,
              )}
              id="shuffle-deck-btn"
              onClick={handleShuffle}
            >
              隨機洗牌
            </button>
          </div>

          <div {...stylex.props(sharedStyles.progressTrack)} aria-hidden="true">
            <div
              {...stylex.props(sharedStyles.progressFill)}
              style={{
                width: `${Math.round(((safeCardIndex + 1) / deck.length) * 100)}%`,
              }}
            />
          </div>

          <div
            {...stylex.props(vocabStyles.flashcardScene)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div
              {...withClass(
                stylex.props(
                  vocabStyles.flashcard,
                  isFlipped && vocabStyles.flashcardFlipped,
                ),
                "flashcard",
                isFlipped && "is-flipped",
              )}
              id="active-flashcard"
              role="button"
              tabIndex={0}
              aria-label="點擊翻轉字卡"
              onClick={() => setIsFlipped((prev) => !prev)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  setIsFlipped((prev) => !prev);
                }
              }}
            >
              {/* Front */}
              <div {...stylex.props(vocabStyles.flashcardFace)}>
                <div {...stylex.props(vocabStyles.cardFaceHead)}>
                  <span {...stylex.props(sharedStyles.posTag)}>
                    {activeCard.pos}
                  </span>
                  <AudioButton
                    text={activeCard.kana}
                    slow={slowSpeech}
                    ariaLabel={`朗讀 ${activeCard.kana}`}
                  />
                </div>
                <div {...stylex.props(vocabStyles.cardFaceBody)}>
                  <div
                    {...withClass(stylex.props(vocabStyles.cardJpLarge), "jp")}
                  >
                    <RubyText html={activeCard.ruby} />
                  </div>
                  <div
                    {...withClass(
                      stylex.props(vocabStyles.romaji, vocabStyles.romajiLarge),
                      "romaji-text",
                    )}
                  >
                    {activeCard.romaji}
                  </div>
                </div>
                <div {...stylex.props(vocabStyles.cardFaceFoot)}>
                  <span>正面・日語單字</span>
                  <span>點擊翻面</span>
                </div>
              </div>

              {/* Back */}
              <div
                {...stylex.props(
                  vocabStyles.flashcardFace,
                  vocabStyles.flashcardBack,
                )}
              >
                <div {...stylex.props(vocabStyles.cardFaceHead)}>
                  <span {...stylex.props(sharedStyles.posTag)}>
                    {activeCard.pos}
                  </span>
                  <AudioButton
                    text={
                      activeCard.example
                        ? stripRubyMarkup(activeCard.example)
                        : activeCard.kana
                    }
                    slow={slowSpeech}
                    ariaLabel="朗讀例句"
                    title="朗讀例句"
                  />
                </div>
                <div {...stylex.props(vocabStyles.cardFaceBody)}>
                  <div {...stylex.props(vocabStyles.cardMeaningLarge)}>
                    {activeCard.meaning}
                  </div>
                  {activeCard.note && (
                    <div
                      {...stylex.props(vocabStyles.note, vocabStyles.noteLarge)}
                    >
                      <RubyText html={activeCard.note} />
                    </div>
                  )}
                  {activeCard.example && (
                    <div
                      {...withClass(
                        stylex.props(vocabStyles.cardExampleBox),
                        "jp",
                      )}
                    >
                      <RubyText html={activeCard.example} />
                    </div>
                  )}
                </div>
                <div {...stylex.props(vocabStyles.cardFaceFoot)}>
                  <span>背面・中文與例句</span>
                  <span>點擊翻回正面</span>
                </div>
              </div>
            </div>
          </div>

          <div {...stylex.props(vocabStyles.flashcardControls)}>
            <button
              type="button"
              {...stylex.props(
                sharedStyles.btn,
                vocabStyles.fcNavBtn,
                safeCardIndex === 0 && sharedStyles.btnDisabled,
              )}
              id="fc-prev-btn"
              disabled={safeCardIndex === 0}
              onClick={() => {
                setCardIndex((prev) => Math.max(0, prev - 1));
                setIsFlipped(false);
              }}
            >
              ← 上一張
            </button>

            <button
              type="button"
              {...stylex.props(
                sharedStyles.masterBtn,
                isMastered(activeCard.id) && sharedStyles.masterBtnActive,
                vocabStyles.fcMasterBtn,
              )}
              onClick={() => onToggleMastered(activeCard.id)}
            >
              {isMastered(activeCard.id) ? "✓ 已熟記此單字" : "標記為已熟記"}
            </button>

            <button
              type="button"
              {...stylex.props(
                sharedStyles.btn,
                sharedStyles.btnPrimary,
                vocabStyles.fcNavBtn,
                safeCardIndex >= deck.length - 1 && sharedStyles.btnDisabled,
              )}
              id="fc-next-btn"
              disabled={safeCardIndex >= deck.length - 1}
              onClick={() => {
                setCardIndex((prev) => Math.min(deck.length - 1, prev + 1));
                setIsFlipped(false);
              }}
            >
              下一張 →
            </button>
          </div>

          <p {...stylex.props(vocabStyles.kbdHintDesktop)}>
            快捷鍵：<kbd>Space</kbd> 翻面 · <kbd>←</kbd> <kbd>→</kbd> 切換 ·{" "}
            <kbd>R</kbd> 朗讀發音
          </p>
          <p {...stylex.props(vocabStyles.kbdHintTouch)}>
            操作提示：點擊字卡翻面 · 左右滑動切換上下張
          </p>
        </div>
      ) : (
        <p {...stylex.props(vocabStyles.emptyNotice)}>此課尚無字卡資料。</p>
      )}
    </div>
  );
}

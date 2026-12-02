import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { TouchEvent } from "react";
import type {
  LessonContent,
  VocabDisplayMode,
  VocabItem,
} from "../types/lesson";
import { speakJapanese, stripRubyMarkup } from "../utils/speech";
import { AudioButton, RubyText } from "./Icons";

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
      <div className="section-toolbar">
        <div
          className="segmented-control"
          role="group"
          aria-label="單字檢視模式"
        >
          <button
            type="button"
            className={`segmented-btn${mode === "list" ? " is-active" : ""}`}
            onClick={() => setMode("list")}
          >
            單字總表
          </button>
          <button
            type="button"
            className={`segmented-btn${mode === "flashcard" ? " is-active" : ""}`}
            onClick={() => {
              setMode("flashcard");
              setIsFlipped(false);
            }}
          >
            翻面字卡
          </button>
        </div>

        <div className="filter-group" aria-label="詞性與熟記篩選">
          {posList.map((pos) => (
            <button
              key={pos}
              type="button"
              className={`filter-pill${posFilter === pos ? " is-active" : ""}`}
              onClick={() => handleFilterChange(pos)}
            >
              {pos}
            </button>
          ))}
        </div>
      </div>

      {mode === "list" ? (
        filteredVocab.length === 0 ? (
          <div
            className="upcoming-card"
            style={{ textAlign: "center", padding: "2.5rem" }}
          >
            <p style={{ color: "var(--text-secondary)" }}>
              目前篩選條件下沒有符合的單字（恭喜！您已全部標記為熟記）。
            </p>
          </div>
        ) : (
          <div className="vocab-table-wrap">
            <ul className="vocab-list">
              {filteredVocab.map((item) => {
                const mastered = isMastered(item.id);
                return (
                  <li
                    key={item.id}
                    className={`vocab-row${mastered ? " is-mastered" : ""}`}
                  >
                    <AudioButton
                      text={item.kana}
                      slow={slowSpeech}
                      ariaLabel={`朗讀 ${item.kana}`}
                    />
                    <div className="vocab-word-block">
                      <div className="vocab-jp-main jp">
                        <RubyText html={item.ruby} />
                      </div>
                      <div className="vocab-romaji romaji-text">
                        {item.romaji}
                      </div>
                    </div>
                    <div className="vocab-meaning-block">
                      <div className="vocab-meaning">{item.meaning}</div>
                      {item.note && (
                        <div className="vocab-note">
                          <RubyText html={item.note} />
                        </div>
                      )}
                    </div>
                    <span className="pos-tag">{item.pos}</span>
                    <button
                      type="button"
                      className={`master-btn${mastered ? " is-mastered" : ""}`}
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
        <div className="flashcard-stage">
          <div className="flashcard-progress">
            <span>
              第 <strong>{safeCardIndex + 1}</strong> / {deck.length} 張字卡
            </span>
            <button
              type="button"
              className="btn btn-subtle"
              id="shuffle-deck-btn"
              style={{ padding: "4px 12px", fontSize: "var(--text-xs)" }}
              onClick={handleShuffle}
            >
              隨機洗牌
            </button>
          </div>

          <div className="progress-track" aria-hidden="true">
            <div
              className="progress-fill"
              style={{
                width: `${Math.round(((safeCardIndex + 1) / deck.length) * 100)}%`,
              }}
            />
          </div>

          <div
            className="flashcard-scene"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div
              className={`flashcard${isFlipped ? " is-flipped" : ""}`}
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
              <div className="flashcard-face flashcard-front">
                <div className="card-face-head">
                  <span className="pos-tag">{activeCard.pos}</span>
                  <AudioButton
                    text={activeCard.kana}
                    slow={slowSpeech}
                    ariaLabel={`朗讀 ${activeCard.kana}`}
                  />
                </div>
                <div className="card-face-body">
                  <div className="card-jp-large jp">
                    <RubyText html={activeCard.ruby} />
                  </div>
                  <div
                    className="vocab-romaji romaji-text"
                    style={{ fontSize: "var(--text-sm)" }}
                  >
                    {activeCard.romaji}
                  </div>
                </div>
                <div className="card-face-foot">
                  <span>正面・日語單字</span>
                  <span>點擊翻面</span>
                </div>
              </div>

              {/* Back */}
              <div className="flashcard-face flashcard-back">
                <div className="card-face-head">
                  <span className="pos-tag">{activeCard.pos}</span>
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
                <div className="card-face-body">
                  <div className="card-meaning-large">{activeCard.meaning}</div>
                  {activeCard.note && (
                    <div
                      className="vocab-note"
                      style={{ fontSize: "var(--text-sm)" }}
                    >
                      <RubyText html={activeCard.note} />
                    </div>
                  )}
                  {activeCard.example && (
                    <div className="card-example-box jp">
                      <RubyText html={activeCard.example} />
                    </div>
                  )}
                </div>
                <div className="card-face-foot">
                  <span>背面・中文與例句</span>
                  <span>點擊翻回正面</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flashcard-controls">
            <button
              type="button"
              className="btn fc-nav-btn"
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
              className={`master-btn fc-master-btn${isMastered(activeCard.id) ? " is-mastered" : ""}`}
              onClick={() => onToggleMastered(activeCard.id)}
            >
              {isMastered(activeCard.id) ? "✓ 已熟記此單字" : "標記為已熟記"}
            </button>

            <button
              type="button"
              className="btn btn-primary fc-nav-btn"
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

          <p className="kbd-hint kbd-hint-desktop">
            快捷鍵：<kbd>Space</kbd> 翻面 · <kbd>←</kbd> <kbd>→</kbd> 切換 ·{" "}
            <kbd>R</kbd> 朗讀發音
          </p>
          <p className="kbd-hint kbd-hint-touch">
            操作提示：點擊字卡翻面 · 左右滑動切換上下張
          </p>
        </div>
      ) : (
        <p style={{ color: "var(--text-secondary)" }}>此課尚無字卡資料。</p>
      )}
    </div>
  );
}

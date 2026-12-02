import { useState } from "react";
import type { LessonContent } from "../types/lesson";
import { AudioButton, RubyText } from "./Icons";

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
      <div className="section-toolbar">
        <p
          style={{ fontSize: "var(--text-sm)", color: "var(--text-secondary)" }}
        >
          本課共整理 <strong>{lesson.grammar.length}</strong>{" "}
          項核心文法，點擊喇叭按鈕可聆聽例句發音。
        </p>

        <button
          type="button"
          className="toggle-chip"
          id="toggle-zh-blur-btn"
          aria-pressed={hideTranslations}
          onClick={handleToggleBlur}
        >
          <span className="chip-indicator" />
          <span>遮蔽中文譯文（閱讀自測）</span>
        </button>
      </div>

      <div
        className={`grammar-stack${hideTranslations ? " hide-translations" : ""}`}
        id="grammar-stack"
      >
        {lesson.grammar.map((item, idx) => (
          <article className="grammar-card" id={item.id} key={item.id}>
            <header className="grammar-header">
              <div className="grammar-index">{idx + 1}</div>
              <div>
                <h2 className="grammar-pattern-title">{item.title}</h2>
                <p className="grammar-subtitle">{item.subtitle}</p>
              </div>
            </header>

            <div className="grammar-formula">
              <RubyText html={item.formula} />
            </div>

            <p className="grammar-explanation">{item.explanation}</p>

            {item.tip && (
              <div className="grammar-tip">
                <strong>學習提醒：</strong>
                {item.tip}
              </div>
            )}

            <ul className="example-list">
              {item.examples.map((ex, exIdx) => {
                const exKey = `${item.id}-ex-${exIdx}`;
                const isRevealed = Boolean(revealedKeys[exKey]);
                return (
                  <li className="example-item" key={exKey}>
                    <AudioButton
                      text={ex.kana}
                      slow={slowSpeech}
                      ariaLabel="朗讀例句"
                      title="朗讀例句"
                    />
                    <div className="example-body">
                      <div className="example-jp jp">
                        <RubyText html={ex.ruby} />
                      </div>
                      <div className="example-romaji romaji-text">
                        {ex.romaji}
                      </div>
                      <div
                        className={`example-zh${isRevealed ? " is-revealed" : ""}`}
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

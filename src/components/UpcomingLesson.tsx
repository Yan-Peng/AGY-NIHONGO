import type { SyllabusItem } from "../types/lesson";

interface UpcomingLessonProps {
  meta: SyllabusItem;
  onJumpToLesson: (lessonId: number) => void;
}

export function UpcomingLesson({ meta, onJumpToLesson }: UpcomingLessonProps) {
  const fileNum = String(meta.id).padStart(2, "0");

  return (
    <section className="upcoming-card">
      <span className="upcoming-badge">初級 I 課程大綱 · 待填入內容</span>
      <h2
        style={{ fontSize: "var(--text-xl)", marginBottom: "var(--space-2)" }}
      >
        第 {meta.id} 課核心學習目標
      </h2>
      <p style={{ color: "var(--text-secondary)", fontSize: "var(--text-sm)" }}>
        本課已納入 25 課完整初級架構，以下是預計收錄的主要文法句型：
      </p>

      <div className="upcoming-patterns">
        {meta.patterns.map((pattern) => (
          <span className="upcoming-pattern-chip" key={pattern}>
            {pattern}
          </span>
        ))}
      </div>

      <div className="dev-hint-box">
        <strong
          style={{
            color: "var(--text-primary)",
            display: "block",
            marginBottom: "6px",
          }}
        >
          如何快速擴充第 {meta.id} 課內容？
        </strong>
        1. 複製 <code>src/data/lesson-template.ts</code> 為{" "}
        <code>src/data/lesson-{fileNum}.ts</code>，匯出{" "}
        <code>lesson{fileNum}</code> 並填入 <code>vocab</code>、
        <code>grammar</code> 與 <code>quiz</code>。<br />
        2. 在 <code>src/data/index.ts</code> 匯入並註冊至 <code>LESSONS</code>{" "}
        對應鍵值 <code>{meta.id}</code>。<br />
        3. 儲存後 TypeScript 會自動檢查型別，並立即啟用本課所有互動模組。
      </div>

      <div
        style={{
          marginTop: "var(--space-5)",
          display: "flex",
          gap: "var(--space-3)",
          flexWrap: "wrap",
        }}
      >
        <button
          type="button"
          className="btn btn-primary"
          id="jump-to-l1-btn"
          onClick={() => onJumpToLesson(1)}
        >
          回到第 1 課開始學習
        </button>
        <button
          type="button"
          className="btn"
          id="jump-to-l3-btn"
          onClick={() => onJumpToLesson(3)}
        >
          前往第 3 課（場所與價格）
        </button>
      </div>
    </section>
  );
}

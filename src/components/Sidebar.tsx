import { useMemo, useState } from "react";
import type { LessonContent, SyllabusItem } from "../types/lesson";
import { CloseIcon, SearchIcon } from "./Icons";

interface SidebarProps {
  syllabus: SyllabusItem[];
  lessons: Record<number, LessonContent>;
  activeLessonId: number;
  onSelectLesson: (lessonId: number) => void;
  onClose?: () => void;
}

function padLesson(id: number): string {
  return String(id).padStart(2, "0");
}

export function Sidebar({
  syllabus,
  lessons,
  activeLessonId,
  onSelectLesson,
  onClose,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const readyTotal = useMemo(
    () => syllabus.filter((item) => Boolean(lessons[item.id])).length,
    [syllabus, lessons],
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return syllabus;
    return syllabus.filter(
      (item) =>
        `第${item.id}課`.includes(q) ||
        String(item.id) === q ||
        item.title.toLowerCase().includes(q) ||
        item.jpTitle.toLowerCase().includes(q) ||
        item.patterns.some((p) => p.toLowerCase().includes(q)),
    );
  }, [syllabus, searchQuery]);

  return (
    <aside className="sidebar" id="lesson-sidebar" aria-label="初級 I 課程目錄">
      <div className="sidebar-head">
        <div className="sidebar-heading-row">
          <div className="sidebar-heading-meta">
            <span className="sidebar-title">初級 I 課程目錄</span>
            <span className="sidebar-count" id="ready-lesson-count">
              {readyTotal} / {syllabus.length} 課已建置
            </span>
          </div>
          {onClose && (
            <button
              type="button"
              className="sidebar-close-btn"
              id="sidebar-close-btn"
              aria-label="關閉課程目錄"
              onClick={onClose}
            >
              <CloseIcon />
            </button>
          )}
        </div>

        <div className="sidebar-search">
          <SearchIcon />
          <label htmlFor="lesson-search-input" className="sr-only">
            搜尋課次或文法句型
          </label>
          <input
            type="search"
            id="lesson-search-input"
            placeholder="搜尋課次、主題或句型（例：て形）"
            autoComplete="off"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <nav className="sidebar-nav" aria-label="第 1 至 25 課選單">
        <ul className="lesson-nav-list" id="lesson-nav-list">
          {filtered.length === 0 ? (
            <li
              style={{
                padding: "1rem",
                textAlign: "center",
                fontSize: "var(--text-sm)",
                color: "var(--text-muted)",
              }}
            >
              找不到符合「{searchQuery}」的課程
            </li>
          ) : (
            filtered.map((item) => {
              const isReady = Boolean(lessons[item.id]);
              const isActive = item.id === activeLessonId;
              return (
                <li className="lesson-nav-item" key={item.id}>
                  <button
                    type="button"
                    className={`lesson-nav-btn${isActive ? " is-active" : ""}${!isReady ? " is-upcoming" : ""}`}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => onSelectLesson(item.id)}
                  >
                    <span className="lesson-num-badge">
                      L{padLesson(item.id)}
                    </span>
                    <span className="lesson-nav-meta">
                      <span className="lesson-nav-title">{item.title}</span>
                      <span className="lesson-nav-sub jp">{item.jpTitle}</span>
                    </span>
                    <span
                      className={`lesson-status-dot ${isReady ? "ready" : "draft"}`}
                    >
                      {isReady ? "可學習" : "大綱"}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </nav>
    </aside>
  );
}

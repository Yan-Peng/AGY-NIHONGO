import * as stylex from "@stylexjs/stylex";
import { useMemo, useState } from "react";

import { CloseIcon, SearchIcon } from "@/components/Icons";
import { withClass } from "@/styles/cx";
import { layoutStyles } from "@/styles/layout";
import type { LessonContent, SyllabusItem } from "@/types/lesson";

interface SidebarProps {
  syllabus: SyllabusItem[];
  lessons: Record<number, LessonContent>;
  activeLessonId: number;
  isOpen: boolean;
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
  isOpen,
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
    <aside
      {...stylex.props(
        layoutStyles.sidebar,
        isOpen && layoutStyles.sidebarOpen,
      )}
      id="lesson-sidebar"
      aria-label="初級 I 課程目錄"
    >
      <div {...stylex.props(layoutStyles.sidebarHead)}>
        <div {...stylex.props(layoutStyles.sidebarHeadingRow)}>
          <div {...stylex.props(layoutStyles.sidebarHeadingMeta)}>
            <span {...stylex.props(layoutStyles.sidebarTitle)}>
              初級 I 課程目錄
            </span>
            <span
              {...stylex.props(layoutStyles.sidebarCount)}
              id="ready-lesson-count"
            >
              {readyTotal} / {syllabus.length} 課已建置
            </span>
          </div>
          {onClose && (
            <button
              type="button"
              {...stylex.props(layoutStyles.closeDrawerBtn)}
              id="sidebar-close-btn"
              aria-label="關閉課程目錄"
              onClick={onClose}
            >
              <CloseIcon />
            </button>
          )}
        </div>

        <div {...stylex.props(layoutStyles.sidebarSearch)}>
          <span {...stylex.props(layoutStyles.sidebarSearchIcon)}>
            <SearchIcon />
          </span>
          <label htmlFor="lesson-search-input" className="sr-only">
            搜尋課次或文法句型
          </label>
          <input
            type="search"
            id="lesson-search-input"
            {...stylex.props(layoutStyles.sidebarSearchInput)}
            placeholder="搜尋課次、主題或句型（例：て形）"
            autoComplete="off"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <nav
        {...stylex.props(layoutStyles.sidebarNav)}
        aria-label="第 1 至 25 課選單"
      >
        <ul {...stylex.props(layoutStyles.lessonNavList)} id="lesson-nav-list">
          {filtered.length === 0 ? (
            <li {...stylex.props(layoutStyles.lessonNavEmpty)}>
              找不到符合「{searchQuery}」的課程
            </li>
          ) : (
            filtered.map((item) => {
              const isReady = Boolean(lessons[item.id]);
              const isActive = item.id === activeLessonId;
              return (
                <li
                  key={item.id}
                  {...withClass(
                    stylex.props(layoutStyles.lessonNavItem),
                    "lesson-nav-item",
                  )}
                >
                  <button
                    type="button"
                    {...stylex.props(
                      layoutStyles.lessonNavBtn,
                      isActive && layoutStyles.lessonNavBtnActive,
                    )}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => onSelectLesson(item.id)}
                  >
                    <span
                      {...stylex.props(
                        layoutStyles.lessonNumBadge,
                        isActive && layoutStyles.lessonNumBadgeActive,
                        !isReady && layoutStyles.lessonNumBadgeUpcoming,
                      )}
                    >
                      L{padLesson(item.id)}
                    </span>
                    <span {...stylex.props(layoutStyles.lessonNavMeta)}>
                      <span
                        {...stylex.props(
                          layoutStyles.lessonNavTitle,
                          !isReady && layoutStyles.lessonNavTitleUpcoming,
                        )}
                      >
                        {item.title}
                      </span>
                      <span
                        {...withClass(
                          stylex.props(layoutStyles.lessonNavSub),
                          "jp",
                        )}
                      >
                        {item.jpTitle}
                      </span>
                    </span>
                    <span
                      {...stylex.props(
                        layoutStyles.lessonStatusDot,
                        isReady
                          ? layoutStyles.lessonStatusReady
                          : layoutStyles.lessonStatusDraft,
                      )}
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

import type { StudyPrefs } from "../types/lesson";
import { MenuIcon } from "./Icons";

interface HeaderProps {
  prefs: StudyPrefs;
  activeLessonId: number;
  sidebarOpen: boolean;
  onTogglePref: (key: keyof StudyPrefs) => void;
  onToggleSidebar: () => void;
  onGoHome: () => void;
}

export function Header({
  prefs,
  activeLessonId,
  sidebarOpen,
  onTogglePref,
  onToggleSidebar,
  onGoHome,
}: HeaderProps) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="header-left">
          <button
            type="button"
            className="menu-toggle-btn"
            id="menu-toggle-btn"
            aria-label={sidebarOpen ? "關閉課程目錄" : "開啟課程目錄"}
            aria-expanded={sidebarOpen}
            aria-controls="lesson-sidebar"
            onClick={onToggleSidebar}
          >
            <MenuIcon />
          </button>

          <a
            href="#lesson-1/vocab"
            className="brand-link"
            id="brand-home-link"
            onClick={(e) => {
              e.preventDefault();
              onGoHome();
            }}
          >
            <span className="brand-seal" aria-hidden="true">
              語
            </span>
            <span className="brand-text">
              <span className="brand-title">大家說日語</span>
              <span className="brand-subtitle">
                大家的日本語 初級 I · 第 1–25 課
              </span>
            </span>
          </a>

          <button
            type="button"
            className="mobile-lesson-pill"
            onClick={onToggleSidebar}
            aria-label="切換課次"
          >
            第 {activeLessonId} 課 ▾
          </button>
        </div>

        <div
          className="header-controls"
          role="group"
          aria-label="閱讀與發音偏好設定"
        >
          <button
            type="button"
            className="toggle-chip"
            id="toggle-furigana-btn"
            aria-pressed={prefs.showFurigana}
            title="切換漢字上方的平假名標註"
            onClick={() => onTogglePref("showFurigana")}
          >
            <span className="chip-indicator" />
            <span>振假名</span>
          </button>

          <button
            type="button"
            className="toggle-chip"
            id="toggle-romaji-btn"
            aria-pressed={prefs.showRomaji}
            title="切換羅馬拼音輔助"
            onClick={() => onTogglePref("showRomaji")}
          >
            <span className="chip-indicator" />
            <span>羅馬拼音</span>
          </button>

          <button
            type="button"
            className="toggle-chip"
            id="toggle-slow-speech-btn"
            aria-pressed={prefs.slowSpeech}
            title="以較慢語速朗讀日語單字與例句"
            onClick={() => onTogglePref("slowSpeech")}
          >
            <span className="chip-indicator" />
            <span>慢速發音</span>
          </button>
        </div>
      </div>
    </header>
  );
}

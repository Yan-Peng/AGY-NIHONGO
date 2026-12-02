import * as stylex from "@stylexjs/stylex";

import { MenuIcon } from "@/components/Icons";
import { layoutStyles } from "@/styles/layout";
import { sharedStyles } from "@/styles/shared";
import type { StudyPrefs } from "@/types/lesson";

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
    <header {...stylex.props(layoutStyles.siteHeader)}>
      <div {...stylex.props(layoutStyles.headerInner)}>
        <div {...stylex.props(layoutStyles.headerLeft)}>
          <button
            type="button"
            {...stylex.props(layoutStyles.iconSquareBtn)}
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
            {...stylex.props(layoutStyles.brandLink)}
            id="brand-home-link"
            onClick={(e) => {
              e.preventDefault();
              onGoHome();
            }}
          >
            <span {...stylex.props(layoutStyles.brandSeal)} aria-hidden="true">
              語
            </span>
            <span {...stylex.props(layoutStyles.brandText)}>
              <span {...stylex.props(layoutStyles.brandTitle)}>大家說日語</span>
              <span {...stylex.props(layoutStyles.brandSubtitle)}>
                大家的日本語 初級 I · 第 1–25 課
              </span>
            </span>
          </a>

          <button
            type="button"
            {...stylex.props(layoutStyles.mobileLessonPill)}
            onClick={onToggleSidebar}
            aria-label="切換課次"
          >
            第 {activeLessonId} 課 ▾
          </button>
        </div>

        <div
          {...stylex.props(layoutStyles.headerControls)}
          role="group"
          aria-label="閱讀與發音偏好設定"
        >
          <button
            type="button"
            {...stylex.props(
              sharedStyles.toggleChip,
              prefs.showFurigana && sharedStyles.toggleChipActive,
            )}
            id="toggle-furigana-btn"
            aria-pressed={prefs.showFurigana}
            title="切換漢字上方的平假名標註"
            onClick={() => onTogglePref("showFurigana")}
          >
            <span
              {...stylex.props(
                sharedStyles.chipIndicator,
                prefs.showFurigana && sharedStyles.chipIndicatorActive,
              )}
            />
            <span>振假名</span>
          </button>

          <button
            type="button"
            {...stylex.props(
              sharedStyles.toggleChip,
              prefs.showRomaji && sharedStyles.toggleChipActive,
            )}
            id="toggle-romaji-btn"
            aria-pressed={prefs.showRomaji}
            title="切換羅馬拼音輔助"
            onClick={() => onTogglePref("showRomaji")}
          >
            <span
              {...stylex.props(
                sharedStyles.chipIndicator,
                prefs.showRomaji && sharedStyles.chipIndicatorActive,
              )}
            />
            <span>羅馬拼音</span>
          </button>

          <button
            type="button"
            {...stylex.props(
              sharedStyles.toggleChip,
              prefs.slowSpeech && sharedStyles.toggleChipActive,
            )}
            id="toggle-slow-speech-btn"
            aria-pressed={prefs.slowSpeech}
            title="以較慢語速朗讀日語單字與例句"
            onClick={() => onTogglePref("slowSpeech")}
          >
            <span
              {...stylex.props(
                sharedStyles.chipIndicator,
                prefs.slowSpeech && sharedStyles.chipIndicatorActive,
              )}
            />
            <span>慢速發音</span>
          </button>
        </div>
      </div>
    </header>
  );
}

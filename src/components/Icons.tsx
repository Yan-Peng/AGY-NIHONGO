import { useState } from "react";
import * as stylex from "@stylexjs/stylex";
import { speakJapanese } from "../utils/speech";
import { sharedStyles } from "../styles/shared";
import { withClass } from "../styles/cx";

const iconStyles = stylex.create({
  speakerSvg: {
    width: 16,
    height: 16,
  },
  searchSvg: {
    width: 15,
    height: 15,
  },
});

export function SpeakerIcon() {
  return (
    <svg
      {...stylex.props(iconStyles.speakerSvg)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

export function SearchIcon() {
  return (
    <svg
      {...stylex.props(iconStyles.searchSvg)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx={11} cy={11} r={8} />
      <line x1={21} y1={21} x2={16.65} y2={16.65} />
    </svg>
  );
}

export function MenuIcon() {
  return (
    <svg
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1={3} y1={6} x2={21} y2={6} />
      <line x1={3} y1={12} x2={21} y2={12} />
      <line x1={3} y1={18} x2={21} y2={18} />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1={18} y1={6} x2={6} y2={18} />
      <line x1={6} y1={6} x2={18} y2={18} />
    </svg>
  );
}

interface RubyTextProps {
  html: string;
  className?: string;
}

/** 僅用於渲染靜態課程資料中受信任的 <ruby><rt> 振假名標記 */
export function RubyText({ html, className }: RubyTextProps) {
  return (
    <span className={className} dangerouslySetInnerHTML={{ __html: html }} />
  );
}

interface AudioButtonProps {
  text: string;
  slow: boolean;
  ariaLabel: string;
  title?: string;
}

export function AudioButton({
  text,
  slow,
  ariaLabel,
  title = "朗讀日語發音",
}: AudioButtonProps) {
  const [speaking, setSpeaking] = useState(false);

  return (
    <button
      type="button"
      {...withClass(
        stylex.props(
          sharedStyles.audioBtn,
          speaking && sharedStyles.audioBtnSpeaking,
        ),
        "audio-btn",
        speaking && "is-speaking",
      )}
      aria-label={ariaLabel}
      title={title}
      onClick={(e) => {
        e.stopPropagation();
        speakJapanese(text, {
          slow,
          onStart: () => setSpeaking(true),
          onEnd: () => setSpeaking(false),
        });
      }}
    >
      <SpeakerIcon />
    </button>
  );
}

/**
 * 日語語音朗讀工具（雙軌引擎：預生成靜態 MP3 優先，Web Speech API 自動備援）
 *
 * 1. 優先查詢 AUDIO_MANIFEST 中預生成的靜態 MP3（public/audio/<hash>.mp3），
 *    透過單一重用的 HTMLAudioElement 在點擊事件內同步播放，徹底避開 iOS Safari
 *    Web Speech API 無聲、語音包缺失與跨瀏覽器發音不一致的問題。
 * 2. 若該句尚未生成靜態音檔，或音檔載入／播放失敗，自動無縫退回 Web Speech API
 *    （保留 iOS / iPadOS WebKit AVSpeechSynthesizer 相容修補）。
 */

import { AUDIO_MANIFEST } from "@/data/audioManifest";
import {
  hashSpeechText,
  normalizeSpeechText,
  stripRubyMarkup,
} from "@/utils/audioHash";

export { stripRubyMarkup };

export interface SpeakOptions {
  slow?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
}

interface PitchPreservingAudio extends HTMLAudioElement {
  preservesPitch?: boolean;
  webkitPreservesPitch?: boolean;
}

const PREFERRED_JA_VOICE_NAMES = [
  "kyoko",
  "o-ren",
  "hattori",
  "otoya",
  "google 日本語",
  "microsoft",
];

let cachedVoice: SpeechSynthesisVoice | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeOnEnd: (() => void) | null = null;
let pendingSpeakTimer: ReturnType<typeof setTimeout> | null = null;
let sharedAudio: PitchPreservingAudio | null = null;
let playbackToken = 0;
let audioManifestOverride: Readonly<Record<string, string>> | null = null;

function isIOSDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  if (/iPad|iPhone|iPod/i.test(ua)) return true;
  // iPadOS 13+ Safari 預設回報 MacIntel，搭配多點觸控判斷
  return (
    navigator.platform === "MacIntel" &&
    typeof navigator.maxTouchPoints === "number" &&
    navigator.maxTouchPoints > 1
  );
}

function isJapaneseLang(lang: string | undefined): boolean {
  if (!lang) return false;
  const normalized = lang.toLowerCase().replace("_", "-");
  return normalized === "ja-jp" || normalized.startsWith("ja");
}

function isExactJaJp(lang: string | undefined): boolean {
  if (!lang) return false;
  return lang.toLowerCase().replace("_", "-") === "ja-jp";
}

function scoreJapaneseVoice(voice: SpeechSynthesisVoice): number {
  let score = 0;
  if (isExactJaJp(voice.lang)) score += 40;
  if (voice.localService) score += 30;
  if (voice.default) score += 10;
  const lowerName = (voice.name || "").toLowerCase();
  const preferredIdx = PREFERRED_JA_VOICE_NAMES.findIndex((name) =>
    lowerName.includes(name),
  );
  if (preferredIdx !== -1) {
    score += 20 - preferredIdx;
  }
  return score;
}

export function pickJapaneseVoice(
  voices: SpeechSynthesisVoice[],
  options: { preferLocalOnly?: boolean } = {},
): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;

  const jaVoices = voices.filter((v) => isJapaneseLang(v.lang));
  if (jaVoices.length === 0) return null;

  const candidates = options.preferLocalOnly
    ? jaVoices.filter((v) => v.localService !== false)
    : jaVoices;
  if (candidates.length === 0) return null;

  return candidates.reduce((best, current) =>
    scoreJapaneseVoice(current) > scoreJapaneseVoice(best) ? current : best,
  );
}

export function setAudioManifestOverride(
  manifest: Readonly<Record<string, string>> | null,
): void {
  audioManifestOverride = manifest;
  stopAudioElement();
  sharedAudio = null;
}

export function getPreGeneratedAudioUrl(text: string): string | null {
  const normalized = normalizeSpeechText(text);
  if (!normalized) return null;

  const manifest = audioManifestOverride ?? AUDIO_MANIFEST;
  const fileName = manifest[hashSpeechText(normalized)];
  if (!fileName) return null;

  const cleanFileName = fileName.replace(/^\/+/, "");
  return `./audio/${cleanFileName}`;
}

function refreshCachedVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  cachedVoice = pickJapaneseVoice(voices, { preferLocalOnly: isIOSDevice() });
  return cachedVoice;
}

function clearPendingSpeak(): void {
  if (pendingSpeakTimer !== null) {
    clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
}

function stopAudioElement(): void {
  if (!sharedAudio) return;
  sharedAudio.onended = null;
  sharedAudio.onerror = null;
  try {
    sharedAudio.pause();
    sharedAudio.currentTime = 0;
  } catch {
    // 忽略尚未載入完成時的重置例外
  }
}

function finishActivePlayback(): void {
  const onEnd = activeOnEnd;
  activeOnEnd = null;
  activeUtterance = null;
  onEnd?.();
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  refreshCachedVoice();
  const handleVoicesChanged = () => {
    refreshCachedVoice();
  };
  if (typeof window.speechSynthesis.addEventListener === "function") {
    window.speechSynthesis.addEventListener(
      "voiceschanged",
      handleVoicesChanged,
    );
  } else {
    window.speechSynthesis.onvoiceschanged = handleVoicesChanged;
  }
}

function speakWithWebSpeech(
  text: string,
  options: SpeakOptions,
  token: number,
  notifyStart: boolean,
): void {
  if (token !== playbackToken) return;

  if (
    !("speechSynthesis" in window) ||
    typeof SpeechSynthesisUtterance === "undefined"
  ) {
    finishActivePlayback();
    alert("您的瀏覽器目前不支援日語朗讀功能。");
    return;
  }

  const synth = window.speechSynthesis;
  const ios = isIOSDevice();
  const isBusy = Boolean(synth.speaking || synth.pending);

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ja-JP";
  utterance.rate = options.slow ? 0.68 : 0.96;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  // 每次發音皆嘗試重新取得最新可用語音，以因應 Safari 首次互動後才載入語音清單
  const voice = refreshCachedVoice() ?? cachedVoice;
  if (voice && (!ios || voice.localService !== false)) {
    utterance.voice = voice;
  }

  let ended = false;
  const handleFinish = () => {
    if (ended) return;
    ended = true;
    if (activeUtterance === utterance) {
      activeUtterance = null;
    }
    if (activeOnEnd === handleFinish) {
      activeOnEnd = null;
    }
    options.onEnd?.();
  };

  activeUtterance = utterance;
  activeOnEnd = handleFinish;

  utterance.onstart = () => {
    if (token === playbackToken) {
      options.onStart?.();
    }
  };
  utterance.onend = handleFinish;
  utterance.onerror = handleFinish;

  const startSpeak = () => {
    pendingSpeakTimer = null;
    if (token !== playbackToken) return;
    if (synth.paused && typeof synth.resume === "function") {
      synth.resume();
    }
    synth.speak(utterance);
  };

  if (notifyStart) {
    options.onStart?.();
  }

  if (ios) {
    if (isBusy) {
      synth.cancel();
      pendingSpeakTimer = setTimeout(startSpeak, 60);
    } else {
      startSpeak();
    }
  } else {
    synth.cancel();
    startSpeak();
  }
}

function playPreGeneratedAudio(
  audioUrl: string,
  text: string,
  options: SpeakOptions,
  token: number,
): boolean {
  if (typeof Audio === "undefined") {
    return false;
  }

  if (!sharedAudio) {
    sharedAudio = new Audio() as PitchPreservingAudio;
  }

  const audio = sharedAudio;
  let settled = false;

  const handleFinish = () => {
    if (settled) return;
    settled = true;
    if (audio.onended === handleFinish) {
      audio.onended = null;
    }
    if (audio.onerror === handleError) {
      audio.onerror = null;
    }
    if (activeOnEnd === handleFinish) {
      activeOnEnd = null;
    }
    options.onEnd?.();
  };

  const fallbackToWebSpeech = () => {
    if (settled || token !== playbackToken) return;
    settled = true;
    audio.onended = null;
    audio.onerror = null;
    if (activeOnEnd === handleFinish) {
      activeOnEnd = null;
    }
    speakWithWebSpeech(text, options, token, false);
  };

  const handleError = () => {
    fallbackToWebSpeech();
  };

  activeOnEnd = handleFinish;
  audio.preload = "auto";
  audio.src = audioUrl;
  audio.playbackRate = options.slow ? 0.72 : 1.0;
  if ("preservesPitch" in audio) {
    audio.preservesPitch = true;
  }
  if ("webkitPreservesPitch" in audio) {
    audio.webkitPreservesPitch = true;
  }
  audio.onended = handleFinish;
  audio.onerror = handleError;

  options.onStart?.();

  try {
    const playResult = audio.play();
    if (playResult && typeof playResult.catch === "function") {
      playResult.catch((err: unknown) => {
        // 使用者快速切換下一句時會觸發 AbortError，無需退回 Web Speech
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
        fallbackToWebSpeech();
      });
    }
    return true;
  } catch {
    fallbackToWebSpeech();
    return true;
  }
}

export function speakJapanese(text: string, options: SpeakOptions = {}): void {
  const normalized = normalizeSpeechText(text);
  if (!normalized) return;

  if (typeof window === "undefined") {
    return;
  }

  playbackToken += 1;
  const token = playbackToken;

  clearPendingSpeak();
  stopAudioElement();
  finishActivePlayback();

  const audioUrl = getPreGeneratedAudioUrl(normalized);
  if (audioUrl) {
    // 若先前有 Web Speech 正在播放，切換成靜態音檔前先停止
    if ("speechSynthesis" in window) {
      const synth = window.speechSynthesis;
      if (!isIOSDevice() || synth.speaking || synth.pending) {
        synth.cancel();
      }
    }
    if (playPreGeneratedAudio(audioUrl, normalized, options, token)) {
      return;
    }
  }

  speakWithWebSpeech(normalized, options, token, true);
}

export function stopSpeaking(): void {
  playbackToken += 1;
  clearPendingSpeak();
  stopAudioElement();
  finishActivePlayback();
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return;
  }
  const synth = window.speechSynthesis;
  if (isIOSDevice() && !synth.speaking && !synth.pending) {
    return;
  }
  synth.cancel();
}

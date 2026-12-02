import {
  pickJapaneseVoice,
  speakJapanese,
  stopSpeaking,
  stripRubyMarkup,
} from "@/utils/speech";

function createVoice(
  overrides: Partial<SpeechSynthesisVoice>,
): SpeechSynthesisVoice {
  return {
    default: false,
    lang: "ja-JP",
    localService: true,
    name: "Test Voice",
    voiceURI: "test-voice",
    ...overrides,
  };
}

interface MutableSpeechState {
  speaking: boolean;
  pending: boolean;
  paused: boolean;
}

function getMutableSpeechState(): MutableSpeechState {
  return window.speechSynthesis as unknown as MutableSpeechState;
}

describe("speech utilities", () => {
  const originalUserAgent = navigator.userAgent;

  beforeEach(() => {
    jest.clearAllMocks();
    Object.defineProperty(navigator, "userAgent", {
      value: originalUserAgent,
      configurable: true,
    });
    const synth = getMutableSpeechState();
    synth.speaking = false;
    synth.pending = false;
    synth.paused = false;
    (window.speechSynthesis.getVoices as jest.Mock).mockReturnValue([]);
  });

  afterEach(() => {
    jest.useRealTimers();
    Object.defineProperty(navigator, "userAgent", {
      value: originalUserAgent,
      configurable: true,
    });
  });

  describe("stripRubyMarkup", () => {
    it("removes ruby and rt furigana tags while keeping kanji text", () => {
      expect(
        stripRubyMarkup(
          "わたしは <ruby>台湾人<rt>たいわんじん</rt></ruby>です。",
        ),
      ).toBe("わたしは 台湾人です。");
    });

    it("handles multiple ruby annotations in a single sentence", () => {
      expect(
        stripRubyMarkup(
          "<ruby>日本語<rt>にほんご</rt></ruby>の <ruby>教師<rt>きょうし</rt></ruby>です。",
        ),
      ).toBe("日本語の 教師です。");
    });

    it("returns plain Japanese text unchanged", () => {
      expect(stripRubyMarkup("はじめまして。")).toBe("はじめまして。");
    });
  });

  describe("pickJapaneseVoice", () => {
    it("prefers local Kyoko voice over remote or non-Japanese voices", () => {
      const english = createVoice({ lang: "en-US", name: "Samantha" });
      const remoteJa = createVoice({
        lang: "ja-JP",
        name: "Siri Voice",
        localService: false,
      });
      const localOther = createVoice({
        lang: "ja-JP",
        name: "Eddy",
        localService: true,
      });
      const kyoko = createVoice({
        lang: "ja-JP",
        name: "Kyoko",
        localService: true,
      });

      expect(pickJapaneseVoice([english, remoteJa, localOther, kyoko])).toBe(
        kyoko,
      );
    });

    it("returns null when preferLocalOnly is true and only remote ja voices exist", () => {
      const remoteJa = createVoice({
        lang: "ja-JP",
        name: "Remote JA",
        localService: false,
      });

      expect(
        pickJapaneseVoice([remoteJa], { preferLocalOnly: true }),
      ).toBeNull();
    });
  });

  describe("speakJapanese & stopSpeaking", () => {
    it("cancels ongoing speech and speaks Japanese at normal rate by default", () => {
      const onStart = jest.fn();
      speakJapanese("わたし", { onStart });

      expect(window.speechSynthesis.cancel).toHaveBeenCalledTimes(1);
      expect(window.speechSynthesis.speak).toHaveBeenCalledTimes(1);
      expect(onStart).toHaveBeenCalledTimes(1);

      const utterance = (window.speechSynthesis.speak as jest.Mock).mock
        .calls[0][0] as SpeechSynthesisUtterance;
      expect(utterance.text).toBe("わたし");
      expect(utterance.lang).toBe("ja-JP");
      expect(utterance.rate).toBe(0.96);
      expect(utterance.volume).toBe(1);
    });

    it("uses slower rate when slow option is enabled", () => {
      speakJapanese("せんせい", { slow: true });

      const utterance = (window.speechSynthesis.speak as jest.Mock).mock
        .calls[0][0] as SpeechSynthesisUtterance;
      expect(utterance.rate).toBe(0.68);
    });

    it("ignores empty text input", () => {
      speakJapanese("");
      expect(window.speechSynthesis.speak).not.toHaveBeenCalled();
    });

    it("stops speaking via speechSynthesis.cancel", () => {
      stopSpeaking();
      expect(window.speechSynthesis.cancel).toHaveBeenCalledTimes(1);
    });

    it("avoids idle cancel() on iOS Safari and speaks synchronously on first tap", () => {
      Object.defineProperty(navigator, "userAgent", {
        value:
          "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
        configurable: true,
      });

      getMutableSpeechState().paused = true;

      stopSpeaking();
      expect(window.speechSynthesis.cancel).not.toHaveBeenCalled();

      speakJapanese("こんにちは");
      expect(window.speechSynthesis.cancel).not.toHaveBeenCalled();
      expect(window.speechSynthesis.resume).toHaveBeenCalled();
      expect(window.speechSynthesis.speak).toHaveBeenCalledTimes(1);
    });

    it("defers speak() briefly after cancelling active speech on iOS Safari", () => {
      jest.useFakeTimers();
      Object.defineProperty(navigator, "userAgent", {
        value:
          "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
        configurable: true,
      });

      getMutableSpeechState().speaking = true;

      speakJapanese("ありがとう");
      expect(window.speechSynthesis.cancel).toHaveBeenCalledTimes(1);
      expect(window.speechSynthesis.speak).not.toHaveBeenCalled();

      jest.advanceTimersByTime(60);
      expect(window.speechSynthesis.speak).toHaveBeenCalledTimes(1);
    });
  });
});

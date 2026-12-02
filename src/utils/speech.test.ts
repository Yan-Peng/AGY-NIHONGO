import { speakJapanese, stopSpeaking, stripRubyMarkup } from "@/utils/speech";

describe("speech utilities", () => {
  beforeEach(() => {
    jest.clearAllMocks();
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
  });
});

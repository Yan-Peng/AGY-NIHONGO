import "@testing-library/jest-dom";

// jsdom 不內建 Web Speech API，於測試環境提供輕量 Mock
class MockSpeechSynthesisUtterance {
  text: string;
  lang = "";
  rate = 1;
  pitch = 1;
  volume = 1;
  voice: SpeechSynthesisVoice | null = null;
  onstart: ((ev: SpeechSynthesisEvent) => void) | null = null;
  onend: ((ev: SpeechSynthesisEvent) => void) | null = null;
  onerror: ((ev: SpeechSynthesisErrorEvent) => void) | null = null;

  constructor(text: string) {
    this.text = text;
  }
}

if (typeof window !== "undefined") {
  Object.defineProperty(window, "SpeechSynthesisUtterance", {
    writable: true,
    value: MockSpeechSynthesisUtterance,
  });

  Object.defineProperty(window, "speechSynthesis", {
    writable: true,
    value: {
      speak: jest.fn(),
      cancel: jest.fn(),
      resume: jest.fn(),
      getVoices: jest.fn(() => []),
      speaking: false,
      pending: false,
      paused: false,
      onvoiceschanged: null,
    },
  });
}

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { GrammarView } from "@/components/GrammarView";
import { lesson01 } from "@/data/lesson-01";

describe("GrammarView component", () => {
  it("toggles translation blur and supports tap-to-reveal on individual examples", async () => {
    const user = userEvent.setup();

    render(<GrammarView lesson={lesson01} slowSpeech={false} />);

    const blurBtn = screen.getByRole("button", {
      name: "遮蔽中文譯文（閱讀自測）",
    });
    expect(blurBtn).toHaveAttribute("aria-pressed", "false");

    await user.click(blurBtn);
    expect(blurBtn).toHaveAttribute("aria-pressed", "true");

    const firstTranslation = screen.getByText("我是麥克・米勒。");
    expect(firstTranslation).not.toHaveClass("is-revealed");

    await user.click(firstTranslation);
    expect(firstTranslation).toHaveClass("is-revealed");

    await user.click(firstTranslation);
    expect(firstTranslation).not.toHaveClass("is-revealed");
  });
});

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { VocabView } from "@/components/VocabView";
import { lesson01 } from "@/data/lesson-01";

describe("VocabView component", () => {
  it("renders vocabulary list and filters by part of speech", async () => {
    const user = userEvent.setup();
    const mastered = new Set<string>(["l1-v1"]);

    render(
      <VocabView
        lesson={lesson01}
        slowSpeech={false}
        isMastered={(id) => mastered.has(id)}
        onToggleMastered={jest.fn()}
      />,
    );

    expect(screen.getByText("我")).toBeInTheDocument();
    expect(screen.getByText("老師（稱呼他人）")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "寒暄語" }));
    expect(screen.getByText("初次見面")).toBeInTheDocument();
    expect(screen.queryByText("老師（稱呼他人）")).not.toBeInTheDocument();
  });

  it("calls onToggleMastered when clicking mastery toggle button", async () => {
    const user = userEvent.setup();
    const onToggleMastered = jest.fn();

    render(
      <VocabView
        lesson={lesson01}
        slowSpeech={false}
        isMastered={() => false}
        onToggleMastered={onToggleMastered}
      />,
    );

    const markButtons = screen.getAllByRole("button", { name: "標記熟記" });
    await user.click(markButtons[0]);

    expect(onToggleMastered).toHaveBeenCalledWith(lesson01.vocab[0].id);
  });

  it("switches to 3D flashcard mode, flips card, and navigates to next card", async () => {
    const user = userEvent.setup();

    render(
      <VocabView
        lesson={lesson01}
        slowSpeech={false}
        isMastered={() => false}
        onToggleMastered={jest.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "翻面字卡" }));

    const flashcard = screen.getByRole("button", { name: "點擊翻轉字卡" });
    expect(flashcard).not.toHaveClass("is-flipped");

    await user.click(flashcard);
    expect(flashcard).toHaveClass("is-flipped");

    await user.click(screen.getByRole("button", { name: "下一張 →" }));
    expect(flashcard).not.toHaveClass("is-flipped");
    expect(screen.getByText("你、您")).toBeInTheDocument();
  });
});

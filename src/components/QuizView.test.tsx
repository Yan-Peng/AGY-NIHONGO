import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { QuizView } from "@/components/QuizView";
import type { LessonContent } from "@/types/lesson";

const sampleLesson: LessonContent = {
  id: 1,
  vocab: [],
  grammar: [],
  quiz: [
    {
      id: "q1",
      category: "助詞練習",
      prompt: "わたし（　）ミラーです。",
      options: ["は", "の", "も", "か"],
      answer: 0,
      explanation: "主題助詞使用「は」。",
    },
    {
      id: "q2",
      category: "單字理解",
      prompt: "「病院」的意思是？",
      options: ["銀行", "醫院", "大學", "公司"],
      answer: 1,
      explanation: "「病院（びょういん）」意為醫院。",
    },
  ],
};

describe("QuizView component", () => {
  it("completes a quiz, reports score, and lets user retry missed questions", async () => {
    const user = userEvent.setup();
    const onSaveScore = jest.fn();

    render(
      <QuizView
        lesson={sampleLesson}
        slowSpeech={false}
        onSaveScore={onSaveScore}
      />,
    );

    // 第 1 題答對
    expect(screen.getByText("第 1 / 2 題")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /A\s*は/ }));
    expect(screen.getByRole("status")).toHaveTextContent("答對了！");
    expect(screen.getByRole("status")).toHaveTextContent(
      "主題助詞使用「は」。",
    );

    await user.click(screen.getByRole("button", { name: "下一題 →" }));

    // 第 2 題答錯
    expect(screen.getByText("第 2 / 2 題")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /A\s*銀行/ }));
    expect(screen.getByRole("status")).toHaveTextContent("再確認一下：");

    await user.click(screen.getByRole("button", { name: "查看測驗結果" }));

    expect(onSaveScore).toHaveBeenCalledWith(1, 1, 2);
    expect(screen.getByText("50%")).toBeInTheDocument();
    expect(screen.getByText("錯題解析回顧（1 題）")).toBeInTheDocument();

    // 點擊「只重練錯題」後只出現原本答錯的第 2 題
    await user.click(
      screen.getByRole("button", { name: "只重練錯題（1 題）" }),
    );
    expect(screen.getByText("第 1 / 1 題")).toBeInTheDocument();
    expect(screen.getByText("「病院」的意思是？")).toBeInTheDocument();
  });
});

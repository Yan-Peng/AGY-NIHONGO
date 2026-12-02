import { withClass } from "@/styles/cx";

describe("withClass helper", () => {
  it("merges semantic hook classes with StyleX className", () => {
    const result = withClass(
      { className: "x1a2b3 x4c5d6" },
      "vocab-row",
      "is-mastered",
      false,
      null,
      undefined,
    );
    expect(result).toEqual({
      className: "vocab-row is-mastered x1a2b3 x4c5d6",
    });
  });

  it("preserves StyleX inline dynamic style object when present", () => {
    const result = withClass(
      { className: "x1a2b3", style: { "--x-width": "50%" } },
      "flashcard",
    );
    expect(result).toEqual({
      className: "flashcard x1a2b3",
      style: { "--x-width": "50%" },
    });
  });

  it("returns undefined className when both inputs are empty", () => {
    expect(withClass({}, null, undefined, false)).toEqual({
      className: undefined,
    });
  });
});

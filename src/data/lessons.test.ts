import { getLessonContent, LESSONS, SYLLABUS } from "./index";

describe("curriculum syllabus and lesson data integrity", () => {
  it("contains all 25 lessons of Minna no Nihongo I with unique sequential IDs", () => {
    expect(SYLLABUS).toHaveLength(25);
    const ids = SYLLABUS.map((item) => item.id);
    expect(ids).toEqual(Array.from({ length: 25 }, (_, i) => i + 1));
  });

  it("returns full lesson data for Lessons 1 to 3 and undefined for upcoming lessons", () => {
    expect(getLessonContent(1)).toBeDefined();
    expect(getLessonContent(2)).toBeDefined();
    expect(getLessonContent(3)).toBeDefined();
    expect(getLessonContent(25)).toBeUndefined();
  });

  it("ensures every built lesson has unique IDs and valid quiz answer indices", () => {
    for (const lesson of Object.values(LESSONS)) {
      const vocabIds = new Set(lesson.vocab.map((v) => v.id));
      expect(vocabIds.size).toBe(lesson.vocab.length);
      expect(lesson.vocab.length).toBeGreaterThan(0);

      const grammarIds = new Set(lesson.grammar.map((g) => g.id));
      expect(grammarIds.size).toBe(lesson.grammar.length);
      expect(lesson.grammar.length).toBeGreaterThan(0);

      const quizIds = new Set(lesson.quiz.map((q) => q.id));
      expect(quizIds.size).toBe(lesson.quiz.length);

      for (const question of lesson.quiz) {
        expect(question.options.length).toBeGreaterThanOrEqual(2);
        expect(question.answer).toBeGreaterThanOrEqual(0);
        expect(question.answer).toBeLessThan(question.options.length);
      }
    }
  });
});

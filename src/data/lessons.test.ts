import { getLessonContent, LESSONS, SYLLABUS } from "./index";

describe("curriculum syllabus and lesson data integrity", () => {
  it("contains all 25 lessons of Minna no Nihongo I with unique sequential IDs", () => {
    expect(SYLLABUS).toHaveLength(25);
    const ids = SYLLABUS.map((item) => item.id);
    expect(ids).toEqual(Array.from({ length: 25 }, (_, i) => i + 1));
  });

  it("provides complete lesson data for every syllabus lesson (L1–L25)", () => {
    for (const item of SYLLABUS) {
      const lesson = getLessonContent(item.id);
      expect(lesson).toBeDefined();
      expect(lesson?.id).toBe(item.id);
    }
    expect(getLessonContent(26)).toBeUndefined();
  });

  it("ensures all 25 lessons have globally unique IDs and valid quiz answer indices", () => {
    const allVocabIds = new Set<string>();
    const allGrammarIds = new Set<string>();
    const allQuizIds = new Set<string>();

    for (const lesson of Object.values(LESSONS)) {
      expect(lesson.vocab.length).toBeGreaterThanOrEqual(14);
      expect(lesson.grammar.length).toBeGreaterThanOrEqual(4);
      expect(lesson.quiz.length).toBeGreaterThanOrEqual(6);

      for (const vocab of lesson.vocab) {
        expect(allVocabIds.has(vocab.id)).toBe(false);
        allVocabIds.add(vocab.id);
      }

      for (const grammar of lesson.grammar) {
        expect(allGrammarIds.has(grammar.id)).toBe(false);
        allGrammarIds.add(grammar.id);
        expect(grammar.examples.length).toBeGreaterThanOrEqual(1);
      }

      for (const question of lesson.quiz) {
        expect(allQuizIds.has(question.id)).toBe(false);
        allQuizIds.add(question.id);
        expect(question.options.length).toBeGreaterThanOrEqual(2);
        expect(question.answer).toBeGreaterThanOrEqual(0);
        expect(question.answer).toBeLessThan(question.options.length);
      }
    }
  });
});

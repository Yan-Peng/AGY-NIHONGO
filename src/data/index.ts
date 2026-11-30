import type { LessonContent } from "../types/lesson";
import { SYLLABUS } from "./syllabus";
import { lesson01 } from "./lesson-01";
import { lesson02 } from "./lesson-02";
import { lesson03 } from "./lesson-03";

export { SYLLABUS };

export const LESSONS: Record<number, LessonContent> = {
  1: lesson01,
  2: lesson02,
  3: lesson03,
};

export function getLessonContent(lessonId: number): LessonContent | undefined {
  return LESSONS[lessonId];
}

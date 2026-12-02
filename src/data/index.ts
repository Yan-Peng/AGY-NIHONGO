import { lesson01 } from "@/data/lesson-01";
import { lesson02 } from "@/data/lesson-02";
import { lesson03 } from "@/data/lesson-03";
import { lesson04 } from "@/data/lesson-04";
import { lesson05 } from "@/data/lesson-05";
import { lesson06 } from "@/data/lesson-06";
import { lesson07 } from "@/data/lesson-07";
import { lesson08 } from "@/data/lesson-08";
import { lesson09 } from "@/data/lesson-09";
import { lesson10 } from "@/data/lesson-10";
import { lesson11 } from "@/data/lesson-11";
import { lesson12 } from "@/data/lesson-12";
import { lesson13 } from "@/data/lesson-13";
import { lesson14 } from "@/data/lesson-14";
import { lesson15 } from "@/data/lesson-15";
import { lesson16 } from "@/data/lesson-16";
import { lesson17 } from "@/data/lesson-17";
import { lesson18 } from "@/data/lesson-18";
import { lesson19 } from "@/data/lesson-19";
import { lesson20 } from "@/data/lesson-20";
import { lesson21 } from "@/data/lesson-21";
import { lesson22 } from "@/data/lesson-22";
import { lesson23 } from "@/data/lesson-23";
import { lesson24 } from "@/data/lesson-24";
import { lesson25 } from "@/data/lesson-25";
import { SYLLABUS } from "@/data/syllabus";
import type { LessonContent } from "@/types/lesson";

export { SYLLABUS };

export const LESSONS: Record<number, LessonContent> = {
  1: lesson01,
  2: lesson02,
  3: lesson03,
  4: lesson04,
  5: lesson05,
  6: lesson06,
  7: lesson07,
  8: lesson08,
  9: lesson09,
  10: lesson10,
  11: lesson11,
  12: lesson12,
  13: lesson13,
  14: lesson14,
  15: lesson15,
  16: lesson16,
  17: lesson17,
  18: lesson18,
  19: lesson19,
  20: lesson20,
  21: lesson21,
  22: lesson22,
  23: lesson23,
  24: lesson24,
  25: lesson25,
};

export function getLessonContent(lessonId: number): LessonContent | undefined {
  return LESSONS[lessonId];
}

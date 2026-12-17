import type { ExerciseItem } from "./types";
import arrayEvenJson from "./ex-ch2-array-even.json";
import linkedListSumJson from "./ex-ch2-linked-list-sum.json";
import recursionFiboJson from "./ex-ch3-recursion-fibo.json";

export type {
  ExerciseBlank,
  ExerciseDifficulty,
  ExerciseItem,
  ExerciseScaffolding,
  ExerciseTestCase,
  ScaffoldingKey,
} from "./types";

export const EXERCISES: ExerciseItem[] = [
  arrayEvenJson as ExerciseItem,
  linkedListSumJson as ExerciseItem,
  recursionFiboJson as ExerciseItem,
];

export function getExerciseById(id: string): ExerciseItem | undefined {
  return EXERCISES.find((ex) => ex.id === id);
}

export function getExercisesByLessonId(lessonId: string): ExerciseItem[] {
  return EXERCISES.filter((ex) => ex.lessonId === lessonId);
}

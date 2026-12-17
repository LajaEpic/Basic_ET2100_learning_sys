import type {
  ExerciseCheckpoint,
  ExerciseDifficulty,
  ExerciseItem,
  ExerciseProgressiveHint,
  ScaffoldingKey,
} from "./types";
import arrayEvenJson from "./ex-ch2-array-even.json";
import linkedListSumJson from "./ex-ch2-linked-list-sum.json";
import recursionFiboJson from "./ex-ch3-recursion-fibo.json";

export type {
  ExerciseBlank,
  ExerciseCheckpoint,
  ExerciseDifficulty,
  ExerciseItem,
  ExerciseProgressiveHint,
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

export function getRecommendedScaffolding(
  difficulty: ExerciseDifficulty
): ScaffoldingKey {
  if (difficulty === "basic") return "level1_fill_blank";
  if (difficulty === "medium") return "level2_checkpoints";
  return "level3_progressive_hints";
}

export function normalizeCheckpoints(
  raw: (string | ExerciseCheckpoint)[]
): ExerciseCheckpoint[] {
  return raw.map((item, idx) => {
    if (typeof item === "string") {
      return {
        id: `cp-${idx + 1}`,
        title: `Chặng ${idx + 1}`,
        description: item,
      };
    }
    return item;
  });
}

const DEFAULT_HINT_LABELS: Record<1 | 2 | 3, string> = {
  1: "Gợi ý 1: Ý tưởng",
  2: "Gợi ý 2: Mã giả",
  3: "Gợi ý 3: Gợi ý cú pháp C++",
};

export function normalizeProgressiveHints(
  raw: (string | ExerciseProgressiveHint)[]
): ExerciseProgressiveHint[] {
  return raw.map((item, idx) => {
    const tier = Math.min(3, Math.max(1, idx + 1)) as 1 | 2 | 3;
    if (typeof item === "string") {
      return {
        tier,
        label: DEFAULT_HINT_LABELS[tier],
        content: item,
      };
    }
    return item;
  });
}

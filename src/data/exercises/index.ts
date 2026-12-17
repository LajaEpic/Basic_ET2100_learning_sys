import type {
  ExerciseCheckpoint,
  ExerciseDifficulty,
  ExerciseItem,
  ExerciseProgressiveHint,
  ScaffoldingKey,
} from "./types";
import { CH1_EXERCISES } from "./ch1-overview";
import { CH2_EXERCISES } from "./ch2-linear";
import { CH3_EXERCISES } from "./ch3-recursion";
import { CH4_EXERCISES } from "./ch4-trees";
import { CH5_EXERCISES } from "./ch5-sorting";
import { CH6_EXERCISES } from "./ch6-searching";
import { CH7_EXERCISES } from "./ch7-graphs";

export type {
  ExerciseBlank,
  ExerciseCheckpoint,
  ExerciseDifficulty,
  ExerciseItem,
  ExerciseProgressiveHint,
  ExerciseScaffolding,
  ExerciseSolutionVisualConfig,
  ExerciseTestCase,
  ScaffoldingKey,
} from "./types";

export const EXERCISES: ExerciseItem[] = [
  ...CH1_EXERCISES,
  ...CH2_EXERCISES,
  ...CH3_EXERCISES,
  ...CH4_EXERCISES,
  ...CH5_EXERCISES,
  ...CH6_EXERCISES,
  ...CH7_EXERCISES,
];

export function getExerciseById(id: string): ExerciseItem | undefined {
  return EXERCISES.find((ex) => ex.id === id);
}

export function getExercisesByLessonId(lessonId: string): ExerciseItem[] {
  return EXERCISES.filter((ex) => ex.lessonId === lessonId);
}

export function getExercisesByChapter(chapterNumber: number): ExerciseItem[] {
  const prefix = `ch${chapterNumber}-`;
  return EXERCISES.filter((ex) => ex.lessonId.startsWith(prefix));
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

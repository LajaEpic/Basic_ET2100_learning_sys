import { CURRICULUM_CHAPTERS } from "@/data/curriculum";
import { EXERCISES, type ScaffoldingKey } from "@/data/exercises";
import type { JudgeStatus } from "@/lib/compiler/types";

export type ExerciseCompletionStatus = "not_started" | "in_progress" | "passed";

export interface ExerciseProgressRecord {
  status: ExerciseCompletionStatus;
  bestScore: number;
  maxScore: number;
  lastVerdict?: JudgeStatus;
  lastScaffolding?: ScaffoldingKey;
  unlockedCheckpointIndex?: number;
  passedCheckpoints?: number[];
  revealedHintCount?: number;
  updatedAt: string;
}

export interface LearningProgressState {
  version: 1;
  updatedAt: string;
  lastLessonId: string;
  lastExerciseId: string;
  completedLessons: string[];
  exercises: Record<string, ExerciseProgressRecord>;
  codeDrafts: Record<string, Partial<Record<ScaffoldingKey, string>>>;
  lessonDrafts: Record<string, string>;
}

const VALID_SCAFFOLDING_KEYS: ReadonlySet<ScaffoldingKey> = new Set([
  "level1_fill_blank",
  "level2_checkpoints",
  "level3_progressive_hints",
]);

const VALID_VERDICTS: ReadonlySet<JudgeStatus> = new Set([
  "AC",
  "WA",
  "TLE",
  "CE",
  "RE",
]);

const VALID_STATUSES: ReadonlySet<ExerciseCompletionStatus> = new Set([
  "not_started",
  "in_progress",
  "passed",
]);

export function createDefaultProgressState(): LearningProgressState {
  const defaultLessonId = CURRICULUM_CHAPTERS[0]?.lessons[0]?.id ?? "ch1-overview-storage";
  const defaultExerciseId = EXERCISES[0]?.id ?? "ex-ch2-array-even";

  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    lastLessonId: defaultLessonId,
    lastExerciseId: defaultExerciseId,
    completedLessons: [],
    exercises: {},
    codeDrafts: {},
    lessonDrafts: {},
  };
}

export function sanitizeProgressState(raw: unknown): LearningProgressState {
  const fallback = createDefaultProgressState();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return fallback;
  }

  const obj = raw as Record<string, unknown>;
  const updatedAt =
    typeof obj.updatedAt === "string" && obj.updatedAt.trim()
      ? obj.updatedAt
      : fallback.updatedAt;
  const lastLessonId =
    typeof obj.lastLessonId === "string" && obj.lastLessonId.trim()
      ? obj.lastLessonId.trim()
      : fallback.lastLessonId;
  const lastExerciseId =
    typeof obj.lastExerciseId === "string" && obj.lastExerciseId.trim()
      ? obj.lastExerciseId.trim()
      : fallback.lastExerciseId;

  const completedLessons = Array.isArray(obj.completedLessons)
    ? Array.from(
        new Set(
          obj.completedLessons.filter(
            (item): item is string => typeof item === "string" && item.trim().length > 0
          )
        )
      )
    : [];

  const exercises: Record<string, ExerciseProgressRecord> = {};
  if (obj.exercises && typeof obj.exercises === "object" && !Array.isArray(obj.exercises)) {
    for (const [exId, val] of Object.entries(obj.exercises as Record<string, unknown>)) {
      if (!val || typeof val !== "object" || Array.isArray(val)) continue;
      const rec = val as Record<string, unknown>;
      const status =
        typeof rec.status === "string" &&
        VALID_STATUSES.has(rec.status as ExerciseCompletionStatus)
          ? (rec.status as ExerciseCompletionStatus)
          : "not_started";
      const bestScore =
        typeof rec.bestScore === "number" && Number.isFinite(rec.bestScore)
          ? Math.max(0, rec.bestScore)
          : 0;
      const maxScore =
        typeof rec.maxScore === "number" && Number.isFinite(rec.maxScore)
          ? Math.max(0, rec.maxScore)
          : 0;

      const cleanRec: ExerciseProgressRecord = {
        status,
        bestScore,
        maxScore,
        updatedAt:
          typeof rec.updatedAt === "string" && rec.updatedAt.trim()
            ? rec.updatedAt
            : updatedAt,
      };

      if (
        typeof rec.lastVerdict === "string" &&
        VALID_VERDICTS.has(rec.lastVerdict as JudgeStatus)
      ) {
        cleanRec.lastVerdict = rec.lastVerdict as JudgeStatus;
      }

      if (
        typeof rec.lastScaffolding === "string" &&
        VALID_SCAFFOLDING_KEYS.has(rec.lastScaffolding as ScaffoldingKey)
      ) {
        cleanRec.lastScaffolding = rec.lastScaffolding as ScaffoldingKey;
      }

      if (
        typeof rec.unlockedCheckpointIndex === "number" &&
        Number.isFinite(rec.unlockedCheckpointIndex)
      ) {
        cleanRec.unlockedCheckpointIndex = Math.max(
          0,
          Math.floor(rec.unlockedCheckpointIndex)
        );
      }

      if (Array.isArray(rec.passedCheckpoints)) {
        cleanRec.passedCheckpoints = Array.from(
          new Set(
            rec.passedCheckpoints.filter(
              (n): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0
            )
          )
        ).sort((a, b) => a - b);
      }

      if (
        typeof rec.revealedHintCount === "number" &&
        Number.isFinite(rec.revealedHintCount)
      ) {
        cleanRec.revealedHintCount = Math.max(0, Math.floor(rec.revealedHintCount));
      }

      exercises[exId] = cleanRec;
    }
  }

  const codeDrafts: Record<string, Partial<Record<ScaffoldingKey, string>>> = {};
  if (obj.codeDrafts && typeof obj.codeDrafts === "object" && !Array.isArray(obj.codeDrafts)) {
    for (const [exId, levelMap] of Object.entries(
      obj.codeDrafts as Record<string, unknown>
    )) {
      if (!levelMap || typeof levelMap !== "object" || Array.isArray(levelMap)) continue;
      const cleanMap: Partial<Record<ScaffoldingKey, string>> = {};
      for (const [lvl, codeVal] of Object.entries(
        levelMap as Record<string, unknown>
      )) {
        if (
          VALID_SCAFFOLDING_KEYS.has(lvl as ScaffoldingKey) &&
          typeof codeVal === "string"
        ) {
          cleanMap[lvl as ScaffoldingKey] = codeVal;
        }
      }
      if (Object.keys(cleanMap).length > 0) {
        codeDrafts[exId] = cleanMap;
      }
    }
  }

  const lessonDrafts: Record<string, string> = {};
  if (
    obj.lessonDrafts &&
    typeof obj.lessonDrafts === "object" &&
    !Array.isArray(obj.lessonDrafts)
  ) {
    for (const [lessonId, codeVal] of Object.entries(
      obj.lessonDrafts as Record<string, unknown>
    )) {
      if (typeof codeVal === "string") {
        lessonDrafts[lessonId] = codeVal;
      }
    }
  }

  return {
    version: 1,
    updatedAt,
    lastLessonId,
    lastExerciseId,
    completedLessons,
    exercises,
    codeDrafts,
    lessonDrafts,
  };
}

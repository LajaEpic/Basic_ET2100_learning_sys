import type { ExecutionTrace } from "@/lib/viz/types";

export type ExerciseDifficulty = "basic" | "medium" | "advanced";

export type ScaffoldingKey =
  | "level1_fill_blank"
  | "level2_checkpoints"
  | "level3_progressive_hints";

export interface ExerciseBlank {
  id: string;
  hint: string;
  answer: string;
}

export interface ExerciseCheckpoint {
  id: string;
  title: string;
  description: string;
  requiredPatterns?: string[];
  patternHint?: string;
  testCase?: {
    input: string;
    expectedOutput: string;
  };
}

export interface ExerciseProgressiveHint {
  tier: 1 | 2 | 3;
  label: string;
  content: string;
}

export interface ExerciseScaffolding {
  level1_fill_blank: {
    starterCode: string;
    blanks: ExerciseBlank[];
  };
  level2_checkpoints: {
    starterCode: string;
    checkpoints: (string | ExerciseCheckpoint)[];
  };
  level3_progressive_hints: {
    starterCode: string;
    hints: (string | ExerciseProgressiveHint)[];
  };
}

export interface ExerciseTestCase {
  id: string;
  input: string;
  expectedOutput: string;
  explanation?: string;
}

export interface ExerciseSolutionVisualConfig {
  label: string;
  buildTrace: () => ExecutionTrace;
}

export interface ExerciseItem {
  id: string;
  lessonId: string;
  title: string;
  difficulty: ExerciseDifficulty;
  statementMarkdown: string;
  constraints: string[];
  scaffolding: ExerciseScaffolding;
  publicTestCases: ExerciseTestCase[];
  hiddenTestCases: ExerciseTestCase[];
  solutionCode: string;
  solutionExplanation?: string;
  solutionVisual?: ExerciseSolutionVisualConfig;
  solutionTrace?: ExecutionTrace | {
    version: string;
    steps: unknown[];
  };
}

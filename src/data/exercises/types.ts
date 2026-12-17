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

export interface ExerciseScaffolding {
  level1_fill_blank: {
    starterCode: string;
    blanks: ExerciseBlank[];
  };
  level2_checkpoints: {
    starterCode: string;
    checkpoints: string[];
  };
  level3_progressive_hints: {
    starterCode: string;
    hints: string[];
  };
}

export interface ExerciseTestCase {
  id: string;
  input: string;
  expectedOutput: string;
  explanation?: string;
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
  solutionTrace: {
    version: string;
    steps: unknown[];
  };
}

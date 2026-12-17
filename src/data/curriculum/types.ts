export type StructureType =
  | "array"
  | "linked_list"
  | "stack"
  | "queue"
  | "tree"
  | "graph";

export interface LessonConcept {
  term: string;
  definition: string; // Hỗ trợ Markdown + KaTeX ($...$, $$...$$)
}

export interface LessonNotation {
  symbol: string; // Chuẩn LaTeX KaTeX, VD: "$O(n \\log n)$", "`p->next`"
  meaning: string;
}

export interface LessonUsage {
  whenToUse: string[];
  avoidWhen: string[];
}

export interface LifecycleCodeBlock {
  title: string;
  description: string;
  code: string; // C/C++ chuẩn
}

export interface LessonLifecycle {
  declaration: LifecycleCodeBlock; // Khai báo struct/class
  init: string; // Mô tả khởi tạo (tương thích skill)
  initCode: string; // Code C/C++ khởi tạo
  operations: string[]; // Danh sách thao tác cơ bản (tương thích skill)
  operationDetails: LifecycleCodeBlock[]; // Code C/C++ chi tiết (thêm, xóa, tìm, duyệt...)
  cleanup: string; // Mô tả giải phóng / kết thúc (tương thích skill)
  cleanupCode: string; // Code C/C++ giải phóng / kết thúc
}

export interface ComplexityRow {
  operation: string;
  best: string; // LaTeX KaTeX, VD "$O(1)$"
  average: string;
  worst: string;
  space: string;
  note?: string;
}

export interface MissingFundamental {
  topic: string;
  explanation: string; // Markdown + LaTeX, bổ sung nền tảng C/C++, edge cases
}

export interface VisualConfig {
  structureType: StructureType;
  defaultInput: number[] | Record<string, unknown>;
  supportedOperations: string[];
}

export interface OriginalExercise {
  id: string;
  title: string;
  statement: string;
  sourceRef: string; // VD: "W5.Chuong2_Array_List.pdf - Trang 24"
}

export interface CurriculumLesson {
  id: string;
  chapter: number;
  order: number;
  title: string;
  summary: string;
  sourceFiles: string[];
  sourceRef: string;
  concepts: LessonConcept[];
  notations: LessonNotation[];
  usage: LessonUsage;
  mechanismSteps: string[];
  lifecycle: LessonLifecycle;
  properties: string[];
  complexityTable: ComplexityRow[];
  missingFundamentalsAdded: MissingFundamental[];
  visualConfig: VisualConfig;
  starterCode: string; // Code C++17 gọn, biên dịch được cho Monaco Editor
  originalExercises: OriginalExercise[];
}

export interface CurriculumChapter {
  chapter: number;
  title: string;
  weekRef: string;
  sourceFiles: string[];
  lessons: CurriculumLesson[];
}

export interface RawSourceExercise {
  id: string;
  chapter: number;
  lessonId: string;
  sourceFile: string;
  slideRef: string;
  title: string;
  statement: string;
  codeFromSource?: string;
}

export interface RawExercisesCatalog {
  generatedFrom: string;
  totalCount: number;
  exercises: RawSourceExercise[];
}

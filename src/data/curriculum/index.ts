export * from "./types";

import type { CurriculumChapter, CurriculumLesson } from "./types";

import ch1OverviewStorage from "./ch1-overview-storage.json";
import ch1ComplexityAnalysis from "./ch1-complexity-analysis.json";
import ch2ArraySequential from "./ch2-array-sequential.json";
import ch2LinkedList from "./ch2-linked-list.json";
import ch2Stack from "./ch2-stack.json";
import ch2Queue from "./ch2-queue.json";
import ch3RecursionFundamentals from "./ch3-recursion-fundamentals.json";
import ch3RecursionBacktracking from "./ch3-recursion-backtracking.json";
import ch4TreeBinaryTree from "./ch4-tree-binary-tree.json";
import ch4BstBalancedTree from "./ch4-bst-balanced-tree.json";
import ch5BasicSorting from "./ch5-basic-sorting.json";
import ch5AdvancedSorting from "./ch5-advanced-sorting.json";
import ch6SearchingKmp from "./ch6-searching-kmp.json";
import ch6Hashing from "./ch6-hashing.json";
import ch7GraphTraversal from "./ch7-graph-traversal.json";
import ch7GraphAlgorithms from "./ch7-graph-algorithms.json";

export const CURRICULUM_CHAPTERS: CurriculumChapter[] = [
  {
    chapter: 1,
    title: "Tổng quan về CTDL và Giải thuật",
    weekRef: "W1 – W2",
    sourceFiles: [
      "W1.Chuong1_TongQuanCTDLvaGT.pdf",
      "W2.Chuong1_TongQuanCTDLvaGT.pdf",
    ],
    lessons: [
      ch1OverviewStorage as CurriculumLesson,
      ch1ComplexityAnalysis as CurriculumLesson,
    ],
  },
  {
    chapter: 2,
    title: "Cấu trúc Mảng và Danh sách tuyến tính",
    weekRef: "W3 – W5",
    sourceFiles: [
      "W3.Chuong2_Array_List.pdf",
      "W5.Chuong2_Array_List.pdf",
    ],
    lessons: [
      ch2ArraySequential as CurriculumLesson,
      ch2LinkedList as CurriculumLesson,
      ch2Stack as CurriculumLesson,
      ch2Queue as CurriculumLesson,
    ],
  },
  {
    chapter: 3,
    title: "Giải thuật và Thủ tục Đệ quy",
    weekRef: "W7",
    sourceFiles: ["W7.Chuong3_GiaiThuatDeQuy.pdf"],
    lessons: [
      ch3RecursionFundamentals as CurriculumLesson,
      ch3RecursionBacktracking as CurriculumLesson,
    ],
  },
  {
    chapter: 4,
    title: "Cấu trúc Cây (Tree, BST & AVL)",
    weekRef: "W8 – W9",
    sourceFiles: ["W8-9.Chuong4_CauTrucCay.pdf"],
    lessons: [
      ch4TreeBinaryTree as CurriculumLesson,
      ch4BstBalancedTree as CurriculumLesson,
    ],
  },
  {
    chapter: 5,
    title: "Các giải thuật Sắp xếp",
    weekRef: "W12",
    sourceFiles: ["W12.Chuong5_SapXep.pdf"],
    lessons: [
      ch5BasicSorting as CurriculumLesson,
      ch5AdvancedSorting as CurriculumLesson,
    ],
  },
  {
    chapter: 6,
    title: "Các giải thuật Tìm kiếm & Bảng băm",
    weekRef: "W13",
    sourceFiles: ["W13.Chuong6_TimKiem.pdf"],
    lessons: [
      ch6SearchingKmp as CurriculumLesson,
      ch6Hashing as CurriculumLesson,
    ],
  },
  {
    chapter: 7,
    title: "Cấu trúc Đồ thị",
    weekRef: "W15",
    sourceFiles: ["W15.Chuong7_DoThi.pdf"],
    lessons: [
      ch7GraphTraversal as CurriculumLesson,
      ch7GraphAlgorithms as CurriculumLesson,
    ],
  },
];

export const ALL_LESSONS: CurriculumLesson[] = CURRICULUM_CHAPTERS.flatMap(
  (ch) => ch.lessons
);

export function getLessonById(id: string): CurriculumLesson | undefined {
  return ALL_LESSONS.find((lesson) => lesson.id === id);
}

export function getChapterByLessonId(
  lessonId: string
): CurriculumChapter | undefined {
  return CURRICULUM_CHAPTERS.find((ch) =>
    ch.lessons.some((lesson) => lesson.id === lessonId)
  );
}

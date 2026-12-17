import { ALL_LESSONS } from "@/data/curriculum";
import type { ExecutionTrace } from "./types";
import {
  generateCh1AverageTrace,
  generateCh1FindMaxTrace,
  generateCh1InsertTailTrace,
  generateCh1LinearSearchTrace,
  generateCh1NestedCountOpsTrace,
} from "./generators/ch1Algorithms";
import {
  generateArrayDeleteAtTrace,
  generateArrayGetAtTrace,
  generateArrayInsertAtTrace,
  generateArrayTraverseTrace,
  generateLinkedListDeleteNodeTrace,
  generateLinkedListInsertAfterTrace,
  generateLinkedListInsertHeadTrace,
  generateLinkedListTraverseTrace,
  generateQueueDequeueTrace,
  generateQueueEnqueueTrace,
  generateStackPopTrace,
  generateStackPushTrace,
} from "./generators/ch2LinearStructures";
import {
  generateBacktrackBinaryTrace,
  generateBacktrackNQueensTrace,
  generateFactorialRecursionTrace,
  generateFactorialStackElimTrace,
  generateFibonacciRecursionTrace,
  generateGcdRecursionTrace,
  generateHanoiTrace,
} from "./generators/ch3Recursion";
import {
  generateAvlInsertTrace,
  generateBinaryTreeLevelOrderTrace,
  generateBinaryTreeTraversalTrace,
  generateBstDeleteTrace,
  generateBstInsertTrace,
  generateBstSearchTrace,
  generateExpressionTreeTrace,
} from "./generators/ch4Trees";
import {
  generateBubbleSortTrace,
  generateHeapSortTrace,
  generateInsertionSortTrace,
  generateMergeSortTrace,
  generateQuickSortTrace,
  generateSelectionSortTrace,
} from "./generators/ch5Sorting";
import {
  generateBinarySearchTrace,
  generateHashTableTrace,
  generateKmpSearchTrace,
} from "./generators/ch6SearchHash";
import {
  generateBfsTrace,
  generateCycleDetectionTrace,
  generateDfsTrace,
  generateDijkstraTrace,
  generateKruskalMstTrace,
} from "./generators/ch7Graphs";

export interface LessonVisualOperation {
  id: string;
  label: string;
  inputLabel: string;
  inputPlaceholder: string;
  defaultInput: string;
  paramLabel?: string;
  defaultParam?: string;
  secondParamLabel?: string;
  defaultSecondParam?: string;
  generate: (
    rawInput: string,
    param?: string,
    secondParam?: string
  ) => ExecutionTrace;
}

export interface LessonVisualSpec {
  lessonId: string;
  operations: LessonVisualOperation[];
}

export const LESSON_VISUAL_REGISTRY: Record<string, LessonVisualSpec> = {
  /* ------------------------------------------------------------------------ */
  /*  CHƯƠNG 1: Tổng quan & Đánh giá giải thuật                               */
  /* ------------------------------------------------------------------------ */
  "ch1-overview-storage": {
    lessonId: "ch1-overview-storage",
    operations: [
      {
        id: "traverse",
        label: "Duyệt & Tính TB",
        inputLabel: "Dãy điểm số",
        inputPlaceholder: "VD: 85, 92, 74, 88, 65",
        defaultInput: "85, 92, 74, 88, 65",
        generate: (raw) => generateCh1AverageTrace(raw),
      },
      {
        id: "search",
        label: "Tìm kiếm",
        inputLabel: "Dãy điểm số",
        inputPlaceholder: "VD: 85, 92, 74, 88, 65",
        defaultInput: "85, 92, 74, 88, 65",
        paramLabel: "Giá trị tìm x",
        defaultParam: "74",
        generate: (raw, p) => generateCh1LinearSearchTrace(raw, p),
      },
      {
        id: "insert",
        label: "Chèn cuối O(1)",
        inputLabel: "Dãy điểm số",
        inputPlaceholder: "VD: 85, 92, 74, 88, 65",
        defaultInput: "85, 92, 74, 88, 65",
        paramLabel: "Giá trị thêm",
        defaultParam: "95",
        generate: (raw, p) => generateCh1InsertTailTrace(raw, p),
      },
      {
        id: "selectionSort",
        label: "Sắp xếp chọn",
        inputLabel: "Dãy điểm số",
        inputPlaceholder: "VD: 85, 92, 74, 88, 65",
        defaultInput: "85, 92, 74, 88, 65",
        generate: (raw) => generateSelectionSortTrace(raw),
      },
    ],
  },

  "ch1-complexity-analysis": {
    lessonId: "ch1-complexity-analysis",
    operations: [
      {
        id: "findMax",
        label: "Tìm Max O(n)",
        inputLabel: "Mảng số nguyên",
        inputPlaceholder: "VD: 12, 45, 7, 23, 89, 14",
        defaultInput: "12, 45, 7, 23, 89, 14",
        generate: (raw) => generateCh1FindMaxTrace(raw),
      },
      {
        id: "linearSearch",
        label: "Tìm kiếm O(n)",
        inputLabel: "Mảng số nguyên",
        inputPlaceholder: "VD: 12, 45, 7, 23, 89, 14",
        defaultInput: "12, 45, 7, 23, 89, 14",
        paramLabel: "Khóa x",
        defaultParam: "23",
        generate: (raw, p) => generateCh1LinearSearchTrace(raw, p),
      },
      {
        id: "countOps",
        label: "Đếm cặp O(n²)",
        inputLabel: "Mảng (tối đa 7 số)",
        inputPlaceholder: "VD: 12, 45, 7, 23, 12, 14",
        defaultInput: "12, 45, 7, 23, 12, 14",
        generate: (raw) => generateCh1NestedCountOpsTrace(raw),
      },
    ],
  },

  /* ------------------------------------------------------------------------ */
  /*  CHƯƠNG 2: Mảng, Danh sách liên kết, Stack & Queue                       */
  /* ------------------------------------------------------------------------ */
  "ch2-array-sequential": {
    lessonId: "ch2-array-sequential",
    operations: [
      {
        id: "insertAt",
        label: "Chèn tại pos",
        inputLabel: "Mảng ban đầu",
        inputPlaceholder: "VD: 10, 25, 30, 45, 60",
        defaultInput: "10, 25, 30, 45, 60",
        paramLabel: "Giá trị x",
        defaultParam: "99",
        secondParamLabel: "Chỉ số pos",
        defaultSecondParam: "2",
        generate: (raw, p1, p2) => generateArrayInsertAtTrace(raw, p1, p2),
      },
      {
        id: "deleteAt",
        label: "Xóa tại pos",
        inputLabel: "Mảng ban đầu",
        inputPlaceholder: "VD: 10, 25, 30, 45, 60",
        defaultInput: "10, 25, 30, 45, 60",
        paramLabel: "Chỉ số pos",
        defaultParam: "1",
        generate: (raw, p1) => generateArrayDeleteAtTrace(raw, p1),
      },
      {
        id: "getAt",
        label: "Hàm địa chỉ O(1)",
        inputLabel: "Mảng ban đầu",
        inputPlaceholder: "VD: 10, 25, 30, 45, 60",
        defaultInput: "10, 25, 30, 45, 60",
        paramLabel: "Chỉ số pos",
        defaultParam: "2",
        generate: (raw, p1) => generateArrayGetAtTrace(raw, p1),
      },
      {
        id: "traverse",
        label: "Duyệt tuần tự",
        inputLabel: "Mảng ban đầu",
        inputPlaceholder: "VD: 10, 25, 30, 45, 60",
        defaultInput: "10, 25, 30, 45, 60",
        generate: (raw) => generateArrayTraverseTrace(raw),
      },
    ],
  },

  "ch2-linked-list": {
    lessonId: "ch2-linked-list",
    operations: [
      {
        id: "insertHead",
        label: "Chèn đầu H",
        inputLabel: "Các nút DSLK",
        inputPlaceholder: "VD: 12, 25, 7, 40",
        defaultInput: "12, 25, 7, 40",
        paramLabel: "Giá trị x",
        defaultParam: "99",
        generate: (raw, p1) => generateLinkedListInsertHeadTrace(raw, p1),
      },
      {
        id: "insertAfter",
        label: "Chèn sau P",
        inputLabel: "Các nút DSLK",
        inputPlaceholder: "VD: 12, 25, 7, 40",
        defaultInput: "12, 25, 7, 40",
        paramLabel: "Giá trị Q",
        defaultParam: "99",
        secondParamLabel: "Sau vị trí",
        defaultSecondParam: "1",
        generate: (raw, p1, p2) => generateLinkedListInsertAfterTrace(raw, p1, p2),
      },
      {
        id: "deleteNode",
        label: "Xóa nút P",
        inputLabel: "Các nút DSLK",
        inputPlaceholder: "VD: 12, 25, 7, 40",
        defaultInput: "12, 25, 7, 40",
        paramLabel: "Vị trí xóa",
        defaultParam: "1",
        generate: (raw, p1) => generateLinkedListDeleteNodeTrace(raw, p1),
      },
      {
        id: "traverse",
        label: "Duyệt P = P->next",
        inputLabel: "Các nút DSLK",
        inputPlaceholder: "VD: 12, 25, 7, 40",
        defaultInput: "12, 25, 7, 40",
        generate: (raw) => generateLinkedListTraverseTrace(raw),
      },
    ],
  },

  "ch2-stack": {
    lessonId: "ch2-stack",
    operations: [
      {
        id: "push",
        label: "Push (Đẩy vào S)",
        inputLabel: "Chuỗi phần tử Push",
        inputPlaceholder: "VD: 10, 20, 30, 40",
        defaultInput: "10, 20, 30, 40",
        paramLabel: "Thêm phần tử",
        defaultParam: "50",
        generate: (raw, p1) => generateStackPushTrace(raw, p1),
      },
      {
        id: "pop",
        label: "Pop (Lấy khỏi S)",
        inputLabel: "Dữ liệu trong Stack",
        inputPlaceholder: "VD: 10, 20, 30, 40",
        defaultInput: "10, 20, 30, 40",
        generate: (raw) => generateStackPopTrace(raw),
      },
    ],
  },

  "ch2-queue": {
    lessonId: "ch2-queue",
    operations: [
      {
        id: "enqueue",
        label: "InsertQ (Thêm cuối R)",
        inputLabel: "Chuỗi phần tử Enqueue",
        inputPlaceholder: "VD: 15, 22, 38, 51",
        defaultInput: "15, 22, 38, 51",
        paramLabel: "Thêm phần tử",
        defaultParam: "64",
        generate: (raw, p1) => generateQueueEnqueueTrace(raw, p1),
      },
      {
        id: "dequeue",
        label: "DeleteQ (Lấy đầu F)",
        inputLabel: "Dữ liệu trong Queue",
        inputPlaceholder: "VD: 15, 22, 38, 51",
        defaultInput: "15, 22, 38, 51",
        generate: (raw) => generateQueueDequeueTrace(raw),
      },
    ],
  },

  /* ------------------------------------------------------------------------ */
  /*  CHƯƠNG 3: Đệ quy & Quay lui                                             */
  /* ------------------------------------------------------------------------ */
  "ch3-recursion-fundamentals": {
    lessonId: "ch3-recursion-fundamentals",
    operations: [
      {
        id: "factorial",
        label: "Đệ quy n! (Call Stack)",
        inputLabel: "Giá trị n (1..6)",
        inputPlaceholder: "VD: 4",
        defaultInput: "4",
        generate: (raw) => generateFactorialRecursionTrace(raw),
      },
      {
        id: "fibonacci",
        label: "Cây đệ quy Fib(n)",
        inputLabel: "Giá trị n (2..5)",
        inputPlaceholder: "VD: 4",
        defaultInput: "4",
        generate: (raw) => generateFibonacciRecursionTrace(raw),
      },
      {
        id: "factWithStack",
        label: "Khử đệ quy (Stack)",
        inputLabel: "Giá trị n (1..7)",
        inputPlaceholder: "VD: 5",
        defaultInput: "5",
        generate: (raw) => generateFactorialStackElimTrace(raw),
      },
      {
        id: "gcd",
        label: "Đệ quy đuôi GCD",
        inputLabel: "Số a",
        inputPlaceholder: "VD: 48",
        defaultInput: "48",
        paramLabel: "Số b",
        defaultParam: "18",
        generate: (raw, p1) => generateGcdRecursionTrace(raw, p1),
      },
    ],
  },

  "ch3-recursion-backtracking": {
    lessonId: "ch3-recursion-backtracking",
    operations: [
      {
        id: "hanoi",
        label: "Tháp Hà Nội",
        inputLabel: "Số đĩa n (1..3)",
        inputPlaceholder: "VD: 3",
        defaultInput: "3",
        generate: (raw) => generateHanoiTrace(raw),
      },
      {
        id: "binaryString",
        label: "Quay lui Nhị phân",
        inputLabel: "Độ dài n (2..3)",
        inputPlaceholder: "VD: 3",
        defaultInput: "3",
        generate: (raw) => generateBacktrackBinaryTrace(raw),
      },
      {
        id: "backtrackNQueens",
        label: "Quay lui N-Queens",
        inputLabel: "Kích thước bàn cờ (3..4)",
        inputPlaceholder: "VD: 4",
        defaultInput: "4",
        generate: (raw) => generateBacktrackNQueensTrace(raw),
      },
    ],
  },

  /* ------------------------------------------------------------------------ */
  /*  CHƯƠNG 4: Cây nhị phân, Cây biểu thức, BST & AVL                        */
  /* ------------------------------------------------------------------------ */
  "ch4-tree-binary-tree": {
    lessonId: "ch4-tree-binary-tree",
    operations: [
      {
        id: "preorder",
        label: "Duyệt NLR (Preorder)",
        inputLabel: "Các nút theo tầng",
        inputPlaceholder: "VD: 1, 2, 3, 4, 5, 6",
        defaultInput: "1, 2, 3, 4, 5, 6",
        generate: (raw) => generateBinaryTreeTraversalTrace(raw, "preorder"),
      },
      {
        id: "inorder",
        label: "Duyệt LNR (Inorder)",
        inputLabel: "Các nút theo tầng",
        inputPlaceholder: "VD: 1, 2, 3, 4, 5, 6",
        defaultInput: "1, 2, 3, 4, 5, 6",
        generate: (raw) => generateBinaryTreeTraversalTrace(raw, "inorder"),
      },
      {
        id: "postorder",
        label: "Duyệt LRN (Postorder)",
        inputLabel: "Các nút theo tầng",
        inputPlaceholder: "VD: 1, 2, 3, 4, 5, 6",
        defaultInput: "1, 2, 3, 4, 5, 6",
        generate: (raw) => generateBinaryTreeTraversalTrace(raw, "postorder"),
      },
      {
        id: "levelOrder",
        label: "Duyệt theo tầng (BFS)",
        inputLabel: "Các nút theo tầng",
        inputPlaceholder: "VD: 1, 2, 3, 4, 5, 6",
        defaultInput: "1, 2, 3, 4, 5, 6",
        generate: (raw) => generateBinaryTreeLevelOrderTrace(raw),
      },
      {
        id: "expressionTree",
        label: "Cây biểu thức",
        inputLabel: "Biểu thức mẫu cố định",
        inputPlaceholder: "(3 + 5) * (7 - 2)",
        defaultInput: "(3 + 5) * (7 - 2)",
        generate: () => generateExpressionTreeTrace(),
      },
    ],
  },

  "ch4-bst-balanced-tree": {
    lessonId: "ch4-bst-balanced-tree",
    operations: [
      {
        id: "insertBST",
        label: "Chèn BST (LP/RP)",
        inputLabel: "Dãy khóa chèn vào BST",
        inputPlaceholder: "VD: 30, 20, 40, 10, 25, 35, 50",
        defaultInput: "30, 20, 40, 10, 25, 35, 50",
        generate: (raw) => generateBstInsertTrace(raw),
      },
      {
        id: "searchBST",
        label: "Tìm kiếm BST",
        inputLabel: "Dãy khóa BST",
        inputPlaceholder: "VD: 30, 20, 40, 10, 25, 35, 50",
        defaultInput: "30, 20, 40, 10, 25, 35, 50",
        paramLabel: "Khóa cần tìm",
        defaultParam: "25",
        generate: (raw, p1) => generateBstSearchTrace(raw, p1),
      },
      {
        id: "deleteBST",
        label: "Xóa nút BST",
        inputLabel: "Dãy khóa BST",
        inputPlaceholder: "VD: 30, 20, 40, 10, 25, 35, 50",
        defaultInput: "30, 20, 40, 10, 25, 35, 50",
        paramLabel: "Khóa cần xóa",
        defaultParam: "30",
        generate: (raw, p1) => generateBstDeleteTrace(raw, p1),
      },
      {
        id: "insertAVL",
        label: "Chèn & Xoay AVL",
        inputLabel: "Dãy khóa chèn AVL",
        inputPlaceholder: "VD: 30, 20, 10, 40, 50, 45",
        defaultInput: "30, 20, 10, 40, 50, 45",
        generate: (raw) => generateAvlInsertTrace(raw),
      },
    ],
  },

  /* ------------------------------------------------------------------------ */
  /*  CHƯƠNG 5: Các giải thuật Sắp xếp                                        */
  /* ------------------------------------------------------------------------ */
  "ch5-basic-sorting": {
    lessonId: "ch5-basic-sorting",
    operations: [
      {
        id: "selectionSort",
        label: "Selection Sort",
        inputLabel: "Dãy số cần sắp xếp",
        inputPlaceholder: "VD: 3, 2, 5, 4, 1, 7, 6",
        defaultInput: "3, 2, 5, 4, 1, 7, 6",
        generate: (raw) => generateSelectionSortTrace(raw),
      },
      {
        id: "bubbleSort",
        label: "Bubble Sort",
        inputLabel: "Dãy số cần sắp xếp",
        inputPlaceholder: "VD: 3, 2, 5, 4, 1, 7, 6",
        defaultInput: "3, 2, 5, 4, 1, 7, 6",
        generate: (raw) => generateBubbleSortTrace(raw),
      },
      {
        id: "insertionSort",
        label: "Insertion Sort",
        inputLabel: "Dãy số cần sắp xếp",
        inputPlaceholder: "VD: 3, 2, 5, 4, 1, 7, 6",
        defaultInput: "3, 2, 5, 4, 1, 7, 6",
        generate: (raw) => generateInsertionSortTrace(raw),
      },
    ],
  },

  "ch5-advanced-sorting": {
    lessonId: "ch5-advanced-sorting",
    operations: [
      {
        id: "quickSort",
        label: "QuickSort (Lomuto)",
        inputLabel: "Dãy số cần sắp xếp",
        inputPlaceholder: "VD: 8, 4, 7, 1, 3, 5, 9, 2",
        defaultInput: "8, 4, 7, 1, 3, 5, 9, 2",
        generate: (raw) => generateQuickSortTrace(raw),
      },
      {
        id: "mergeSort",
        label: "MergeSort",
        inputLabel: "Dãy số cần sắp xếp",
        inputPlaceholder: "VD: 8, 4, 7, 1, 3, 5, 9, 2",
        defaultInput: "8, 4, 7, 1, 3, 5, 9, 2",
        generate: (raw) => generateMergeSortTrace(raw),
      },
      {
        id: "heapSort",
        label: "HeapSort (Max-Heap)",
        inputLabel: "Dãy số cần sắp xếp",
        inputPlaceholder: "VD: 8, 4, 7, 1, 3, 5, 9, 2",
        defaultInput: "8, 4, 7, 1, 3, 5, 9, 2",
        generate: (raw) => generateHeapSortTrace(raw),
      },
    ],
  },

  /* ------------------------------------------------------------------------ */
  /*  CHƯƠNG 6: Tìm kiếm & Bảng băm                                           */
  /* ------------------------------------------------------------------------ */
  "ch6-searching-kmp": {
    lessonId: "ch6-searching-kmp",
    operations: [
      {
        id: "binarySearch",
        label: "Tìm kiếm nhị phân",
        inputLabel: "Mảng tăng dần",
        inputPlaceholder: "VD: 2, 5, 8, 12, 16, 23, 38",
        defaultInput: "2, 5, 8, 12, 16, 23, 38",
        paramLabel: "Khóa x",
        defaultParam: "16",
        generate: (raw, p1) => generateBinarySearchTrace(raw, p1),
      },
      {
        id: "sequentialSearch",
        label: "Tìm kiếm tuần tự",
        inputLabel: "Mảng số nguyên",
        inputPlaceholder: "VD: 2, 5, 8, 12, 16, 23, 38",
        defaultInput: "2, 5, 8, 12, 16, 23, 38",
        paramLabel: "Khóa x",
        defaultParam: "16",
        generate: (raw, p1) => generateCh1LinearSearchTrace(raw, p1),
      },
      {
        id: "kmpSearch",
        label: "So khớp chuỗi KMP",
        inputLabel: "Văn bản | Mẫu P",
        inputPlaceholder: "VD: ABABDABABCABAB | ABABC",
        defaultInput: "ABABDABABCABAB | ABABC",
        generate: (raw) => generateKmpSearchTrace(raw),
      },
    ],
  },

  "ch6-hashing": {
    lessonId: "ch6-hashing",
    operations: [
      {
        id: "hashInsert",
        label: "Chèn & Đụng độ",
        inputLabel: "Dãy khóa (m = 7)",
        inputPlaceholder: "VD: 72, 27, 36, 24, 63, 81, 92",
        defaultInput: "72, 27, 36, 24, 63, 81, 92",
        generate: (raw) => generateHashTableTrace(raw, "insert"),
      },
      {
        id: "hashSearch",
        label: "Tìm kiếm h(k)",
        inputLabel: "Dãy khóa trong bảng",
        inputPlaceholder: "VD: 72, 27, 36, 24, 63, 81, 92",
        defaultInput: "72, 27, 36, 24, 63, 81, 92",
        paramLabel: "Khóa tìm",
        defaultParam: "36",
        generate: (raw, p1) => generateHashTableTrace(raw, "search", p1),
      },
      {
        id: "hashRemove",
        label: "Xóa khỏi Bucket",
        inputLabel: "Dãy khóa trong bảng",
        inputPlaceholder: "VD: 72, 27, 36, 24, 63, 81, 92",
        defaultInput: "72, 27, 36, 24, 63, 81, 92",
        paramLabel: "Khóa xóa",
        defaultParam: "36",
        generate: (raw, p1) => generateHashTableTrace(raw, "remove", p1),
      },
    ],
  },

  /* ------------------------------------------------------------------------ */
  /*  CHƯƠNG 7: Đồ thị (BFS, DFS, Dijkstra, Kruskal)                          */
  /* ------------------------------------------------------------------------ */
  "ch7-graph-traversal": {
    lessonId: "ch7-graph-traversal",
    operations: [
      {
        id: "bfs",
        label: "Duyệt rộng (BFS)",
        inputLabel: "Danh sách cạnh (u-v)",
        inputPlaceholder: "VD: 0-1, 0-2, 1-3, 2-3, 3-4",
        defaultInput: "0-1, 0-2, 1-3, 2-3, 3-4",
        paramLabel: "Đỉnh nguồn vs",
        defaultParam: "0",
        generate: (raw, p1) => generateBfsTrace(raw, p1),
      },
      {
        id: "dfs",
        label: "Duyệt sâu (DFS)",
        inputLabel: "Danh sách cạnh (u-v)",
        inputPlaceholder: "VD: 0-1, 0-2, 1-3, 2-3, 3-4",
        defaultInput: "0-1, 0-2, 1-3, 2-3, 3-4",
        paramLabel: "Đỉnh nguồn vs",
        defaultParam: "0",
        generate: (raw, p1) => generateDfsTrace(raw, p1),
      },
    ],
  },

  "ch7-graph-algorithms": {
    lessonId: "ch7-graph-algorithms",
    operations: [
      {
        id: "dijkstra",
        label: "Dijkstra (Đường đi ngắn nhất)",
        inputLabel: "Cạnh có trọng số (u-v:w)",
        inputPlaceholder: "VD: 0-1:9, 0-2:14, 0-3:15, 1-4:24, 2-4:18",
        defaultInput: "0-1:9, 0-2:14, 0-3:15, 1-4:24, 2-4:18",
        paramLabel: "Đỉnh nguồn vs",
        defaultParam: "0",
        generate: (raw, p1) => generateDijkstraTrace(raw, p1),
      },
      {
        id: "kruskalMST",
        label: "Kruskal (Cây khung cực tiểu)",
        inputLabel: "Cạnh có trọng số (u-v:w)",
        inputPlaceholder: "VD: 0-1:9, 0-2:14, 0-3:15, 1-4:24, 2-4:18",
        defaultInput: "0-1:9, 0-2:14, 0-3:15, 1-4:24, 2-4:18",
        generate: (raw) => generateKruskalMstTrace(raw),
      },
      {
        id: "cycleDetection",
        label: "Phát hiện chu trình",
        inputLabel: "Danh sách cạnh (u-v)",
        inputPlaceholder: "VD: 0-1, 0-2, 1-3, 2-3, 3-4",
        defaultInput: "0-1, 0-2, 1-3, 2-3, 3-4",
        generate: (raw) => generateCycleDetectionTrace(raw),
      },
    ],
  },
};

export function getLessonVisualSpec(lessonId: string): LessonVisualSpec {
  const found = LESSON_VISUAL_REGISTRY[lessonId];
  if (found) return found;
  // Fallback an toàn cho mọi bài học mới nếu có
  return {
    lessonId,
    operations: [
      {
        id: "fallback",
        label: "Mô phỏng mặc định",
        inputLabel: "Dãy số đầu vào",
        inputPlaceholder: "VD: 10, 20, 30, 40",
        defaultInput: "10, 20, 30, 40",
        generate: (raw) => generateCh1FindMaxTrace(raw),
      },
    ],
  };
}

export function getUnmappedLessonIds(): string[] {
  return ALL_LESSONS.filter((l) => !LESSON_VISUAL_REGISTRY[l.id]).map((l) => l.id);
}

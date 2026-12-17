import type { ExecutionTrace } from "./types";

/**
 * Bộ ExecutionTrace mẫu tối giản cho 6 loại cấu trúc dữ liệu
 * dùng để kiểm thử TypeScript và render nhanh trình phát VisualizerPlayer (Phiên 3A).
 */
export const MOCK_VIZ_DEMOS: Record<ExecutionTrace["algorithmType"], ExecutionTrace> = {
  array: {
    version: "1.0",
    title: "Demo: Hoán đổi Bubble Sort (Mảng 1D)",
    algorithmType: "array",
    codeLines: [
      "for (int i = 0; i < n - 1; i++)",
      "  for (int j = 0; j < n - i - 1; j++)",
      "    if (a[j] > a[j + 1]) swap(a[j], a[j + 1]);",
    ],
    steps: [
      {
        stepIndex: 0,
        iterationLabel: "Vòng lặp i = 0, j = 0",
        lineNumber: 3,
        variables: { n: 4, i: 0, j: 0 },
        callStack: [{ funcName: "bubbleSort", args: "a, 4" }],
        description: "So sánh cặp phần tử liền kề a[0] = 8 và a[1] = 3.",
        snapshot: {
          kind: "array",
          label: "Mảng a[0..3]",
          items: [
            { id: "c8", value: 8, state: "comparing" },
            { id: "c3", value: 3, state: "comparing" },
            { id: "c5", value: 5 },
            { id: "c1", value: 1 },
          ],
          pointers: [
            { name: "i", target: 0 },
            { name: "j", target: 0 },
          ],
        },
      },
      {
        stepIndex: 1,
        iterationLabel: "Hoán đổi a[0] ↔ a[1]",
        lineNumber: 3,
        variables: { n: 4, i: 0, j: 0 },
        callStack: [{ funcName: "bubbleSort", args: "a, 4" }],
        description: "Vì 8 > 3 nên hoán đổi vị trí a[0] và a[1].",
        snapshot: {
          kind: "array",
          label: "Mảng a[0..3]",
          items: [
            { id: "c3", value: 3, state: "swapping" },
            { id: "c8", value: 8, state: "swapping" },
            { id: "c5", value: 5 },
            { id: "c1", value: 1 },
          ],
          swapPair: [0, 1],
          pointers: [
            { name: "i", target: 0 },
            { name: "j", target: 0 },
          ],
        },
      },
    ],
  },

  linked_list: {
    version: "1.0",
    title: "Demo: Chèn đầu Danh sách liên kết đơn",
    algorithmType: "linked_list",
    codeLines: [
      "Node* P = new Node(10);",
      "P->next = head;",
      "head = P;",
    ],
    steps: [
      {
        stepIndex: 0,
        iterationLabel: "Khởi tạo Node* P",
        lineNumber: 1,
        variables: { "P->info": 10, "head->info": 20 },
        callStack: [{ funcName: "insertHead", args: "head, 10" }],
        description: "Cấp phát nút mới P mang giá trị 10 (chưa nối vào head).",
        snapshot: {
          kind: "linked_list",
          variant: "singly",
          headId: "n20",
          nodes: [
            { id: "n20", info: 20, nextId: "n30", address: "0x104" },
            { id: "n30", info: 30, nextId: null, address: "0x108" },
            { id: "n10", info: 10, nextId: null, state: "active", address: "0x10C" },
          ],
          pointers: [
            { name: "head", target: "n20" },
            { name: "P", target: "n10" },
          ],
        },
      },
      {
        stepIndex: 1,
        iterationLabel: "Cập nhật P->next = head; head = P",
        lineNumber: 3,
        variables: { "P->info": 10, "head->info": 10 },
        callStack: [{ funcName: "insertHead", args: "head, 10" }],
        description: "Trỏ P->next về nút cũ và dời con trỏ head sang P.",
        snapshot: {
          kind: "linked_list",
          variant: "singly",
          headId: "n10",
          nodes: [
            { id: "n10", info: 10, nextId: "n20", state: "found", address: "0x10C" },
            { id: "n20", info: 20, nextId: "n30", address: "0x104" },
            { id: "n30", info: 30, nextId: null, address: "0x108" },
          ],
          pointers: [
            { name: "head", target: "n10" },
            { name: "P", target: "n10" },
          ],
        },
      },
    ],
  },

  stack_queue: {
    version: "1.0",
    title: "Demo: Push phần tử vào Ngăn xếp (Stack)",
    algorithmType: "stack_queue",
    steps: [
      {
        stepIndex: 0,
        iterationLabel: "Push(42)",
        lineNumber: 1,
        variables: { top: 1, x: 42 },
        callStack: [{ funcName: "push", args: "S, 42" }],
        description: "Đẩy phần tử 42 lên đỉnh ngăn xếp S.",
        snapshot: {
          kind: "stack_queue",
          variant: "stack",
          lastAction: "push",
          items: [
            { id: "s1", value: 15, state: "default" },
            { id: "s2", value: 42, state: "active" },
          ],
          pointers: [{ name: "S", target: 1 }],
        },
      },
    ],
  },

  recursion_tree: {
    version: "1.0",
    title: "Demo: Quay lui nhị phân độ dài 2",
    algorithmType: "recursion_tree",
    steps: [
      {
        stepIndex: 0,
        iterationLabel: "Try(1) -> x[1] = 0",
        lineNumber: 4,
        variables: { i: 1, "x[1]": 0 },
        callStack: [
          { funcName: "Try", args: "1" },
          { funcName: "Try", args: "2" },
        ],
        description: "Thử nhánh x[1] = 0, tiếp tục gọi đệ quy Try(2).",
        snapshot: {
          kind: "recursion_tree",
          activeNodeId: "t2_0",
          nodes: [
            { id: "root", parentId: null, label: "Try(1)", stateVector: "<>" },
            {
              id: "t2_0",
              parentId: "root",
              label: "Try(2)",
              edgeLabel: "x[1]=0",
              stateVector: "<0>",
              state: "active",
            },
          ],
        },
      },
    ],
  },

  tree: {
    version: "1.0",
    title: "Demo: Cây AVL mất cân bằng LL",
    algorithmType: "tree",
    steps: [
      {
        stepIndex: 0,
        iterationLabel: "Phát hiện BF(30) = +2",
        lineNumber: 12,
        variables: { node: 30, BF: 2 },
        callStack: [{ funcName: "insertAVL", args: "root, 10" }],
        description: "Nút 30 có hệ số cân bằng BF = +2 (lệch trái-trái), chuẩn bị xoay phải.",
        snapshot: {
          kind: "tree",
          variant: "avl",
          rootId: "n30",
          showBranchPointers: true,
          rotationLabel: "Cần xoay phải (LL) tại 30",
          nodes: [
            { id: "n30", value: 30, leftId: "n20", rightId: null, bf: 2, state: "swapping" },
            { id: "n20", value: 20, leftId: "n10", rightId: null, bf: 1, state: "active" },
            { id: "n10", value: 10, leftId: null, rightId: null, bf: 0, state: "found" },
          ],
          pointers: [{ name: "P", target: "n30" }],
        },
      },
    ],
  },

  graph: {
    version: "1.0",
    title: "Demo: Duyệt đồ thị có trọng số (BFS/Dijkstra)",
    algorithmType: "graph",
    steps: [
      {
        stepIndex: 0,
        iterationLabel: "Xét đỉnh A (d=0)",
        lineNumber: 5,
        variables: { u: "A", "d[A]": 0 },
        callStack: [{ funcName: "dijkstra", args: "G, 'A'" }],
        description: "Lấy đỉnh A từ hàng đợi ưu tiên và xét các cạnh kề (A→B, A→C).",
        snapshot: {
          kind: "graph",
          directed: true,
          weighted: true,
          auxStructure: { label: "Hàng đợi Q", items: ["B(4)", "C(2)"] },
          nodes: [
            { id: "A", label: "A", dist: 0, state: "active" },
            { id: "B", label: "B", dist: 4, state: "comparing" },
            { id: "C", label: "C", dist: 2, state: "comparing" },
            { id: "D", label: "D", dist: "∞", state: "default" },
          ],
          edges: [
            { from: "A", to: "B", weight: 4, state: "active" },
            { from: "A", to: "C", weight: 2, state: "active" },
            { from: "C", to: "B", weight: 1, state: "default" },
            { from: "B", to: "D", weight: 5, state: "default" },
            { from: "C", to: "D", weight: 8, state: "default" },
          ],
        },
      },
    ],
  },
};

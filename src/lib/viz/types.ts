/**
 * Chuẩn dữ liệu ExecutionTrace dùng chung cho:
 * - Phiên 3: Trình mô phỏng trực quan (VisualizerPlayer + 6 SVG Renderers)
 * - Phiên 4: Parser NDJSON từ et2100_viz.h
 * - Phiên 5: solutionTrace trong src/data/exercises/*.json
 */

export type VisualNodeState =
  | "default"
  | "active"
  | "comparing"
  | "swapping"
  | "visited"
  | "found"
  | "removed";

export type StandardPointerName =
  | "head"
  | "P"
  | "Q"
  | "S"
  | "F"
  | "R"
  | "LP"
  | "RP"
  | "i"
  | "j"
  | "mid";

export type PointerName = StandardPointerName | (string & {});

export interface PointerMarker {
  name: PointerName;
  /** ID node, chỉ số mảng (number), "row,col" (mảng 2D), hoặc "NULL" */
  target: string | number;
  position?: "top" | "bottom" | "left" | "right";
  color?: string;
}

/* -------------------------------------------------------------------------- */
/*  6 Loại Cấu Trúc Dữ Liệu (Mức 2)                                          */
/* -------------------------------------------------------------------------- */

export interface ArrayCell {
  id?: string;
  value: string | number;
  state?: VisualNodeState;
  label?: string;
}

export interface ArraySnapshot {
  kind: "array";
  label?: string;
  /** Chế độ mảng 1 chiều */
  items?: ArrayCell[];
  /** Chế độ mảng 2 chiều / ma trận */
  matrix?: ArrayCell[][];
  /** Cặp chỉ số 1D đang hoán đổi để vẽ cung cong chuyển động */
  swapPair?: [number, number];
  /** Đoạn chỉ số [left, right] đang xét (chia để trị, tìm kiếm nhị phân...) */
  activeRange?: [number, number];
  pointers?: PointerMarker[];
}

export interface LinkedListNode {
  id: string;
  info: string | number;
  nextId: string | null;
  prevId?: string | null;
  state?: VisualNodeState;
  address?: string;
}

export interface LinkedListSnapshot {
  kind: "linked_list";
  label?: string;
  variant: "singly" | "doubly" | "circular";
  nodes: LinkedListNode[];
  headId: string | null;
  tailId?: string | null;
  pointers?: PointerMarker[];
}

export interface StackQueueItem {
  id: string;
  value: string | number;
  priority?: number;
  state?: VisualNodeState;
}

export interface StackQueueSnapshot {
  kind: "stack_queue";
  label?: string;
  variant: "stack" | "queue" | "priority_queue";
  /**
   * - Stack: index 0 là đáy (bottom), phần tử cuối là đỉnh (top)
   * - Queue / Priority Queue: index 0 là đầu hàng (front), cuối là đuôi (rear)
   */
  items: StackQueueItem[];
  capacity?: number;
  lastAction?: "push" | "pop" | "enqueue" | "dequeue" | "peek" | "none";
  pointers?: PointerMarker[];
}

export interface RecursionNode {
  id: string;
  parentId: string | null;
  label: string;
  /** Vector trạng thái quay lui V_i = <x1, ..., xi> */
  stateVector?: string;
  returnValue?: string;
  state?: VisualNodeState;
  isBacktracked?: boolean;
  edgeLabel?: string;
}

export interface RecursionTreeSnapshot {
  kind: "recursion_tree";
  label?: string;
  nodes: RecursionNode[];
  activeNodeId?: string | null;
  solutions?: string[];
  pointers?: PointerMarker[];
}

export interface TreeNodeData {
  id: string;
  value: string | number;
  leftId: string | null;
  rightId: string | null;
  /** Hệ số cân bằng Balance Factor cho cây AVL (-2..2) */
  bf?: number;
  height?: number;
  state?: VisualNodeState;
  badge?: string;
}

export interface TreeSnapshot {
  kind: "tree";
  label?: string;
  variant: "binary" | "expression" | "bst" | "avl";
  rootId: string | null;
  nodes: TreeNodeData[];
  /** Hiển thị nhãn con trỏ nhánh LP / RP (dùng cho BST) */
  showBranchPointers?: boolean;
  /** Nhãn phép xoay AVL đang thực hiện (VD: "Xoay phải (LL) tại 30") */
  rotationLabel?: string;
  /** Chuỗi kết quả duyệt cây tích lũy */
  traversalOrder?: Array<string | number>;
  pointers?: PointerMarker[];
}

export interface GraphNodeData {
  id: string;
  label: string | number;
  /** Tọa độ tùy chọn; nếu bỏ trống GraphVisualizer tự bố trí gọn trên vòng tròn */
  x?: number;
  y?: number;
  state?: VisualNodeState;
  /** Khoảng cách / nhãn phụ (VD: d[v] trong Dijkstra/Bellman-Ford) */
  dist?: string | number;
}

export interface GraphEdgeData {
  id?: string;
  from: string;
  to: string;
  weight?: number | string;
  state?: VisualNodeState;
}

export interface GraphAdjacencyEntry {
  to: string;
  weight?: number | string;
}

export interface GraphSnapshot {
  kind: "graph";
  label?: string;
  directed: boolean;
  weighted?: boolean;
  nodes: GraphNodeData[];
  edges: GraphEdgeData[];
  /** Danh sách kề V[i] cho panel phụ có thể bật/tắt */
  adjacencyList?: Record<string, Array<string | GraphAdjacencyEntry>>;
  /** Hàng đợi Q / Ngăn xếp S / Hàng đợi ưu tiên phụ trợ khi duyệt */
  auxStructure?: {
    label: string;
    items: Array<string | number>;
  };
  pointers?: PointerMarker[];
}

export type StructureSnapshot =
  | ArraySnapshot
  | LinkedListSnapshot
  | StackQueueSnapshot
  | RecursionTreeSnapshot
  | TreeSnapshot
  | GraphSnapshot;

/* -------------------------------------------------------------------------- */
/*  Mức 1 (State & Call Stack) & ExecutionTrace Tổng Thể                      */
/* -------------------------------------------------------------------------- */

export type AlgorithmType = StructureSnapshot["kind"];

export type TraceVariableValue = string | number | boolean | null;

export interface CallFrame {
  funcName: string;
  args: string;
  returnVal?: string;
}

export interface TraceStep {
  stepIndex: number;
  iterationLabel: string;
  lineNumber?: number;
  variables: Record<string, TraceVariableValue>;
  callStack: CallFrame[];
  stdout?: string;
  description: string;
  snapshot?: StructureSnapshot;
  snapshots?: StructureSnapshot[];
}

export interface ExecutionTrace {
  version?: "1.0";
  title: string;
  algorithmType: AlgorithmType;
  codeLines?: string[];
  truncated?: boolean;
  steps: TraceStep[];
}

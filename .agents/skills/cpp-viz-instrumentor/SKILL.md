---
name: cpp-viz-instrumentor
description: Định nghĩa chuẩn ExecutionTrace (Mức 1 & Mức 2) và bộ macro C/C++ et2100_viz.h để ghi vết thực thi phục vụ trình mô phỏng trực quan từng bước.
---

# C++ Visualization Instrumentor (`ExecutionTrace` & `et2100_viz.h`)

## 1. Interface TypeScript chuẩn (`ExecutionTrace`)
Dùng chung cho Lời giải mẫu (`solutionTrace`) và Code học viên biên dịch qua Hybrid Compiler (`userTrace`):

```ts
export type StructureType =
  | "array"
  | "linked_list"
  | "stack"
  | "queue"
  | "tree"
  | "graph";

export interface StructureSnapshot {
  id: string;
  label?: string;
  type: StructureType;
  data: unknown; // array: number[]/string[], linked_list/tree/graph: nodes + edges
  highlights?: Array<string | number>; // index hoặc nodeId đang được so sánh/hoán đổi
  pointers?: Record<string, string | number>; // VD: { i: 0, j: 4, head: "n1" }
}

export interface CallFrame {
  fn: string;
  args: Record<string, unknown>;
}

export interface TraceStep {
  step: number;
  // Mức 1: Trạng thái thực thi chương trình cơ bản
  lineNumber: number;
  variables: Record<string, string | number | boolean | null>;
  callStack: CallFrame[];
  stdout?: string;
  // Mức 2: Trạng thái cấu trúc dữ liệu trực quan
  structures: StructureSnapshot[];
  description: string; // Giải thích ngắn gọn bằng Tiếng Việt cho bước hiện tại
}

export interface ExecutionTrace {
  version: "1.0";
  truncated?: boolean;
  steps: TraceStep[];
}
```

## 2. Chuẩn Header C/C++ `et2100_viz.h`
Khi chạy ở chế độ Visual trên trình biên dịch (`g++` local hoặc Wandbox/OnlineCompiler), hệ thống chèn/kèm header `et2100_viz.h` (không làm lộ code rườm rà trong editor của học viên nếu không cần).

- **Marker phân tách stdout**:
  - `<<<ET2100_TRACE_START>>>` ở đầu luồng trace
  - Mỗi bước in 1 dòng JSON (NDJSON) đúng schema `TraceStep`
  - `<<<ET2100_TRACE_END>>>` ở cuối chương trình
- **Giới hạn an toàn**: Tối đa `MAX_VIZ_STEPS = 300` bước để tránh treo trình duyệt khi học viên viết vòng lặp vô hạn.

### Bộ Macro chuẩn trong `et2100_viz.h`
- `VIZ_INIT()`: In marker bắt đầu trace và khởi tạo bộ đếm bước.
- `VIZ_PUSH_CALL(fnName, argsJson)`: Đẩy frame hàm đệ quy/hàm con vào `callStack`.
- `VIZ_POP_CALL()`: Rút frame khi hàm `return`.
- `VIZ_VAR(name, value)`: Cập nhật biến cục bộ vào snapshot `variables` hiện tại.
- `VIZ_ARRAY(id, arr, n)`: Ghi snapshot mảng `arr[0..n-1]`.
- `VIZ_HIGHLIGHT(id, indicesCsv)`: Đánh dấu các phần tử/node đang thao tác.
- `VIZ_PTR(id, ptrName, target)`: Gắn nhãn con trỏ/biến chạy (`i`, `j`, `mid`, `head`, `top`).
- `VIZ_STEP(line, desc)`: Chốt 1 `TraceStep` tại dòng `line` với mô tả Tiếng Việt `desc`.
- `VIZ_END()`: In marker kết thúc trace.

## 3. Quy tắc parser phía Frontend/API
- Tách phần `stdout` thuần của người dùng (hiển thị ở tab `Console`) ra khỏi phần nằm giữa `<<<ET2100_TRACE_START>>>` và `<<<ET2100_TRACE_END>>>`.
- Nếu JSON một dòng bị lỗi do chương trình crash/TLE giữa chừng, giữ lại các bước hợp lệ đã parse được và đánh dấu `truncated: true`.

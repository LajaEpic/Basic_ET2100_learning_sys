# HANDOFF — Bàn giao Phiên

- **Phiên vừa xong**: Phiên 3B — Bộ sinh `ExecutionTrace` động cho 16 bài học & tích hợp vào IDE (`Phiên 3: 100%`)
- **Phiên tiếp theo**: Phiên 4 — Hybrid C/C++ Compiler (`g++` local + Wandbox/OnlineCompiler.io fallback) & Macro `et2100_viz.h`
- **Kiến trúc Bộ sinh Visual (`src/lib/viz/`)**:
  - Ánh xạ 100% 16 bài học: [`src/lib/viz/lessonVisualRegistry.ts`](src/lib/viz/lessonVisualRegistry.ts) (`getLessonVisualSpec`, `getUnmappedLessonIds`)
  - Helper ghi bước & parser đầu vào: [`src/lib/viz/generators/helpers.ts`](src/lib/viz/generators/helpers.ts) (`MAX_TRACE_STEPS = 120`, `parseNumberList`, `parseGraphInput`, `createTraceRecorder`)
  - Chương 1–3: [`ch1Algorithms.ts`](src/lib/viz/generators/ch1Algorithms.ts), [`ch2LinearStructures.ts`](src/lib/viz/generators/ch2LinearStructures.ts), [`ch3Recursion.ts`](src/lib/viz/generators/ch3Recursion.ts)
  - Chương 4–7: [`ch4Trees.ts`](src/lib/viz/generators/ch4Trees.ts), [`ch5Sorting.ts`](src/lib/viz/generators/ch5Sorting.ts), [`ch6SearchHash.ts`](src/lib/viz/generators/ch6SearchHash.ts), [`ch7Graphs.ts`](src/lib/viz/generators/ch7Graphs.ts)
- **Tích hợp UI IDE**:
  - [`src/components/visualizer/LessonVisualWorkbench.tsx`](src/components/visualizer/LessonVisualWorkbench.tsx): thanh chọn thao tác, nhập dữ liệu mẫu tùy chỉnh, nút `Chạy mô phỏng` & `VisualizerPlayer` (tự reset khi đổi `lessonId`, hủy timer sạch).
  - Đã nhúng vào [`TheoryViewer.tsx`](src/components/ide/TheoryViewer.tsx) (mục `04`), [`LeftPane.tsx`](src/components/ide/LeftPane.tsx) (`Lời giải & Visual`), và [`RightPane.tsx`](src/components/ide/RightPane.tsx) (`Visual Code của tôi`).
  - Đã xóa `src/lib/viz/mockDemos.ts`.
- **Trạng thái kiểm thử Phiên 3B**:
  - `npx.cmd tsc --noEmit`: Pass (0 lỗi); `npx.cmd eslint src`: Pass (0 lỗi).
  - `npm.cmd run dev` (HTTP 200): đã kiểm thử trực tiếp trên trình duyệt (chuyển bài, nhập dãy `30, 20, 40, 10, 25, 50, 45` chạy AVL xoay RL, Dijkstra, không lỗi console/hydration).
- **Lưu ý Phiên 4**:
  - `g++.exe` local lỗi `{Illegal System DLL Relocation}` trên máy hiện tại → `/api/compile` cần phát hiện lỗi môi trường và fallback sang cloud compiler.
  - Chuẩn marker stdout: `<<<ET2100_TRACE_START>>>` ... NDJSON `TraceStep` ... `<<<ET2100_TRACE_END>>>` (`MAX_VIZ_STEPS = 300`).

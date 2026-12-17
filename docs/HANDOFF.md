# HANDOFF — Bàn giao Phiên

- **Phiên vừa xong**: Phiên 7.1 (Ngân hàng 21 bài tập ET2100 Chương 1–7 & UI Bài tập / Lời giải & Visual) — **Hoàn tất**
- **Phiên tiếp theo**: Phiên 7.2–7.4 — Phím tắt IDE (`Ctrl+Enter`, chuyển tab), Kiểm thử luồng E2E, `npm.cmd run build` & Deploy
- **Cấu trúc Ngân hàng bài tập mới (`src/data/exercises/`)**:
  - Đã thay thế 3 bài JSON mẫu cũ bằng 7 file TypeScript theo từng chương (`ch1-overview.ts` … `ch7-graphs.ts`), tổng hợp qua `EXERCISES` (`21` bài: 3 bài/chương gồm `basic`, `medium`, `advanced`) và `getExercisesByChapter()` trong [`index.ts`](src/data/exercises/index.ts).
  - [`types.ts`](src/data/exercises/types.ts) bổ sung `solutionExplanation?: string` (Markdown + KaTeX Big-O) và `solutionVisual?: ExerciseSolutionVisualConfig` (`{ label, buildTrace }`) tái sử dụng trực tiếp các generator từ `src/lib/viz/generators/`.
  - Tất cả 21 bài đều tương thích **C++14 (MinGW GCC 6.3.0)**, có cặp `// [EDIT_START]`…`// [EDIT_END]` ở Cấp 1, `ExerciseCheckpoint` ở Cấp 2, 3 nấc `ExerciseProgressiveHint` ở Cấp 3 và tối thiểu 5 test cases (2 public + 3 hidden có biên).
- **UI đã hoàn thiện ở Phiên 7.1**:
  - [`ExercisePanel.tsx`](src/components/ide/ExercisePanel.tsx): bộ lọc `Bài này` / `Chương X` / `Tất cả (21)`, thống kê tổng bài `AC`, huy hiệu độ khó và tích xanh `AC` từ `progressStore`.
  - [`LeftPane.tsx`](src/components/ide/LeftPane.tsx): Tab `Lời giải & Visual` chia 2 sub-tab (`Lời giải bài tập` và `Mô phỏng lý thuyết`), nút `Xem lời giải chuẩn` / `Ẩn lời giải` mặc định ẩn tránh lộ đáp án, hiển thị Big-O + code C++14 kèm `Copy` / `Nạp vào Editor` và nhúng `VisualizerPlayer` chạy `solutionVisual.buildTrace()`.
  - [`scripts/sync-progress.mjs`](scripts/sync-progress.mjs): cập nhật đếm bài tập trong `ch*.ts` để telemetry đồng bộ `21` bài tập.
- **Trạng thái kiểm thử Phiên 7.1**:
  - `npx.cmd tsc --noEmit`: 0 lỗi; `npx.cmd eslint src`: 0 lỗi.
  - Script kiểm tra dữ liệu: 21/21 bài hợp lệ, không trùng ID, 100% khớp `lessonId`, mọi `solutionVisual.buildTrace()` sinh `4–19` bước.

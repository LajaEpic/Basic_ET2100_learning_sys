<!-- LIVE_STATUS_START -->
- **Phiên hiện tại**: Phiên 4 đã hoàn tất 100% — Sẵn sàng Phiên 5 (Visual Code người dùng & `et2100_viz.h`)
- **Task đang làm dở**: Không có (đã hoàn thành 5/5 tasks của Phiên 4)
- **File đang mở**: `docs/HANDOFF.md`
- **Lỗi/Ngõ cụt cần tránh**:
  - Windows PowerShell chặn `npm.ps1`/`npx.ps1`: luôn dùng `npm.cmd` và `npx.cmd`.
  - File logo gốc ở thư mục root là `LajaOS_logo.webp` (WebP nền trong suốt), bản sao dùng trong web là `public/lajaos-logo.webp`.
  - Máy local cài `g++ 6.3.0 (MinGW.org)` chỉ hỗ trợ tới `-std=c++14` (không dùng cú pháp chỉ có ở C++17 như `if constexpr`, structured bindings khi viết `et2100_viz.h` ở Phiên 5).
- **Tổng tiến độ dự án**: `66%` (25/38 tasks hoàn thành)
- **Tiến độ từng phiên**: Phiên 1: `100%` | Phiên 2: `100%` | Phiên 3: `100%` | Phiên 4: `100%` | Phiên 5: `0%` | Phiên 6: `0%` | Phiên 7: `0%`
<!-- LIVE_STATUS_END -->

# Tiến độ Dự án ET2100 Learning IDE (HUST)

## Phiên 1: Nền tảng, Quy chuẩn, Docs & Khung IDE LajaOS
- [x] Tạo `GEMINI.md` (<60 dòng) và 3 skills trong `.agents/skills/` (`GEMINI.md`, `et2100-curriculum-extractor`, `cpp-viz-instrumentor`, `guided-exercise-author`)
- [x] Tạo hệ thống `docs/` (`SPEC.md`, `PROGRESS.md`, `HANDOFF.md`) và script `scripts/sync-progress.mjs` (`0 token`)
- [x] Khởi tạo Next.js (App Router + TypeScript + Tailwind CSS + `src/`), cài packages và copy `public/lajaos-logo.webp`
- [x] Dựng khung IDE phẳng Dark Mode (`react-resizable-panels`), Monaco C++ Editor, branding `powered by LajaOS` và modal Admin `Laja`
- [x] Khởi tạo `.gitignore`, `git init`, `.git/hooks/post-commit`, chạy kiểm tra (`progress`, `tsc`, `dev`) và commit đầu tiên (Đã kiểm tra `tsc --noEmit` 0 lỗi, `GET /` HTTP 200)

## Phiên 2: Trích xuất Giáo trình ET2100 từ `Sources_gốc/`
- [x] Trích xuất Chương 1 & Chương 2 (`W1`, `W2`, `W3`, `W5`) thành JSON bài học trong `src/data/curriculum/` (Đã tạo 6 bài: `ch1-overview-storage`, `ch1-complexity-analysis`, `ch2-array-sequential`, `ch2-linked-list`, `ch2-stack`, `ch2-queue`)
- [x] Trích xuất Chương 3 & Chương 4 (`W7`, `W8-9`) thành JSON bài học trong `src/data/curriculum/` (Đã tạo 4 bài: `ch3-recursion-fundamentals`, `ch3-recursion-backtracking`, `ch4-tree-binary-tree`, `ch4-bst-balanced-tree`)
- [x] Trích xuất Chương 5, 6, 7 (`W12`, `W13`, `W15`) thành JSON bài học trong `src/data/curriculum/` (Đã tạo 6 bài: `ch5-basic-sorting`, `ch5-advanced-sorting`, `ch6-searching-kmp`, `ch6-hashing`, `ch7-graph-traversal`, `ch7-graph-algorithms`)
- [x] Xây dựng component render tab `Lý thuyết` hỗ trợ Markdown, bảng độ phức tạp và công thức toán KaTeX (`src/components/ide/TheoryViewer.tsx`, `LeftPane.tsx`)
- [x] Nối dữ liệu `src/data/curriculum/` vào Sidebar và Breadcrumb của IDE (`Sidebar.tsx`, `TopBar.tsx`, `RightPane.tsx`, `IdeShell.tsx`)

## Phiên 3: Engine Trực quan hóa `ExecutionTrace` (Mức 1 & Mức 2)
- [x] (3A) Định nghĩa TypeScript types chuẩn cho `ExecutionTrace`, `TraceStep` và 6 `StructureSnapshot` (`src/lib/viz/types.ts`)
- [x] (3A) Xây dựng trình phát `VisualizerPlayer` (Play/Pause, Step Back/Forward, Reset, timeline, tốc độ, Zoom/Pan & highlight code) kèm bộ render Mức 1 (Biến & Call Stack) (`src/components/visualizer/VisualizerPlayer.tsx`, `Level1Inspector.tsx`)
- [x] (3A) Xây dựng 4 bộ SVG Renderer: `ArrayVisualizer`, `LinkedListVisualizer`, `StackQueueVisualizer`, `RecursionVisualizer` (`src/components/visualizer/renderers/`)
- [x] (3A) Xây dựng 2 bộ SVG Renderer: `TreeVisualizer` (Binary/Expr/BST/AVL) và `GraphVisualizer` (có/vô hướng, trọng số, danh sách kề/aux) (`src/components/visualizer/renderers/`, `SnapshotRenderer.tsx`)
- [x] (3A) Tạo `src/lib/viz/mockDemos.ts` kiểm thử 6 cấu trúc và xác minh `npx.cmd tsc --noEmit` 0 lỗi (`tsc` 0 lỗi, `eslint` 0 lỗi)
- [x] (3B.1) Xây dựng bộ sinh `ExecutionTrace` động Chương 1, 2, 3 (`ch1Algorithms.ts`, `ch2LinearStructures.ts`, `ch3Recursion.ts`)
- [x] (3B.2) Xây dựng bộ sinh `ExecutionTrace` động Chương 4, 5, 6, 7 (`ch4Trees.ts`, `ch5Sorting.ts`, `ch6SearchHash.ts`, `ch7Graphs.ts`)
- [x] (3B.3) Tạo `src/lib/viz/lessonVisualRegistry.ts` ánh xạ 100% 16 bài học trong `src/data/curriculum/`
- [x] (3B.4) Tích hợp `LessonVisualWorkbench` & `VisualizerPlayer` vào `TheoryViewer`, `LeftPane`, `RightPane`
- [x] (3B.5) Xóa `mockDemos.ts`, kiểm tra `tsc --noEmit` & `npm.cmd run dev`, chốt sổ Phiên 3 (Đã xóa `mockDemos.ts`, `tsc --noEmit` 0 lỗi, dev server HTTP 200 không lỗi console/hydration)

## Phiên 4: Monaco Editor C/C++, Backend Biên dịch Hybrid & Hệ thống Chấm Test Case
- [x] Nâng cấp Monaco Editor C/C++ (`src/components/editor/CodeEditor.tsx`) với custom dark theme, phím tắt và cơ chế highlight/lock/markers (đã tạo `CodeEditor.tsx` + CSS decorations `globals.css`)
- [x] Xây dựng Backend Biên dịch Hybrid (`src/lib/compiler/`) hỗ trợ Local `g++` (tự dò C++14/C++17, TLE taskkill Windows) & Online fallback (OnlineCompiler.io / Wandbox) + `.env.example` (đã tạo `types.ts`, `utils.ts`, `localEngine.ts`, `onlineEngine.ts`, `compilerService.ts`, `.env.example`)
- [x] Tạo API route `POST /api/execute` chuẩn hóa chấm điểm AC/WA/TLE/CE/RE và chuẩn hóa output Windows (đã tạo `src/app/api/execute/route.ts`)
- [x] Dựng UI `Test Cases`, `Console` (nhảy dòng lỗi) trong `RightPane` và 3 bài tập mẫu ET2100 trong `src/data/exercises/` + `LeftPane` (đã tạo `ExercisePanel.tsx`, 3 bài tập JSON và nối `IdeShell`, `LeftPane`, `RightPane`)
- [x] Kiểm thử `npx.cmd tsc --noEmit`, 4 kịch bản `/api/execute` (AC/WA/CE/TLE), commit và đồng bộ `PROGRESS.md` + `HANDOFF.md` (Pass: `tsc` 0 lỗi, `eslint` 0 lỗi, 4/4 kịch bản AC/WA/CE/TLE chuẩn `local-g++` C++14 không treo tiến trình)

## Phiên 5: Hệ thống Bài tập Ôm sát 3 cấp & Bộ Test Cases
- [ ] Tạo bộ bài tập Chương 1–3 trong `src/data/exercises/` (đủ 3 cấp Ôm sát + `solutionTrace`)
- [ ] Tạo bộ bài tập Chương 4–7 trong `src/data/exercises/` (đủ 3 cấp Ôm sát + `solutionTrace`)
- [ ] Xây dựng UI tab `Bài tập` và bộ chọn cấp độ Ôm sát (`Điền khuyết` / `Checkpoint` / `Gợi ý mở dần`)
- [ ] Xây dựng trình chấm test case tự động (public & hidden) hiển thị tại tab `Test Cases`
- [ ] Hoàn thiện tab `Lời giải & Visual` phát lại `solutionTrace` kèm giải thích từng bước

## Phiên 6: AI Tutor (`@google/genai`), `localStorage` & Quyền Admin `Laja`
- [ ] Xây dựng API route `/api/tutor` sử dụng `@google/genai` nhận ngữ cảnh bài học, code và lỗi biên dịch
- [ ] Xây dựng giao diện chat trong tab `AI Tutor` (render Markdown + KaTeX + code block)
- [ ] Lưu tiến độ hoàn thành bài, code nháp và cấp độ Ôm sát vào `localStorage`
- [ ] Áp dụng phân quyền Admin `Laja` (mở khóa toàn bộ bài, xem hidden test & lời giải nhanh)

## Phiên 7: Hoàn thiện, Tối ưu & Kiểm thử End-to-End
- [ ] Bổ sung phím tắt IDE (`Ctrl+Enter` Run, chuyển tab nhanh) và rà soát độ phản hồi UI
- [ ] Kiểm thử luồng đầy đủ: chọn bài → điền code → Run/Submit → xem Visual → hỏi AI Tutor
- [ ] Rà soát lỗi TypeScript (`npx.cmd tsc --noEmit`) và build production (`npm.cmd run build`)
- [ ] Chạy `npm.cmd run progress` đạt 100%, cập nhật `docs/HANDOFF.md` hoàn tất dự án

<!-- AUTO_TELEMETRY_START -->
- **Cập nhật lần cuối**: 2026-12-17 19:00:17
- **Commit gần nhất**: 45671bc - feat(session-3b): build dynamic trace generators for all 16 lessons and integrate VisualizerPlayer into IDE (2026-12-17 18:42:37 +0700)
- **Số bài học (`src/data/curriculum/`)**: 16
- **Số bài tập (`src/data/exercises/`)**: 3
<!-- AUTO_TELEMETRY_END -->

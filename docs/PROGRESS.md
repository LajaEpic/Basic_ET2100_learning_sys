<!-- LIVE_STATUS_START -->
- **Phiên hiện tại**: RELEASE READY — Hoàn thành 100% dự án (Phiên 1 → Phiên 7C)
- **Task đang làm dở**: Không có (đã chốt sổ toàn bộ dự án)
- **File đang mở**: `README.md`, `docs/HANDOFF.md`
- **Lỗi/Ngõ cụt cần tránh**:
  - Windows PowerShell chặn `npm.ps1`/`npx.ps1`: luôn dùng `npm.cmd` và `npx.cmd`.
  - File logo gốc ở thư mục root là `LajaOS_logo.webp` (WebP nền trong suốt), bản sao dùng trong web là `public/lajaos-logo.webp`.
  - Máy local cài `g++ 6.3.0 (MinGW.org)` chỉ hỗ trợ tới `-std=c++14` (không dùng cú pháp chỉ có ở C++17 như `if constexpr`, structured bindings khi viết `et2100_viz.h` ở Phiên 5).
- **Tổng tiến độ dự án**: `100%` (43/43 tasks hoàn thành)
- **Tiến độ từng phiên**: Phiên 1: `100%` | Phiên 2: `100%` | Phiên 3: `100%` | Phiên 4: `100%` | Phiên 5: `100%` | Phiên 6: `100%` | Phiên 7: `100%`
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

## Phiên 5: Visual Code Người dùng (5A Backend Trace Engine & 5B UI Đồng bộ Monaco)
- [x] (5A.1) Xây dựng Header C++14 inline `src/lib/viz/et2100VizHeader.ts` (Mức 1 & Mức 2, SFINAE, chống lặp vòng, giới hạn 250 bước) (Đã biên dịch kiểm thử `g++ -std=c++14 -Wall -Wextra` 0 lỗi, 0 cảnh báo)
- [x] (5A.2) Xây dựng bộ tiền xử lý tự động `src/lib/viz/instrumentCpp.ts` (an toàn comment/string, ánh xạ đúng `origLine`) (Tokenizer đầy đủ, scope-aware, bọc `{}` lệnh đơn, nhận diện 6 CTDL ET2100)
- [x] (5A.3) Xây dựng parser `src/lib/viz/traceParser.ts` và tích hợp `enableTrace` + fallback vào `/api/execute` (Hỗ trợ tổng hợp `recursion_tree`, lọc sạch `__LAJA_TRACE__:` khỏi `stderr`, fallback an toàn về code gốc khi CE)
- [x] (5A.4) Kiểm thử toàn diện với `g++` C++14 (Mảng, Đệ quy, Linked List/vòng, Tree, Stack/Queue, Fallback, stdout) & `tsc`/`eslint` (Pass: `tsc` 0 lỗi, `eslint` 0 lỗi, 10/10 kịch bản `/api/execute` thực tế đạt chuẩn `local-g++` C++14)
- [x] (5B.1) Hỗ trợ đa cấu trúc `snapshots[]`, alias `enableVisual`/`traceTruncated` trong API `/api/execute` & nối nút `Toggle Visual` (`localStorage`) trong `RightPane.tsx` (Hoàn tất `snapshots[]`, C++14 `snaps`, `enableVisual`/`traceTruncated` và nút `Toggle Visual` lưu `localStorage` trong `RightPane.tsx`)
- [x] (5B.2) Dựng `src/components/visualizer/UserCodeVisualizer.tsx` (tái sử dụng `VisualizerPlayer` & 6 SVG Renderer, bố cục 2 vùng Mức 1 trái / Mức 2 phải, 3 trạng thái thông báo) (Đã nâng cấp `Level1Inspector`, `VisualizerPlayer` đa cấu trúc & tạo `UserCodeVisualizer.tsx`)
- [x] (5B.3) Đồng bộ 2 chiều highlight dòng đang chạy + mũi tên `glyphMargin` trên Monaco Editor (`CodeEditor.tsx` & `globals.css`) (Đã bật `glyphMargin`, `deltaDecorations` + `.et2100-debug-glyph`, tự xóa highlight khi sửa code / Reset / tắt Visual / đổi bài)
- [x] (5B.4) Kiểm thử `tsc --noEmit`, `eslint`, luồng thực tế trên `dev` server (Mảng/Stack/DSLK/Đệ quy/CE), commit & đồng bộ `PROGRESS.md` (Phiên 5 = 100%) + `HANDOFF.md` (Pass: `tsc` 0 lỗi, `eslint` 0 lỗi, kiểm thử trình duyệt `http://localhost:3001` đạt 100% các luồng Toggle Visual, Mức 1/2, đa cấu trúc & highlight Monaco)

## Phiên 6: Chế độ Ôm sát 3 cấp, Gemini AI Tutor & Hệ thống Lưu trữ độc lập + Admin `Laja`
- [x] (6.1) Cập nhật schema & dữ liệu 3 cấp Ôm sát đầy đủ (Điền khuyết, Chia chặng, 3 nấc Gợi ý) cho 3 bài tập mẫu (`src/data/exercises/`) (Đã nâng cấp `types.ts`, `index.ts` và 3 JSON `basic`/`medium`/`advanced`)
- [x] (6.2) Hoàn thiện Chế độ Ôm sát 3 cấp trong IDE (`CodeEditor.tsx`, `RightPane.tsx`, `ExercisePanel.tsx`): khóa vùng `EDIT`, thanh Chia chặng có kiểm tra chặng, 3 nút gợi ý tuần tự & giữ nháp riêng từng cấp (Đã hoàn thiện khóa vùng `EDIT_START/END`, thanh Chia chặng có kiểm tra chặng qua `/api/execute`, 3 nấc gợi ý tuần tự & huy hiệu tiến độ)
- [x] (6.3) Xây dựng API streaming `/api/ai-tutor` (`@google/genai`, fallback an toàn khi thiếu key) & UI `AiTutorPane.tsx` (Markdown + KaTeX, chip ngữ cảnh IDE, 4 nút thao tác nhanh) (Đã tạo `/api/ai-tutor`, `AiTutorPane.tsx` & nối vào `LeftPane.tsx`)
- [x] (6.4) Xây dựng `progressStore.ts` + React Context (`localStorage` độc lập, Export/Import JSON, đánh dấu hoàn thành lý thuyết/bài tập, lưu nháp theo bài & cấp Ôm sát) (Đã tạo `src/lib/storage/progressState.ts` và `src/lib/storage/progressStore.ts`)
- [x] (6.5) Xây dựng đồng bộ Admin mã `Laja` (`/api/admin-sync`, `adminAdapter.ts` 2 chế độ Local file / GitHub Gist, `AdminModal.tsx`, `TopBar.tsx` badge + sync status + `.env.example`) (Đã tạo `adminAdapter.ts`, `/api/admin-sync`, cập nhật `AdminModal`, `TopBar`, `Sidebar`, `TheoryViewer`, `IdeShell` & `.env.example`)
- [x] (6.6) Kiểm thử `tsc --noEmit`, API `/api/admin-sync` & `/api/ai-tutor`, `npm.cmd run dev`, commit & đồng bộ `PROGRESS.md` + `HANDOFF.md` (Pass: `tsc` 0 lỗi, `eslint` 0 lỗi, `/` 200, `/api/admin-sync` 401/200 + `data/admin-state.json`, `/api/ai-tutor` 200 fallback an toàn)

## Phiên 7: Ngân hàng bài tập ET2100 đầy đủ, Hoàn thiện & Deploy
- [x] (7.1) Xây dựng bộ bài tập Chương 1–7 đầy đủ trong `src/data/exercises/` (đủ 3 cấp Ôm sát + `solutionTrace`) (Đã tạo 21 bài qua 7 file `ch1`–`ch7`, gắn `solutionVisual`, nối UI `ExercisePanel` & `LeftPane`, `tsc`/`eslint` 0 lỗi)
- [x] (7.2) Bổ sung phím tắt IDE (`Ctrl+Enter` Run, chuyển tab nhanh) và rà soát độ phản hồi UI (Đã chốt `gemini-3.5-flash-lite`, phím tắt `Ctrl+Enter`/`Ctrl+Shift+Enter`/`Alt+1..4`/`Alt+B`/`Esc`, rà soát Flat Dark Mode & `tsc` 0 lỗi)
- [x] (7.3) Kiểm thử luồng đầy đủ: chọn bài → điền code → Run/Submit → xem Visual → hỏi AI Tutor (Pass: `verify:exercises` đạt 21/21 bài & 127/127 tests AC + L1/L2/L3 + Visual; production E2E `/` 200, `/api/execute` AC + 6 traceSteps, `/api/admin-sync` 401/200, `/api/ai-tutor` 200)
- [x] (7.4) Rà soát `npx.cmd tsc --noEmit`, build production (`npm.cmd run build`), Deploy & chạy `npm.cmd run progress` đạt 100% (`tsc` 0 lỗi, `eslint` 0 lỗi, `next build` thành công 100%, đã viết `README.md` hướng dẫn Local & Vercel/Gist)

<!-- AUTO_TELEMETRY_START -->
- **Cập nhật lần cuối**: 2026-12-17 21:20:22
- **Commit gần nhất**: d6c9bab - feat(session-7.1): 21 ET2100 exercises (Ch1-7) & Exercise/Solution Visual UI (2026-12-17 21:11:51 +0700)
- **Số bài học (`src/data/curriculum/`)**: 16
- **Số bài tập (`src/data/exercises/`)**: 21
<!-- AUTO_TELEMETRY_END -->

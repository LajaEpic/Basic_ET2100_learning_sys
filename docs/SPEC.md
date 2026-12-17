# SPEC — Web Học Cấu trúc dữ liệu & Giải thuật (ET2100 - HUST)

## 1. Tổng quan & Mục tiêu
Xây dựng nền tảng học lập trình C/C++ tương tác chuyên biệt cho học phần **ET2100 — Cấu trúc dữ liệu & Giải thuật (HUST)** theo phong cách **IDE phẳng chuẩn VS Code / LeetCode Dark Mode** (`#0D1117`, `#161B22`, `#1E1E1E`, viền `1px` `#30363D`, bo góc tối giản `0px–4px`).

## 2. Tech Stack
- **Framework**: Next.js (App Router, TypeScript, `src/` directory)
- **Styling & UI**: Tailwind CSS v4, `react-resizable-panels`, `lucide-react`, `framer-motion`
- **Code Editor**: `@monaco-editor/react` (C/C++, theme `vs-dark`)
- **Học thuật & Công thức**: `react-markdown`, `remark-gfm`, `remark-math`, `rehype-katex`, `katex`
- **AI Tutor**: `@google/genai` (Gemini API, hỗ trợ hỏi đáp bám sát bài học và code hiện tại)
- **Branding**: Logo `public/lajaos-logo.webp` (sao chép từ `LajaOS_logo.webp`) + nhãn `powered by LajaOS`

## 3. Lộ trình kiến trúc 7 Phiên
1. **Phiên 1 — Nền tảng dự án & Khung IDE**: `GEMINI.md`, 3 project skills, `docs/` + `scripts/sync-progress.mjs`, Next.js setup, khung IDE kéo thả 2 tầng, branding LajaOS, modal Admin, Git & post-commit hook.
2. **Phiên 2 — Trích xuất Giáo trình ET2100**: Áp dụng `et2100-curriculum-extractor` chuyển 9 PDF trong `Sources_gốc/` thành JSON bài học trong `src/data/curriculum/` (7 chương) và bộ render Lý thuyết KaTeX/Markdown.
3. **Phiên 3 — Engine Trực quan hóa `ExecutionTrace`**: Implement `ExecutionTrace` (Mức 1: `lineNumber`, `variables`, `callStack`; Mức 2: `array`, `linked_list`, `stack`, `queue`, `tree`, `graph`) kèm trình phát Step-by-Step Player.
4. **Phiên 4 — Hybrid C/C++ Compiler & Instrumentation**: API `/api/compile` ưu tiên `g++` local (nếu môi trường khả dụng) và tự động fallback sang OnlineCompiler.io / Wandbox; chèn header `et2100_viz.h` khi bật chế độ Visual.
5. **Phiên 5 — Hệ thống Bài tập Ôm sát 3 cấp**: Áp dụng `guided-exercise-author` tạo bộ bài tập C/C++ trong `src/data/exercises/`, hỗ trợ Điền khuyết (`level1`), Checkpoint (`level2`), Gợi ý mở dần (`level3`), chấm test public/hidden.
6. **Phiên 6 — AI Tutor & Lưu trữ Tiến độ**: Tích hợp `@google/genai` (AI Tutor theo ngữ cảnh code + lỗi biên dịch), lưu tiến độ học tập bằng `localStorage`, mở khóa tính năng/nội dung Admin bằng mã `Laja`.
7. **Phiên 7 — Hoàn thiện, Tối ưu & Kiểm thử End-to-End**: Responsive/phím tắt IDE, kiểm thử toàn bộ luồng Biên dịch + Visual + AI Tutor, rà soát TypeScript/Build production.

## 4. Schema dữ liệu cốt lõi
- `src/data/curriculum/*.json`: Bài học ET2100 (`id, chapter, title, concepts, notations, usage, mechanismSteps, lifecycle, properties, complexityTable, missingFundamentalsAdded, visualConfig, originalExercises`).
- `src/data/exercises/*.json`: Bài tập thực hành (`id, lessonId, difficulty, scaffolding, publicTestCases, hiddenTestCases, solutionCode, solutionTrace`).
- `ExecutionTrace`: Luồng JSON NDJSON chuẩn `cpp-viz-instrumentor` cho cả `solutionTrace` và `userTrace`.

## 5. Cơ chế Biên dịch Hybrid & Trạng thái Admin
- **Biên dịch Hybrid (`/api/compile`)**:
  1. Thử thực thi `g++` local (có timeout an toàn). Nếu lỗi môi trường (ví dụ trên Windows hiện tại `g++.exe` gặp lỗi `Illegal System DLL Relocation`) hoặc không có `g++`, tự động chuyển sang compiler cloud (Wandbox / OnlineCompiler.io).
  2. Chế độ thường chỉ biên dịch & chạy `stdin`/`stdout`; chế độ `Visual` đính kèm `et2100_viz.h` để trích xuất `ExecutionTrace`.
- **Lưu trữ & Admin (`Laja`)**:
  - Tiến độ làm bài, code nháp và cấu hình giao diện lưu tại `localStorage`.
  - Nhập đúng mã `Laja` tại modal Admin để mở khóa toàn bộ chương/bài tập, xem đáp án & hidden test cases, và truy cập công cụ debug.

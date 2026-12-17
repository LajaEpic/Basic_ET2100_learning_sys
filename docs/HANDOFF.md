# HANDOFF — Bàn giao Phiên

- **Phiên vừa xong**: Phiên 6 (Chế độ Ôm sát 3 cấp, Gemini AI Tutor & Hệ thống Lưu trữ độc lập + Admin `Laja`) — **100% hoàn tất (6/6 tasks)**
- **Phiên tiếp theo**: Phiên 7 — Ngân hàng bài tập ET2100 đầy đủ (Chương 1–7), Hoàn thiện phím tắt/E2E & Deploy
- **Cấu trúc Bài tập 3 cấp Ôm sát & API mới ở Phiên 6**:
  - **Schema bài tập (`src/data/exercises/types.ts`, `index.ts`)**:
    - Dùng `getRecommendedScaffolding(difficulty)` (`basic`→Cấp 1, `medium`→Cấp 2, `advanced`→Cấp 3); UI giữ nháp riêng cho từng cặp `(exerciseId, scaffolding)`.
    - **Cấp 1 (`level1_fill_blank`)**: dùng `// [EDIT_START]` ... `// [EDIT_END]`; [`CodeEditor.tsx`](src/components/editor/CodeEditor.tsx) khóa vùng ngoài, highlight vùng điền và hỗ trợ `Khôi phục khung mẫu`.
    - **Cấp 2 (`level2_checkpoints`)**: chuẩn hóa qua `normalizeCheckpoints()` thành `ExerciseCheckpoint` (`id`, `title`, `description`, `requiredPatterns?`, `patternHint?`, `testCase?`); kiểm tra chặng qua [`RightPane.tsx`](src/components/ide/RightPane.tsx) + `/api/execute`.
    - **Cấp 3 (`level3_progressive_hints`)**: chuẩn hóa qua `normalizeProgressiveHints()` thành 3 nấc `ExerciseProgressiveHint` (`tier: 1|2|3`, `label`, `content` Markdown+KaTeX).
  - **AI Tutor (`src/app/api/ai-tutor/route.ts`, [`AiTutorPane.tsx`](src/components/ide/AiTutorPane.tsx))**:
    - Dùng `@google/genai` streaming (`GEMINI_API_KEY`, `GEMINI_MODEL`), đính kèm ngữ cảnh bài học, đề bài, code C++ và lỗi gần nhất; fallback HTTP 200 an toàn khi thiếu/lỗi key.
  - **Lưu trữ & Đồng bộ Admin `Laja` (`src/lib/storage/`)**:
    - [`progressStore.ts`](src/lib/storage/progressStore.ts) (`ProgressProvider`, `useProgress`) + [`progressState.ts`](src/lib/storage/progressState.ts): người dùng thường lưu `localStorage` (`et2100_user_progress_v1`) kèm Export/Import JSON.
    - [`adminAdapter.ts`](src/lib/storage/adminAdapter.ts) + `/api/admin-sync`: xác thực header `x-admin-code` (`ADMIN_ACCESS_CODE || 'Laja'`), tự chọn `GitHub Gist API` (nếu có `ADMIN_GIST_ID` & `ADMIN_GITHUB_TOKEN`) hoặc file local `data/admin-state.json` với debounce ~1.5s, không ghi đè `localStorage` người dùng thường.
- **Trạng thái kiểm thử Phiên 6**:
  - `npx.cmd tsc --noEmit`: 0 lỗi; `npx.cmd eslint src`: 0 lỗi (1 warning có sẵn ở `TopBar.tsx`).
  - `npm.cmd run dev` (cổng 3006): `GET /` 200; `/api/admin-sync` sai mã 401, mã `Laja` 200 (ghi/đọc khớp `data/admin-state.json`); `/api/ai-tutor` 200 fallback sạch.
- **Lưu ý cho Phiên 7**:
  - Khi thêm ngân hàng bài tập Chương 1–7 vào `src/data/exercises/`, giữ đúng chuẩn `ExerciseCheckpoint`, `ExerciseProgressiveHint`, marker `// [EDIT_START]`...`// [EDIT_END]` và đăng ký vào `EXERCISES` trong `src/data/exercises/index.ts`.

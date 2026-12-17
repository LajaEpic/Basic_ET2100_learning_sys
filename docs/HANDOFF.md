# HANDOFF — Bàn giao Phiên

- **Phiên vừa xong**: Phiên 2A — Trích xuất Giáo trình ET2100 từ `Sources_gốc/` (`3/5 tasks` Phiên 2)
- **Phiên tiếp theo**: Phiên 2B — Render tab `Lý thuyết` (Markdown + KaTeX) & nối dữ liệu vào Sidebar/Breadcrumb
- **Dữ liệu đã trích xuất (100% bám sát 9 PDF trong `Sources_gốc/`)**:
  - **7 Chương / 16 bài học JSON** trong `src/data/curriculum/` (`ch1-*` → `ch7-*`, mỗi bài đủ `concepts`, `notations`, `usage`, `mechanismSteps`, `lifecycle` C/C++ 4 pha, `properties`, `complexityTable`, `missingFundamentalsAdded`, `visualConfig`, `starterCode`, `originalExercises`).
  - **44 đề bài tập gốc** gom tại [`src/data/raw-exercises-from-sources.json`](src/data/raw-exercises-from-sources.json) (phục vụ Phiên 5 & Phiên 7).
  - Đã xóa sạch script tạm & `tmp_extracted/`; giữ `tmp_extracted/` trong `.gitignore`.
- **Điểm nối UI cho Phiên 2B**:
  - File export chính: [`src/data/curriculum/index.ts`](src/data/curriculum/index.ts)
    - `CURRICULUM_CHAPTERS: CurriculumChapter[]`
    - `ALL_LESSONS: CurriculumLesson[]`
    - `getLessonById(id: string): CurriculumLesson | undefined`
    - `getChapterByLessonId(lessonId: string): CurriculumChapter | undefined`
  - Types chuẩn tại [`src/data/curriculum/types.ts`](src/data/curriculum/types.ts): `CurriculumChapter`, `CurriculumLesson`, `LessonConcept`, `LessonNotation`, `LessonUsage`, `LessonLifecycle`, `LifecycleCodeBlock`, `ComplexityRow`, `MissingFundamental`, `VisualConfig`, `StructureType`, `OriginalExercise`, `RawExercisesCatalog`.
- **Trạng thái kiểm thử Phiên 2A**:
  - `npx.cmd tsc --noEmit`: Pass (0 lỗi).
  - Kiểm định JSON schema 16 bài học + 44 bài tập gốc: Pass (0 lỗi, 0 ký tự điều khiển LaTeX hỏng).
- **Việc cần làm ngay ở Phiên 2B**:
  1. Xây dựng component render tab `Lý thuyết` (`react-markdown` + `remark-gfm` + `remark-math` + `rehype-katex` + `katex/dist/katex.min.css`), hiển thị đầy đủ các mục của `CurriculumLesson` (kèm code lifecycle C++ & bảng Big-O).
  2. Nối `CURRICULUM_CHAPTERS` từ `src/data/curriculum/index.ts` vào `IdeShell.tsx`, `Sidebar.tsx`, `LeftPane.tsx`, `TopBar.tsx` (giữ `starterCode` làm code khởi tạo khi chọn bài).
- **Lưu ý môi trường**: Windows PowerShell luôn dùng `npm.cmd` / `npx.cmd`; không sửa `Sources_gốc/`.

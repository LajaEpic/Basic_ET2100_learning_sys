# HANDOFF — Bàn giao Phiên

- **Phiên vừa xong**: Phiên 2B — Render tab `Lý thuyết` (Markdown + KaTeX) & nối dữ liệu `src/data/curriculum/` vào IDE (`5/5 tasks` Phiên 2, đạt `100%`)
- **Phiên tiếp theo**: Phiên 3 — Engine Trực quan hóa `ExecutionTrace` (Mức 1 & Mức 2)
- **Các thay đổi chính Phiên 2B**:
  - Tạo [`src/components/ide/TheoryViewer.tsx`](src/components/ide/TheoryViewer.tsx): render đầy đủ 9 phần bài học (Khái niệm, Ký hiệu, Mục đích, Cơ chế từng bước kèm nút placeholder `"Xem Visual minh họa"`, Vòng đời C/C++ 4 pha, Tính chất, Kiến thức nền bổ sung, Bảng độ phức tạp Big-O, Bài tập gốc) bằng `react-markdown`, `remark-gfm`, `remark-math`, `rehype-katex`; khối code C/C++ có nút `Copy` và `Nạp vào Editor`.
  - Tinh chỉnh KaTeX Dark Mode trong [`src/app/globals.css`](src/app/globals.css).
  - Nối `CURRICULUM_CHAPTERS` (7 chương / 16 bài) vào [`src/components/ide/Sidebar.tsx`](src/components/ide/Sidebar.tsx) (đóng/mở chương, tìm nhanh có dấu/không dấu, highlight bài chọn), [`src/components/ide/TopBar.tsx`](src/components/ide/TopBar.tsx) (Breadcrumb Chương > Bài), [`src/components/ide/LeftPane.tsx`](src/components/ide/LeftPane.tsx), [`src/components/ide/RightPane.tsx`](src/components/ide/RightPane.tsx) và [`src/components/ide/IdeShell.tsx`](src/components/ide/IdeShell.tsx) (tự động nạp `starterCode` khi đổi bài).
- **Trạng thái kiểm thử Phiên 2B**:
  - `npx.cmd tsc --noEmit`: Pass (0 lỗi).
  - `npx.cmd eslint src`: Pass (0 lỗi, 1 cảnh báo `<img>` có sẵn tại `TopBar.tsx`).
  - `npm.cmd run dev`: `GET /` HTTP 200, render KaTeX + Lý thuyết + Sidebar/Breadcrumb sạch, stderr rỗng.
  - `npm.cmd run build`: Pass (static prerender `/` thành công).
- **Điểm nối cho Phiên 3 (Visual Engine)**:
  - Nút `"Xem Visual minh họa"` trong `TheoryViewer.tsx` hiện chuyển sang tab `Lời giải & Visual` (`solution_viz`) trong `LeftPane.tsx`; `RightPane.tsx` có tab `Visual Code của tôi` (`my_visual`), cả hai đều đọc `lesson.visualConfig.structureType` và `lesson.visualConfig.defaultInput`.
- **Lưu ý môi trường**: Windows PowerShell luôn dùng `npm.cmd` / `npx.cmd`; không sửa `Sources_gốc/`.

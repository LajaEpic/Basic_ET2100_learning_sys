# HANDOFF — Bàn giao Phiên

- **Phiên vừa xong**: Phiên 1 — Nền tảng, Quy chuẩn, Docs & Khung IDE LajaOS (`100%`)
- **Phiên tiếp theo**: Phiên 2 — Trích xuất Giáo trình ET2100 từ `Sources_gốc/`
- **Trạng thái kiểm thử Phiên 1**:
  - `npx.cmd tsc --noEmit`: Pass (0 lỗi).
  - `npm.cmd run dev` + probe `http://localhost:3000`: Pass (`HTTP 200`, render đủ khung IDE & `/lajaos-logo.webp`).
  - `npm.cmd run progress`: Đã đồng bộ `docs/PROGRESS.md`.
- **Các lưu ý bắt buộc cho Phiên 2**:
  1. Đọc `docs/PROGRESS.md`, `docs/HANDOFF.md` và `.agents/skills/et2100-curriculum-extractor/SKILL.md` trước khi làm.
  2. **Read-only `Sources_gốc/`**: Tuyệt đối không sửa, xóa hoặc di chuyển 9 file PDF trong `Sources_gốc/` (đã ignore trong `.gitignore`).
  3. **Windows PowerShell**: Luôn dùng `npm.cmd` và `npx.cmd` thay cho `npm`/`npx`.
  4. **Logo gốc**: `LajaOS_logo.webp` ở root giữ nguyên; web dùng bản sao `public/lajaos-logo.webp` kèm chữ `powered by LajaOS`.
  5. **Compiler lưu ý (cho Phiên 4)**: `g++.exe` local trên máy gặp `{Illegal System DLL Relocation}` — cần ưu tiên cloud fallback (Wandbox/OnlineCompiler.io).
- **Việc cần làm ngay ở Phiên 2**:
  - Trích xuất 9 PDF (`W1`, `W2`, `W3`, `W5`, `W7`, `W8-9`, `W12`, `W13`, `W15`) thành JSON trong `src/data/curriculum/`.
  - Render tab `Lý thuyết` bằng `react-markdown` + `remark-gfm` + `remark-math` + `rehype-katex` và nối vào Sidebar/TopBar.

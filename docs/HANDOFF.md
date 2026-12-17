# HANDOFF — Bàn giao Phiên

- **Trạng thái dự án**: **RELEASE READY** (Hoàn thành **100%**, `43/43` tasks từ Phiên 1 → Phiên 7C)
- **Phiên vừa xong**: Phiên 7C (Chặng hoàn thiện cuối cùng) — **Hoàn tất**
- **Tổng hợp kết quả Phiên 7C**:
  - **AI Tutor mặc định**: Đã chốt fallback `gemini-3.5-flash-lite` tại [`route.ts`](src/app/api/ai-tutor/route.ts) và [`.env.example`](.env.example) (đã kiểm tra không còn chuỗi `gemini-2.5`).
  - **Phím tắt IDE & UI**: Bổ sung `Ctrl+Enter` (`Run`), `Ctrl+Shift+Enter` (`Submit`) toàn cục ngoài Monaco, `Alt+1..4` chuyển 4 tab trái ([`LeftPane.tsx`](src/components/ide/LeftPane.tsx)), `Alt+B` đóng/mở Sidebar ([`IdeShell.tsx`](src/components/ide/IdeShell.tsx)), `Esc` đóng [`AdminModal.tsx`](src/components/ide/AdminModal.tsx). Giữ chuẩn Flat Dark Mode `#0D1117`/`#161B22` và logo `public/lajaos-logo.webp` (`powered by LajaOS`).
  - **Kiểm thử 100% ngân hàng bài tập (`npm.cmd run verify:exercises`)**: Tạo [`scripts/verify-exercises.mjs`](scripts/verify-exercises.mjs) — xác nhận **21/21 bài tập** (127/127 test cases `solutionCode`, toàn bộ test Cấp 1 điền khuyết, 3 cấp Ôm sát, `solutionVisual.buildTrace()`) đạt **100% AC** trên MinGW GCC 6.3.0 (`-std=c++14`).
  - **Build & E2E Production**: `npx.cmd tsc --noEmit` (0 lỗi), `npx.cmd eslint src` (0 lỗi), `npm.cmd run build` (Next.js 15 production build sạch 100%), kiểm thử server `next start`: `GET /` 200, `/api/execute` AC + Visual trace, `/api/admin-sync` 401/200 (`Laja`), `/api/ai-tutor` 200.
  - **Tài liệu triển khai**: Đã viết [`README.md`](README.md) hướng dẫn chạy Local và Deploy lên Vercel kèm đồng bộ Admin `Laja` qua Secret GitHub Gist (`ADMIN_GIST_ID`, `ADMIN_GITHUB_TOKEN`).
- **Lưu ý vận hành**:
  - Tuyệt đối không sửa `Sources_gốc/` (Read-only).
  - Trên máy local dùng `npm.cmd` / `npx.cmd` khi chạy bằng Windows PowerShell.
  - Khi deploy Vercel, đặt `COMPILER_MODE=online` và tùy chọn thêm `ADMIN_GIST_ID` + `ADMIN_GITHUB_TOKEN`.

# ET2100 (HUST) — Always-on Project Rules

## 1. Tài nguyên gốc & Hình ảnh (Bắt buộc)
- **Read-only `Sources_gốc/`**: Tuyệt đối KHÔNG sửa, xóa, đổi tên hay di chuyển bất kỳ file nào trong `Sources_gốc/`.
- **Không tự tạo ảnh**: KHÔNG dùng tool sinh ảnh hay tạo ảnh mới. Chỉ dùng logo có sẵn tại `public/lajaos-logo.webp` (bản sao từ `LajaOS_logo.webp`) kèm dòng chữ `powered by LajaOS`.

## 2. Quy chuẩn UI & Ngôn ngữ
- **Flat Dark Mode**: Chuẩn VS Code / LeetCode (`#0D1117` nền chính, `#161B22` panel/sidebar, `#1E1E1E` editor). Chia pane bằng viền mảnh `1px` (`#30363D`), bo góc tối giản `0px–4px`, KHÔNG lạm dụng card vuông bo góc hay shadow nặng.
- **Ngôn ngữ**: Giao diện Tiếng Việt học thuật rõ ràng; ngôn ngữ thực hành lập trình là **C/C++**.
- **Mã Admin cố định**: `Laja` (lưu trạng thái mở khóa phía client qua `localStorage`).
- **Windows Shell**: Luôn dùng `npm.cmd` và `npx.cmd` thay cho `npm`/`npx` khi chạy lệnh PowerShell.

## 3. Luật Auto-Progress liên tục (Bắt buộc)
1. **Đầu phiên mới**: Đọc ngay `docs/PROGRESS.md` và `docs/HANDOFF.md` trước khi sửa bất kỳ dòng code nào.
2. **Trước khi bắt đầu 1 task con**: Chỉ dùng sửa cục bộ (1–3 dòng, KHÔNG viết lại cả file) để đổi `[ ]` → `[/]` và cập nhật `LIVE_STATUS` đầu `docs/PROGRESS.md`.
3. **Ngay khi xong 1 task con**: Đổi `[/]` → `[x]` kèm ghi chú file/kết quả ngắn gọn trên cùng 1 dòng.
4. **Phát sinh vấn đề**: Nếu gặp bug, thiếu kiến thức từ `Sources_gốc/` hoặc cần tách bước, tự chèn `- [ ] (Phát sinh) ...` vào đúng phiên trong `docs/PROGRESS.md`.
5. **Cuối phiên**: Chạy `npm.cmd run progress` để đồng bộ `%` và telemetry, rồi cập nhật `docs/HANDOFF.md` (< 40 dòng).

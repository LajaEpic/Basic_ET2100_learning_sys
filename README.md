# ET2100 Learning IDE · powered by LajaOS

Môi trường học tập và thực hành lập trình **C/C++** tương tác dành riêng cho học phần **ET2100 — Cấu trúc dữ liệu & Giải thuật** (Đại học Bách khoa Hà Nội — HUST), thiết kế theo giao diện IDE Dark Mode phẳng chuẩn VS Code / LeetCode.

## 1. Tính năng chính

- **Giáo trình ET2100 chuẩn hóa (7 Chương · 16 Bài học):** Render trực tiếp Markdown, bảng độ phức tạp và công thức toán học KaTeX kèm mô phỏng trực quan tương tác cho từng bài học.
- **Ngân hàng 21 bài tập thực hành C/C++:** Mỗi chương gồm 3 mức độ (*Cơ bản*, *Trung bình*, *Nâng cao*), đầy đủ test public + test hidden (mặc định ẩn khi chưa mở khóa Admin), lời giải chuẩn tương thích **C++14 (GCC 6.3.0+)** và phân tích Big-O.
- **Chế độ Ôm sát 3 cấp (Scaffolding):**
  - **Cấp 1 — Điền khuyết:** Khóa khung code bên ngoài cặp `// [EDIT_START]` … `// [EDIT_END]`, chỉ cho phép điền vào các chỗ trống trọng tâm.
  - **Cấp 2 — Chia chặng:** Hướng dẫn hoàn thiện từng chặng thuật toán và kiểm tra logic/test ngay trên từng chặng.
  - **Cấp 3 — Gợi ý mở dần:** Code tự do hoàn toàn kèm 3 nấc gợi ý mở tuần tự (*Ý tưởng → Mã giả → Cú pháp C++*).
- **Trực quan hóa thuật toán `ExecutionTrace` (Mức 1 & Mức 2):**
  - Theo dõi **Biến cục bộ & Call Stack** (Mức 1) song song với **6 bộ render SVG** (*Mảng, Danh sách liên kết, Ngăn xếp/Hàng đợi, Cây đệ quy, Cây nhị phân/BST/AVL, Đồ thị*) ở Mức 2.
  - **Visual Code của tôi:** Tự động gắn vết (`instrumentation`) vào mã nguồn C++ người dùng khi bấm `Run` (có nút `Toggle Visual: ON/OFF`), đồng bộ highlight dòng đang thực thi trên Monaco Editor.
- **Biên dịch & Chấm bài Hybrid:** Tự động dùng `g++` cục bộ (tự dò `-std=c++14` / `-std=c++17`, chống lặp vô hạn TLE) hoặc chuyển sang API online (*OnlineCompiler.io* / *Wandbox*) khi deploy web.
- **Gia sư AI (Gemini):** Đọc tự động ngữ cảnh bài học, đề bài, mã nguồn trong Editor và lỗi biên dịch gần nhất để gợi ý từng bước chuẩn C++14.
- **Lưu trữ độc lập & Chế độ Admin (`Laja`):** Người học thường lưu tiến độ độc lập trên `localStorage` kèm nút `Export JSON` / `Import JSON`. Đăng nhập Admin với mã `Laja` để mở khóa hidden test và đồng bộ tiến độ riêng lên file cục bộ hoặc GitHub Gist.
- **Phím tắt IDE:** `Ctrl+Enter` (`Run`), `Ctrl+Shift+Enter` (`Submit`), `Alt+1..4` (chuyển 4 tab trái), `Alt+B` (đóng/mở Sidebar), `Esc` (đóng modal).

---

## 2. Hướng dẫn chạy trên máy cá nhân (Local)

### Yêu cầu môi trường
- **Node.js** `>= 18` (khuyến nghị Node 20/22 LTS).
- **Trình biên dịch `g++`** (MinGW-w64 / MinGW GCC 6.3+ hoặc GCC/Clang trên macOS/Linux) đã thêm vào `PATH`. *(Nếu máy chưa cài `g++`, chế độ `COMPILER_MODE=auto` sẽ tự động chuyển sang biên dịch qua API online).*

### Các bước cài đặt & chạy

1. **Cài đặt thư viện:**
   ```bash
   npm install
   ```

2. **Tạo file biến môi trường `.env.local`** từ `.env.example`:
   ```env
   COMPILER_MODE=auto
   ONLINECOMPILER_API_KEY=

   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-3.5-flash-lite

   ADMIN_ACCESS_CODE=Laja
   ADMIN_GIST_ID=
   ADMIN_GITHUB_TOKEN=
   ```
   *(Nếu chưa điền `GEMINI_API_KEY`, các tính năng IDE và chấm bài C++ vẫn hoạt động bình thường; tab AI Tutor sẽ hiển thị thông báo hướng dẫn cấu hình key.)*

3. **Khởi chạy máy chủ phát triển (Dev):**
   ```bash
   npm run dev
   ```
   Mở trình duyệt tại `http://localhost:3000`.

4. **Các lệnh kiểm tra chất lượng (tùy chọn):**
   ```bash
   # Kiểm thử biên dịch & chấm tự động 100% (21/21) bài tập
   npm run verify:exercises

   # Kiểm tra TypeScript & Build production
   npx tsc --noEmit
   npm run build
   ```
   *(Trên Windows PowerShell, dùng `npm.cmd` và `npx.cmd` nếu PowerShell chặn thực thi script `.ps1`.)*

---

## 3. Hướng dẫn Deploy lên Vercel cho bạn bè cùng học

Vì Vercel chạy trong môi trường Serverless không có `g++` cục bộ và không ghi được file tĩnh lâu dài lên ổ đĩa (`data/admin-state.json`), hãy cấu hình biến môi trường như sau:

### Bước 1: Tạo GitHub Gist để đồng bộ tiến độ riêng của Admin `Laja` (tùy chọn nhưng khuyến nghị)
Khi deploy cho nhiều bạn bè cùng học, mỗi bạn sẽ lưu tiến độ riêng trên trình duyệt (`localStorage`) của máy mình. Riêng tài khoản Admin `Laja` có thể đồng bộ tiến độ xuyên suốt mọi thiết bị qua **Secret GitHub Gist**:

1. Truy cập [https://gist.github.com/](https://gist.github.com/), đăng nhập GitHub.
2. Tạo một **Secret Gist** mới:
   - Tên file: `et2100-admin-state.json`
   - Nội dung ban đầu: `{}`
   - Bấm **Create secret gist**.
3. Sao chép chuỗi ID ở cuối URL của Gist vừa tạo (ví dụ `https://gist.github.com/<user>/<ADMIN_GIST_ID>`) để dùng làm `ADMIN_GIST_ID`.
4. Vào **GitHub Settings → Developer settings → Personal access tokens → Tokens (classic)** (hoặc Fine-grained token có quyền **Gists: Read and write**), tạo token chỉ tick quyền **`gist`** và lưu lại làm `ADMIN_GITHUB_TOKEN`.

### Bước 2: Deploy & Cấu hình Environment Variables trên Vercel
1. Đẩy mã nguồn lên GitHub Repository (lưu ý `.env.local` và `data/admin-state.json` đã được bỏ qua trong `.gitignore`).
2. Vào [https://vercel.com/](https://vercel.com/) → **Add New Project** → chọn repository và bấm **Deploy**.
3. Trong mục **Settings → Environment Variables** của project trên Vercel, thêm các biến sau rồi **Redeploy**:

| Biến môi trường | Giá trị khuyến nghị | Ghi chú |
| --- | --- | --- |
| `COMPILER_MODE` | `online` | Bắt buộc dùng trình biên dịch trực tuyến trên Vercel |
| `ONLINECOMPILER_API_KEY` | *(tùy chọn)* | API key OnlineCompiler.io; nếu bỏ trống hệ thống tự fallback sang **Wandbox API** miễn phí |
| `GEMINI_API_KEY` | `<your_gemini_key>` | Khóa Gemini API cho AI Tutor |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Model mặc định của AI Tutor |
| `ADMIN_ACCESS_CODE` | `Laja` | Mã mở khóa chế độ Admin (đồng bộ riêng & xem hidden test) |
| `ADMIN_GIST_ID` | `<gist_id_của_bạn>` | ID của Secret Gist vừa tạo ở Bước 1 |
| `ADMIN_GITHUB_TOKEN` | `<github_pat_quyền_gist>` | Personal Access Token quyền `gist` |

# HANDOFF — Bàn giao Phiên

- **Phiên vừa xong**: Phiên 4 — Monaco Editor C/C++, Backend Biên dịch Hybrid & Hệ thống Chấm Test Case (`Phiên 4: 100%`)
- **Phiên tiếp theo**: Phiên 5 — Visual Code người dùng (`et2100_viz.h`), Bộ bài tập đầy đủ & `solutionTrace`
- **Editor C/C++ ([`CodeEditor.tsx`](src/components/editor/CodeEditor.tsx))**:
  - Theme `"et2100-dark"` (`#0D1117` / `#161B22`), phím tắt `Ctrl+Enter` (`onRun`) & `Ctrl+Shift+Enter` (`onSubmit`).
  - Props sẵn sàng cho Phiên 5 & 6: `highlightedLine?: number | null`, `lockedRanges?: LockedRange[]`, `enforceEditMarkers?: boolean` (khóa ngoài `// [EDIT_START]`..`// [EDIT_END]`), `diagnostics?: EditorDiagnostic[]` (`setModelMarkers`), và ref `jumpToLine(line, column)`.
- **Backend Biên dịch Hybrid (`src/lib/compiler/` & [`route.ts`](src/app/api/execute/route.ts))**:
  - `POST /api/execute` nhận `{ code, testCases?, customInput?, timeoutMs? }` → trả `{ status: 'AC'|'WA'|'TLE'|'CE'|'RE', engineUsed: 'local-g++'|'onlinecompiler'|'wandbox', cppStandard, compileError?, errorLine?, diagnostics?, score, maxScore, totalRuntimeMs, results, stdout?, stderr?, fallbackNotice? }`.
  - `COMPILER_MODE` (`auto` | `local` | `online`, cấu hình mẫu trong [`.env.example`](.env.example)): Local `g++` tự dò version (`< 7` dùng `-std=c++14`, `>= 7` dùng `-std=c++17`), TLE 2000ms diệt cây tiến trình qua `taskkill /pid <pid> /T /F`; Online ưu tiên `OnlineCompiler.io` (khi có `ONLINECOMPILER_API_KEY`) và tự fallback sang `Wandbox`.
  - Chuẩn hóa output (`\r\n` → `\n`, trim cuối dòng và dòng trống cuối) trong [`utils.ts`](src/lib/compiler/utils.ts).
- **UI & Dữ liệu kiểm thử**:
  - [`RightPane.tsx`](src/components/ide/RightPane.tsx): Tab `Test Cases` (Custom Input, điểm số, ẩn chi tiết hidden test khi chưa Admin `Laja`, nhãn engine) & Tab `Console` (nút nhảy tới dòng lỗi).
  - [`ExercisePanel.tsx`](src/components/ide/ExercisePanel.tsx) & `src/data/exercises/`: 3 bài mẫu (`ex-ch2-array-even.json`, `ex-ch2-linked-list-sum.json`, `ex-ch3-recursion-fibo.json`).
- **Trạng thái kiểm thử Phiên 4**:
  - `npx.cmd tsc --noEmit` & `npx.cmd eslint src`: 0 lỗi.
  - Đã kiểm thử thực tế `POST /api/execute`: `1-AC` (`6/6`), `2-WA` (`0/6`), `3-CE` (`errorLine: 5`, `diagnosticsCount: 2`), `4-TLE` (`while(true){}` trả `TLE` ~2.5s, không sót `main.exe`).
- **Lưu ý quan trọng cho Phiên 5 (`et2100_viz.h`)**:
  - Máy local cài `g++ 6.3.0 (MinGW.org)` không hỗ trợ `-std=c++17` nên Local Engine biên dịch bằng `-std=c++14`. Khi viết `et2100_viz.h` tuyệt đối **không dùng cú pháp chỉ có ở C++17** (như `if constexpr`, structured bindings, `std::string_view`, `std::optional`).

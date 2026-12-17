---
name: guided-exercise-author
description: Quy chuẩn soạn bài tập thực hành C/C++ ET2100 gồm 3 mức độ khó, 3 cấp độ Ôm sát (scaffolding), bộ test public/hidden và lời giải kèm solutionTrace.
---

# Guided Exercise Author (ET2100)

## 1. Phân loại độ khó & Tỷ lệ gợi ý
Mỗi bài học trong `src/data/curriculum/` cần đi kèm các bài tập trong `src/data/exercises/` theo 3 mức độ:
- `basic`: Nắm vững thao tác nguyên thủy (tạo node, duyệt mảng, push/pop cơ bản).
- `medium`: Vận dụng thuật toán chuẩn trong giáo trình (QuickSort, MergeSort, BST insert/delete, BFS/DFS).
- `advanced`: Biến thể tối ưu hoặc kết hợp nhiều cấu trúc dữ liệu (phát hiện chu trình, cân bằng cây, Dijkstra/Kruskal).

## 2. Quy chuẩn 3 cấp độ Ôm sát (Scaffolding)
Hệ thống IDE cho phép học viên chuyển đổi mượt mà giữa 3 cấp độ hỗ trợ trên cùng một bài tập:
1. **`level1_fill_blank` (Ôm sát tối đa - Điền khuyết)**:
   - Cung cấp khung chương trình C/C++ hoàn chỉnh, đánh dấu vị trí điền code bằng `/* __BLANK_1__ */` kèm danh sách `blanks`: `{ id, placeholder, hint, expectedPattern }`.
   - Học viên chỉ tập trung vào logic cốt lõi (ví dụ điều kiện dừng đệ quy hoặc câu lệnh nối con trỏ).
2. **`level2_checkpoints` (Ôm sát vừa - Khung hàm & Checkpoint)**:
   - Cung cấp chữ ký hàm, struct/class và các comment `// [Checkpoint 1]: ...` chia nhỏ thuật toán thành 2–4 chặng rõ ràng.
3. **`level3_progressive_hints` (Tự lực - Gợi ý mở dần)**:
   - Chỉ cung cấp template tối thiểu (`#include`, `main` hoặc hàm trống).
   - Kèm mảng `hints` gồm 3–4 tầng từ gợi ý tư duy → cấu trúc dữ liệu → mã giả, chỉ mở từng tầng khi học viên bấm xem.

## 3. Schema JSON Bài tập (`src/data/exercises/<exercise-id>.json`)
```json
{
  "id": "ex-ch2-reverse-list",
  "lessonId": "ch2-linked-list",
  "title": "Đảo ngược danh sách liên kết đơn",
  "difficulty": "medium",
  "statementMarkdown": "Viết hàm `Node* reverseList(Node* head)` đảo ngược thứ tự các node...",
  "constraints": ["$0 \\le n \\le 10^4$", "Độ phức tạp thời gian $O(n)$, bộ nhớ phụ $O(1)$"],
  "scaffolding": {
    "level1_fill_blank": {
      "starterCode": "// C++ template với /* __BLANK_1__ */ ...",
      "blanks": [
        { "id": "BLANK_1", "hint": "Lưu node kế tiếp trước khi đổi chiều next", "answer": "nextNode = curr->next;" }
      ]
    },
    "level2_checkpoints": {
      "starterCode": "// C++ template với // [Checkpoint 1] ...",
      "checkpoints": ["Khởi tạo prev = nullptr, curr = head", "Duyệt vòng lặp đổi chiều con trỏ", "Trả về prev là head mới"]
    },
    "level3_progressive_hints": {
      "starterCode": "#include <iostream>\nusing namespace std;\n...",
      "hints": [
        "Gợi ý 1: Cần ít nhất 3 con trỏ (prev, curr, next) để không bị đứt liên kết.",
        "Gợi ý 2: Ở mỗi bước, gán curr->next = prev rồi tịnh tiến prev và curr."
      ]
    }
  },
  "publicTestCases": [
    { "id": "pub-1", "input": "4\n1 2 3 4", "expectedOutput": "4 3 2 1", "explanation": "Đảo ngược 4 phần tử chuẩn" }
  ],
  "hiddenTestCases": [
    { "id": "hid-1", "input": "0", "expectedOutput": "" },
    { "id": "hid-2", "input": "1\n99", "expectedOutput": "99" }
  ],
  "solutionCode": "// Lời giải C++ chuẩn đầy đủ",
  "solutionTrace": {
    "version": "1.0",
    "steps": []
  }
}
```

## 4. Nguyên tắc kiểm thử & Lời giải
- Luôn có test biên (mảng/danh sách rỗng, 1 phần tử, phần tử trùng lặp) trong `hiddenTestCases`.
- `solutionTrace` phải khớp đúng định dạng `ExecutionTrace` từ skill `cpp-viz-instrumentor` để tab `Lời giải & Visual` phát lại được ngay mà không cần gọi server.

---
name: et2100-curriculum-extractor
description: Quy chuẩn trích xuất 9 tài liệu PDF gốc trong Sources_gốc/ thành JSON bài học ET2100 đầy đủ cấu trúc học thuật và cấu hình trực quan hóa.
---

# ET2100 Curriculum Extractor

## Nguyên tắc trích xuất
1. **Tuyệt đối không sửa `Sources_gốc/`**: Chỉ đọc các file PDF từ `Sources_gốc/`:
   - Chương 1: `W1.Chuong1_TongQuanCTDLvaGT.pdf`, `W2.Chuong1_TongQuanCTDLvaGT.pdf`
   - Chương 2: `W3.Chuong2_Array_List.pdf`, `W5.Chuong2_Array_List.pdf`
   - Chương 3: `W7.Chuong3_GiaiThuatDeQuy.pdf`
   - Chương 4: `W8-9.Chuong4_CauTrucCay.pdf`
   - Chương 5: `W12.Chuong5_SapXep.pdf`
   - Chương 6: `W13.Chuong6_TimKiem.pdf`
   - Chương 7: `W15.Chuong7_DoThi.pdf`
2. **Ngôn ngữ & Toán học**: Trình bày bằng Tiếng Việt học thuật chính xác theo giáo trình HUST, giữ nguyên thuật ngữ tiếng Anh chuẩn trong ngoặc nếu cần (VD: *Ngăn xếp (Stack)*). Công thức độ phức tạp dùng cú pháp LaTeX tương thích KaTeX (`$O(n \log n)$`, `$\Theta(1)$`).
3. **Bù đắp kiến thức nền (`missingFundamentalsAdded`)**: Nếu slide gốc tóm tắt ngắn gọn (ví dụ con trỏ C/C++, cấp phát động `new`/`delete`, phân tích đệ quy Master Theorem, hoặc edge case khi rỗng), bổ sung giải thích rõ ràng vào trường `missingFundamentalsAdded`.

## Schema JSON Bài học (`src/data/curriculum/<lesson-id>.json`)
Mỗi file JSON tương ứng một bài học/chuyên đề con:

```json
{
  "id": "ch2-linked-list",
  "chapter": 2,
  "title": "Danh sách liên kết đơn & kép (Linked List)",
  "sourceFiles": ["W3.Chuong2_Array_List.pdf", "W5.Chuong2_Array_List.pdf"],
  "concepts": [
    {
      "term": "Node",
      "definition": "Phần tử dữ liệu gồm trường info/data và con trỏ next trỏ tới phần tử kế tiếp."
    }
  ],
  "notations": [
    {
      "symbol": "p->next",
      "meaning": "Truy cập con trỏ kế tiếp của node được trỏ bởi p."
    }
  ],
  "usage": {
    "whenToUse": ["Cần chèn/xóa $O(1)$ tại vị trí đã biết con trỏ", "Kích thước biến động liên tục"],
    "avoidWhen": ["Cần truy cập ngẫu nhiên theo chỉ số $O(1)$", "Bộ nhớ hạn chế overhead con trỏ"]
  },
  "mechanismSteps": [
    "Bước 1: Cấp phát node mới và gán giá trị.",
    "Bước 2: Cập nhật liên kết next trước khi ngắt liên kết cũ để tránh mất dấu."
  ],
  "lifecycle": {
    "init": "Khởi tạo con trỏ head = nullptr, tail = nullptr, size = 0.",
    "operations": ["insertHead", "insertAfter", "deleteNode", "traverse"],
    "cleanup": "Duyệt tuần tự và giải phóng từng node bằng delete để tránh rò rỉ bộ nhớ."
  },
  "properties": [
    "Không yêu cầu vùng nhớ liên tiếp trên RAM.",
    "Truy cập phần tử thứ k mất thời gian tuyến tính $O(n)$."
  ],
  "complexityTable": [
    {
      "operation": "Truy cập theo chỉ số",
      "best": "$O(1)$",
      "average": "$O(n)$",
      "worst": "$O(n)$",
      "space": "$O(1)$"
    }
  ],
  "missingFundamentalsAdded": [
    {
      "topic": "Con trỏ null và lỗi Dereference",
      "explanation": "Luôn kiểm tra `p != nullptr` trước khi đọc `p->data` hoặc `p->next`."
    }
  ],
  "visualConfig": {
    "structureType": "linked_list",
    "defaultInput": [12, 25, 7, 40],
    "supportedOperations": ["insertHead", "insertTail", "deleteValue", "search"]
  },
  "originalExercises": [
    {
      "title": "Đảo ngược danh sách liên kết đơn",
      "statement": "Cho danh sách liên kết đơn có con trỏ head...",
      "sourceRef": "W5.Chuong2_Array_List.pdf - Slide 24"
    }
  ]
}
```

## Quy tắc kiểm tra chất lượng
- Không bỏ sót mục nào trong `complexityTable` và `lifecycle`.
- Mỗi bài học phải có ít nhất 1 mục trong `originalExercises` bám sát slide gốc và liên kết sang `visualConfig.structureType` hợp lệ (`array | linked_list | stack | queue | tree | graph`).

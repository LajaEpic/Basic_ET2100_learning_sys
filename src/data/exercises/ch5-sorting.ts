import {
  generateInsertionSortTrace,
  generateMergeSortTrace,
  generateQuickSortTrace,
} from "@/lib/viz/generators/ch5Sorting";
import type { ExerciseItem } from "./types";

export const CH5_EXERCISES: ExerciseItem[] = [
  {
    id: "ex-ch5-insertion-sort",
    lessonId: "ch5-basic-sorting",
    title: "Sắp xếp chèn (Insertion Sort) tăng dần",
    difficulty: "basic",
    statementMarkdown:
      "Cho một dãy gồm $N$ số nguyên $a_0, a_1, \\dots, a_{N-1}$. Hãy cài đặt thuật toán **Sắp xếp chèn (Insertion Sort)** để sắp xếp dãy số theo thứ tự **tăng dần**.\n\n**Ý tưởng:** Ở mỗi bước $i$ ($1 \\le i < N$), xem đoạn $a[0 \\dots i-1]$ đã có thứ tự, lấy phần tử $key = a[i]$ và dịch chuyển các phần tử lớn hơn $key$ trong đoạn đã sắp sang phải $1$ vị trí để chèn $key$ vào đúng chỗ.\n\n**Đầu vào:**\n- Dòng 1: Số nguyên $N$ ($0 \\le N \\le 1000$).\n- Dòng 2: $N$ số nguyên cách nhau bởi khoảng trắng (nếu $N = 0$ thì dòng này có thể trống).\n\n**Đầu ra:**\n- In ra trên một dòng $N$ số nguyên đã sắp xếp tăng dần, cách nhau bởi đúng một khoảng trắng (nếu $N = 0$ thì không in gì).",
    constraints: [
      "$0 \\le N \\le 1000$",
      "$-10^9 \\le a_i \\le 10^9$",
      "Độ phức tạp thời gian: $O(N^2)$ trong trường hợp xấu nhất, $O(N)$ khi mảng đã gần như có thứ tự",
    ],
    scaffolding: {
      level1_fill_blank: {
        starterCode: `#include <iostream>
#include <vector>
using namespace std;

void insertionSort(vector<int>& a) {
    int n = static_cast<int>(a.size());
    for (int i = 1; i < n; i++) {
        int key = a[i];
        int j = i - 1;
// [EDIT_START]
        while (j >= 0 && /* __BLANK_1__ */) {
            a[j + 1] = a[j];
            j--;
        }
        /* __BLANK_2__ */ = key;
// [EDIT_END]
    }
}

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    insertionSort(a);
    for (int i = 0; i < n; i++) {
        if (i > 0) cout << " ";
        cout << a[i];
    }
    if (n > 0) cout << "\\n";
    return 0;
}
`,
        blanks: [
          {
            id: "BLANK_1",
            hint: "Điều kiện để tiếp tục dịch phần tử sang phải: phần tử a[j] lớn hơn key",
            answer: "a[j] > key",
          },
          {
            id: "BLANK_2",
            hint: "Vị trí trống ngay sau khi vòng while dừng là j + 1",
            answer: "a[j + 1]",
          },
        ],
      },
      level2_checkpoints: {
        starterCode: `#include <iostream>
#include <vector>
using namespace std;

void insertionSort(vector<int>& a) {
    int n = static_cast<int>(a.size());
    // [Chặng 1]: Duyệt i từ 1 đến n - 1, lưu key = a[i] và khởi tạo j = i - 1
    // [Chặng 2]: Dùng vòng while (j >= 0 && a[j] > key) dịch a[j] sang a[j + 1], rồi đặt a[j + 1] = key
}

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    insertionSort(a);
    for (int i = 0; i < n; i++) {
        if (i > 0) cout << " ";
        cout << a[i];
    }
    if (n > 0) cout << "\\n";
    return 0;
}
`,
        checkpoints: [
          {
            id: "cp-1",
            title: "Chặng 1",
            description:
              "Khởi tạo vòng lặp `i` từ `1` đến `n - 1`, lấy `key = a[i]` và đặt `j = i - 1`.",
            requiredPatterns: [
              "for\\s*\\(\\s*int\\s+i\\s*=\\s*1",
              "key\\s*=\\s*a\\[i\\]",
            ],
            patternHint:
              "Dùng `for (int i = 1; i < n; i++)`, bên trong khai báo `int key = a[i]; int j = i - 1;`.",
          },
          {
            id: "cp-2",
            title: "Chặng 2",
            description:
              "Dịch các phần tử `a[j] > key` sang phải bằng vòng `while` và chèn `key` vào `a[j + 1]`.",
            requiredPatterns: [
              "while\\s*\\(\\s*j\\s*>=\\s*0\\s*&&\\s*a\\[j\\]\\s*>\\s*key\\s*\\)",
              "a\\[j\\s*\\+\\s*1\\]\\s*=\\s*key",
            ],
            patternHint:
              "Trong vòng `while (j >= 0 && a[j] > key)`, gán `a[j + 1] = a[j]; j--;`, sau vòng lặp gán `a[j + 1] = key;`.",
            testCase: {
              input: "5\n5 2 4 1 3",
              expectedOutput: "1 2 3 4 5",
            },
          },
        ],
      },
      level3_progressive_hints: {
        starterCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    // Đọc N và mảng a, cài đặt insertionSort(a) rồi in kết quả
    return 0;
}
`,
        hints: [
          {
            tier: 1,
            label: "Gợi ý 1: Ý tưởng",
            content:
              "Chia mảng thành 2 phần: đoạn đầu $[0 \\dots i-1]$ đã sắp xếp và phần còn lại $[i \\dots N-1]$ chưa sắp xếp. Ở mỗi bước, lấy $key = a[i]$ chèn vào đúng vị trí trong đoạn đã sắp bằng cách dời các phần tử lớn hơn $key$ sang phải $1$ ô.",
          },
          {
            tier: 2,
            label: "Gợi ý 2: Mã giả",
            content:
              "1. Với `i` từ `1` đến `n - 1`:\n2. `key = a[i]`, `j = i - 1`\n3. Trong khi `j >= 0` và `a[j] > key`: `a[j + 1] = a[j]`, `j = j - 1`\n4. `a[j + 1] = key`",
          },
          {
            tier: 3,
            label: "Gợi ý 3: Gợi ý cú pháp C++",
            content:
              "```cpp\nfor (int i = 1; i < n; i++) {\n    int key = a[i], j = i - 1;\n    while (j >= 0 && a[j] > key) {\n        a[j + 1] = a[j];\n        j--;\n    }\n    a[j + 1] = key;\n}\n```",
          },
        ],
      },
    },
    publicTestCases: [
      {
        id: "pub-1",
        input: "7\n3 2 5 4 1 7 6",
        expectedOutput: "1 2 3 4 5 6 7",
        explanation: "Mảng 7 phần tử được sắp xếp tăng dần thành 1 2 3 4 5 6 7.",
      },
      {
        id: "pub-2",
        input: "5\n5 4 3 2 1",
        expectedOutput: "1 2 3 4 5",
        explanation: "Trường hợp xấu nhất: mảng đảo ngược hoàn toàn.",
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        input: "0",
        expectedOutput: "",
      },
      {
        id: "hid-2",
        input: "1\n42",
        expectedOutput: "42",
      },
      {
        id: "hid-3",
        input: "6\n4 -2 4 0 -2 1",
        expectedOutput: "-2 -2 0 1 4 4",
      },
    ],
    solutionCode: `#include <iostream>
#include <vector>
using namespace std;

void insertionSort(vector<int>& a) {
    int n = static_cast<int>(a.size());
    for (int i = 1; i < n; i++) {
        int key = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;
    }
}

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    insertionSort(a);
    for (int i = 0; i < n; i++) {
        if (i > 0) cout << " ";
        cout << a[i];
    }
    if (n > 0) cout << "\\n";
    return 0;
}
`,
    solutionExplanation:
      "### Phân tích thuật toán Insertion Sort\n- **Ý tưởng:** Duy trì bất biến rằng đoạn con $a[0 \\dots i-1]$ luôn có thứ tự tăng dần. Tại bước $i$, lưu $key = a[i]$ và dịch các phần tử lớn hơn $key$ sang phải một vị trí cho đến khi gặp phần tử $\\le key$ hoặc đầu mảng ($j < 0$), sau đó gán $a[j + 1] = key$.\n- **Tính ổn định (Stable):** Vì chỉ dịch khi $a[j] > key$ (không dịch khi bằng), thứ tự tương đối của các phần tử có giá trị bằng nhau được giữ nguyên.\n- **Độ phức tạp thời gian:**\n  - Trường hợp tốt nhất (mảng đã tăng dần): $O(N)$.\n  - Trường hợp trung bình & xấu nhất (mảng giảm dần): $O(N^2)$.\n- **Độ phức tạp không gian:** $O(1)$ bộ nhớ phụ (sắp xếp tại chỗ).",
    solutionVisual: {
      label: "Mô phỏng Insertion Sort trên dãy [3, 2, 5, 4, 1, 7, 6]",
      buildTrace: () => generateInsertionSortTrace("3 2 5 4 1 7 6"),
    },
  },
  {
    id: "ex-ch5-merge-sort",
    lessonId: "ch5-advanced-sorting",
    title: "Sắp xếp trộn (Merge Sort) tăng dần",
    difficulty: "medium",
    statementMarkdown:
      "Cho dãy gồm $N$ số nguyên $a_0, a_1, \\dots, a_{N-1}$. Hãy cài đặt thuật toán **Sắp xếp trộn (Merge Sort)** theo chiến lược *Chia để trị (Divide and Conquer)* để sắp xếp dãy tăng dần.\n\n**Quy trình 3 bước trên đoạn $[l, r]$:**\n1. **Chia:** Nếu $l < r$, tính $mid = l + (r - l) / 2$.\n2. **Trị:** Gọi đệ quy sắp xếp hai nửa $[l, mid]$ và $[mid + 1, r]$.\n3. **Trộn (Merge):** Trộn hai mảng con đã có thứ tự thành một đoạn tăng dần $[l, r]$.\n\n**Đầu vào:**\n- Dòng 1: Số nguyên $N$ ($0 \\le N \\le 10^5$).\n- Dòng 2: $N$ số nguyên.\n\n**Đầu ra:**\n- In ra trên một dòng $N$ số nguyên đã sắp xếp tăng dần, cách nhau bởi một khoảng trắng (nếu $N = 0$ thì không in gì).",
    constraints: [
      "$0 \\le N \\le 10^5$",
      "$-10^9 \\le a_i \\le 10^9$",
      "Độ phức tạp thời gian đảm bảo $O(N \\log N)$ trong mọi trường hợp",
    ],
    scaffolding: {
      level1_fill_blank: {
        starterCode: `#include <iostream>
#include <vector>
using namespace std;

void mergeRange(vector<int>& a, int l, int m, int r) {
    int n1 = m - l + 1;
    int n2 = r - m;
    vector<int> L(n1), R(n2);
    for (int i = 0; i < n1; i++) L[i] = a[l + i];
    for (int j = 0; j < n2; j++) R[j] = a[m + 1 + j];

    int i = 0, j = 0, k = l;
// [EDIT_START]
    while (i < n1 && j < n2) {
        if (/* __BLANK_1__ */) {
            a[k++] = L[i++];
        } else {
            a[k++] = R[j++];
        }
    }
    while (i < n1) /* __BLANK_2__ */;
// [EDIT_END]
    while (j < n2) a[k++] = R[j++];
}

void mergeSort(vector<int>& a, int l, int r) {
    if (l >= r) return;
    int m = l + (r - l) / 2;
    mergeSort(a, l, m);
    mergeSort(a, m + 1, r);
    mergeRange(a, l, m, r);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(NULL);
    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    if (n > 0) mergeSort(a, 0, n - 1);
    for (int i = 0; i < n; i++) {
        if (i > 0) cout << " ";
        cout << a[i];
    }
    if (n > 0) cout << "\\n";
    return 0;
}
`,
        blanks: [
          {
            id: "BLANK_1",
            hint: "So sánh phần tử hiện tại của nửa trái L[i] và nửa phải R[j] (dùng <= để giữ tính ổn định)",
            answer: "L[i] <= R[j]",
          },
          {
            id: "BLANK_2",
            hint: "Chép nốt phần tử còn dư ở mảng L vào a[k++] và tăng i",
            answer: "a[k++] = L[i++]",
          },
        ],
      },
      level2_checkpoints: {
        starterCode: `#include <iostream>
#include <vector>
using namespace std;

void mergeRange(vector<int>& a, int l, int m, int r) {
    // [Chặng 1]: Tạo hai vector tạm L (đoạn [l..m]) và R (đoạn [m+1..r]) rồi trộn theo thứ tự tăng dần vào a[l..r]
}

void mergeSort(vector<int>& a, int l, int r) {
    // [Chặng 2]: Neo đệ quy khi l >= r; chia đôi tại m = l + (r - l) / 2, gọi đệ quy 2 nửa và gọi mergeRange
}

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    if (n > 0) mergeSort(a, 0, n - 1);
    for (int i = 0; i < n; i++) {
        if (i > 0) cout << " ";
        cout << a[i];
    }
    if (n > 0) cout << "\\n";
    return 0;
}
`,
        checkpoints: [
          {
            id: "cp-1",
            title: "Chặng 1",
            description:
              "Cài đặt hàm `mergeRange(a, l, m, r)` chép hai nửa sang mảng phụ `L`, `R` và trộn lại vào `a[l..r]`.",
            requiredPatterns: [
              "L\\[i\\]\\s*<=?\\s*R\\[j\\]",
              "a\\[k\\+\\+\\]",
            ],
            patternHint:
              "Dùng hai chỉ số `i`, `j` duyệt `L` và `R`, so sánh `L[i] <= R[j]` để gán vào `a[k++]`, sau đó chép phần còn lại của `L` và `R`.",
          },
          {
            id: "cp-2",
            title: "Chặng 2",
            description:
              "Hoàn thiện hàm đệ quy `mergeSort(a, l, r)` chia đôi mảng và gọi `mergeRange`.",
            requiredPatterns: [
              "if\\s*\\(\\s*l\\s*>=\\s*r\\s*\\)",
              "mergeSort\\s*\\(\\s*a\\s*,\\s*l\\s*,\\s*m\\s*\\)",
              "mergeRange\\s*\\(",
            ],
            patternHint:
              "Kiểm tra `if (l >= r) return;`, tính `int m = l + (r - l) / 2;`, gọi `mergeSort(a, l, m); mergeSort(a, m + 1, r); mergeRange(a, l, m, r);`.",
            testCase: {
              input: "8\n8 4 7 1 3 5 9 2",
              expectedOutput: "1 2 3 4 5 7 8 9",
            },
          },
        ],
      },
      level3_progressive_hints: {
        starterCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    // Cài đặt mergeSort(a, l, r) và mergeRange(a, l, m, r)
    return 0;
}
`,
        hints: [
          {
            tier: 1,
            label: "Gợi ý 1: Ý tưởng",
            content:
              "Merge Sort chia đôi mảng liên tục cho đến khi mỗi mảng con chỉ còn $1$ phần tử (mặc nhiên đã có thứ tự), rồi trộn từng cặp mảng con đã sắp xếp lại với nhau theo kiểu hai con trỏ.",
          },
          {
            tier: 2,
            label: "Gợi ý 2: Mã giả",
            content:
              "1. `mergeSort(a, l, r)`: nếu `l >= r` thì dừng; tính `m = l + (r - l) / 2`; gọi `mergeSort(a, l, m)` và `mergeSort(a, m + 1, r)`; gọi `merge(a, l, m, r)`.\n2. `merge(a, l, m, r)`: sao chép `[l..m]` vào `L`, `[m+1..r]` vào `R`; dùng 2 con trỏ `i, j` chọn phần tử nhỏ hơn đưa vào `a[k++]`; chép nốt phần dư.",
          },
          {
            tier: 3,
            label: "Gợi ý 3: Gợi ý cú pháp C++",
            content:
              "```cpp\nwhile (i < n1 && j < n2) {\n    if (L[i] <= R[j]) a[k++] = L[i++];\n    else a[k++] = R[j++];\n}\nwhile (i < n1) a[k++] = L[i++];\nwhile (j < n2) a[k++] = R[j++];\n```",
          },
        ],
      },
    },
    publicTestCases: [
      {
        id: "pub-1",
        input: "8\n8 4 7 1 3 5 9 2",
        expectedOutput: "1 2 3 4 5 7 8 9",
        explanation: "Chia đôi và trộn 8 phần tử theo đúng thứ tự tăng dần.",
      },
      {
        id: "pub-2",
        input: "5\n10 -3 0 10 -3",
        expectedOutput: "-3 -3 0 10 10",
        explanation: "Mảng có số âm và các phần tử trùng lặp.",
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        input: "0",
        expectedOutput: "",
      },
      {
        id: "hid-2",
        input: "1\n99",
        expectedOutput: "99",
      },
      {
        id: "hid-3",
        input: "6\n1 2 3 4 5 6",
        expectedOutput: "1 2 3 4 5 6",
      },
    ],
    solutionCode: `#include <iostream>
#include <vector>
using namespace std;

void mergeRange(vector<int>& a, int l, int m, int r) {
    int n1 = m - l + 1;
    int n2 = r - m;
    vector<int> L(n1), R(n2);
    for (int i = 0; i < n1; i++) L[i] = a[l + i];
    for (int j = 0; j < n2; j++) R[j] = a[m + 1 + j];

    int i = 0, j = 0, k = l;
    while (i < n1 && j < n2) {
        if (L[i] <= R[j]) {
            a[k++] = L[i++];
        } else {
            a[k++] = R[j++];
        }
    }
    while (i < n1) a[k++] = L[i++];
    while (j < n2) a[k++] = R[j++];
}

void mergeSort(vector<int>& a, int l, int r) {
    if (l >= r) return;
    int m = l + (r - l) / 2;
    mergeSort(a, l, m);
    mergeSort(a, m + 1, r);
    mergeRange(a, l, m, r);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(NULL);
    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    if (n > 0) mergeSort(a, 0, n - 1);
    for (int i = 0; i < n; i++) {
        if (i > 0) cout << " ";
        cout << a[i];
    }
    if (n > 0) cout << "\\n";
    return 0;
}
`,
    solutionExplanation:
      "### Phân tích thuật toán Merge Sort\n- **Ý tưởng:** Chia mảng thành hai nửa có kích thước gần bằng nhau $\\lfloor N/2 \\rfloor$ và $\\lceil N/2 \\rceil$, sắp xếp đệ quy từng nửa rồi trộn tuyến tính hai mảng đã sắp xếp trong $O(N)$.\n- **Tính ổn định:** Có (khi ưu tiên lấy phần tử ở nửa trái nếu `L[i] <= R[j]`).\n- **Độ phức tạp thời gian:** Theo định lý thợ với $T(N) = 2T(N/2) + O(N)$, ta có $T(N) = O(N \\log N)$ trong cả 3 trường hợp (tốt nhất, trung bình, xấu nhất).\n- **Độ phức tạp không gian:** $O(N)$ cho mảng tạm khi trộn và $O(\\log N)$ cho ngăn xếp đệ quy.",
    solutionVisual: {
      label: "Mô phỏng Merge Sort trên dãy [8, 4, 7, 1, 3, 5, 9, 2]",
      buildTrace: () => generateMergeSortTrace("8 4 7 1 3 5 9 2"),
    },
  },
  {
    id: "ex-ch5-quicksort-lomuto",
    lessonId: "ch5-advanced-sorting",
    title: "Quick Sort phân hoạch Lomuto",
    difficulty: "advanced",
    statementMarkdown:
      "Cho dãy gồm $N$ số nguyên $a_0, a_1, \\dots, a_{N-1}$. Hãy cài đặt thuật toán **Quick Sort** sử dụng **phân hoạch Lomuto** (chọn phần tử cuối đoạn `pivot = a[high]`) để sắp xếp dãy tăng dần.\n\n**Quy tắc phân hoạch Lomuto trên đoạn `[low, high]`:**\n- Chọn `pivot = a[high]`, đặt chỉ số ranh giới `i = low - 1`.\n- Duyệt `j` từ `low` đến `high - 1`: nếu `a[j] < pivot`, tăng `i` và hoán đổi `a[i]` với `a[j]`.\n- Cuối vòng lặp, hoán đổi `a[i + 1]` với `a[high]` để đưa chốt về đúng vị trí `pi = i + 1`.\n- Gọi đệ quy QuickSort cho hai đoạn `[low, pi - 1]` và `[pi + 1, high]`.\n\n**Đầu vào:**\n- Dòng 1: Số nguyên $N$ ($0 \\le N \\le 10^4$).\n- Dòng 2: $N$ số nguyên.\n\n**Đầu ra:**\n- In ra trên một dòng $N$ số nguyên đã sắp xếp tăng dần, cách nhau bởi một khoảng trắng (nếu $N = 0$ thì không in gì).",
    constraints: [
      "$0 \\le N \\le 10^4$",
      "$-10^9 \\le a_i \\le 10^9$",
      "Thời gian trung bình $O(N \\log N)$, xấu nhất $O(N^2)$ nếu mảng đã sắp xếp khi chốt cố định ở cuối",
    ],
    scaffolding: {
      level1_fill_blank: {
        starterCode: `#include <iostream>
#include <vector>
#include <utility>
using namespace std;

int partitionLomuto(vector<int>& a, int low, int high) {
    int pivot = a[high];
    int i = low - 1;
// [EDIT_START]
    for (int j = low; j < high; j++) {
        if (/* __BLANK_1__ */) {
            i++;
            swap(a[i], a[j]);
        }
    }
    swap(a[i + 1], a[high]);
    return /* __BLANK_2__ */;
// [EDIT_END]
}

void quickSort(vector<int>& a, int low, int high) {
    if (low >= high) return;
    int pi = partitionLomuto(a, low, high);
    quickSort(a, low, pi - 1);
    quickSort(a, pi + 1, high);
}

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    if (n > 0) quickSort(a, 0, n - 1);
    for (int i = 0; i < n; i++) {
        if (i > 0) cout << " ";
        cout << a[i];
    }
    if (n > 0) cout << "\\n";
    return 0;
}
`,
        blanks: [
          {
            id: "BLANK_1",
            hint: "So sánh phần tử a[j] với chốt pivot để đưa phần tử nhỏ hơn chốt về bên trái",
            answer: "a[j] < pivot",
          },
          {
            id: "BLANK_2",
            hint: "Trả về vị trí cuối cùng của chốt sau khi hoán đổi với a[high]",
            answer: "i + 1",
          },
        ],
      },
      level2_checkpoints: {
        starterCode: `#include <iostream>
#include <vector>
#include <utility>
using namespace std;

int partitionLomuto(vector<int>& a, int low, int high) {
    // [Chặng 1]: Chọn pivot = a[high], i = low - 1; duyệt j từ low..high-1 gom phần tử < pivot sang trái, đưa pivot về i + 1
    return low;
}

void quickSort(vector<int>& a, int low, int high) {
    // [Chặng 2]: Neo low >= high; gọi partitionLomuto lấy pi rồi đệ quy [low..pi-1] và [pi+1..high]
}

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    if (n > 0) quickSort(a, 0, n - 1);
    for (int i = 0; i < n; i++) {
        if (i > 0) cout << " ";
        cout << a[i];
    }
    if (n > 0) cout << "\\n";
    return 0;
}
`,
        checkpoints: [
          {
            id: "cp-1",
            title: "Chặng 1",
            description:
              "Cài đặt `partitionLomuto(a, low, high)` với `pivot = a[high]` và trả về chỉ số chốt `i + 1`.",
            requiredPatterns: [
              "pivot\\s*=\\s*a\\[high\\]",
              "return\\s+i\\s*\\+\\s*1",
            ],
            patternHint:
              "Khai báo `int pivot = a[high], i = low - 1;`, vòng `for (int j = low; j < high; j++)` nếu `a[j] < pivot` thì `swap(a[++i], a[j]);`, cuối cùng `swap(a[i + 1], a[high]); return i + 1;`.",
          },
          {
            id: "cp-2",
            title: "Chặng 2",
            description:
              "Cài đặt hàm đệ quy `quickSort(a, low, high)` chia đoạn theo chỉ số chốt `pi`.",
            requiredPatterns: [
              "if\\s*\\(\\s*low\\s*>=\\s*high\\s*\\)",
              "partitionLomuto\\s*\\(",
              "quickSort\\s*\\(\\s*a\\s*,\\s*low\\s*,\\s*pi\\s*-\\s*1\\s*\\)",
            ],
            patternHint:
              "Kiểm tra `if (low >= high) return;`, lấy `int pi = partitionLomuto(a, low, high);` rồi gọi `quickSort(a, low, pi - 1); quickSort(a, pi + 1, high);`.",
            testCase: {
              input: "8\n8 4 7 1 3 5 9 2",
              expectedOutput: "1 2 3 4 5 7 8 9",
            },
          },
        ],
      },
      level3_progressive_hints: {
        starterCode: `#include <iostream>
#include <vector>
#include <utility>
using namespace std;

int main() {
    // Cài đặt partitionLomuto và quickSort
    return 0;
}
`,
        hints: [
          {
            tier: 1,
            label: "Gợi ý 1: Ý tưởng",
            content:
              "Phân hoạch Lomuto chọn phần tử cuối `a[high]` làm chốt `pivot`. Biến `i` giữ ranh giới cuối cùng của vùng chứa các phần tử nhỏ hơn `pivot`. Sau khi duyệt xong `j`, hoán đổi `a[i + 1]` với `a[high]` để cố định `pivot` tại `pi = i + 1`.",
          },
          {
            tier: 2,
            label: "Gợi ý 2: Mã giả",
            content:
              "1. `partition(a, low, high)`: `pivot = a[high]`, `i = low - 1`; với `j` từ `low` đến `high - 1`: nếu `a[j] < pivot` thì `i++`, `swap(a[i], a[j])`; `swap(a[i + 1], a[high])`; trả về `i + 1`.\n2. `quickSort(a, low, high)`: nếu `low < high` thì `pi = partition(a, low, high)`, gọi `quickSort(a, low, pi - 1)` và `quickSort(a, pi + 1, high)`.",
          },
          {
            tier: 3,
            label: "Gợi ý 3: Gợi ý cú pháp C++",
            content:
              "```cpp\nint partitionLomuto(vector<int>& a, int low, int high) {\n    int pivot = a[high], i = low - 1;\n    for (int j = low; j < high; j++) {\n        if (a[j] < pivot) {\n            i++;\n            swap(a[i], a[j]);\n        }\n    }\n    swap(a[i + 1], a[high]);\n    return i + 1;\n}\n```",
          },
        ],
      },
    },
    publicTestCases: [
      {
        id: "pub-1",
        input: "8\n8 4 7 1 3 5 9 2",
        expectedOutput: "1 2 3 4 5 7 8 9",
        explanation: "Phân hoạch Lomuto đưa từng chốt về đúng vị trí và sắp xếp tăng dần.",
      },
      {
        id: "pub-2",
        input: "6\n5 1 5 2 5 0",
        expectedOutput: "0 1 2 5 5 5",
        explanation: "Dãy có nhiều phần tử trùng với giá trị chốt.",
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        input: "0",
        expectedOutput: "",
      },
      {
        id: "hid-2",
        input: "1\n-7",
        expectedOutput: "-7",
      },
      {
        id: "hid-3",
        input: "5\n1 2 3 4 5",
        expectedOutput: "1 2 3 4 5",
      },
    ],
    solutionCode: `#include <iostream>
#include <vector>
#include <utility>
using namespace std;

int partitionLomuto(vector<int>& a, int low, int high) {
    int pivot = a[high];
    int i = low - 1;
    for (int j = low; j < high; j++) {
        if (a[j] < pivot) {
            i++;
            swap(a[i], a[j]);
        }
    }
    swap(a[i + 1], a[high]);
    return i + 1;
}

void quickSort(vector<int>& a, int low, int high) {
    if (low >= high) return;
    int pi = partitionLomuto(a, low, high);
    quickSort(a, low, pi - 1);
    quickSort(a, pi + 1, high);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(NULL);
    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    if (n > 0) quickSort(a, 0, n - 1);
    for (int i = 0; i < n; i++) {
        if (i > 0) cout << " ";
        cout << a[i];
    }
    if (n > 0) cout << "\\n";
    return 0;
}
`,
    solutionExplanation:
      "### Phân tích thuật toán QuickSort (Phân hoạch Lomuto)\n- **Ý tưởng:** Chọn phần tử cuối đoạn `pivot = a[high]`. Sau một lượt quét tuyến tính $O(high - low)$, toàn bộ phần tử $< pivot$ nằm bên trái chỉ số $pi = i + 1$, phần tử $\\ge pivot$ nằm bên phải $pi$, và $a[pi]$ đã ở đúng vị trí cuối cùng.\n- **Độ phức tạp thời gian:**\n  - Trường hợp tốt nhất & trung bình (chốt chia tương đối cân bằng): $O(N \\log N)$.\n  - Trường hợp xấu nhất (mảng đã sắp tăng hoặc giảm hoàn toàn khi chọn chốt cố định ở cuối): $O(N^2)$.\n- **Độ phức tạp không gian:** $O(\\log N)$ trung bình cho ngăn xếp đệ quy (tới $O(N)$ trong trường hợp xấu nhất).",
    solutionVisual: {
      label: "Mô phỏng QuickSort (Phân hoạch Lomuto) trên dãy [8, 4, 7, 1, 3, 5, 9, 2]",
      buildTrace: () => generateQuickSortTrace("8 4 7 1 3 5 9 2"),
    },
  },
];

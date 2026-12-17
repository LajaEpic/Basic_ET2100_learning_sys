import type { ExerciseItem } from "./types";
import {
  generateCh1AverageTrace,
  generateCh1FindMaxTrace,
  generateCh1NestedCountOpsTrace,
} from "@/lib/viz/generators/ch1Algorithms";

export const CH1_EXERCISES: ExerciseItem[] = [
  {
    id: "ex-ch1-even-numbers",
    lessonId: "ch1-overview-storage",
    title: "In các số chẵn trong mảng N số nguyên",
    difficulty: "basic",
    statementMarkdown:
      "Cho một mảng gồm $N$ số nguyên $a_0, a_1, \\dots, a_{N-1}$ ($0 \\le N \\le 10^4$). Hãy duyệt tuần tự mảng từ đầu đến cuối và in ra **tất cả các số chẵn** (bao gồm cả số $0$ và số âm chẵn), cách nhau bởi đúng một khoảng trắng.\n\nNếu mảng không có số chẵn nào (hoặc $N = 0$), hãy in ra chuỗi `NONE`.",
    constraints: [
      "$0 \\le N \\le 10^4$",
      "$-10^9 \\le a_i \\le 10^9$",
      "Độ phức tạp thời gian: $O(N)$, không gian phụ: $O(N)$",
    ],
    scaffolding: {
      level1_fill_blank: {
        starterCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    bool hasEven = false;
// [EDIT_START]
    for (int i = 0; i < n; ++i) {
        if (/* __BLANK_1__ */) {
            if (hasEven) cout << " ";
            cout << a[i];
            /* __BLANK_2__ */
        }
    }
// [EDIT_END]
    if (!hasEven) cout << "NONE";
    return 0;
}
`,
        blanks: [
          {
            id: "BLANK_1",
            hint: "Kiểm tra số dư của a[i] khi chia cho 2 có bằng 0 hay không",
            answer: "a[i] % 2 == 0",
          },
          {
            id: "BLANK_2",
            hint: "Cập nhật biến cờ hasEven để đánh dấu đã in ít nhất một số chẵn",
            answer: "hasEven = true;",
          },
        ],
      },
      level2_checkpoints: {
        starterCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    // [Chặng 1]: Đọc n phần tử vào vector a

    // [Chặng 2]: Duyệt mảng, kiểm tra số chẵn (a[i] % 2 == 0) và in cách nhau 1 dấu cách

    // [Chặng 3]: Nếu không có số chẵn nào thì in ra "NONE"
    return 0;
}
`,
        checkpoints: [
          {
            id: "cp-1",
            title: "Chặng 1: Đọc dữ liệu mảng",
            description: "Dùng vòng lặp for để đọc đủ $N$ phần tử vào `vector<int> a(n)`.",
            requiredPatterns: ["for\\s*\\(", "cin\\s*>>\\s*a\\["],
            patternHint: "Sử dụng `for (int i = 0; i < n; ++i) cin >> a[i];`.",
          },
          {
            id: "cp-2",
            title: "Chặng 2: Lọc và in số chẵn",
            description: "Kiểm tra `a[i] % 2 == 0` và dùng cờ `hasEven` để tránh in dư khoảng trắng.",
            requiredPatterns: ["%\\s*2\\s*==\\s*0", "cout\\s*<<"],
            patternHint: "Kiểm tra `if (a[i] % 2 == 0)` và in `a[i]` qua `cout`.",
          },
          {
            id: "cp-3",
            title: "Chặng 3: Xử lý trường hợp không có số chẵn",
            description: "Nếu không có phần tử chẵn nào (kể cả khi $N = 0$), in ra `NONE`.",
            requiredPatterns: ["NONE"],
            patternHint: "Kiểm tra `if (!hasEven) cout << \"NONE\";` sau vòng lặp.",
            testCase: {
              input: "4\n1 3 5 7",
              expectedOutput: "NONE",
            },
          },
        ],
      },
      level3_progressive_hints: {
        starterCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    // Viết lời giải C++14 của bạn tại đây
    return 0;
}
`,
        hints: [
          {
            tier: 1,
            label: "Gợi ý 1: Ý tưởng",
            content:
              "Đọc $N$ phần tử vào mảng `vector<int> a(n)` rồi duyệt từ đầu đến cuối. Trong C++, phép chia lấy dư `x % 2 == 0` đúng cho cả số dương, số $0$ và số âm chẵn. Dùng thêm biến `bool hasEven = false` để kiểm soát dấu cách và trường hợp `NONE`.",
          },
          {
            tier: 2,
            label: "Gợi ý 2: Mã giả",
            content:
              "1. Đọc `n`, đọc `n` phần tử vào `a`.\n2. Đặt `hasEven = false`.\n3. Với `i = 0 .. n - 1`: nếu `a[i] % 2 == 0` thì nếu `hasEven` đúng in `' '`, in `a[i]`, đặt `hasEven = true`.\n4. Nếu `!hasEven` thì in `\"NONE\"`.",
          },
          {
            tier: 3,
            label: "Gợi ý 3: Gợi ý cú pháp C++",
            content:
              "```cpp\nbool hasEven = false;\nfor (int i = 0; i < n; ++i) {\n    if (a[i] % 2 == 0) {\n        if (hasEven) cout << \" \";\n        cout << a[i];\n        hasEven = true;\n    }\n}\nif (!hasEven) cout << \"NONE\";\n```",
          },
        ],
      },
    },
    publicTestCases: [
      {
        id: "pub-1",
        input: "5\n1 2 3 4 6",
        expectedOutput: "2 4 6",
        explanation: "Các số chẵn theo thứ tự xuất hiện là 2, 4, 6.",
      },
      {
        id: "pub-2",
        input: "4\n1 3 5 7",
        expectedOutput: "NONE",
        explanation: "Mảng chỉ gồm các số lẻ nên in NONE.",
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        input: "0\n",
        expectedOutput: "NONE",
        explanation: "Biên N = 0 (mảng rỗng).",
      },
      {
        id: "hid-2",
        input: "6\n-4 0 3 -2 9 10",
        expectedOutput: "-4 0 -2 10",
        explanation: "Số âm chẵn và số 0 đều chia hết cho 2.",
      },
      {
        id: "hid-3",
        input: "1\n-8",
        expectedOutput: "-8",
        explanation: "Mảng 1 phần tử chẵn âm.",
      },
    ],
    solutionCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    bool hasEven = false;
    for (int i = 0; i < n; ++i) {
        if (a[i] % 2 == 0) {
            if (hasEven) cout << " ";
            cout << a[i];
            hasEven = true;
        }
    }
    if (!hasEven) cout << "NONE";
    return 0;
}
`,
    solutionExplanation:
      "### Phân tích thuật toán\n- Duyệt tuần tự qua toàn bộ $N$ phần tử của mảng. Tại mỗi phần tử $a[i]$, kiểm tra điều kiện chia hết cho $2$ bằng toán tử modulo `a[i] % 2 == 0`.\n- Biến cờ `hasEven` giúp phân biệt phần tử chẵn đầu tiên (không in khoảng trắng phía trước) với các phần tử chẵn tiếp theo, đồng thời nhận biết trường hợp không có số chẵn nào để in `NONE`.\n\n### Đánh giá độ phức tạp\n- **Thời gian**: $O(N)$ vì mỗi phần tử được xét đúng 1 lần.\n- **Không gian**: $O(N)$ để lưu trữ mảng `a` (có thể tối ưu thành $O(1)$ nếu xử lý trực tiếp ngay khi đọc).",
    solutionVisual: {
      label: "Minh họa duyệt tuần tự mảng O(n)",
      buildTrace: () => generateCh1AverageTrace("3 4 7 8 10"),
    },
  },
  {
    id: "ex-ch1-find-max",
    lessonId: "ch1-complexity-analysis",
    title: "Tìm phần tử lớn nhất và vị trí đầu tiên",
    difficulty: "medium",
    statementMarkdown:
      "Cho dãy gồm $N$ số nguyên $a_0, a_1, \\dots, a_{N-1}$ ($0 \\le N \\le 10^5$). Hãy tìm **giá trị lớn nhất** trong dãy và **chỉ số xuất hiện đầu tiên** (đánh số từ $0$) của giá trị đó.\n\nIn ra hai số nguyên `maxVal maxIdx` cách nhau bởi một khoảng trắng. Nếu $N = 0$, in ra `EMPTY`.",
    constraints: [
      "$0 \\le N \\le 10^5$",
      "$-10^9 \\le a_i \\le 10^9$",
      "Độ phức tạp thời gian: $O(N)$ trong mọi trường hợp (tốt nhất, trung bình, xấu nhất)",
    ],
    scaffolding: {
      level1_fill_blank: {
        starterCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    if (n == 0) {
        cout << "EMPTY";
        return 0;
    }
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

// [EDIT_START]
    int maxVal = /* __BLANK_1__ */;
    int maxIdx = 0;
    for (int i = 1; i < n; ++i) {
        if (/* __BLANK_2__ */) {
            maxVal = a[i];
            maxIdx = i;
        }
    }
// [EDIT_END]
    cout << maxVal << " " << maxIdx;
    return 0;
}
`,
        blanks: [
          {
            id: "BLANK_1",
            hint: "Khởi tạo maxVal bằng phần tử đầu tiên của mảng",
            answer: "a[0]",
          },
          {
            id: "BLANK_2",
            hint: "Chỉ cập nhật khi gặp phần tử lớn hơn hẳn maxVal để giữ vị trí đầu tiên",
            answer: "a[i] > maxVal",
          },
        ],
      },
      level2_checkpoints: {
        starterCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    // [Chặng 1]: Kiểm tra nếu n == 0 thì in "EMPTY" và kết thúc; ngược lại đọc mảng a

    // [Chặng 2]: Khởi tạo maxVal = a[0], maxIdx = 0 và duyệt từ i = 1 đến n - 1

    // [Chặng 3]: In ra maxVal và maxIdx cách nhau bởi một khoảng trắng
    return 0;
}
`,
        checkpoints: [
          {
            id: "cp-1",
            title: "Chặng 1: Xử lý mảng rỗng và nhập dữ liệu",
            description: "Kiểm tra `n == 0` để in `EMPTY`, sau đó đọc $N$ phần tử vào `a`.",
            requiredPatterns: ["EMPTY", "cin\\s*>>\\s*a\\["],
            patternHint: "Cần nhánh `if (n == 0) { cout << \"EMPTY\"; return 0; }` và vòng lặp nhập mảng.",
          },
          {
            id: "cp-2",
            title: "Chặng 2: Tìm giá trị cực đại",
            description: "Khởi tạo `maxVal = a[0]`, `maxIdx = 0` và chỉ cập nhật khi `a[i] > maxVal`.",
            requiredPatterns: ["a\\[0\\]", "a\\[i\\]\\s*>\\s*maxVal"],
            patternHint: "Dùng điều kiện chặt `a[i] > maxVal` (không dùng `>=`) để giữ nguyên chỉ số đầu tiên.",
          },
          {
            id: "cp-3",
            title: "Chặng 3: Xuất kết quả",
            description: "In ra `maxVal` và `maxIdx` trên một dòng.",
            requiredPatterns: ["cout\\s*<<\\s*maxVal"],
            patternHint: "Dùng `cout << maxVal << \" \" << maxIdx;`.",
            testCase: {
              input: "5\n10 50 30 50 20",
              expectedOutput: "50 1",
            },
          },
        ],
      },
      level3_progressive_hints: {
        starterCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    // Viết lời giải C++14 của bạn tại đây
    return 0;
}
`,
        hints: [
          {
            tier: 1,
            label: "Gợi ý 1: Ý tưởng",
            content:
              "Nếu $N = 0$ thì mảng không có phần tử nào, in `EMPTY`. Ngược lại, gán ứng viên lớn nhất ban đầu là `a[0]` tại vị trí `0`, sau đó duyệt từ `i = 1` đến `n - 1`. Khi gặp `a[i] > maxVal` (dấu lớn hơn chặt), ta mới cập nhật `maxVal` và `maxIdx`.",
          },
          {
            tier: 2,
            label: "Gợi ý 2: Mã giả",
            content:
              "1. Đọc `n`. Nếu `n == 0` in `\"EMPTY\"` rồi dừng.\n2. Đọc mảng `a[0..n-1]`.\n3. `maxVal = a[0]`, `maxIdx = 0`.\n4. Với `i = 1 .. n - 1`: nếu `a[i] > maxVal` thì `maxVal = a[i]`, `maxIdx = i`.\n5. In `maxVal` và `maxIdx`.",
          },
          {
            tier: 3,
            label: "Gợi ý 3: Gợi ý cú pháp C++",
            content:
              "```cpp\nint maxVal = a[0], maxIdx = 0;\nfor (int i = 1; i < n; ++i) {\n    if (a[i] > maxVal) {\n        maxVal = a[i];\n        maxIdx = i;\n    }\n}\ncout << maxVal << \" \" << maxIdx;\n```",
          },
        ],
      },
    },
    publicTestCases: [
      {
        id: "pub-1",
        input: "6\n12 45 7 23 89 14",
        expectedOutput: "89 4",
        explanation: "Giá trị lớn nhất là 89 nằm ở chỉ số 4 (đếm từ 0).",
      },
      {
        id: "pub-2",
        input: "5\n10 50 30 50 20",
        expectedOutput: "50 1",
        explanation: "50 xuất hiện tại chỉ số 1 và 3; chỉ số đầu tiên là 1.",
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        input: "0\n",
        expectedOutput: "EMPTY",
        explanation: "Trường hợp biên N = 0.",
      },
      {
        id: "hid-2",
        input: "4\n-100 -50 -200 -50",
        expectedOutput: "-50 1",
        explanation: "Mảng toàn số âm trùng lặp.",
      },
      {
        id: "hid-3",
        input: "1\n42",
        expectedOutput: "42 0",
        explanation: "Mảng chỉ có 1 phần tử.",
      },
    ],
    solutionCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    if (n == 0) {
        cout << "EMPTY";
        return 0;
    }
    vector<int> a(n);
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    int maxVal = a[0];
    int maxIdx = 0;
    for (int i = 1; i < n; ++i) {
        if (a[i] > maxVal) {
            maxVal = a[i];
            maxIdx = i;
        }
    }
    cout << maxVal << " " << maxIdx;
    return 0;
}
`,
    solutionExplanation:
      "### Phân tích thuật toán\n- Giả sử `a[0]` là phần tử lớn nhất tạm thời. Trong vòng lặp từ $i = 1$ đến $N - 1$, ta thực hiện đúng $N - 1$ phép so sánh `a[i] > maxVal`.\n- Nhờ dùng phép so sánh chặt `>` (thay vì `>=`), nếu có nhiều phần tử cùng đạt giá trị lớn nhất, `maxIdx` luôn giữ nguyên vị trí đầu tiên.\n\n### Đánh giá độ phức tạp\n- **Thời gian**: $T(N) = O(N)$ cho cả 3 trường hợp (tốt nhất, trung bình, xấu nhất) vì luôn phải kiểm tra hết toàn bộ $N - 1$ phần tử còn lại.\n- **Không gian**: $O(N)$ để lưu mảng `a`.",
    solutionVisual: {
      label: "Minh họa tìm phần tử lớn nhất O(n)",
      buildTrace: () => generateCh1FindMaxTrace("12 45 7 89 23 89 14"),
    },
  },
  {
    id: "ex-ch1-prime-check",
    lessonId: "ch1-complexity-analysis",
    title: "Kiểm tra số nguyên tố N và đếm số ước trong O(√N)",
    difficulty: "advanced",
    statementMarkdown:
      "Cho một số nguyên không âm $N$ ($0 \\le N \\le 10^{12}$). Hãy viết chương trình sử dụng thuật toán tối ưu với độ phức tạp $O(\\sqrt{N})$ để:\n1. Kiểm tra $N$ có phải là **số nguyên tố** hay không (in `YES` hoặc `NO` trên dòng đầu tiên).\n2. Đếm tổng số **ước nguyên dương** của $N$ (in trên dòng thứ hai; quy ước với $N = 0$ thì in `0`).",
    constraints: [
      "$0 \\le N \\le 10^{12}$ (cần dùng kiểu `long long`)",
      "Độ phức tạp thời gian: $O(\\sqrt{N})$",
      "Độ phức tạp không gian phụ: $O(1)$",
    ],
    scaffolding: {
      level1_fill_blank: {
        starterCode: `#include <iostream>
using namespace std;

int main() {
    long long n;
    if (!(cin >> n)) return 0;
    if (n == 0) {
        cout << "NO\\n0";
        return 0;
    }

    long long divCount = 0;
// [EDIT_START]
    for (long long i = 1; /* __BLANK_1__ */; ++i) {
        if (n % i == 0) {
            divCount++;
            if (/* __BLANK_2__ */) {
                divCount++;
            }
        }
    }
// [EDIT_END]

    cout << (divCount == 2 ? "YES" : "NO") << "\\n";
    cout << divCount;
    return 0;
}
`,
        blanks: [
          {
            id: "BLANK_1",
            hint: "Điều kiện dừng vòng lặp ở căn bậc hai của n (tránh tràn số bằng i * i <= n)",
            answer: "i * i <= n",
          },
          {
            id: "BLANK_2",
            hint: "Chỉ cộng thêm ước đối xứng n / i khi i không phải là căn bậc hai đúng của n",
            answer: "i * i != n",
          },
        ],
      },
      level2_checkpoints: {
        starterCode: `#include <iostream>
using namespace std;

int main() {
    long long n;
    if (!(cin >> n)) return 0;
    // [Chặng 1]: Xử lý trường hợp biên n == 0

    // [Chặng 2]: Duyệt i từ 1 đến sqrt(n) để đếm các cặp ước (i, n / i)

    // [Chặng 3]: Dựa vào divCount == 2 để kết luận YES/NO và in divCount
    return 0;
}
`,
        checkpoints: [
          {
            id: "cp-1",
            title: "Chặng 1: Xử lý kiểu long long và biên N = 0",
            description: "Khai báo `long long n` và xử lý riêng `n == 0` (in `NO` và `0`).",
            requiredPatterns: ["long\\s+long", "n\\s*==\\s*0"],
            patternHint: "Dùng `long long` để chứa $N \\le 10^{12}$ và kiểm tra `if (n == 0)`.",
          },
          {
            id: "cp-2",
            title: "Chặng 2: Đếm ước theo cặp trong O(√N)",
            description: "Duyệt `i * i <= n`, nếu `n % i == 0` thì tăng `divCount` cho `i` và `n / i` (nếu `i != n / i`).",
            requiredPatterns: ["i\\s*\\*\\s*i\\s*<=\\s*n", "n\\s*%\\s*i\\s*==\\s*0"],
            patternHint: "Dùng điều kiện `i * i <= n` và kiểm tra `if (i * i != n)` trước khi cộng ước thứ hai.",
          },
          {
            id: "cp-3",
            title: "Chặng 3: Kết luận số nguyên tố",
            description: "Số nguyên tố là số có đúng 2 ước nguyên dương (`divCount == 2`).",
            requiredPatterns: ["divCount\\s*==\\s*2", "YES", "NO"],
            patternHint: "In `YES` nếu `divCount == 2`, ngược lại in `NO`, sau đó in `divCount`.",
            testCase: {
              input: "29",
              expectedOutput: "YES\n2",
            },
          },
        ],
      },
      level3_progressive_hints: {
        starterCode: `#include <iostream>
using namespace std;

int main() {
    // Viết lời giải C++14 của bạn tại đây
    return 0;
}
`,
        hints: [
          {
            tier: 1,
            label: "Gợi ý 1: Ý tưởng",
            content:
              "Mỗi ước $i \\le \\sqrt{N}$ của $N$ luôn đi kèm một ước đối xứng $N / i \\ge \\sqrt{N}$. Do đó chỉ cần duyệt $i$ từ $1$ đến $\\lfloor\\sqrt{N}\\rfloor$. Nếu $N$ có đúng $2$ ước nguyên dương ($1$ và chính nó) thì $N$ là số nguyên tố.",
          },
          {
            tier: 2,
            label: "Gợi ý 2: Mã giả",
            content:
              "1. Đọc `n` (`long long`). Nếu `n == 0` in `NO\\n0` và thoát.\n2. `divCount = 0`.\n3. Lặp `i` từ `1` trong khi `i * i <= n`: nếu `n % i == 0`, tăng `divCount` thêm 1; nếu `i * i != n`, tăng `divCount` thêm 1.\n4. Nếu `divCount == 2` in `YES`, ngược lại `NO`; dòng 2 in `divCount`.",
          },
          {
            tier: 3,
            label: "Gợi ý 3: Gợi ý cú pháp C++",
            content:
              "```cpp\nlong long divCount = 0;\nfor (long long i = 1; i * i <= n; ++i) {\n    if (n % i == 0) {\n        divCount++;\n        if (i * i != n) divCount++;\n    }\n}\n```",
          },
        ],
      },
    },
    publicTestCases: [
      {
        id: "pub-1",
        input: "29",
        expectedOutput: "YES\n2",
        explanation: "29 là số nguyên tố và có 2 ước là 1, 29.",
      },
      {
        id: "pub-2",
        input: "36",
        expectedOutput: "NO\n9",
        explanation: "36 là số chính phương có 9 ước: 1, 2, 3, 4, 6, 9, 12, 18, 36.",
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        input: "1",
        expectedOutput: "NO\n1",
        explanation: "Số 1 chỉ có 1 ước nên không phải số nguyên tố.",
      },
      {
        id: "hid-2",
        input: "0",
        expectedOutput: "NO\n0",
        explanation: "Biên N = 0.",
      },
      {
        id: "hid-3",
        input: "999999999989",
        expectedOutput: "YES\n2",
        explanation: "Số nguyên tố lớn gần 10^12 kiểm tra hiệu năng O(sqrt(N)) và kiểu long long.",
      },
    ],
    solutionCode: `#include <iostream>
using namespace std;

int main() {
    long long n;
    if (!(cin >> n)) return 0;
    if (n == 0) {
        cout << "NO\\n0";
        return 0;
    }

    long long divCount = 0;
    for (long long i = 1; i * i <= n; ++i) {
        if (n % i == 0) {
            divCount++;
            if (i * i != n) {
                divCount++;
            }
        }
    }

    cout << (divCount == 2 ? "YES" : "NO") << "\\n";
    cout << divCount;
    return 0;
}
`,
    solutionExplanation:
      "### Phân tích thuật toán\n- Nếu $i$ là ước của $N$ thì $N / i$ cũng là ước của $N$. Vì $\\min(i, N/i) \\le \\sqrt{N}$, ta chỉ cần duyệt $i$ từ $1$ đến $\\lfloor\\sqrt{N}\\rfloor$ bằng điều kiện `i * i <= n` (tránh sai số dấu phẩy động của `sqrt`).\n- Lưu ý khi $N$ là số chính phương ($i^2 = N$), hai ước $i$ và $N/i$ trùng nhau nên chỉ tính $1$ lần (`if (i * i != n)`).\n- Một số nguyên dương $N$ là số nguyên tố khi và chỉ khi nó có đúng $2$ ước nguyên dương.\n\n### Đánh giá độ phức tạp\n- **Thời gian**: $O(\\sqrt{N})$ — với $N = 10^{12}$, vòng lặp chỉ chạy tối đa $10^6$ bước.\n- **Không gian**: $O(1)$.",
    solutionVisual: {
      label: "Minh họa đếm số phép toán & phân tích Big-O",
      buildTrace: () => generateCh1NestedCountOpsTrace("2, 3, 5, 7, 11"),
    },
  },
];

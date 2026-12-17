import type { ExerciseItem } from "./types";
import {
  generateBacktrackNQueensTrace,
  generateGcdRecursionTrace,
  generateHanoiTrace,
} from "@/lib/viz/generators/ch3Recursion";

export const CH3_EXERCISES: ExerciseItem[] = [
  {
    id: "ex-ch3-recursive-gcd",
    lessonId: "ch3-recursion-fundamentals",
    title: "Tìm Ước chung lớn nhất (GCD) và Bội chung nhỏ nhất (LCM) bằng đệ quy Euclid",
    difficulty: "basic",
    statementMarkdown:
      "Cho hai số nguyên không âm $a$ và $b$ ($0 \\le a, b \\le 10^9$). Hãy viết hàm **đệ quy** sử dụng thuật toán Euclid để tính:\n1. **Ước chung lớn nhất** $\\gcd(a, b)$.\n2. **Bội chung nhỏ nhất** $\\text{lcm}(a, b) = \\frac{a}{\\gcd(a, b)} \\times b$ (quy ước nếu $a = 0$ hoặc $b = 0$ thì $\\text{lcm}(a, b) = 0$).\n\nIn ra hai số `gcd lcm` trên một dòng, cách nhau bởi một khoảng trắng.",
    constraints: [
      "$0 \\le a, b \\le 10^9$",
      "Sử dụng kiểu `long long` để tránh tràn số khi tính $\\text{lcm}(a, b)$",
      "Bắt buộc dùng hàm đệ quy cho $\\gcd(a, b)$",
      "Độ phức tạp thời gian: $O(\\log(\\min(a, b)))$",
    ],
    scaffolding: {
      level1_fill_blank: {
        starterCode: `#include <iostream>
using namespace std;

// [EDIT_START]
long long gcd(long long a, long long b) {
    if (/* __BLANK_1__ */) return a;
    return gcd(b, /* __BLANK_2__ */);
}
// [EDIT_END]

int main() {
    long long a, b;
    if (!(cin >> a >> b)) return 0;
    long long g = gcd(a, b);
    long long l = (g == 0) ? 0 : (a / g) * b;
    cout << g << " " << l;
    return 0;
}
`,
        blanks: [
          {
            id: "BLANK_1",
            hint: "Điều kiện dừng (neo đệ quy) của thuật toán Euclid khi b bằng 0",
            answer: "b == 0",
          },
          {
            id: "BLANK_2",
            hint: "Phần dư của a khi chia cho b",
            answer: "a % b",
          },
        ],
      },
      level2_checkpoints: {
        starterCode: `#include <iostream>
using namespace std;

// [Chặng 1]: Viết hàm đệ quy gcd(long long a, long long b) theo thuật toán Euclid

int main() {
    long long a, b;
    if (!(cin >> a >> b)) return 0;
    // [Chặng 2]: Gọi gcd(a, b) và tính lcm = (g == 0) ? 0 : (a / g) * b

    // [Chặng 3]: In ra g và l cách nhau bởi khoảng trắng
    return 0;
}
`,
        checkpoints: [
          {
            id: "cp-1",
            title: "Chặng 1: Hàm đệ quy Euclid",
            description: "Cài đặt `gcd(a, b)` với neo `if (b == 0) return a;` và lời gọi đệ quy `gcd(b, a % b)`.",
            requiredPatterns: ["b\\s*==\\s*0", "gcd\\s*\\(\\s*b\\s*,\\s*a\\s*%\\s*b\\s*\\)"],
            patternHint: "Cần có neo `if (b == 0) return a;` và `return gcd(b, a % b);`.",
          },
          {
            id: "cp-2",
            title: "Chặng 2: Tính LCM an toàn không tràn số",
            description: "Chia trước khi nhân: `(a / g) * b` và xử lý trường hợp `g == 0`.",
            requiredPatterns: ["long\\s+long", "a\\s*/\\s*g"],
            patternHint: "Dùng `long long` và thực hiện `(a / g) * b` để tránh tràn số trung gian.",
          },
          {
            id: "cp-3",
            title: "Chặng 3: Xuất kết quả",
            description: "In ra `gcd` và `lcm` trên cùng một dòng.",
            requiredPatterns: ["cout\\s*<<"],
            patternHint: "In kết quả dạng `cout << g << \" \" << l;`.",
            testCase: {
              input: "48 18",
              expectedOutput: "6 144",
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
              "Theo bổ đề Euclid: $\\gcd(a, b) = \\gcd(b, a \\bmod b)$ với mọi $b > 0$, và $\\gcd(a, 0) = a$. Sau khi có $g = \\gcd(a, b)$, ta tính $\\text{lcm}(a, b) = (a / g) \\times b$ (chia trước nhân để tránh tràn số `long long`).",
          },
          {
            tier: 2,
            label: "Gợi ý 2: Mã giả",
            content:
              "1. Hàm `gcd(a, b)`: nếu `b == 0` trả về `a`; ngược lại trả về `gcd(b, a % b)`.\n2. Trong `main`: đọc `a, b`; tính `g = gcd(a, b)`; nếu `g == 0` thì `l = 0` ngược lại `l = (a / g) * b`.\n3. In `g` và `l`.",
          },
          {
            tier: 3,
            label: "Gợi ý 3: Gợi ý cú pháp C++",
            content:
              "```cpp\nlong long gcd(long long a, long long b) {\n    if (b == 0) return a;\n    return gcd(b, a % b);\n}\n```",
          },
        ],
      },
    },
    publicTestCases: [
      {
        id: "pub-1",
        input: "48 18",
        expectedOutput: "6 144",
        explanation: "gcd(48, 18) = 6 và lcm(48, 18) = (48 / 6) * 18 = 144.",
      },
      {
        id: "pub-2",
        input: "17 13",
        expectedOutput: "1 221",
        explanation: "Hai số nguyên tố cùng nhau có gcd = 1.",
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        input: "0 25",
        expectedOutput: "25 0",
        explanation: "Biên có một số bằng 0: gcd(0, 25) = 25, lcm = 0.",
      },
      {
        id: "hid-2",
        input: "0 0",
        expectedOutput: "0 0",
        explanation: "Biên cả hai số bằng 0.",
      },
      {
        id: "hid-3",
        input: "1000000000 999999999",
        expectedOutput: "1 999999999000000000",
        explanation: "Kiểm tra kiểu long long với hai số lớn gần 10^9.",
      },
    ],
    solutionCode: `#include <iostream>
using namespace std;

long long gcd(long long a, long long b) {
    if (b == 0) return a;
    return gcd(b, a % b);
}

int main() {
    long long a, b;
    if (!(cin >> a >> b)) return 0;
    long long g = gcd(a, b);
    long long l = (g == 0) ? 0 : (a / g) * b;
    cout << g << " " << l;
    return 0;
}
`,
    solutionExplanation:
      "### Phân tích thuật toán\n- **Thuật toán Euclid đệ quy đuôi**: Dựa trên tính chất $\\gcd(a, b) = \\gcd(b, a \\bmod b)$ khi $b > 0$ và neo $\\gcd(a, 0) = a$.\n- **Tính LCM**: Sử dụng công thức $(a / \\gcd(a, b)) \\times b$ để tránh tràn số khi $a \\times b$ vượt quá $10^{18}$ hoặc tiệm cận giới hạn `long long`.\n\n### Đánh giá độ phức tạp\n- **Thời gian**: $O(\\log(\\min(a, b)))$ — theo định lý Lamé, số bước đệ quy không vượt quá $5$ lần số chữ số của số nhỏ hơn.\n- **Không gian**: $O(\\log(\\min(a, b)))$ cho ngăn xếp lời gọi đệ quy (hoặc $O(1)$ nếu trình biên dịch tối ưu đệ quy đuôi).",
    solutionVisual: {
      label: "Minh họa đệ quy đuôi Euclid gcd(48, 18)",
      buildTrace: () => generateGcdRecursionTrace("48 18", "18"),
    },
  },
  {
    id: "ex-ch3-tower-of-hanoi",
    lessonId: "ch3-recursion-backtracking",
    title: "Bài toán Tháp Hà Nội",
    difficulty: "medium",
    statementMarkdown:
      "Cho $N$ chiếc đĩa có kích thước đôi một khác nhau được xếp chồng lên nhau theo thứ tự nhỏ dần từ dưới lên trên tại cọc `A`. Cần chuyển toàn bộ $N$ đĩa sang cọc đích `C` thông qua cọc trung gian `B` với quy tắc:\n1. Mỗi lần chỉ được di chuyển $1$ đĩa trên cùng của một cọc.\n2. Không bao giờ được đặt đĩa lớn hơn lên trên đĩa nhỏ hơn.\n\n**Đầu vào**: Số nguyên dương $N$ ($1 \\le N \\le 10$).\n**Đầu ra**: Dòng đầu tiên in tổng số bước di chuyển ($2^N - 1$). Các dòng tiếp theo, mỗi dòng in một bước di chuyển theo định dạng `X -> Y` (ví dụ `A -> C`).",
    constraints: [
      "$1 \\le N \\le 10$",
      "Số bước di chuyển tối thiểu luôn là $2^N - 1$",
      "Độ phức tạp thời gian: $O(2^N)$, không gian phụ (Call Stack): $O(N)$",
    ],
    scaffolding: {
      level1_fill_blank: {
        starterCode: `#include <iostream>
using namespace std;

// [EDIT_START]
void hanoi(int n, char src, char aux, char dst) {
    if (n == 1) {
        cout << src << " -> " << dst << "\\n";
        return;
    }
    /* __BLANK_1__ */
    cout << src << " -> " << dst << "\\n";
    /* __BLANK_2__ */
}
// [EDIT_END]

int main() {
    int n;
    if (!(cin >> n)) return 0;
    long long totalMoves = (1LL << n) - 1;
    cout << totalMoves << "\\n";
    hanoi(n, 'A', 'B', 'C');
    return 0;
}
`,
        blanks: [
          {
            id: "BLANK_1",
            hint: "Chuyển n - 1 đĩa từ cọc nguồn src sang cọc trung gian aux, dùng dst làm cọc phụ",
            answer: "hanoi(n - 1, src, dst, aux);",
          },
          {
            id: "BLANK_2",
            hint: "Chuyển n - 1 đĩa từ cọc trung gian aux sang cọc đích dst, dùng src làm cọc phụ",
            answer: "hanoi(n - 1, aux, src, dst);",
          },
        ],
      },
      level2_checkpoints: {
        starterCode: `#include <iostream>
using namespace std;

// [Chặng 1]: Viết hàm đệ quy hanoi(int n, char src, char aux, char dst)

int main() {
    int n;
    if (!(cin >> n)) return 0;
    // [Chặng 2]: In ra tổng số bước (1LL << n) - 1

    // [Chặng 3]: Gọi hanoi(n, 'A', 'B', 'C') để in từng bước di chuyển
    return 0;
}
`,
        checkpoints: [
          {
            id: "cp-1",
            title: "Chặng 1: Neo và 2 lời gọi đệ quy Tháp Hà Nội",
            description: "Xử lý neo `n == 1`, sau đó chuyển `n - 1` đĩa sang cọc phụ, chuyển đĩa lớn nhất sang đích, và chuyển `n - 1` đĩa từ phụ sang đích.",
            requiredPatterns: ["n\\s*==\\s*1", "hanoi\\s*\\(\\s*n\\s*-\\s*1"],
            patternHint: "Cần có neo `if (n == 1)` và hai lời gọi `hanoi(n - 1, ...)`.",
          },
          {
            id: "cp-2",
            title: "Chặng 2: Tính tổng số bước 2^N - 1",
            description: "In `(1LL << n) - 1` ở dòng đầu tiên trước khi in các bước di chuyển.",
            requiredPatterns: ["<<\\s*n"],
            patternHint: "Dùng phép dịch bit `(1LL << n) - 1` để tính chính xác $2^n - 1$.",
          },
          {
            id: "cp-3",
            title: "Chặng 3: Định dạng xuất X -> Y",
            description: "Mỗi bước in đúng định dạng `src -> dst` trên một dòng.",
            requiredPatterns: ["->"],
            patternHint: "In ra `cout << src << \" -> \" << dst << \"\\n\";`.",
            testCase: {
              input: "2",
              expectedOutput: "3\nA -> B\nA -> C\nB -> C",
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
              "Để chuyển $n$ đĩa từ `A` sang `C` qua `B`: (1) Chuyển $n - 1$ đĩa trên cùng từ `A` sang `B` (mượn `C`); (2) Chuyển đĩa thứ $n$ (to nhất) từ `A` sang `C`; (3) Chuyển $n - 1$ đĩa từ `B` sang `C` (mượn `A`).",
          },
          {
            tier: 2,
            label: "Gợi ý 2: Mã giả",
            content:
              "1. In `(1LL << n) - 1`.\n2. Hàm `hanoi(n, src, aux, dst)`:\n   - Nếu `n == 1`: in `src -> dst`, return.\n   - `hanoi(n - 1, src, dst, aux)`.\n   - In `src -> dst`.\n   - `hanoi(n - 1, aux, src, dst)`.",
          },
          {
            tier: 3,
            label: "Gợi ý 3: Gợi ý cú pháp C++",
            content:
              "```cpp\nvoid hanoi(int n, char src, char aux, char dst) {\n    if (n == 1) { cout << src << \" -> \" << dst << \"\\n\"; return; }\n    hanoi(n - 1, src, dst, aux);\n    cout << src << \" -> \" << dst << \"\\n\";\n    hanoi(n - 1, aux, src, dst);\n}\n```",
          },
        ],
      },
    },
    publicTestCases: [
      {
        id: "pub-1",
        input: "2",
        expectedOutput: "3\nA -> B\nA -> C\nB -> C",
        explanation: "Với N = 2 cần 3 bước: chuyển đĩa nhỏ sang B, đĩa lớn sang C, đĩa nhỏ từ B sang C.",
      },
      {
        id: "pub-2",
        input: "3",
        expectedOutput: "7\nA -> C\nA -> B\nC -> B\nA -> C\nB -> A\nB -> C\nA -> C",
        explanation: "Với N = 3 cần 2^3 - 1 = 7 bước di chuyển.",
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        input: "1",
        expectedOutput: "1\nA -> C",
        explanation: "Trường hợp neo N = 1.",
      },
      {
        id: "hid-2",
        input: "4",
        expectedOutput:
          "15\nA -> B\nA -> C\nB -> C\nA -> B\nC -> A\nC -> B\nA -> B\nA -> C\nB -> C\nB -> A\nC -> A\nB -> C\nA -> B\nA -> C\nB -> C",
        explanation: "Kiểm tra N = 4 với 15 bước.",
      },
      {
        id: "hid-3",
        input: "5",
        expectedOutput:
          "31\nA -> C\nA -> B\nC -> B\nA -> C\nB -> A\nB -> C\nA -> C\nA -> B\nC -> B\nC -> A\nB -> A\nC -> B\nA -> C\nA -> B\nC -> B\nA -> C\nB -> A\nB -> C\nA -> C\nB -> A\nC -> B\nC -> A\nB -> A\nB -> C\nA -> C\nA -> B\nC -> B\nA -> C\nB -> A\nB -> C\nA -> C",
        explanation: "Kiểm tra N = 5 với 31 bước.",
      },
    ],
    solutionCode: `#include <iostream>
using namespace std;

void hanoi(int n, char src, char aux, char dst) {
    if (n == 1) {
        cout << src << " -> " << dst << "\\n";
        return;
    }
    hanoi(n - 1, src, dst, aux);
    cout << src << " -> " << dst << "\\n";
    hanoi(n - 1, aux, src, dst);
}

int main() {
    int n;
    if (!(cin >> n)) return 0;
    long long totalMoves = (1LL << n) - 1;
    cout << totalMoves << "\\n";
    hanoi(n, 'A', 'B', 'C');
    return 0;
}
`,
    solutionExplanation:
      "### Phân tích thuật toán\n- Bài toán Tháp Hà Nội kích thước $n$ được phân rã thành $2$ bài toán con kích thước $n - 1$ và $1$ bước chuyển đĩa lớn nhất:\n  $$T(n) = 2T(n - 1) + 1, \\quad T(1) = 1 \\implies T(n) = 2^n - 1$$\n\n### Đánh giá độ phức tạp\n- **Thời gian**: $O(2^N)$ vì tổng số bước di chuyển là $2^N - 1$.\n- **Không gian**: $O(N)$ cho độ sâu tối đa của ngăn xếp lời gọi đệ quy (Call Stack).",
    solutionVisual: {
      label: "Minh họa cây đệ quy Tháp Hà Nội (n = 3)",
      buildTrace: () => generateHanoiTrace("3"),
    },
  },
  {
    id: "ex-ch3-n-queens",
    lessonId: "ch3-recursion-backtracking",
    title: "Đếm số cách đặt N quân hậu (N-Queens) bằng Quay lui",
    difficulty: "advanced",
    statementMarkdown:
      "Cho bàn cờ vua kích thước $N \\times N$ ($1 \\le N \\le 12$). Hãy sử dụng thuật toán **Quay lui (Backtracking)** để đếm tổng số cách đặt $N$ quân hậu lên bàn cờ sao cho không có hai quân hậu nào ăn nhau (không cùng hàng, không cùng cột, không cùng đường chéo chính hay đường chéo phụ).\n\nIn ra một số nguyên duy nhất là số lượng nghiệm hợp lệ.",
    constraints: [
      "$1 \\le N \\le 12$",
      "Kiểm tra nhanh cột và 2 đường chéo trong $O(1)$ bằng mảng đánh dấu",
      "Độ phức tạp thời gian: $O(N!)$ có cắt tỉa; không gian phụ: $O(N)$",
    ],
    scaffolding: {
      level1_fill_blank: {
        starterCode: `#include <iostream>
using namespace std;

int n, ans = 0;
bool colUsed[20], diag1[40], diag2[40];

// [EDIT_START]
void Try(int row) {
    if (row == n) {
        ans++;
        return;
    }
    for (int col = 0; col < n; ++col) {
        if (!colUsed[col] && !diag1[/* __BLANK_1__ */] && !diag2[/* __BLANK_2__ */]) {
            colUsed[col] = diag1[row - col + n] = diag2[row + col] = true;
            Try(row + 1);
            colUsed[col] = diag1[row - col + n] = diag2[row + col] = false;
        }
    }
}
// [EDIT_END]

int main() {
    if (!(cin >> n)) return 0;
    Try(0);
    cout << ans;
    return 0;
}
`,
        blanks: [
          {
            id: "BLANK_1",
            hint: "Chỉ số đường chéo chính (hiệu row - col được dịch + n để không âm)",
            answer: "row - col + n",
          },
          {
            id: "BLANK_2",
            hint: "Chỉ số đường chéo phụ (tổng row + col)",
            answer: "row + col",
          },
        ],
      },
      level2_checkpoints: {
        starterCode: `#include <iostream>
using namespace std;

int n, ans = 0;
bool colUsed[20], diag1[40], diag2[40];

// [Chặng 1]: Khai báo hàm Try(int row) với điều kiện dừng row == n thì tăng ans

// [Chặng 2]: Trong vòng lặp col = 0..n-1, kiểm tra an toàn, đánh dấu, đệ quy Try(row + 1), rồi bỏ đánh dấu (backtrack)

int main() {
    if (!(cin >> n)) return 0;
    // [Chặng 3]: Gọi Try(0) và in ra ans
    return 0;
}
`,
        checkpoints: [
          {
            id: "cp-1",
            title: "Chặng 1: Điều kiện dừng đệ quy",
            description: "Khi đã đặt xong đủ $N$ hàng (`row == n`), tăng biến đếm nghiệm `ans++` và trả về.",
            requiredPatterns: ["row\\s*==\\s*n", "ans\\+\\+"],
            patternHint: "Kiểm tra `if (row == n) { ans++; return; }` ở đầu hàm `Try`.",
          },
          {
            id: "cp-2",
            title: "Chặng 2: Cắt tỉa & Hoàn tác trạng thái (Backtrack)",
            description: "Kiểm tra cột `col`, đường chéo chính `row - col + n`, đường chéo phụ `row + col`; đánh dấu `true` trước khi gọi `Try(row + 1)` và trả về `false` sau khi quay lui.",
            requiredPatterns: ["Try\\s*\\(\\s*row\\s*\\+\\s*1\\s*\\)", "false"],
            patternHint: "Sau khi `Try(row + 1)` kết thúc, phải gán lại `false` cho các mảng đánh dấu để thử cột tiếp theo.",
          },
          {
            id: "cp-3",
            title: "Chặng 3: Khởi chạy từ hàng 0",
            description: "Gọi `Try(0)` và in ra tổng số nghiệm `ans`.",
            requiredPatterns: ["Try\\s*\\(\\s*0\\s*\\)", "cout\\s*<<\\s*ans"],
            patternHint: "Gọi `Try(0); cout << ans;` trong `main()`.",
            testCase: {
              input: "4",
              expectedOutput: "2",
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
              "Đặt lần lượt từng quân hậu trên mỗi hàng `row` từ `0` đến `n - 1`. Dùng $3$ mảng boolean để kiểm tra $O(1)$ xem cột `col`, đường chéo chính (`row - col + n`) và đường chéo phụ (`row + col`) đã bị chiếm chưa.",
          },
          {
            tier: 2,
            label: "Gợi ý 2: Mã giả",
            content:
              "Hàm `Try(row)`:\n1. Nếu `row == n`: `ans++`, return.\n2. Với `col = 0 .. n - 1`:\n   - Nếu `!colUsed[col] && !diag1[row - col + n] && !diag2[row + col]`:\n     - Đánh dấu cả 3 mảng thành `true`.\n     - Gọi `Try(row + 1)`.\n     - Hoàn tác cả 3 mảng thành `false`.",
          },
          {
            tier: 3,
            label: "Gợi ý 3: Gợi ý cú pháp C++",
            content:
              "```cpp\nbool colUsed[20], diag1[40], diag2[40];\n// Trong Try(row):\nif (!colUsed[col] && !diag1[row - col + n] && !diag2[row + col]) {\n    colUsed[col] = diag1[row - col + n] = diag2[row + col] = true;\n    Try(row + 1);\n    colUsed[col] = diag1[row - col + n] = diag2[row + col] = false;\n}\n```",
          },
        ],
      },
    },
    publicTestCases: [
      {
        id: "pub-1",
        input: "4",
        expectedOutput: "2",
        explanation: "Bàn cờ 4x4 có đúng 2 cách đặt 4 quân hậu không ăn nhau.",
      },
      {
        id: "pub-2",
        input: "8",
        expectedOutput: "92",
        explanation: "Bài toán kinh điển 8 quân hậu có 92 nghiệm.",
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        input: "1",
        expectedOutput: "1",
        explanation: "Biên N = 1 có 1 cách đặt.",
      },
      {
        id: "hid-2",
        input: "3",
        expectedOutput: "0",
        explanation: "Không có cách đặt hợp lệ nào cho N = 2 và N = 3.",
      },
      {
        id: "hid-3",
        input: "10",
        expectedOutput: "724",
        explanation: "Kiểm tra hiệu năng quay lui với N = 10.",
      },
    ],
    solutionCode: `#include <iostream>
using namespace std;

int n, ans = 0;
bool colUsed[20], diag1[40], diag2[40];

void Try(int row) {
    if (row == n) {
        ans++;
        return;
    }
    for (int col = 0; col < n; ++col) {
        if (!colUsed[col] && !diag1[row - col + n] && !diag2[row + col]) {
            colUsed[col] = diag1[row - col + n] = diag2[row + col] = true;
            Try(row + 1);
            colUsed[col] = diag1[row - col + n] = diag2[row + col] = false;
        }
    }
}

int main() {
    if (!(cin >> n)) return 0;
    Try(0);
    cout << ans;
    return 0;
}
`,
    solutionExplanation:
      "### Phân tích thuật toán\n- Vì mỗi hàng chỉ được đặt tối đa $1$ quân hậu, ta duyệt theo từng hàng `row` từ $0$ đến $N - 1$.\n- Trên cùng một đường chéo chính (hướng Tây Bắc – Đông Nam), hiệu `row - col` là hằng số (cộng thêm `n` để không âm). Trên cùng đường chéo phụ (hướng Đông Bắc – Tây Nam), tổng `row + col` là hằng số.\n- Nhờ mảng đánh dấu `colUsed`, `diag1`, `diag2`, mỗi bước kiểm tra an toàn và cắt tỉa nhánh sai chỉ tốn $O(1)$.\n\n### Đánh giá độ phức tạp\n- **Thời gian**: $O(N!)$ trong trường hợp tồi nhất, nhưng thực tế nhanh hơn nhiều nhờ cắt tỉa sớm các nhánh vi phạm.\n- **Không gian**: $O(N)$ cho 3 mảng đánh dấu và độ sâu ngăn xếp đệ quy.",
    solutionVisual: {
      label: "Minh họa Quay lui N-Queens (n = 4)",
      buildTrace: () => generateBacktrackNQueensTrace("4"),
    },
  },
];

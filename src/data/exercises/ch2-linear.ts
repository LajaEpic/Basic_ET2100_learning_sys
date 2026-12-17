import type { ExerciseItem } from "./types";
import {
  generateArrayInsertAtTrace,
  generateQueueEnqueueTrace,
  generateStackPushTrace,
} from "@/lib/viz/generators/ch2LinearStructures";

export const CH2_EXERCISES: ExerciseItem[] = [
  {
    id: "ex-ch2-array-insert-delete",
    lessonId: "ch2-array-sequential",
    title: "Chèn và xóa phần tử tại vị trí trong mảng",
    difficulty: "basic",
    statementMarkdown:
      "Cho một danh sách tuần tự (mảng) ban đầu gồm $N$ số nguyên ($0 \\le N \\le 1000$). Tiếp theo có $Q$ thao tác ($1 \\le Q \\le 1000$), mỗi thao tác thuộc một trong hai dạng:\n- `INS pos val`: Chèn giá trị `val` vào chỉ số `pos` ($0 \\le pos \\le \\text{size}$). Các phần tử từ `pos` trở đi dịch sang phải $1$ vị trí.\n- `DEL pos`: Xóa phần tử tại chỉ số `pos` ($0 \\le pos < \\text{size}$). Các phần tử sau `pos` dịch sang trái $1$ vị trí.\n\nSau khi thực hiện xong tất cả $Q$ thao tác, hãy in ra các phần tử còn lại của mảng cách nhau bởi một khoảng trắng. Nếu mảng rỗng, in ra `EMPTY`.",
    constraints: [
      "$0 \\le N \\le 1000$, $1 \\le Q \\le 1000$",
      "Kích thước mảng tối đa sau các phép chèn không vượt quá $2000$",
      "Các chỉ số `pos` trong test luôn hợp lệ",
      "Độ phức tạp mỗi thao tác chèn/xóa: $O(N)$",
    ],
    scaffolding: {
      level1_fill_blank: {
        starterCode: `#include <iostream>
#include <string>
using namespace std;

const int MAXN = 2005;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    int a[MAXN];
    for (int i = 0; i < n; ++i) cin >> a[i];

    int q;
    cin >> q;
    while (q--) {
        string op;
        cin >> op;
        if (op == "INS") {
            int pos, val;
            cin >> pos >> val;
// [EDIT_START]
            for (int i = n; i > pos; --i) {
                a[i] = /* __BLANK_1__ */;
            }
            a[pos] = val;
            n++;
        } else if (op == "DEL") {
            int pos;
            cin >> pos;
            for (int i = pos; i < n - 1; ++i) {
                a[i] = /* __BLANK_2__ */;
            }
            n--;
// [EDIT_END]
        }
    }

    if (n == 0) {
        cout << "EMPTY";
    } else {
        for (int i = 0; i < n; ++i) {
            if (i > 0) cout << " ";
            cout << a[i];
        }
    }
    return 0;
}
`,
        blanks: [
          {
            id: "BLANK_1",
            hint: "Dịch phần tử đứng trước sang phải 1 ô (từ i - 1 sang i)",
            answer: "a[i - 1]",
          },
          {
            id: "BLANK_2",
            hint: "Dịch phần tử đứng sau sang trái 1 ô (từ i + 1 sang i)",
            answer: "a[i + 1]",
          },
        ],
      },
      level2_checkpoints: {
        starterCode: `#include <iostream>
#include <string>
using namespace std;

const int MAXN = 2005;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    int a[MAXN];
    for (int i = 0; i < n; ++i) cin >> a[i];

    int q;
    cin >> q;
    while (q--) {
        string op;
        cin >> op;
        // [Chặng 1]: Nếu op == "INS", dịch phải từ cuối về pos rồi gán a[pos] = val, tăng n

        // [Chặng 2]: Nếu op == "DEL", dịch trái từ pos đến n - 2 rồi giảm n
    }

    // [Chặng 3]: In mảng kết quả hoặc "EMPTY" nếu n == 0
    return 0;
}
`,
        checkpoints: [
          {
            id: "cp-1",
            title: "Chặng 1: Thao tác chèn (INS)",
            description: "Dịch các phần tử `[pos .. n-1]` sang phải bằng vòng lặp lùi `i` từ `n` xuống `pos + 1`.",
            requiredPatterns: ["INS", "a\\[i\\]\\s*=\\s*a\\[i\\s*-\\s*1\\]"],
            patternHint: "Lặp `for (int i = n; i > pos; --i) a[i] = a[i - 1];`, sau đó `a[pos] = val; n++;`.",
          },
          {
            id: "cp-2",
            title: "Chặng 2: Thao tác xóa (DEL)",
            description: "Dịch các phần tử `[pos+1 .. n-1]` sang trái bằng vòng lặp tiến `i` từ `pos` đến `n - 2`.",
            requiredPatterns: ["DEL", "a\\[i\\]\\s*=\\s*a\\[i\\s*\\+\\s*1\\]"],
            patternHint: "Lặp `for (int i = pos; i < n - 1; ++i) a[i] = a[i + 1];`, sau đó `n--;`.",
          },
          {
            id: "cp-3",
            title: "Chặng 3: In mảng kết quả",
            description: "Nếu `n == 0` in `EMPTY`, ngược lại in các phần tử cách nhau 1 dấu cách.",
            requiredPatterns: ["EMPTY", "cout\\s*<<\\s*a\\[i\\]"],
            patternHint: "Kiểm tra `if (n == 0) cout << \"EMPTY\";` trước khi duyệt in mảng.",
            testCase: {
              input: "5\n10 25 30 45 60\n2\nINS 2 99\nDEL 0",
              expectedOutput: "25 99 30 45 60",
            },
          },
        ],
      },
      level3_progressive_hints: {
        starterCode: `#include <iostream>
#include <string>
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
              "Với mảng tĩnh `a[2005]` và kích thước hiện tại `n`: khi chèn tại `pos`, phải dịch từ cuối mảng (`i = n`) lùi về `pos + 1` để không ghi đè mất dữ liệu. Khi xóa tại `pos`, phải dịch từ `i = pos` tiến lên `n - 2`.",
          },
          {
            tier: 2,
            label: "Gợi ý 2: Mã giả",
            content:
              "1. Đọc `n`, đọc `n` số vào `a`, đọc `q`.\n2. Lặp `q` lần đọc chuỗi `op`:\n   - Nếu `op == \"INS\"`: đọc `pos, val`; lặp `i` từ `n` xuống `pos + 1` gán `a[i] = a[i-1]`; gán `a[pos] = val`; `n++`.\n   - Nếu `op == \"DEL\"`: đọc `pos`; lặp `i` từ `pos` tới `n - 2` gán `a[i] = a[i+1]`; `n--`.\n3. Nếu `n == 0` in `EMPTY`, ngược lại in `a[0..n-1]`.",
          },
          {
            tier: 3,
            label: "Gợi ý 3: Gợi ý cú pháp C++",
            content:
              "```cpp\nif (op == \"INS\") {\n    int pos, val;\n    cin >> pos >> val;\n    for (int i = n; i > pos; --i) a[i] = a[i - 1];\n    a[pos] = val;\n    n++;\n}\n```",
          },
        ],
      },
    },
    publicTestCases: [
      {
        id: "pub-1",
        input: "5\n10 25 30 45 60\n2\nINS 2 99\nDEL 0",
        expectedOutput: "25 99 30 45 60",
        explanation: "Chèn 99 vào vị trí 2 -> [10, 25, 99, 30, 45, 60]; xóa vị trí 0 -> [25, 99, 30, 45, 60].",
      },
      {
        id: "pub-2",
        input: "2\n5 10\n2\nDEL 0\nDEL 0",
        expectedOutput: "EMPTY",
        explanation: "Xóa hết cả 2 phần tử khiến mảng trở nên rỗng.",
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        input: "0\n3\nINS 0 10\nINS 1 20\nINS 0 5",
        expectedOutput: "5 10 20",
        explanation: "Bắt đầu từ mảng rỗng N = 0, chèn vào đầu và cuối.",
      },
      {
        id: "hid-2",
        input: "4\n-5 0 5 10\n3\nDEL 3\nINS 3 -99\nDEL 1",
        expectedOutput: "-5 5 -99",
        explanation: "Thao tác ở biên cuối mảng với giá trị âm.",
      },
      {
        id: "hid-3",
        input: "1\n7\n2\nINS 1 7\nDEL 0",
        expectedOutput: "7",
        explanation: "Mảng 1 phần tử trùng lặp.",
      },
    ],
    solutionCode: `#include <iostream>
#include <string>
using namespace std;

const int MAXN = 2005;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    int a[MAXN];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    int q;
    cin >> q;
    while (q--) {
        string op;
        cin >> op;
        if (op == "INS") {
            int pos, val;
            cin >> pos >> val;
            for (int i = n; i > pos; --i) {
                a[i] = a[i - 1];
            }
            a[pos] = val;
            n++;
        } else if (op == "DEL") {
            int pos;
            cin >> pos;
            for (int i = pos; i < n - 1; ++i) {
                a[i] = a[i + 1];
            }
            n--;
        }
    }

    if (n == 0) {
        cout << "EMPTY";
    } else {
        for (int i = 0; i < n; ++i) {
            if (i > 0) cout << " ";
            cout << a[i];
        }
    }
    return 0;
}
`,
    solutionExplanation:
      "### Phân tích thuật toán\n- **Chèn (`INS pos val`)**: Dịch các phần tử từ chỉ số `n - 1` về `pos` sang phải $1$ bước (duyệt ngược từ `n` xuống `pos + 1`) để tạo ô trống tại `pos`, sau đó gán `a[pos] = val` và tăng `n`.\n- **Xóa (`DEL pos`)**: Dịch các phần tử từ `pos + 1` đến `n - 1` sang trái $1$ bước (duyệt xuôi từ `pos` đến `n - 2`) để ghi đè lên `a[pos]`, sau đó giảm `n`.\n\n### Đánh giá độ phức tạp\n- **Thời gian**: $O(N)$ cho mỗi thao tác chèn/xóa ở đầu hoặc giữa mảng ($O(1)$ nếu ở cuối mảng); tổng cho $Q$ thao tác là $O(Q \\cdot (N + Q))$.\n- **Không gian**: $O(N + Q)$ cho mảng tĩnh.",
    solutionVisual: {
      label: "Minh họa thao tác chèn phần tử vào mảng",
      buildTrace: () => generateArrayInsertAtTrace("10 25 30 45 60", "99", "2"),
    },
  },
  {
    id: "ex-ch2-stack-brackets",
    lessonId: "ch2-stack",
    title: "Kiểm tra tính hợp lệ của dấu ngoặc bằng Stack",
    difficulty: "medium",
    statementMarkdown:
      "Cho một chuỗi biểu thức $S$ có độ dài không quá $10^5$ ký tự, có thể chứa các cặp dấu ngoặc `()`, `[]`, `{}` cùng các ký tự khác (chữ cái, chữ số, phép toán). Hãy sử dụng **Ngăn xếp (Stack)** để kiểm tra xem các dấu ngoặc trong $S$ có đóng mở hợp lệ hay không.\n\nMột chuỗi dấu ngoặc được gọi là hợp lệ nếu:\n1. Mọi dấu ngoặc mở đều phải được đóng bởi đúng loại dấu ngoặc tương ứng.\n2. Các dấu ngoặc mở phải được đóng theo đúng thứ tự lồng nhau (LIFO).\n3. Chuỗi không chứa dấu ngoặc nào cũng được xem là hợp lệ.\n\nIn ra `VALID` nếu hợp lệ, ngược lại in ra `INVALID`.",
    constraints: [
      "$0 \\le |S| \\le 10^5$",
      "Chỉ xét 3 loại ngoặc: `()`, `[]`, `{}`",
      "Độ phức tạp thời gian: $O(|S|)$, không gian phụ: $O(|S|)$",
    ],
    scaffolding: {
      level1_fill_blank: {
        starterCode: `#include <iostream>
#include <stack>
#include <string>
using namespace std;

bool isMatch(char open, char close) {
    return (open == '(' && close == ')') ||
           (open == '[' && close == ']') ||
           (open == '{' && close == '}');
}

int main() {
    string s;
    getline(cin, s);
    if (!s.empty() && s.back() == '\\r') s.pop_back();

    stack<char> st;
    bool ok = true;
// [EDIT_START]
    for (int i = 0; i < (int)s.size(); ++i) {
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') {
            /* __BLANK_1__ */
        } else if (c == ')' || c == ']' || c == '}') {
            if (st.empty() || !isMatch(/* __BLANK_2__ */, c)) {
                ok = false;
                break;
            }
            st.pop();
        }
    }
// [EDIT_END]
    if (ok && st.empty()) cout << "VALID";
    else cout << "INVALID";
    return 0;
}
`,
        blanks: [
          {
            id: "BLANK_1",
            hint: "Đẩy dấu ngoặc mở c vào ngăn xếp st",
            answer: "st.push(c);",
          },
          {
            id: "BLANK_2",
            hint: "Lấy ký tự ở đỉnh ngăn xếp st để so khớp với dấu ngoặc đóng c",
            answer: "st.top()",
          },
        ],
      },
      level2_checkpoints: {
        starterCode: `#include <iostream>
#include <stack>
#include <string>
using namespace std;

int main() {
    string s;
    getline(cin, s);
    if (!s.empty() && s.back() == '\\r') s.pop_back();

    stack<char> st;
    bool ok = true;
    // [Chặng 1]: Duyệt từng ký tự c; nếu là ngoặc mở (, [, { thì đẩy vào st

    // [Chặng 2]: Nếu là ngoặc đóng ), ], }, kiểm tra st không rỗng và top() khớp với c rồi pop()

    // [Chặng 3]: Sau vòng lặp, hợp lệ khi ok == true && st.empty()
    return 0;
}
`,
        checkpoints: [
          {
            id: "cp-1",
            title: "Chặng 1: Đẩy ngoặc mở vào Stack",
            description: "Khi gặp `(`, `[` hoặc `{`, thực hiện `st.push(c)`.",
            requiredPatterns: ["st\\.push\\("],
            patternHint: "Dùng `st.push(c);` khi ký tự `c` là dấu ngoặc mở.",
          },
          {
            id: "cp-2",
            title: "Chặng 2: Kiểm tra và rút ngoặc đóng",
            description: "Khi gặp ngoặc đóng, nếu `st.empty()` hoặc `st.top()` không khớp cặp thì đánh dấu `ok = false` và dừng.",
            requiredPatterns: ["st\\.empty\\(\\)", "st\\.top\\(\\)", "st\\.pop\\(\\)"],
            patternHint: "Kiểm tra `st.empty()` trước khi gọi `st.top()`, nếu khớp thì gọi `st.pop()`.",
          },
          {
            id: "cp-3",
            title: "Chặng 3: Kết luận cuối chuỗi",
            description: "Chỉ in `VALID` khi không có lỗi giữa chừng (`ok`) và ngăn xếp đã rỗng (`st.empty()`).",
            requiredPatterns: ["VALID", "INVALID"],
            patternHint: "Kiểm tra `if (ok && st.empty()) cout << \"VALID\"; else cout << \"INVALID\";`.",
            testCase: {
              input: "({[]})",
              expectedOutput: "VALID",
            },
          },
        ],
      },
      level3_progressive_hints: {
        starterCode: `#include <iostream>
#include <stack>
#include <string>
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
              "Ngăn xếp (LIFO) lưu giữ các dấu ngoặc mở chưa được đóng theo thứ tự xuất hiện. Dấu ngoặc mở xuất hiện sau cùng phải được đóng đầu tiên. Bỏ qua các ký tự không phải dấu ngoặc.",
          },
          {
            tier: 2,
            label: "Gợi ý 2: Mã giả",
            content:
              "1. Đọc dòng `s` bằng `getline`.\n2. Khởi tạo `st` rỗng, `ok = true`.\n3. Với mỗi ký tự `c` trong `s`:\n   - Nếu `c` là ngoặc mở: `push(c)`.\n   - Nếu `c` là ngoặc đóng: nếu `st` rỗng hoặc `top()` không cùng cặp với `c` -> `ok = false; break;` ngược lại `pop()`.\n4. Nếu `ok && st.empty()` in `VALID`, ngược lại `INVALID`.",
          },
          {
            tier: 3,
            label: "Gợi ý 3: Gợi ý cú pháp C++",
            content:
              "```cpp\nstack<char> st;\nfor (int i = 0; i < (int)s.size(); ++i) {\n    char c = s[i];\n    if (c == '(' || c == '[' || c == '{') st.push(c);\n    else if (c == ')' || c == ']' || c == '}') {\n        if (st.empty() || !isMatch(st.top(), c)) { ok = false; break; }\n        st.pop();\n    }\n}\n```",
          },
        ],
      },
    },
    publicTestCases: [
      {
        id: "pub-1",
        input: "({[]})",
        expectedOutput: "VALID",
        explanation: "Các cặp ngoặc đóng mở lồng nhau đúng thứ tự LIFO.",
      },
      {
        id: "pub-2",
        input: "([)]",
        expectedOutput: "INVALID",
        explanation: "Đỉnh stack là '[' nhưng gặp ')' nên sai thứ tự đóng ngoặc.",
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        input: "",
        expectedOutput: "VALID",
        explanation: "Chuỗi rỗng không có dấu ngoặc dư thừa.",
      },
      {
        id: "hid-2",
        input: "((a + b) * [c - {d / 2}])",
        expectedOutput: "VALID",
        explanation: "Biểu thức có chứa chữ cái, khoảng trắng và toán tử.",
      },
      {
        id: "hid-3",
        input: "(((",
        expectedOutput: "INVALID",
        explanation: "Còn dư ngoặc mở trong stack sau khi duyệt hết chuỗi.",
      },
      {
        id: "hid-4",
        input: ")(",
        expectedOutput: "INVALID",
        explanation: "Gặp ngoặc đóng khi stack đang rỗng.",
      },
    ],
    solutionCode: `#include <iostream>
#include <stack>
#include <string>
using namespace std;

bool isMatch(char open, char close) {
    return (open == '(' && close == ')') ||
           (open == '[' && close == ']') ||
           (open == '{' && close == '}');
}

int main() {
    string s;
    getline(cin, s);
    if (!s.empty() && s.back() == '\\r') s.pop_back();

    stack<char> st;
    bool ok = true;
    for (int i = 0; i < (int)s.size(); ++i) {
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') {
            st.push(c);
        } else if (c == ')' || c == ']' || c == '}') {
            if (st.empty() || !isMatch(st.top(), c)) {
                ok = false;
                break;
            }
            st.pop();
        }
    }

    if (ok && st.empty()) cout << "VALID";
    else cout << "INVALID";
    return 0;
}
`,
    solutionExplanation:
      "### Phân tích thuật toán\n- Duyệt chuỗi từ trái sang phải:\n  - Gặp dấu ngoặc mở `(`, `[`, `{`: đẩy vào đỉnh `stack`.\n  - Gặp dấu ngoặc đóng `)`, `]`, `}`: nếu `stack` rỗng (thiếu ngoặc mở) hoặc phần tử đỉnh `st.top()` không cùng cặp với ngoặc đóng hiện tại thì kết luận ngay `INVALID`. Ngược lại, gọi `st.pop()` để khớp cặp.\n- Sau khi duyệt hết chuỗi, `stack` phải rỗng hoàn toàn (`st.empty()`) mới đảm bảo không còn ngoặc mở dư thừa.\n\n### Đánh giá độ phức tạp\n- **Thời gian**: $O(|S|)$ vì mỗi ký tự được đẩy vào và lấy ra khỏi `stack` tối đa $1$ lần.\n- **Không gian**: $O(|S|)$ trong trường hợp xấu nhất toàn dấu ngoặc mở.",
    solutionVisual: {
      label: "Minh họa cơ chế Push vào Ngăn xếp (LIFO)",
      buildTrace: () => generateStackPushTrace("10 20 30", "40"),
    },
  },
  {
    id: "ex-ch2-queue-linked-list",
    lessonId: "ch2-queue",
    title: "Triển khai Queue bằng danh sách liên kết đơn",
    difficulty: "advanced",
    statementMarkdown:
      "Hãy tự cài đặt cấu trúc **Hàng đợi (Queue — FIFO)** bằng **danh sách liên kết đơn** với hai con trỏ `frontPtr` ($F$) và `rearPtr` ($R$) (không dùng `std::queue`), sau đó xử lý $Q$ lệnh ($1 \\le Q \\le 10^4$):\n- `ENQUEUE x`: Thêm số nguyên $x$ vào cuối hàng đợi (không in gì).\n- `DEQUEUE`: Lấy và xóa phần tử ở đầu hàng đợi; in ra giá trị vừa lấy (hoặc `EMPTY` nếu hàng đợi rỗng) trên một dòng.\n- `FRONT`: In ra giá trị phần tử đầu hàng đợi mà không xóa (hoặc `EMPTY` nếu hàng đợi rỗng) trên một dòng.",
    constraints: [
      "$1 \\le Q \\le 10^4$",
      "$-10^9 \\le x \\le 10^9$",
      "Mỗi thao tác `ENQUEUE`, `DEQUEUE`, `FRONT` phải đạt độ phức tạp $O(1)$",
    ],
    scaffolding: {
      level1_fill_blank: {
        starterCode: `#include <iostream>
#include <string>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node(int val) : data(val), next(NULL) {}
};

struct LinkedQueue {
    Node* frontPtr;
    Node* rearPtr;
    LinkedQueue() : frontPtr(NULL), rearPtr(NULL) {}

    bool isEmpty() const { return frontPtr == NULL; }

// [EDIT_START]
    void enqueue(int x) {
        Node* p = new Node(x);
        if (rearPtr == NULL) {
            frontPtr = rearPtr = p;
        } else {
            /* __BLANK_1__ */
            rearPtr = p;
        }
    }

    bool dequeue(int& out) {
        if (isEmpty()) return false;
        Node* temp = frontPtr;
        out = temp->data;
        frontPtr = /* __BLANK_2__ */;
        if (frontPtr == NULL) rearPtr = NULL;
        delete temp;
        return true;
    }
// [EDIT_END]

    bool front(int& out) const {
        if (isEmpty()) return false;
        out = frontPtr->data;
        return true;
    }
};

int main() {
    int q;
    if (!(cin >> q)) return 0;
    LinkedQueue dq;
    while (q--) {
        string cmd;
        cin >> cmd;
        if (cmd == "ENQUEUE") {
            int x;
            cin >> x;
            dq.enqueue(x);
        } else if (cmd == "DEQUEUE") {
            int val;
            if (dq.dequeue(val)) cout << val << "\\n";
            else cout << "EMPTY\\n";
        } else if (cmd == "FRONT") {
            int val;
            if (dq.front(val)) cout << val << "\\n";
            else cout << "EMPTY\\n";
        }
    }
    return 0;
}
`,
        blanks: [
          {
            id: "BLANK_1",
            hint: "Nối nút mới p vào sau nút cuối hiện tại rearPtr",
            answer: "rearPtr->next = p;",
          },
          {
            id: "BLANK_2",
            hint: "Di chuyển frontPtr sang nút kế tiếp trước khi giải phóng temp",
            answer: "frontPtr->next",
          },
        ],
      },
      level2_checkpoints: {
        starterCode: `#include <iostream>
#include <string>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node(int val) : data(val), next(NULL) {}
};

// [Chặng 1]: Khai báo struct LinkedQueue với frontPtr, rearPtr và hàm enqueue(int x)

// [Chặng 2]: Cài đặt hàm dequeue(int& out) cập nhật frontPtr (và rearPtr = NULL nếu rỗng), giải phóng bộ nhớ

// [Chặng 3]: Cài đặt hàm front(int& out) và vòng lặp xử lý Q lệnh trong main()
int main() {
    return 0;
}
`,
        checkpoints: [
          {
            id: "cp-1",
            title: "Chặng 1: Cấu trúc Queue DSLK và Enqueue",
            description: "Quản lý `frontPtr` và `rearPtr`. Khi hàng đợi rỗng thì `frontPtr = rearPtr = p`; ngược lại nối `rearPtr->next = p; rearPtr = p;`.",
            requiredPatterns: ["frontPtr", "rearPtr", "rearPtr->next\\s*=\\s*p"],
            patternHint: "Cần cập nhật cả `frontPtr` và `rearPtr` khi chèn vào hàng đợi rỗng.",
          },
          {
            id: "cp-2",
            title: "Chặng 2: Dequeue và giải phóng Node",
            description: "Lưu `temp = frontPtr`, đẩy `frontPtr = frontPtr->next`, nếu `frontPtr == NULL` thì đặt `rearPtr = NULL`, rồi `delete temp`.",
            requiredPatterns: ["delete\\s+", "rearPtr\\s*=\\s*NULL"],
            patternHint: "Đừng quên đặt `rearPtr = NULL` khi lấy phần tử cuối cùng ra khỏi hàng đợi.",
          },
          {
            id: "cp-3",
            title: "Chặng 3: Xử lý chuỗi lệnh",
            description: "Đọc $Q$ lệnh `ENQUEUE`, `DEQUEUE`, `FRONT` và in kết quả tương ứng hoặc `EMPTY`.",
            requiredPatterns: ["ENQUEUE", "DEQUEUE", "FRONT"],
            patternHint: "Xử lý đủ 3 lệnh và in `EMPTY` khi `DEQUEUE` hoặc `FRONT` trên hàng đợi rỗng.",
            testCase: {
              input: "5\nENQUEUE 10\nENQUEUE 20\nFRONT\nDEQUEUE\nDEQUEUE",
              expectedOutput: "10\n10\n20",
            },
          },
        ],
      },
      level3_progressive_hints: {
        starterCode: `#include <iostream>
#include <string>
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
              "Dùng danh sách liên kết đơn với con trỏ đầu `frontPtr` (nơi lấy phần tử ra) và con trỏ cuối `rearPtr` (nơi thêm phần tử vào). Nhờ có `rearPtr`, thao tác `ENQUEUE` chỉ tốn $O(1)$ thay vì phải duyệt từ đầu danh sách.",
          },
          {
            tier: 2,
            label: "Gợi ý 2: Mã giả",
            content:
              "- `enqueue(x)`: tạo nút `p(x)`. Nếu `rearPtr == NULL` thì `frontPtr = rearPtr = p`; ngược lại `rearPtr->next = p; rearPtr = p`.\n- `dequeue()`: nếu `frontPtr == NULL` trả về rỗng; ngược lại lấy `frontPtr->data`, trỏ `frontPtr = frontPtr->next`, nếu `frontPtr == NULL` thì `rearPtr = NULL`, giải phóng nút cũ.",
          },
          {
            tier: 3,
            label: "Gợi ý 3: Gợi ý cú pháp C++",
            content:
              "```cpp\nstruct Node {\n    int data;\n    Node* next;\n    Node(int v) : data(v), next(NULL) {}\n};\n```",
          },
        ],
      },
    },
    publicTestCases: [
      {
        id: "pub-1",
        input: "6\nENQUEUE 15\nENQUEUE 22\nFRONT\nDEQUEUE\nDEQUEUE\nDEQUEUE",
        expectedOutput: "15\n15\n22\nEMPTY",
        explanation: "Thêm 15, 22 -> FRONT là 15 -> DEQUEUE lấy 15 -> DEQUEUE lấy 22 -> DEQUEUE lúc rỗng in EMPTY.",
      },
      {
        id: "pub-2",
        input: "4\nDEQUEUE\nENQUEUE -5\nFRONT\nDEQUEUE",
        expectedOutput: "EMPTY\n-5\n-5",
        explanation: "Hàng đợi ban đầu rỗng, sau đó thêm -5 và lấy ra bình thường.",
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        input: "3\nFRONT\nDEQUEUE\nFRONT",
        expectedOutput: "EMPTY\nEMPTY\nEMPTY",
        explanation: "Tất cả thao tác đều thực hiện trên hàng đợi rỗng.",
      },
      {
        id: "hid-2",
        input: "7\nENQUEUE 1\nDEQUEUE\nENQUEUE 2\nENQUEUE 3\nDEQUEUE\nFRONT\nDEQUEUE",
        expectedOutput: "1\n2\n3\n3",
        explanation: "Kiểm tra tái sử dụng hàng đợi sau khi làm rỗng hoàn toàn (rearPtr phải được reset về NULL).",
      },
      {
        id: "hid-3",
        input: "5\nENQUEUE 100\nENQUEUE 100\nFRONT\nDEQUEUE\nFRONT",
        expectedOutput: "100\n100\n100",
        explanation: "Các phần tử có giá trị trùng lặp.",
      },
    ],
    solutionCode: `#include <iostream>
#include <string>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node(int val) : data(val), next(NULL) {}
};

struct LinkedQueue {
    Node* frontPtr;
    Node* rearPtr;

    LinkedQueue() : frontPtr(NULL), rearPtr(NULL) {}

    ~LinkedQueue() {
        while (frontPtr != NULL) {
            Node* temp = frontPtr;
            frontPtr = frontPtr->next;
            delete temp;
        }
    }

    bool isEmpty() const { return frontPtr == NULL; }

    void enqueue(int x) {
        Node* p = new Node(x);
        if (rearPtr == NULL) {
            frontPtr = rearPtr = p;
        } else {
            rearPtr->next = p;
            rearPtr = p;
        }
    }

    bool dequeue(int& out) {
        if (isEmpty()) return false;
        Node* temp = frontPtr;
        out = temp->data;
        frontPtr = frontPtr->next;
        if (frontPtr == NULL) rearPtr = NULL;
        delete temp;
        return true;
    }

    bool front(int& out) const {
        if (isEmpty()) return false;
        out = frontPtr->data;
        return true;
    }
};

int main() {
    int q;
    if (!(cin >> q)) return 0;
    LinkedQueue dq;
    while (q--) {
        string cmd;
        cin >> cmd;
        if (cmd == "ENQUEUE") {
            int x;
            cin >> x;
            dq.enqueue(x);
        } else if (cmd == "DEQUEUE") {
            int val;
            if (dq.dequeue(val)) cout << val << "\\n";
            else cout << "EMPTY\\n";
        } else if (cmd == "FRONT") {
            int val;
            if (dq.front(val)) cout << val << "\\n";
            else cout << "EMPTY\\n";
        }
    }
    return 0;
}
`,
    solutionExplanation:
      "### Phân tích thuật toán\n- Hàng đợi cài đặt bằng danh sách liên kết đơn duy trì $2$ con trỏ `frontPtr` (đầu) và `rearPtr` (cuối).\n- Khi `enqueue(x)`: cấp phát nút mới `p`. Nếu hàng đợi rỗng, cả `frontPtr` và `rearPtr` cùng trỏ tới `p`; ngược lại nối `rearPtr->next = p` và cập nhật `rearPtr = p`.\n- Khi `dequeue()`: lấy giá trị ở `frontPtr`, dịch `frontPtr = frontPtr->next` và giải phóng nút cũ bằng `delete`. **Lưu ý quan trọng**: nếu sau khi dịch mà `frontPtr == NULL`, phải đặt `rearPtr = NULL` để tránh con trỏ treo (*dangling pointer*) ở lần `enqueue` kế tiếp.\n\n### Đánh giá độ phức tạp\n- **Thời gian**: $O(1)$ cho mỗi lệnh `ENQUEUE`, `DEQUEUE`, `FRONT`; tổng $O(Q)$.\n- **Không gian**: $O(K)$ với $K$ là số phần tử đang có mặt trong hàng đợi.",
    solutionVisual: {
      label: "Minh họa Queue DSLK đơn (Enqueue với F & R)",
      buildTrace: () => generateQueueEnqueueTrace("15 22 38", "51"),
    },
  },
];

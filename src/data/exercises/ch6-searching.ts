import {
  generateBinarySearchTrace,
  generateHashTableTrace,
  generateKmpSearchTrace,
} from "@/lib/viz/generators/ch6SearchHash";
import type { ExerciseItem } from "./types";

export const CH6_EXERCISES: ExerciseItem[] = [
  {
    id: "ex-ch6-binary-search",
    lessonId: "ch6-searching-kmp",
    title: "Tìm kiếm nhị phân (Binary Search)",
    difficulty: "basic",
    statementMarkdown:
      "Cho một mảng gồm $N$ số nguyên đã được sắp xếp **không giảm** $a_0 \\le a_1 \\le \\dots \\le a_{N-1}$ và một giá trị khóa $x$. Hãy cài đặt thuật toán **Tìm kiếm nhị phân (Binary Search)** trả về **chỉ số 0-based nhỏ nhất** của phần tử có giá trị bằng $x$ (nếu $x$ xuất hiện nhiều lần, trả về vị trí đầu tiên; nếu không tìm thấy, trả về `-1`).\n\n**Đầu vào:**\n- Dòng 1: Hai số nguyên $N$ ($0 \\le N \\le 10^5$) và $x$ ($-10^9 \\le x \\le 10^9$).\n- Dòng 2: $N$ số nguyên đã sắp xếp không giảm (nếu $N = 0$ thì không có phần tử nào).\n\n**Đầu ra:**\n- Một số nguyên duy nhất là chỉ số 0-based đầu tiên tìm thấy của $x$, hoặc `-1` nếu không tồn tại.",
    constraints: [
      "$0 \\le N \\le 10^5$",
      "Mảng đầu vào đã được sắp xếp không giảm ($a_0 \\le a_1 \\le \\dots \\le a_{N-1}$)",
      "Độ phức tạp thời gian: $O(\\log N)$",
    ],
    scaffolding: {
      level1_fill_blank: {
        starterCode: `#include <iostream>
#include <vector>
using namespace std;

int binarySearchFirst(const vector<int>& a, int x) {
    int left = 0;
    int right = static_cast<int>(a.size()) - 1;
    int ans = -1;
// [EDIT_START]
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (/* __BLANK_1__ */) {
            ans = mid;
            right = mid - 1;
        } else if (/* __BLANK_2__ */) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
// [EDIT_END]
    return ans;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(NULL);
    int n, x;
    if (!(cin >> n >> x)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    cout << binarySearchFirst(a, x) << "\\n";
    return 0;
}
`,
        blanks: [
          {
            id: "BLANK_1",
            hint: "Điều kiện tìm thấy khóa x tại vị trí giữa mid",
            answer: "a[mid] == x",
          },
          {
            id: "BLANK_2",
            hint: "Nếu a[mid] nhỏ hơn x thì loại bỏ nửa trái (dịch left sang phải)",
            answer: "a[mid] < x",
          },
        ],
      },
      level2_checkpoints: {
        starterCode: `#include <iostream>
#include <vector>
using namespace std;

int binarySearchFirst(const vector<int>& a, int x) {
    int left = 0, right = static_cast<int>(a.size()) - 1, ans = -1;
    // [Chặng 1]: Vòng lặp while (left <= right), tính mid = left + (right - left) / 2
    // [Chặng 2]: Nếu a[mid] == x thì ghi nhận ans = mid và thu hẹp right = mid - 1; ngược lại cập nhật left hoặc right
    return ans;
}

int main() {
    int n, x;
    if (!(cin >> n >> x)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    cout << binarySearchFirst(a, x) << "\\n";
    return 0;
}
`,
        checkpoints: [
          {
            id: "cp-1",
            title: "Chặng 1",
            description:
              "Thiết lập vòng lặp `while (left <= right)` và tính chỉ số giữa an toàn `mid = left + (right - left) / 2`.",
            requiredPatterns: [
              "while\\s*\\(\\s*left\\s*<=\\s*right\\s*\\)",
              "mid\\s*=\\s*left\\s*\\+\\s*\\(\\s*right\\s*-\\s*left\\s*\\)\\s*/\\s*2",
            ],
            patternHint:
              "Dùng `while (left <= right)` và `int mid = left + (right - left) / 2;` để tránh tràn số nguyên khi `left + right` lớn.",
          },
          {
            id: "cp-2",
            title: "Chặng 2",
            description:
              "Xử lý 3 nhánh so sánh `a[mid]` với `x`, lưu `ans = mid` và tiếp tục tìm sang trái (`right = mid - 1`) để đảm bảo chỉ số nhỏ nhất.",
            requiredPatterns: [
              "a\\[mid\\]\\s*==\\s*x",
              "ans\\s*=\\s*mid",
              "a\\[mid\\]\\s*<\\s*x",
            ],
            patternHint:
              "Khi `a[mid] == x`: gán `ans = mid; right = mid - 1;`. Khi `a[mid] < x`: `left = mid + 1;`. Ngược lại: `right = mid - 1;`.",
            testCase: {
              input: "7 16\n2 5 8 12 16 23 38",
              expectedOutput: "4",
            },
          },
        ],
      },
      level3_progressive_hints: {
        starterCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    // Đọc N, x và mảng đã sắp xếp, thực hiện tìm kiếm nhị phân
    return 0;
}
`,
        hints: [
          {
            tier: 1,
            label: "Gợi ý 1: Ý tưởng",
            content:
              "Duy trì đoạn tìm kiếm $[left, right]$. Ở mỗi bước kiểm tra phần tử giữa $mid$: nếu $a[mid] = x$, lưu tạm $ans = mid$ và tiếp tục thu hẹp sang nửa trái $[left, mid - 1]$ để tìm xem còn vị trí nào nhỏ hơn không.",
          },
          {
            tier: 2,
            label: "Gợi ý 2: Mã giả",
            content:
              "1. `left = 0`, `right = n - 1`, `ans = -1`\n2. Trong khi `left <= right`: `mid = left + (right - left) / 2`\n3. Nếu `a[mid] == x`: `ans = mid`, `right = mid - 1`\n4. Nếu `a[mid] < x`: `left = mid + 1`; ngược lại: `right = mid - 1`\n5. Trả về `ans`",
          },
          {
            tier: 3,
            label: "Gợi ý 3: Gợi ý cú pháp C++",
            content:
              "```cpp\nint left = 0, right = (int)a.size() - 1, ans = -1;\nwhile (left <= right) {\n    int mid = left + (right - left) / 2;\n    if (a[mid] == x) { ans = mid; right = mid - 1; }\n    else if (a[mid] < x) left = mid + 1;\n    else right = mid - 1;\n}\n```",
          },
        ],
      },
    },
    publicTestCases: [
      {
        id: "pub-1",
        input: "7 16\n2 5 8 12 16 23 38",
        expectedOutput: "4",
        explanation: "Giá trị 16 nằm ở chỉ số 0-based là 4 (a[4] = 16).",
      },
      {
        id: "pub-2",
        input: "7 15\n2 5 8 12 16 23 38",
        expectedOutput: "-1",
        explanation: "15 không xuất hiện trong mảng nên kết quả là -1.",
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        input: "0 5",
        expectedOutput: "-1",
      },
      {
        id: "hid-2",
        input: "1 10\n10",
        expectedOutput: "0",
      },
      {
        id: "hid-3",
        input: "6 5\n1 5 5 5 8 9",
        expectedOutput: "1",
      },
    ],
    solutionCode: `#include <iostream>
#include <vector>
using namespace std;

int binarySearchFirst(const vector<int>& a, int x) {
    int left = 0;
    int right = static_cast<int>(a.size()) - 1;
    int ans = -1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (a[mid] == x) {
            ans = mid;
            right = mid - 1;
        } else if (a[mid] < x) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return ans;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(NULL);
    int n, x;
    if (!(cin >> n >> x)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    cout << binarySearchFirst(a, x) << "\\n";
    return 0;
}
`,
    solutionExplanation:
      "### Phân tích thuật toán Tìm kiếm nhị phân (Binary Search)\n- **Ý tưởng:** Nhờ tính chất mảng đã sắp xếp, mỗi lần so sánh $x$ với phần tử giữa $a[mid]$ giúp loại bỏ ngay một nửa không gian tìm kiếm. Khi gặp $a[mid] == x$, ta ghi nhận $ans = mid$ và tiếp tục tìm ở nửa trái $[left, mid - 1]$ để tìm chỉ số đầu tiên.\n- **Độ phức tạp thời gian:** $O(\\log N)$ vì kích thước khoảng tìm kiếm giảm đi một nửa sau mỗi vòng lặp.\n- **Độ phức tạp không gian:** $O(1)$ (cài đặt lặp không dùng ngăn xếp đệ quy).",
    solutionVisual: {
      label: "Mô phỏng Tìm kiếm nhị phân x = 16 trên [2, 5, 8, 12, 16, 23, 38]",
      buildTrace: () => generateBinarySearchTrace("2 5 8 12 16 23 38", "16"),
    },
  },
  {
    id: "ex-ch6-kmp-search",
    lessonId: "ch6-searching-kmp",
    title: "Tìm kiếm chuỗi con bằng thuật toán KMP",
    difficulty: "medium",
    statementMarkdown:
      "Cho chuỗi văn bản $V$ có độ dài $N$ và chuỗi mẫu $P$ có độ dài $M$ (cả hai không chứa khoảng trắng). Hãy cài đặt thuật toán **Knuth-Morris-Pratt (KMP)** sử dụng mảng hàm tiền tố `lps` (Longest Prefix Suffix) để tìm **tất cả vị trí xuất hiện (0-based)** của $P$ trong $V$ (kể cả các lần xuất hiện chồng lấn).\n\n**Đầu vào:**\n- Dòng 1: Chuỗi văn bản $V$ ($1 \\le |V| \\le 10^5$).\n- Dòng 2: Chuỗi mẫu $P$ ($1 \\le |P| \\le 10^5$).\n\n**Đầu ra:**\n- In ra trên một dòng tất cả các chỉ số bắt đầu (0-based, tăng dần) mà $P$ xuất hiện trong $V$, cách nhau bởi một khoảng trắng. Nếu $P$ không xuất hiện trong $V$, in `-1`.",
    constraints: [
      "$1 \\le |V|, |P| \\le 10^5$",
      "Chuỗi chỉ gồm các ký tự ASCII in được, không chứa khoảng trắng",
      "Độ phức tạp thời gian: $O(|V| + |P|)$",
    ],
    scaffolding: {
      level1_fill_blank: {
        starterCode: `#include <iostream>
#include <string>
#include <vector>
using namespace std;

vector<int> buildLps(const string& pat) {
    int m = static_cast<int>(pat.size());
    vector<int> lps(m, 0);
    int len = 0;
    int i = 1;
    while (i < m) {
        if (pat[i] == pat[len]) {
            len++;
            lps[i] = len;
            i++;
        } else if (len != 0) {
            len = lps[len - 1];
        } else {
            lps[i] = 0;
            i++;
        }
    }
    return lps;
}

vector<int> kmpSearchAll(const string& text, const string& pat) {
    vector<int> matches;
    int n = static_cast<int>(text.size());
    int m = static_cast<int>(pat.size());
    if (m == 0 || n < m) return matches;

    vector<int> lps = buildLps(pat);
    int i = 0, j = 0;
// [EDIT_START]
    while (i < n) {
        if (/* __BLANK_1__ */) {
            i++;
            j++;
        }
        if (j == m) {
            matches.push_back(i - j);
            j = /* __BLANK_2__ */;
        } else if (i < n && pat[j] != text[i]) {
            if (j != 0) j = lps[j - 1];
            else i++;
        }
    }
// [EDIT_END]
    return matches;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(NULL);
    string text, pat;
    if (!(cin >> text >> pat)) return 0;
    vector<int> pos = kmpSearchAll(text, pat);
    if (pos.empty()) {
        cout << "-1\\n";
    } else {
        for (size_t i = 0; i < pos.size(); i++) {
            if (i > 0) cout << " ";
            cout << pos[i];
        }
        cout << "\\n";
    }
    return 0;
}
`,
        blanks: [
          {
            id: "BLANK_1",
            hint: "Điều kiện hai ký tự đang xét ở pat và text khớp nhau",
            answer: "pat[j] == text[i]",
          },
          {
            id: "BLANK_2",
            hint: "Sau khi khớp toàn bộ mẫu (j == m), lùi j theo bảng lps để tiếp tục tìm các vị trí kế tiếp (kể cả chồng lấn)",
            answer: "lps[j - 1]",
          },
        ],
      },
      level2_checkpoints: {
        starterCode: `#include <iostream>
#include <string>
#include <vector>
using namespace std;

vector<int> buildLps(const string& pat) {
    int m = static_cast<int>(pat.size());
    vector<int> lps(m, 0);
    // [Chặng 1]: Xây dựng bảng lps[0..m-1] cho chuỗi mẫu pat
    return lps;
}

vector<int> kmpSearchAll(const string& text, const string& pat) {
    vector<int> matches;
    // [Chặng 2]: Dùng bảng lps duyệt text (i không lùi), khi j == m thì lưu (i - j) và cập nhật j = lps[j - 1]
    return matches;
}

int main() {
    string text, pat;
    if (!(cin >> text >> pat)) return 0;
    vector<int> pos = kmpSearchAll(text, pat);
    if (pos.empty()) cout << "-1\\n";
    else {
        for (size_t i = 0; i < pos.size(); i++) {
            if (i > 0) cout << " ";
            cout << pos[i];
        }
        cout << "\\n";
    }
    return 0;
}
`,
        checkpoints: [
          {
            id: "cp-1",
            title: "Chặng 1",
            description:
              "Xây dựng hàm `buildLps(pat)` tính độ dài tiền tố thực sự dài nhất đồng thời là hậu tố tại mỗi vị trí `i`.",
            requiredPatterns: [
              "lps\\[i\\]\\s*=\\s*len",
              "lps\\[len\\s*-\\s*1\\]",
            ],
            patternHint:
              "Duy trì `len = 0, i = 1`: nếu `pat[i] == pat[len]` thì `lps[i++] = ++len`; ngược lại nếu `len != 0` thì `len = lps[len - 1]`, else `lps[i++] = 0`.",
          },
          {
            id: "cp-2",
            title: "Chặng 2",
            description:
              "Cài đặt `kmpSearchAll(text, pat)` ghi nhận toàn bộ vị trí `i - j` khi `j == m` và lùi `j = lps[j - 1]`.",
            requiredPatterns: [
              "if\\s*\\(\\s*j\\s*==\\s*m\\s*\\)",
              "i\\s*-\\s*j",
              "j\\s*=\\s*lps\\[j\\s*-\\s*1\\]",
            ],
            patternHint:
              "Khi `j == m`, thêm `i - j` vào `matches` và gán `j = lps[j - 1]`. Khi lệch ký tự, nếu `j != 0` thì `j = lps[j - 1]`, ngược lại `i++`.",
            testCase: {
              input: "ABABDABABCABAB\nABABC",
              expectedOutput: "5",
            },
          },
        ],
      },
      level3_progressive_hints: {
        starterCode: `#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    // Đọc text và pat, xây dựng lps[] và tìm tất cả vị trí xuất hiện theo KMP
    return 0;
}
`,
        hints: [
          {
            tier: 1,
            label: "Gợi ý 1: Ý tưởng",
            content:
              "Điểm mạnh của KMP là con trỏ `i` trên văn bản $V$ **không bao giờ lùi lại**. Khi xảy ra sai khác ở `pat[j] != text[i]`, ta chỉ dịch chuyển `j` về `lps[j - 1]` (độ dài tiền tố dài nhất của `pat[0..j-1]` trùng với hậu tố của nó).",
          },
          {
            tier: 2,
            label: "Gợi ý 2: Mã giả",
            content:
              "1. Tính `lps[0..m-1]` trên `pat`.\n2. Đặt `i = 0, j = 0`.\n3. Khi `i < n`: nếu `pat[j] == text[i]` thì `i++, j++`; nếu `j == m` thì ghi nhận `i - j` và đặt `j = lps[j - 1]`; ngược lại nếu `i < n && pat[j] != text[i]` thì nếu `j != 0` đặt `j = lps[j - 1]`, else `i++`.",
          },
          {
            tier: 3,
            label: "Gợi ý 3: Gợi ý cú pháp C++",
            content:
              "```cpp\nif (pat[j] == text[i]) { i++; j++; }\nif (j == m) {\n    matches.push_back(i - j);\n    j = lps[j - 1];\n} else if (i < n && pat[j] != text[i]) {\n    if (j != 0) j = lps[j - 1];\n    else i++;\n}\n```",
          },
        ],
      },
    },
    publicTestCases: [
      {
        id: "pub-1",
        input: "ABABDABABCABAB\nABABC",
        expectedOutput: "5",
        explanation: "Mẫu \"ABABC\" xuất hiện tại chỉ số 5 trong văn bản.",
      },
      {
        id: "pub-2",
        input: "AAAAA\nAA",
        expectedOutput: "0 1 2 3",
        explanation: "Các lần xuất hiện chồng lấn tại chỉ số 0, 1, 2 và 3.",
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        input: "abdcababdcabdcb\nbdcabdcb",
        expectedOutput: "7",
      },
      {
        id: "hid-2",
        input: "abcdef\nxyz",
        expectedOutput: "-1",
      },
      {
        id: "hid-3",
        input: "abc\nabcdef",
        expectedOutput: "-1",
      },
    ],
    solutionCode: `#include <iostream>
#include <string>
#include <vector>
using namespace std;

vector<int> buildLps(const string& pat) {
    int m = static_cast<int>(pat.size());
    vector<int> lps(m, 0);
    int len = 0;
    int i = 1;
    while (i < m) {
        if (pat[i] == pat[len]) {
            len++;
            lps[i] = len;
            i++;
        } else if (len != 0) {
            len = lps[len - 1];
        } else {
            lps[i] = 0;
            i++;
        }
    }
    return lps;
}

vector<int> kmpSearchAll(const string& text, const string& pat) {
    vector<int> matches;
    int n = static_cast<int>(text.size());
    int m = static_cast<int>(pat.size());
    if (m == 0 || n < m) return matches;

    vector<int> lps = buildLps(pat);
    int i = 0, j = 0;
    while (i < n) {
        if (pat[j] == text[i]) {
            i++;
            j++;
        }
        if (j == m) {
            matches.push_back(i - j);
            j = lps[j - 1];
        } else if (i < n && pat[j] != text[i]) {
            if (j != 0) j = lps[j - 1];
            else i++;
        }
    }
    return matches;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(NULL);
    string text, pat;
    if (!(cin >> text >> pat)) return 0;
    vector<int> pos = kmpSearchAll(text, pat);
    if (pos.empty()) {
        cout << "-1\\n";
    } else {
        for (size_t i = 0; i < pos.size(); i++) {
            if (i > 0) cout << " ";
            cout << pos[i];
        }
        cout << "\\n";
    }
    return 0;
}
`,
    solutionExplanation:
      "### Phân tích thuật toán KMP (Knuth-Morris-Pratt)\n- **Giai đoạn tiền xử lý (`buildLps`):** Tính mảng `lps[i]` là độ dài tiền tố thực sự dài nhất của `pat[0..i]` đồng thời là hậu tố của `pat[0..i]`. Chi phí: $O(M)$.\n- **Giai đoạn so khớp:** Con trỏ `i` trên văn bản chỉ tăng tuyến tính, còn `j` chỉ giảm tối đa bằng số lần nó được tăng. Khi khớp đủ `j == m`, ta ghi nhận vị trí `i - j` và lùi `j = lps[j - 1]` để không bỏ sót các mẫu chồng lấn.\n- **Độ phức tạp thời gian:** $O(N + M)$ trong mọi trường hợp.\n- **Độ phức tạp không gian:** $O(M)$ cho mảng `lps`.",
    solutionVisual: {
      label: "Mô phỏng KMP tìm mẫu \"ABABC\" trong \"ABABDABABCABAB\"",
      buildTrace: () => generateKmpSearchTrace("ABABDABABCABAB|ABABC"),
    },
  },
  {
    id: "ex-ch6-hash-chaining",
    lessonId: "ch6-hashing",
    title: "Bảng băm xử lý đụng độ dạng móc nối (Chaining)",
    difficulty: "advanced",
    statementMarkdown:
      "Cài đặt **Bảng băm (Hash Table)** kích thước $M$ sử dụng phương pháp xử lý đụng độ **móc nối (Separate Chaining)** với hàm băm:\n$$h(k) = ((k \\bmod M) + M) \\bmod M$$\n(đảm bảo chỉ số bucket luôn nằm trong $[0, M-1]$ kể cả khi $k < 0$).\n\nHỗ trợ $Q$ thao tác thuộc 3 loại:\n- `INSERT k`: Nếu khóa $k$ chưa tồn tại trong bucket $h(k)$, thêm $k$ vào cuối bucket $h(k)$ (nếu đã tồn tại thì giữ nguyên).\n- `SEARCH k`: Kiểm tra $k$ có trong bảng băm không; in ra `FOUND` nếu có, ngược lại in `NOT FOUND`.\n- `DELETE k`: Xóa khóa $k$ khỏi bucket $h(k)$ nếu tồn tại (nếu không có thì bỏ qua).\n\n**Đầu vào:**\n- Dòng 1: Hai số nguyên $M$ ($1 \\le M \\le 1000$) và $Q$ ($1 \\le Q \\le 1000$).\n- $Q$ dòng tiếp theo: Mỗi dòng gồm một lệnh (`INSERT`, `SEARCH`, hoặc `DELETE`) và một số nguyên $k$ ($-10^9 \\le k \\le 10^9$).\n\n**Đầu ra:**\n- Với mỗi lệnh `SEARCH k`, in `FOUND` hoặc `NOT FOUND` trên một dòng.",
    constraints: [
      "$1 \\le M, Q \\le 1000$",
      "$-10^9 \\le k \\le 10^9$",
      "Thời gian trung bình mỗi thao tác: $O(1 + \\alpha)$ với hệ số tải $\\alpha = N/M$",
    ],
    scaffolding: {
      level1_fill_blank: {
        starterCode: `#include <iostream>
#include <list>
#include <string>
#include <vector>
using namespace std;

class HashTable {
    int M;
    vector<list<int>> buckets;

    int hashFn(int key) const {
        return ((key % M) + M) % M;
    }

public:
    explicit HashTable(int m) : M(m), buckets(m) {}

// [EDIT_START]
    bool searchKey(int key) const {
        int b = /* __BLANK_1__ */;
        for (list<int>::const_iterator it = buckets[b].begin(); it != buckets[b].end(); ++it) {
            if (*it == key) return true;
        }
        return false;
    }

    void insertKey(int key) {
        if (searchKey(key)) return;
        int b = hashFn(key);
        /* __BLANK_2__ */;
    }

    void deleteKey(int key) {
        int b = hashFn(key);
        buckets[b].remove(key);
    }
// [EDIT_END]
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(NULL);
    int m, q;
    if (!(cin >> m >> q)) return 0;
    HashTable ht(m);
    for (int i = 0; i < q; i++) {
        string cmd;
        int k;
        cin >> cmd >> k;
        if (cmd == "INSERT") ht.insertKey(k);
        else if (cmd == "SEARCH") cout << (ht.searchKey(k) ? "FOUND" : "NOT FOUND") << "\\n";
        else if (cmd == "DELETE") ht.deleteKey(k);
    }
    return 0;
}
`,
        blanks: [
          {
            id: "BLANK_1",
            hint: "Gọi hàm băm hashFn(key) để xác định chỉ số bucket",
            answer: "hashFn(key)",
          },
          {
            id: "BLANK_2",
            hint: "Thêm key vào cuối danh sách liên kết của buckets[b]",
            answer: "buckets[b].push_back(key)",
          },
        ],
      },
      level2_checkpoints: {
        starterCode: `#include <iostream>
#include <list>
#include <string>
#include <vector>
using namespace std;

class HashTable {
    int M;
    vector<list<int>> buckets;
    // [Chặng 1]: Cài đặt hàm băm hashFn(key) = ((key % M) + M) % M
public:
    explicit HashTable(int m) : M(m), buckets(m) {}
    // [Chặng 2]: Cài đặt searchKey(key), insertKey(key) và deleteKey(key) trên buckets[hashFn(key)]
};

int main() {
    int m, q;
    if (!(cin >> m >> q)) return 0;
    // [Chặng 3]: Đọc Q lệnh INSERT / SEARCH / DELETE và gọi các phương thức của HashTable
    return 0;
}
`,
        checkpoints: [
          {
            id: "cp-1",
            title: "Chặng 1",
            description:
              "Cài đặt hàm băm `hashFn(key)` xử lý được cả khóa âm bằng `((key % M) + M) % M`.",
            requiredPatterns: ["\\(\\(key\\s*%\\s*M\\)\\s*\\+\\s*M\\)\\s*%\\s*M"],
            patternHint:
              "Viết `int hashFn(int key) const { return ((key % M) + M) % M; }`.",
          },
          {
            id: "cp-2",
            title: "Chặng 2",
            description:
              "Cài đặt `searchKey`, `insertKey` (không chèn trùng), và `deleteKey` trên danh sách liên kết `buckets[b]`.",
            requiredPatterns: ["push_back\\s*\\(", "remove\\s*\\("],
            patternHint:
              "Dùng `buckets[b].push_back(key)` để chèn và `buckets[b].remove(key)` (hoặc duyệt xóa bằng iterator) để xóa.",
          },
          {
            id: "cp-3",
            title: "Chặng 3",
            description:
              "Đọc $Q$ thao tác trong `main` và in `FOUND` / `NOT FOUND` cho mỗi lệnh `SEARCH`.",
            requiredPatterns: ["FOUND", "NOT FOUND"],
            patternHint:
              "Với `cmd == \"SEARCH\"`, in `ht.searchKey(k) ? \"FOUND\" : \"NOT FOUND\"`.",
            testCase: {
              input: "7 5\nINSERT 10\nINSERT 17\nSEARCH 17\nDELETE 17\nSEARCH 17",
              expectedOutput: "FOUND\nNOT FOUND",
            },
          },
        ],
      },
      level3_progressive_hints: {
        starterCode: `#include <iostream>
#include <list>
#include <string>
#include <vector>
using namespace std;

int main() {
    // Khởi tạo bảng băm kích thước M với vector<list<int>> và xử lý Q truy vấn
    return 0;
}
`,
        hints: [
          {
            tier: 1,
            label: "Gợi ý 1: Ý tưởng",
            content:
              "Bảng băm móc nối gồm một mảng $M$ danh sách liên kết (`vector<list<int>> buckets(M)`). Mọi khóa $k$ đều được ánh xạ về đúng một bucket $b = ((k \\bmod M) + M) \\bmod M$. Các khóa bị đụng độ (cùng $h(k)$) sẽ nằm chung trong danh sách tại `buckets[b]`.",
          },
          {
            tier: 2,
            label: "Gợi ý 2: Mã giả",
            content:
              "1. `search(k)`: tính `b = h(k)`, duyệt `buckets[b]` xem có `k` không.\n2. `insert(k)`: nếu `!search(k)` thì thêm `k` vào `buckets[b]`.\n3. `delete(k)`: tính `b = h(k)`, xóa `k` khỏi `buckets[b]`.",
          },
          {
            tier: 3,
            label: "Gợi ý 3: Gợi ý cú pháp C++",
            content:
              "```cpp\nvector<list<int>> buckets(M);\nint b = ((key % M) + M) % M;\nbuckets[b].push_back(key);\nbuckets[b].remove(key);\n```",
          },
        ],
      },
    },
    publicTestCases: [
      {
        id: "pub-1",
        input: "7 7\nINSERT 72\nINSERT 27\nINSERT 36\nSEARCH 27\nDELETE 27\nSEARCH 27\nSEARCH 36",
        expectedOutput: "FOUND\nNOT FOUND\nFOUND",
        explanation: "27 tìm thấy sau khi chèn, không còn sau khi xóa; 36 vẫn tồn tại.",
      },
      {
        id: "pub-2",
        input: "5 6\nINSERT 2\nINSERT 7\nINSERT 12\nDELETE 7\nSEARCH 12\nSEARCH 7",
        expectedOutput: "FOUND\nNOT FOUND",
        explanation: "Các khóa 2, 7, 12 đụng độ tại bucket 2; xóa 7 không làm mất 12.",
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        input: "5 3\nSEARCH 100\nDELETE 100\nSEARCH 100",
        expectedOutput: "NOT FOUND\nNOT FOUND",
      },
      {
        id: "hid-2",
        input: "7 5\nINSERT -3\nINSERT 4\nSEARCH -3\nDELETE -3\nSEARCH 4",
        expectedOutput: "FOUND\nFOUND",
      },
      {
        id: "hid-3",
        input: "3 5\nINSERT 5\nINSERT 5\nDELETE 5\nSEARCH 5\nSEARCH 8",
        expectedOutput: "NOT FOUND\nNOT FOUND",
      },
    ],
    solutionCode: `#include <iostream>
#include <list>
#include <string>
#include <vector>
using namespace std;

class HashTable {
    int M;
    vector<list<int>> buckets;

    int hashFn(int key) const {
        return ((key % M) + M) % M;
    }

public:
    explicit HashTable(int m) : M(m), buckets(m) {}

    bool searchKey(int key) const {
        int b = hashFn(key);
        for (list<int>::const_iterator it = buckets[b].begin(); it != buckets[b].end(); ++it) {
            if (*it == key) return true;
        }
        return false;
    }

    void insertKey(int key) {
        if (searchKey(key)) return;
        int b = hashFn(key);
        buckets[b].push_back(key);
    }

    void deleteKey(int key) {
        int b = hashFn(key);
        buckets[b].remove(key);
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(NULL);
    int m, q;
    if (!(cin >> m >> q)) return 0;
    HashTable ht(m);
    for (int i = 0; i < q; i++) {
        string cmd;
        int k;
        cin >> cmd >> k;
        if (cmd == "INSERT") ht.insertKey(k);
        else if (cmd == "SEARCH") cout << (ht.searchKey(k) ? "FOUND" : "NOT FOUND") << "\\n";
        else if (cmd == "DELETE") ht.deleteKey(k);
    }
    return 0;
}
`,
    solutionExplanation:
      "### Phân tích Bảng băm xử lý đụng độ dạng móc nối (Chaining)\n- **Hàm băm chuẩn:** Phép toán `((key % M) + M) % M` đảm bảo kết quả luôn thuộc $[0, M-1]$ ngay cả với khóa âm (vì trong C++, `-3 % 7 == -3`).\n- **Xử lý đụng độ:** Mỗi bucket là một danh sách liên kết `std::list<int>`. Khi nhiều khóa có cùng giá trị băm, chúng được nối vào cùng danh sách.\n- **Độ phức tạp thời gian:** Trung bình $O(1 + \\alpha)$ với $\\alpha = N/M$ (hệ số tải). Trong trường hợp xấu nhất (tất cả khóa rơi vào 1 bucket), thời gian là $O(N)$.\n- **Độ phức tạp không gian:** $O(M + N)$.",
    solutionVisual: {
      label: "Mô phỏng Bảng băm móc nối (m = 7) khi chèn các khóa",
      buildTrace: () => generateHashTableTrace("72 27 36 24 63 81 92", "insert"),
    },
  },
];

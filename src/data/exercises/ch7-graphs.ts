import {
  generateBfsTrace,
  generateDfsTrace,
  generateDijkstraTrace,
} from "@/lib/viz/generators/ch7Graphs";
import type { ExerciseItem } from "./types";

export const CH7_EXERCISES: ExerciseItem[] = [
  {
    id: "ex-ch7-graph-adj-list",
    lessonId: "ch7-graph-traversal",
    title: "Biểu diễn đồ thị bằng danh sách kề (Adjacency List)",
    difficulty: "basic",
    statementMarkdown:
      "Cho một **đơn đồ thị vô hướng** gồm $N$ đỉnh (đánh số từ $0$ đến $N-1$) và $M$ cạnh. Hãy xây dựng biểu diễn đồ thị bằng **danh sách kề**, sắp xếp các đỉnh kề của mỗi đỉnh theo thứ tự **tăng dần**, và in ra bậc cùng danh sách đỉnh kề của từng đỉnh.\n\n**Đầu vào:**\n- Dòng 1: Hai số nguyên $N$ ($1 \\le N \\le 1000$) và $M$ ($0 \\le M \\le 10000$).\n- $M$ dòng tiếp theo: Mỗi dòng gồm hai số nguyên $u, v$ ($0 \\le u, v < N$, $u \\ne v$) mô tả một cạnh vô hướng nối $u$ và $v$.\n\n**Đầu ra:**\n- Gồm $N$ dòng, dòng thứ $i$ ($0 \\le i < N$) in theo định dạng:\n  `i (deg=d): v1 v2 ...`\n  trong đó `d` là bậc của đỉnh $i$, theo sau là các đỉnh kề đã sắp xếp tăng dần cách nhau bởi một khoảng trắng. Nếu đỉnh $i$ là đỉnh cô lập (`d = 0`), chỉ in `i (deg=0):` (không có khoảng trắng thừa ở cuối).",
    constraints: [
      "$1 \\le N \\le 1000$, $0 \\le M \\le 10000$",
      "Đồ thị vô hướng, có thể có đỉnh cô lập hoặc nhiều thành phần liên thông",
      "Bộ nhớ biểu diễn danh sách kề: $O(N + M)$",
    ],
    scaffolding: {
      level1_fill_blank: {
        starterCode: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(NULL);
    int n, m;
    if (!(cin >> n >> m)) return 0;

    vector<vector<int>> adj(n);
// [EDIT_START]
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        /* __BLANK_1__ */;
        /* __BLANK_2__ */;
    }
    for (int i = 0; i < n; i++) {
        sort(adj[i].begin(), adj[i].end());
    }
// [EDIT_END]

    for (int i = 0; i < n; i++) {
        cout << i << " (deg=" << adj[i].size() << "):";
        for (size_t j = 0; j < adj[i].size(); j++) {
            cout << " " << adj[i][j];
        }
        cout << "\\n";
    }
    return 0;
}
`,
        blanks: [
          {
            id: "BLANK_1",
            hint: "Thêm đỉnh v vào danh sách kề của u",
            answer: "adj[u].push_back(v)",
          },
          {
            id: "BLANK_2",
            hint: "Vì là đồ thị vô hướng, đồng thời thêm u vào danh sách kề của v",
            answer: "adj[v].push_back(u)",
          },
        ],
      },
      level2_checkpoints: {
        starterCode: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n, m;
    if (!(cin >> n >> m)) return 0;
    vector<vector<int>> adj(n);

    // [Chặng 1]: Đọc M cạnh (u, v) và thêm hai chiều vào adj[u], adj[v]
    // [Chặng 2]: Sắp xếp tăng dần từng danh sách adj[i] và in đúng định dạng "i (deg=d): ..."
    return 0;
}
`,
        checkpoints: [
          {
            id: "cp-1",
            title: "Chặng 1",
            description:
              "Đọc $M$ cạnh vô hướng $(u, v)$ và cập nhật danh sách kề cho cả hai đầu mút `adj[u]` và `adj[v]`.",
            requiredPatterns: [
              "adj\\[u\\]\\.push_back\\s*\\(\\s*v\\s*\\)",
              "adj\\[v\\]\\.push_back\\s*\\(\\s*u\\s*\\)",
            ],
            patternHint:
              "Với mỗi cạnh `u, v`, gọi cả `adj[u].push_back(v);` và `adj[v].push_back(u);`.",
          },
          {
            id: "cp-2",
            title: "Chặng 2",
            description:
              "Sắp xếp `adj[i]` tăng dần bằng `std::sort` và in bậc `adj[i].size()` cùng danh sách đỉnh kề.",
            requiredPatterns: ["sort\\s*\\(\\s*adj\\[i\\]\\.begin\\(\\)", "deg="],
            patternHint:
              "Gọi `sort(adj[i].begin(), adj[i].end());`, sau đó in `i << \" (deg=\" << adj[i].size() << \"):\"` rồi từng phần tử `\" \" << adj[i][j]`.",
            testCase: {
              input: "4 3\n0 2\n0 1\n1 3",
              expectedOutput:
                "0 (deg=2): 1 2\n1 (deg=2): 0 3\n2 (deg=1): 0\n3 (deg=1): 1",
            },
          },
        ],
      },
      level3_progressive_hints: {
        starterCode: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    // Khai báo vector<vector<int>> adj(n), đọc M cạnh, sắp xếp và in danh sách kề
    return 0;
}
`,
        hints: [
          {
            tier: 1,
            label: "Gợi ý 1: Ý tưởng",
            content:
              "Dùng `vector<vector<int>> adj(n)` để lưu $N$ danh sách kề. Mỗi cạnh vô hướng $(u, v)$ đóng góp $v$ vào `adj[u]` và $u$ vào `adj[v]`. Bậc của đỉnh $i$ chính là `adj[i].size()`.",
          },
          {
            tier: 2,
            label: "Gợi ý 2: Mã giả",
            content:
              "1. Khởi tạo `adj` gồm `n` danh sách rỗng.\n2. Lặp `m` lần: đọc `u, v`, đẩy `v` vào `adj[u]` và `u` vào `adj[v]`.\n3. Với `i` từ `0` đến `n - 1`: sắp xếp `adj[i]` tăng dần; in `i (deg=...)` và các phần tử trong `adj[i]`.",
          },
          {
            tier: 3,
            label: "Gợi ý 3: Gợi ý cú pháp C++",
            content:
              "```cpp\nfor (int i = 0; i < n; i++) {\n    sort(adj[i].begin(), adj[i].end());\n    cout << i << \" (deg=\" << adj[i].size() << \"):\";\n    for (size_t j = 0; j < adj[i].size(); j++) cout << \" \" << adj[i][j];\n    cout << \"\\n\";\n}\n```",
          },
        ],
      },
    },
    publicTestCases: [
      {
        id: "pub-1",
        input: "5 5\n0 1\n0 2\n1 3\n2 3\n3 4",
        expectedOutput:
          "0 (deg=2): 1 2\n1 (deg=2): 0 3\n2 (deg=2): 0 3\n3 (deg=3): 1 2 4\n4 (deg=1): 3",
        explanation: "Đồ thị 5 đỉnh, 5 cạnh; đỉnh 3 có bậc 3 kề với 1, 2, 4.",
      },
      {
        id: "pub-2",
        input: "4 2\n2 0\n0 1",
        expectedOutput:
          "0 (deg=2): 1 2\n1 (deg=1): 0\n2 (deg=1): 0\n3 (deg=0):",
        explanation: "Đỉnh 3 là đỉnh cô lập nên có deg=0 và không có đỉnh kề.",
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        input: "1 0",
        expectedOutput: "0 (deg=0):",
      },
      {
        id: "hid-2",
        input: "3 3\n2 1\n1 0\n2 0",
        expectedOutput: "0 (deg=2): 1 2\n1 (deg=2): 0 2\n2 (deg=2): 0 1",
      },
      {
        id: "hid-3",
        input: "5 2\n4 3\n1 0",
        expectedOutput:
          "0 (deg=1): 1\n1 (deg=1): 0\n2 (deg=0):\n3 (deg=1): 4\n4 (deg=1): 3",
      },
    ],
    solutionCode: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(NULL);
    int n, m;
    if (!(cin >> n >> m)) return 0;

    vector<vector<int>> adj(n);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    for (int i = 0; i < n; i++) {
        sort(adj[i].begin(), adj[i].end());
        cout << i << " (deg=" << adj[i].size() << "):";
        for (size_t j = 0; j < adj[i].size(); j++) {
            cout << " " << adj[i][j];
        }
        cout << "\\n";
    }
    return 0;
}
`,
    solutionExplanation:
      "### Phân tích biểu diễn đồ thị bằng Danh sách kề\n- **Cấu trúc:** Dùng mảng `N` danh sách động `vector<vector<int>> adj(N)`. Với mỗi cạnh vô hướng $(u, v)$, ta thêm vào cả hai danh sách `adj[u]` và `adj[v]`.\n- **Ưu điểm so với ma trận kề:** Chỉ tốn $O(N + M)$ bộ nhớ thay vì $O(N^2)$, rất hiệu quả với đồ thị thưa ($M \\ll N^2$).\n- **Độ phức tạp thời gian:** Đọc cạnh $O(M)$, sắp xếp toàn bộ danh sách kề mất $\\sum \\deg(i) \\log \\deg(i) = O(M \\log N)$.\n- **Độ phức tạp không gian:** $O(N + M)$.",
    solutionVisual: {
      label: "Mô phỏng duyệt đồ thị vô hướng [0-1, 0-2, 1-3, 2-3, 3-4]",
      buildTrace: () => generateBfsTrace("0-1, 0-2, 1-3, 2-3, 3-4", "0"),
    },
  },
  {
    id: "ex-ch7-dfs-traversal",
    lessonId: "ch7-graph-traversal",
    title: "Duyệt đồ thị theo chiều sâu (DFS)",
    difficulty: "medium",
    statementMarkdown:
      "Cho một **đơn đồ thị vô hướng** gồm $N$ đỉnh (đánh số $0 \\dots N-1$), $M$ cạnh và đỉnh xuất phát $s$. Hãy cài đặt thuật toán **Duyệt theo chiều sâu (DFS)** bắt đầu từ đỉnh $s$.\n\n**Quy ước thứ tự duyệt:**\n- Danh sách kề của mỗi đỉnh được sắp xếp **tăng dần**; khi xét các đỉnh kề của $u$, luôn ưu tiên thăm đỉnh có chỉ số nhỏ hơn trước.\n- Chỉ duyệt các đỉnh thuộc thành phần liên thông chứa $s$ và dùng mảng `visited` để tránh lặp vô hạn khi đồ thị có chu trình.\n\n**Đầu vào:**\n- Dòng 1: Ba số nguyên $N, M, s$ ($1 \\le N \\le 1000$, $0 \\le M \\le 10000$, $0 \\le s < N$).\n- $M$ dòng tiếp theo: Hai số nguyên $u, v$ mô tả cạnh vô hướng.\n\n**Đầu ra:**\n- Một dòng duy nhất chứa thứ tự các đỉnh được thăm theo DFS từ $s$, cách nhau bởi đúng một khoảng trắng.",
    constraints: [
      "$1 \\le N \\le 1000$, $0 \\le M \\le 10000$, $0 \\le s < N$",
      "Đồ thị có thể chứa chu trình hoặc các đỉnh cô lập không liên thông với $s$",
      "Độ phức tạp thời gian: $O(N + M \\log N)$ (do sắp xếp danh sách kề)",
    ],
    scaffolding: {
      level1_fill_blank: {
        starterCode: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

void dfs(int u, const vector<vector<int>>& adj, vector<bool>& visited, vector<int>& order) {
// [EDIT_START]
    visited[u] = true;
    order.push_back(u);
    for (size_t i = 0; i < adj[u].size(); i++) {
        int v = adj[u][i];
        if (/* __BLANK_1__ */) {
            /* __BLANK_2__ */;
        }
    }
// [EDIT_END]
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(NULL);
    int n, m, s;
    if (!(cin >> n >> m >> s)) return 0;

    vector<vector<int>> adj(n);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    for (int i = 0; i < n; i++) sort(adj[i].begin(), adj[i].end());

    vector<bool> visited(n, false);
    vector<int> order;
    dfs(s, adj, visited, order);

    for (size_t i = 0; i < order.size(); i++) {
        if (i > 0) cout << " ";
        cout << order[i];
    }
    cout << "\\n";
    return 0;
}
`,
        blanks: [
          {
            id: "BLANK_1",
            hint: "Chỉ đi tiếp sang đỉnh kề v nếu v chưa được thăm",
            answer: "!visited[v]",
          },
          {
            id: "BLANK_2",
            hint: "Gọi đệ quy dfs xuất phát từ đỉnh v",
            answer: "dfs(v, adj, visited, order)",
          },
        ],
      },
      level2_checkpoints: {
        starterCode: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

void dfs(int u, const vector<vector<int>>& adj, vector<bool>& visited, vector<int>& order) {
    // [Chặng 1]: Đánh dấu visited[u] = true, lưu u vào order và đệ quy sang các đỉnh kề v chưa thăm
}

int main() {
    int n, m, s;
    if (!(cin >> n >> m >> s)) return 0;
    vector<vector<int>> adj(n);
    // [Chặng 2]: Đọc M cạnh, sắp xếp adj[i] tăng dần và gọi dfs(s, adj, visited, order) rồi in order
    return 0;
}
`,
        checkpoints: [
          {
            id: "cp-1",
            title: "Chặng 1",
            description:
              "Cài đặt hàm đệ quy `dfs` đánh dấu `visited[u] = true` ngay khi vào đỉnh `u` để xử lý đồ thị có chu trình.",
            requiredPatterns: [
              "visited\\[u\\]\\s*=\\s*true",
              "!visited\\[v\\]",
              "dfs\\s*\\(\\s*v",
            ],
            patternHint:
              "Gán `visited[u] = true; order.push_back(u);`, sau đó duyệt `v` trong `adj[u]`, nếu `!visited[v]` thì gọi `dfs(v, adj, visited, order);`.",
          },
          {
            id: "cp-2",
            title: "Chặng 2",
            description:
              "Sắp xếp danh sách kề tăng dần để ưu tiên đỉnh nhỏ trước, gọi `dfs` từ `s` và in kết quả.",
            requiredPatterns: [
              "sort\\s*\\(\\s*adj\\[i\\]\\.begin\\(\\)",
              "dfs\\s*\\(\\s*s",
            ],
            patternHint:
              "Sắp xếp `adj[i]` tăng dần trước khi gọi `dfs(s, adj, visited, order)`, cuối cùng in các phần tử trong `order`.",
            testCase: {
              input: "5 5 0\n0 1\n0 2\n1 3\n2 3\n3 4",
              expectedOutput: "0 1 3 2 4",
            },
          },
        ],
      },
      level3_progressive_hints: {
        starterCode: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    // Đọc N, M, s; dựng danh sách kề đã sắp xếp và duyệt DFS từ s
    return 0;
}
`,
        hints: [
          {
            tier: 1,
            label: "Gợi ý 1: Ý tưởng",
            content:
              "DFS đi sâu hết mức có thể theo một nhánh trước khi quay lui. Mảng `visited` giúp đảm bảo mỗi đỉnh chỉ được thăm tối đa $1$ lần, tránh vòng lặp vô hạn khi đồ thị có chu trình.",
          },
          {
            tier: 2,
            label: "Gợi ý 2: Mã giả",
            content:
              "1. Dựng `adj` và sắp xếp `adj[i]` tăng dần.\n2. `DFS(u)`: `visited[u] = true`; thêm `u` vào kết quả; với mỗi `v` trong `adj[u]`: nếu `!visited[v]` thì gọi `DFS(v)`.\n3. Gọi `DFS(s)` và in thứ tự thăm.",
          },
          {
            tier: 3,
            label: "Gợi ý 3: Gợi ý cú pháp C++",
            content:
              "```cpp\nvoid dfs(int u, const vector<vector<int>>& adj, vector<bool>& visited, vector<int>& order) {\n    visited[u] = true;\n    order.push_back(u);\n    for (size_t i = 0; i < adj[u].size(); i++) {\n        int v = adj[u][i];\n        if (!visited[v]) dfs(v, adj, visited, order);\n    }\n}\n```",
          },
        ],
      },
    },
    publicTestCases: [
      {
        id: "pub-1",
        input: "5 5 0\n0 1\n0 2\n1 3\n2 3\n3 4",
        expectedOutput: "0 1 3 2 4",
        explanation: "Từ 0 đi tới 1 -> 3 -> 2 (quay lui vì 0 đã thăm) -> 4.",
      },
      {
        id: "pub-2",
        input: "6 4 1\n0 1\n1 2\n2 0\n4 5",
        expectedOutput: "1 0 2",
        explanation: "Đồ thị có chu trình (0-1-2) và thành phần rời rạc (4-5) không tới được từ 1.",
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        input: "1 0 0",
        expectedOutput: "0",
      },
      {
        id: "hid-2",
        input: "5 2 3\n0 1\n1 2",
        expectedOutput: "3",
      },
      {
        id: "hid-3",
        input: "5 4 2\n2 4\n2 1\n1 3\n4 0",
        expectedOutput: "2 1 3 4 0",
      },
    ],
    solutionCode: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

void dfs(int u, const vector<vector<int>>& adj, vector<bool>& visited, vector<int>& order) {
    visited[u] = true;
    order.push_back(u);
    for (size_t i = 0; i < adj[u].size(); i++) {
        int v = adj[u][i];
        if (!visited[v]) {
            dfs(v, adj, visited, order);
        }
    }
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(NULL);
    int n, m, s;
    if (!(cin >> n >> m >> s)) return 0;

    vector<vector<int>> adj(n);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    for (int i = 0; i < n; i++) sort(adj[i].begin(), adj[i].end());

    vector<bool> visited(n, false);
    vector<int> order;
    dfs(s, adj, visited, order);

    for (size_t i = 0; i < order.size(); i++) {
        if (i > 0) cout << " ";
        cout << order[i];
    }
    cout << "\\n";
    return 0;
}
`,
    solutionExplanation:
      "### Phân tích thuật toán DFS (Depth-First Search)\n- **Ý tưởng:** Xuất phát từ $s$, đánh dấu `visited[u] = true` ngay khi đặt chân tới đỉnh $u$ để không đi lại đỉnh đã thăm (tránh lặp vô hạn trên chu trình). Do danh sách kề đã được sắp xếp tăng dần, thuật toán luôn chọn đỉnh kề nhỏ nhất chưa thăm để đi sâu.\n- **Độ phức tạp thời gian:** Quá trình duyệt DFS thăm mỗi đỉnh và mỗi cạnh tối đa $1$ lần (với danh sách kề), tốn $O(N + M)$. Cộng thêm bước sắp xếp danh sách kề: $O(N + M \\log N)$.\n- **Độ phức tạp không gian:** $O(N + M)$ cho danh sách kề và tối đa $O(N)$ cho ngăn xếp đệ quy.",
    solutionVisual: {
      label: "Mô phỏng DFS từ đỉnh 0 trên đồ thị [0-1, 0-2, 1-3, 2-3, 3-4]",
      buildTrace: () => generateDfsTrace("0-1, 0-2, 1-3, 2-3, 3-4", "0"),
    },
  },
  {
    id: "ex-ch7-bfs-shortest-path",
    lessonId: "ch7-graph-algorithms",
    title: "Đường đi ngắn nhất từ đỉnh nguồn (Dijkstra)",
    difficulty: "advanced",
    statementMarkdown:
      "Cho một **đồ thị có hướng có trọng số không âm** gồm $N$ đỉnh (đánh số $0 \\dots N-1$) và $M$ cạnh có hướng $(u \\to v, w)$ với $w \\ge 0$. Hãy cài đặt thuật toán **Dijkstra** để tìm độ dài đường đi ngắn nhất từ đỉnh nguồn $s$ đến tất cả các đỉnh trong đồ thị.\n\n**Đầu vào:**\n- Dòng 1: Ba số nguyên $N, M, s$ ($1 \\le N \\le 1000$, $0 \\le M \\le 10000$, $0 \\le s < N$).\n- $M$ dòng tiếp theo: Mỗi dòng gồm ba số nguyên $u, v, w$ ($0 \\le u, v < N$, $0 \\le w \\le 10^6$) biểu diễn cạnh có hướng từ $u$ đến $v$ với trọng số $w$.\n\n**Đầu ra:**\n- Một dòng gồm $N$ số nguyên `d[0] d[1] ... d[N-1]` cách nhau bởi một khoảng trắng, trong đó `d[i]` là khoảng cách ngắn nhất từ $s$ đến $i$ (nếu không có đường đi từ $s$ đến $i$, in `-1`).",
    constraints: [
      "$1 \\le N \\le 1000$, $0 \\le M \\le 10000$",
      "Trọng số $0 \\le w \\le 10^6$ (không âm — điều kiện bắt buộc của Dijkstra)",
      "Dùng kiểu `long long` cho khoảng cách; độ phức tạp $O((N + M) \\log N)$ với hàng đợi ưu tiên",
    ],
    scaffolding: {
      level1_fill_blank: {
        starterCode: `#include <functional>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

const long long INF = 1e18;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(NULL);
    int n, m, s;
    if (!(cin >> n >> m >> s)) return 0;

    vector<vector<pair<int, int>>> adj(n);
    for (int i = 0; i < m; i++) {
        int u, v, w;
        cin >> u >> v >> w;
        adj[u].push_back(make_pair(v, w));
    }

    vector<long long> dist(n, INF);
    typedef pair<long long, int> State;
    priority_queue<State, vector<State>, greater<State>> pq;

    dist[s] = 0;
    pq.push(make_pair(0LL, s));

// [EDIT_START]
    while (!pq.empty()) {
        long long d = pq.top().first;
        int u = pq.top().second;
        pq.pop();
        if (/* __BLANK_1__ */) continue;

        for (size_t i = 0; i < adj[u].size(); i++) {
            int v = adj[u][i].first;
            int w = adj[u][i].second;
            if (/* __BLANK_2__ */) {
                dist[v] = dist[u] + w;
                pq.push(make_pair(dist[v], v));
            }
        }
    }
// [EDIT_END]

    for (int i = 0; i < n; i++) {
        if (i > 0) cout << " ";
        if (dist[i] == INF) cout << -1;
        else cout << dist[i];
    }
    cout << "\\n";
    return 0;
}
`,
        blanks: [
          {
            id: "BLANK_1",
            hint: "Bỏ qua trạng thái lỗi thời trong priority_queue nếu d lớn hơn dist[u] hiện tại",
            answer: "d > dist[u]",
          },
          {
            id: "BLANK_2",
            hint: "Điều kiện nới lỏng cạnh (u -> v, w): đường đi qua u ngắn hơn dist[v] hiện tại",
            answer: "dist[u] + w < dist[v]",
          },
        ],
      },
      level2_checkpoints: {
        starterCode: `#include <functional>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

const long long INF = 1e18;

int main() {
    int n, m, s;
    if (!(cin >> n >> m >> s)) return 0;
    vector<vector<pair<int, int>>> adj(n);
    for (int i = 0; i < m; i++) {
        int u, v, w;
        cin >> u >> v >> w;
        adj[u].push_back(make_pair(v, w));
    }

    // [Chặng 1]: Khởi tạo dist[0..n-1] = INF, dist[s] = 0 và priority_queue min-heap chứa (0, s)
    // [Chặng 2]: Vòng lặp Dijkstra lấy đỉnh u có dist nhỏ nhất, nới lỏng (relax) các cạnh kề (v, w)
    // [Chặng 3]: In ra dist[i] (hoặc -1 nếu dist[i] == INF)
    return 0;
}
`,
        checkpoints: [
          {
            id: "cp-1",
            title: "Chặng 1",
            description:
              "Khởi tạo mảng `dist` bằng `INF`, đặt `dist[s] = 0` và đẩy `(0, s)` vào min-heap `priority_queue`.",
            requiredPatterns: [
              "dist\\[s\\]\\s*=\\s*0",
              "priority_queue",
              "greater<",
            ],
            patternHint:
              "Dùng `priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<pair<long long, int>>> pq;` và `dist[s] = 0; pq.push(make_pair(0LL, s));`.",
          },
          {
            id: "cp-2",
            title: "Chặng 2",
            description:
              "Thực hiện nới lỏng cạnh: bỏ qua bản ghi cũ `if (d > dist[u]) continue;` và cập nhật `dist[v] = dist[u] + w` khi tìm được đường ngắn hơn.",
            requiredPatterns: [
              "d\\s*>\\s*dist\\[u\\]",
              "dist\\[u\\]\\s*\\+\\s*w\\s*<\\s*dist\\[v\\]",
            ],
            patternHint:
              "Nếu `dist[u] + w < dist[v]`, cập nhật `dist[v] = dist[u] + w;` và đẩy `make_pair(dist[v], v)` vào `pq`.",
          },
          {
            id: "cp-3",
            title: "Chặng 3",
            description:
              "In kết quả `dist[0..n-1]` trên một dòng, thay `INF` bằng `-1`.",
            requiredPatterns: ["dist\\[i\\]\\s*==\\s*INF", "-1"],
            patternHint:
              "Duyệt `i` từ `0` đến `n - 1`: nếu `dist[i] == INF` in `-1`, ngược lại in `dist[i]`.",
            testCase: {
              input: "5 5 0\n0 1 9\n0 2 14\n0 3 15\n1 4 24\n2 4 18",
              expectedOutput: "0 9 14 15 32",
            },
          },
        ],
      },
      level3_progressive_hints: {
        starterCode: `#include <functional>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

int main() {
    // Đọc đồ thị có hướng trọng số không âm và cài đặt Dijkstra từ s
    return 0;
}
`,
        hints: [
          {
            tier: 1,
            label: "Gợi ý 1: Ý tưởng",
            content:
              "Thuật toán Dijkstra tham lam chọn đỉnh $u$ chưa chốt có `dist[u]` nhỏ nhất, cố định nhãn `dist[u]` rồi nới lỏng (relax) tất cả các cạnh đi ra từ $u$: nếu `dist[u] + w < dist[v]` thì cập nhật `dist[v]`.",
          },
          {
            tier: 2,
            label: "Gợi ý 2: Mã giả",
            content:
              "1. `dist[0..n-1] = INF`, `dist[s] = 0`, đẩy `(0, s)` vào min-heap `pq`.\n2. Trong khi `pq` khác rỗng: lấy `(d, u)` ở đỉnh `pq`; nếu `d > dist[u]` thì bỏ qua.\n3. Với mỗi cạnh `(v, w)` từ `u`: nếu `dist[u] + w < dist[v]` thì `dist[v] = dist[u] + w` và đẩy `(dist[v], v)` vào `pq`.",
          },
          {
            tier: 3,
            label: "Gợi ý 3: Gợi ý cú pháp C++",
            content:
              "```cpp\ntypedef pair<long long, int> State;\npriority_queue<State, vector<State>, greater<State>> pq;\ndist[s] = 0; pq.push(make_pair(0LL, s));\nwhile (!pq.empty()) {\n    long long d = pq.top().first; int u = pq.top().second; pq.pop();\n    if (d > dist[u]) continue;\n    // Duyệt adj[u] và nới lỏng cạnh\n}\n```",
          },
        ],
      },
    },
    publicTestCases: [
      {
        id: "pub-1",
        input: "5 5 0\n0 1 9\n0 2 14\n0 3 15\n1 4 24\n2 4 18",
        expectedOutput: "0 9 14 15 32",
        explanation: "Đường đi ngắn nhất từ 0 đến 4 là 0 -> 2 -> 4 với tổng trọng số 14 + 18 = 32.",
      },
      {
        id: "pub-2",
        input: "4 3 0\n0 1 5\n1 2 3\n2 0 1",
        expectedOutput: "0 5 8 -1",
        explanation: "Đồ thị có chu trình 0->1->2->0 và đỉnh 3 cô lập không đi tới được (-1).",
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        input: "1 0 0",
        expectedOutput: "0",
      },
      {
        id: "hid-2",
        input: "4 5 0\n0 1 10\n0 2 3\n2 1 2\n1 3 4\n2 3 8",
        expectedOutput: "0 5 3 9",
      },
      {
        id: "hid-3",
        input: "3 2 1\n0 1 4\n1 2 7",
        expectedOutput: "-1 0 7",
      },
    ],
    solutionCode: `#include <functional>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

const long long INF = 1e18;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(NULL);
    int n, m, s;
    if (!(cin >> n >> m >> s)) return 0;

    vector<vector<pair<int, int>>> adj(n);
    for (int i = 0; i < m; i++) {
        int u, v, w;
        cin >> u >> v >> w;
        adj[u].push_back(make_pair(v, w));
    }

    vector<long long> dist(n, INF);
    typedef pair<long long, int> State;
    priority_queue<State, vector<State>, greater<State>> pq;

    dist[s] = 0;
    pq.push(make_pair(0LL, s));

    while (!pq.empty()) {
        long long d = pq.top().first;
        int u = pq.top().second;
        pq.pop();
        if (d > dist[u]) continue;

        for (size_t i = 0; i < adj[u].size(); i++) {
            int v = adj[u][i].first;
            int w = adj[u][i].second;
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                pq.push(make_pair(dist[v], v));
            }
        }
    }

    for (int i = 0; i < n; i++) {
        if (i > 0) cout << " ";
        if (dist[i] == INF) cout << -1;
        else cout << dist[i];
    }
    cout << "\\n";
    return 0;
}
`,
    solutionExplanation:
      "### Phân tích thuật toán Dijkstra\n- **Ý tưởng:** Với giả thiết mọi cạnh đều có trọng số không âm ($w \\ge 0$), một đỉnh $u$ có `dist[u]` nhỏ nhất trong tập chưa chốt chắc chắn không thể có đường đi nào khác ngắn hơn đi qua các đỉnh chưa chốt còn lại.\n- **Tối ưu bằng Min-Heap:** Thay vì tìm đỉnh min trong $O(N)$ mỗi bước (tổng $O(N^2)$), dùng `priority_queue` giúp lấy đỉnh nhỏ nhất trong $O(\\log N)$. Câu lệnh `if (d > dist[u]) continue;` loại bỏ nhanh các trạng thái cũ.\n- **Độ phức tạp thời gian:** $O((N + M) \\log N)$.\n- **Độ phức tạp không gian:** $O(N + M)$.",
    solutionVisual: {
      label: "Mô phỏng Dijkstra tìm đường đi ngắn nhất từ đỉnh 0",
      buildTrace: () =>
        generateDijkstraTrace("0-1:9, 0-2:14, 0-3:15, 1-4:24, 2-4:18", "0"),
    },
  },
];

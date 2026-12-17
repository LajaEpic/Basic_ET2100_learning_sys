import type { ExerciseItem } from "./types";
import {
  generateAvlInsertTrace,
  generateBinaryTreeTraversalTrace,
  generateBstInsertTrace,
} from "@/lib/viz/generators/ch4Trees";

export const CH4_EXERCISES: ExerciseItem[] = [
  {
    id: "ex-ch4-binary-tree-traversal",
    lessonId: "ch4-tree-binary-tree",
    title: "Dựng cây nhị phân từ mảng theo mức và duyệt Preorder / Inorder / Postorder",
    difficulty: "basic",
    statementMarkdown:
      "Cho mảng gồm $N$ số nguyên ($0 \\le N \\le 1000$) biểu diễn một cây nhị phân theo mức (Level-order), trong đó giá trị `-1` đại diện cho nút rỗng (`NULL`). Nút tại chỉ số $i$ ($0 \\le i < N$, nếu khác `-1`) có con trái tại chỉ số $2i + 1$ và con phải tại chỉ số $2i + 2$ (nếu chỉ số $< N$ và giá trị khác `-1`).\n\nHãy dựng cây nhị phân và in ra kết quả $3$ phép duyệt:\n- Dòng 1: `Preorder: ...` (NLR)\n- Dòng 2: `Inorder: ...` (LNR)\n- Dòng 3: `Postorder: ...` (LRN)\n\nNếu cây rỗng ($N = 0$ hoặc gốc là `-1`), in `EMPTY` sau mỗi nhãn (ví dụ `Preorder: EMPTY`).",
    constraints: [
      "$0 \\le N \\le 1000$",
      "Giá trị các nút hợp lệ là số nguyên không âm ($\\ge 0$), giá trị `-1` biểu diễn `NULL`",
      "Độ phức tạp thời gian: $O(N)$, không gian phụ: $O(N)$",
    ],
    scaffolding: {
      level1_fill_blank: {
        starterCode: `#include <iostream>
#include <vector>
using namespace std;

struct Node {
    int data;
    Node* left;
    Node* right;
    Node(int v) : data(v), left(NULL), right(NULL) {}
};

Node* buildTree(const vector<int>& a, int i) {
    if (i >= (int)a.size() || a[i] == -1) return NULL;
    Node* root = new Node(a[i]);
    root->left = buildTree(a, 2 * i + 1);
    root->right = buildTree(a, 2 * i + 2);
    return root;
}

// [EDIT_START]
void preorder(Node* p, bool& first) {
    if (p == NULL) return;
    if (!first) cout << " ";
    cout << p->data;
    first = false;
    /* __BLANK_1__ */
    preorder(p->right, first);
}

void inorder(Node* p, bool& first) {
    if (p == NULL) return;
    inorder(p->left, first);
    if (!first) cout << " ";
    cout << p->data;
    first = false;
    /* __BLANK_2__ */
}
// [EDIT_END]

void postorder(Node* p, bool& first) {
    if (p == NULL) return;
    postorder(p->left, first);
    postorder(p->right, first);
    if (!first) cout << " ";
    cout << p->data;
    first = false;
}

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    Node* root = buildTree(a, 0);

    bool f1 = true, f2 = true, f3 = true;
    cout << "Preorder: ";
    if (!root) cout << "EMPTY"; else preorder(root, f1);
    cout << "\\nInorder: ";
    if (!root) cout << "EMPTY"; else inorder(root, f2);
    cout << "\\nPostorder: ";
    if (!root) cout << "EMPTY"; else postorder(root, f3);
    return 0;
}
`,
        blanks: [
          {
            id: "BLANK_1",
            hint: "Duyệt đệ quy cây con trái trong thứ tự trước NLR",
            answer: "preorder(p->left, first);",
          },
          {
            id: "BLANK_2",
            hint: "Duyệt đệ quy cây con phải trong thứ tự giữa LNR",
            answer: "inorder(p->right, first);",
          },
        ],
      },
      level2_checkpoints: {
        starterCode: `#include <iostream>
#include <vector>
using namespace std;

struct Node {
    int data;
    Node* left;
    Node* right;
    Node(int v) : data(v), left(NULL), right(NULL) {}
};

// [Chặng 1]: Viết hàm buildTree(const vector<int>& a, int i) dựng cây từ chỉ số 2*i+1 và 2*i+2 (bỏ qua -1)

// [Chặng 2]: Viết 3 hàm duyệt đệ quy preorder (NLR), inorder (LNR), postorder (LRN)

// [Chặng 3]: Trong main(), đọc mảng, dựng cây và in đủ 3 dòng Preorder/Inorder/Postorder (hoặc EMPTY)
int main() {
    return 0;
}
`,
        checkpoints: [
          {
            id: "cp-1",
            title: "Chặng 1: Dựng cây từ mảng",
            description: "Kiểm tra điều kiện biên `i >= n || a[i] == -1`, tạo nút mới và đệ quy sang `2 * i + 1`, `2 * i + 2`.",
            requiredPatterns: ["2\\s*\\*\\s*i\\s*\\+\\s*1", "2\\s*\\*\\s*i\\s*\\+\\s*2"],
            patternHint: "Gán `root->left = buildTree(a, 2 * i + 1)` và `root->right = buildTree(a, 2 * i + 2)`.",
          },
          {
            id: "cp-2",
            title: "Chặng 2: Cài đặt 3 phép duyệt đệ quy",
            description: "Cài đặt đủ `preorder` (NLR), `inorder` (LNR) và `postorder` (LRN).",
            requiredPatterns: ["preorder", "inorder", "postorder"],
            patternHint: "Mỗi hàm đều kiểm tra `if (p == NULL) return;` rồi gọi đệ quy theo thứ tự NLR, LNR, LRN.",
          },
          {
            id: "cp-3",
            title: "Chặng 3: Định dạng đầu ra và cây rỗng",
            description: "In đúng tiền tố `Preorder: `, `Inorder: `, `Postorder: ` và xử lý `EMPTY` khi cây rỗng.",
            requiredPatterns: ["Preorder:", "Inorder:", "Postorder:", "EMPTY"],
            patternHint: "Nếu `root == NULL` thì in `EMPTY` cho cả 3 dòng.",
            testCase: {
              input: "6\n1 2 3 4 5 6",
              expectedOutput: "Preorder: 1 2 4 5 3 6\nInorder: 4 2 5 1 6 3\nPostorder: 4 5 2 6 3 1",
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
              "Với mảng 0-based `a`, nút tại `i` có con trái `2*i + 1` và con phải `2*i + 2`. Nếu `i >= n` hoặc `a[i] == -1`, nhánh đó là `NULL`. Sau khi dựng cây, chỉ cần viết 3 hàm đệ quy thay đổi vị trí câu lệnh in `p->data`.",
          },
          {
            tier: 2,
            label: "Gợi ý 2: Mã giả",
            content:
              "- `buildTree(a, i)`: nếu `i >= n || a[i] == -1` trả về `NULL`; tạo `Node(a[i])`; `left = buildTree(a, 2*i+1)`; `right = buildTree(a, 2*i+2)`.\n- `preorder`: in `p->data`, gọi `left`, gọi `right`.\n- `inorder`: gọi `left`, in `p->data`, gọi `right`.\n- `postorder`: gọi `left`, gọi `right`, in `p->data`.",
          },
          {
            tier: 3,
            label: "Gợi ý 3: Gợi ý cú pháp C++",
            content:
              "```cpp\nNode* buildTree(const vector<int>& a, int i) {\n    if (i >= (int)a.size() || a[i] == -1) return NULL;\n    Node* root = new Node(a[i]);\n    root->left = buildTree(a, 2 * i + 1);\n    root->right = buildTree(a, 2 * i + 2);\n    return root;\n}\n```",
          },
        ],
      },
    },
    publicTestCases: [
      {
        id: "pub-1",
        input: "6\n1 2 3 4 5 6",
        expectedOutput: "Preorder: 1 2 4 5 3 6\nInorder: 4 2 5 1 6 3\nPostorder: 4 5 2 6 3 1",
        explanation: "Cây nhị phân đầy đủ 6 nút dựng từ mảng [1, 2, 3, 4, 5, 6].",
      },
      {
        id: "pub-2",
        input: "7\n10 20 30 -1 40 -1 50",
        expectedOutput: "Preorder: 10 20 40 30 50\nInorder: 20 40 10 30 50\nPostorder: 40 20 50 30 10",
        explanation: "Nút 20 có con trái là NULL (-1) và con phải là 40; nút 30 có con phải là 50.",
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        input: "0\n",
        expectedOutput: "Preorder: EMPTY\nInorder: EMPTY\nPostorder: EMPTY",
        explanation: "Biên N = 0 (cây rỗng).",
      },
      {
        id: "hid-2",
        input: "1\n-1",
        expectedOutput: "Preorder: EMPTY\nInorder: EMPTY\nPostorder: EMPTY",
        explanation: "Gốc là -1 (NULL) nên cây rỗng.",
      },
      {
        id: "hid-3",
        input: "1\n99",
        expectedOutput: "Preorder: 99\nInorder: 99\nPostorder: 99",
        explanation: "Cây chỉ có duy nhất 1 nút gốc.",
      },
    ],
    solutionCode: `#include <iostream>
#include <vector>
using namespace std;

struct Node {
    int data;
    Node* left;
    Node* right;
    Node(int v) : data(v), left(NULL), right(NULL) {}
};

Node* buildTree(const vector<int>& a, int i) {
    if (i >= (int)a.size() || a[i] == -1) return NULL;
    Node* root = new Node(a[i]);
    root->left = buildTree(a, 2 * i + 1);
    root->right = buildTree(a, 2 * i + 2);
    return root;
}

void preorder(Node* p, bool& first) {
    if (p == NULL) return;
    if (!first) cout << " ";
    cout << p->data;
    first = false;
    preorder(p->left, first);
    preorder(p->right, first);
}

void inorder(Node* p, bool& first) {
    if (p == NULL) return;
    inorder(p->left, first);
    if (!first) cout << " ";
    cout << p->data;
    first = false;
    inorder(p->right, first);
}

void postorder(Node* p, bool& first) {
    if (p == NULL) return;
    postorder(p->left, first);
    postorder(p->right, first);
    if (!first) cout << " ";
    cout << p->data;
    first = false;
}

void destroyTree(Node* p) {
    if (p == NULL) return;
    destroyTree(p->left);
    destroyTree(p->right);
    delete p;
}

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

    Node* root = buildTree(a, 0);
    bool f1 = true, f2 = true, f3 = true;

    cout << "Preorder: ";
    if (!root) cout << "EMPTY"; else preorder(root, f1);
    cout << "\\nInorder: ";
    if (!root) cout << "EMPTY"; else inorder(root, f2);
    cout << "\\nPostorder: ";
    if (!root) cout << "EMPTY"; else postorder(root, f3);

    destroyTree(root);
    return 0;
}
`,
    solutionExplanation:
      "### Phân tích thuật toán\n- Hàm `buildTree(a, i)` dựng cây đệ quy từ biểu diễn mảng theo mức: nút tại `i` liên kết với `2*i + 1` (trái) và `2*i + 2` (phải), dừng khi vượt quá kích thước mảng hoặc gặp `-1`.\n- Ba phép duyệt DFS (`preorder`: NLR, `inorder`: LNR, `postorder`: LRN) đều thăm mỗi nút đúng $1$ lần.\n\n### Đánh giá độ phức tạp\n- **Thời gian**: $O(N)$ cho quá trình dựng cây và $O(N)$ cho mỗi phép duyệt.\n- **Không gian**: $O(N)$ cho các nút cây động và $O(H)$ cho ngăn xếp đệ quy (với $H$ là chiều cao cây).",
    solutionVisual: {
      label: "Minh họa duyệt Cây nhị phân theo thứ tự trước (NLR)",
      buildTrace: () => generateBinaryTreeTraversalTrace("1 2 3 4 5 6", "preorder"),
    },
  },
  {
    id: "ex-ch4-bst-operations",
    lessonId: "ch4-bst-balanced-tree",
    title: "Thao tác chèn, tìm kiếm, xóa trên Cây tìm kiếm nhị phân (BST)",
    difficulty: "medium",
    statementMarkdown:
      "Cài đặt **Cây tìm kiếm nhị phân (Binary Search Tree — BST)** hỗ trợ $Q$ truy vấn ($1 \\le Q \\le 1000$):\n- `INSERT x`: Chèn khóa nguyên $x$ vào BST (nếu $x$ đã tồn tại trong cây thì bỏ qua).\n- `DELETE x`: Xóa khóa $x$ khỏi BST nếu tồn tại. Nếu nút cần xóa có đủ $2$ con, thay thế bằng **phần tử nhỏ nhất của cây con phải** (*inorder successor*).\n- `SEARCH x`: In ra `FOUND` nếu $x$ có trong BST, ngược lại in `NOT FOUND` trên một dòng.\n\nSau khi xử lý hết $Q$ truy vấn, in thêm dòng cuối cùng là kết quả duyệt **Inorder (LNR)** theo dạng `Inorder: ...` (hoặc `Inorder: EMPTY` nếu cây rỗng).",
    constraints: [
      "$1 \\le Q \\le 1000$",
      "$-10^9 \\le x \\le 10^9$",
      "Độ phức tạp trung bình mỗi thao tác: $O(\\log N)$, trường hợp xấu nhất (cây lệch): $O(N)$",
    ],
    scaffolding: {
      level1_fill_blank: {
        starterCode: `#include <iostream>
#include <string>
using namespace std;

struct Node {
    int key;
    Node* left;
    Node* right;
    Node(int k) : key(k), left(NULL), right(NULL) {}
};

Node* insertBST(Node* root, int x) {
    if (root == NULL) return new Node(x);
    if (x < root->key) root->left = insertBST(root->left, x);
    else if (x > root->key) root->right = insertBST(root->right, x);
    return root;
}

Node* findMin(Node* root) {
    while (root && root->left != NULL) root = root->left;
    return root;
}

// [EDIT_START]
Node* deleteBST(Node* root, int x) {
    if (root == NULL) return NULL;
    if (x < root->key) root->left = deleteBST(root->left, x);
    else if (x > root->key) root->right = deleteBST(root->right, x);
    else {
        if (root->left == NULL) {
            Node* temp = root->right;
            delete root;
            return temp;
        } else if (root->right == NULL) {
            Node* temp = root->left;
            delete root;
            return temp;
        }
        Node* succ = /* __BLANK_1__ */;
        root->key = succ->key;
        root->right = deleteBST(root->right, /* __BLANK_2__ */);
    }
    return root;
}
// [EDIT_END]

bool searchBST(Node* root, int x) {
    if (root == NULL) return false;
    if (x == root->key) return true;
    return (x < root->key) ? searchBST(root->left, x) : searchBST(root->right, x);
}

void inorder(Node* root, bool& first) {
    if (!root) return;
    inorder(root->left, first);
    if (!first) cout << " ";
    cout << root->key;
    first = false;
    inorder(root->right, first);
}

int main() {
    int q;
    if (!(cin >> q)) return 0;
    Node* root = NULL;
    while (q--) {
        string cmd;
        int x;
        cin >> cmd >> x;
        if (cmd == "INSERT") root = insertBST(root, x);
        else if (cmd == "DELETE") root = deleteBST(root, x);
        else if (cmd == "SEARCH") cout << (searchBST(root, x) ? "FOUND" : "NOT FOUND") << "\\n";
    }
    cout << "Inorder: ";
    bool first = true;
    if (!root) cout << "EMPTY";
    else inorder(root, first);
    return 0;
}
`,
        blanks: [
          {
            id: "BLANK_1",
            hint: "Tìm phần tử nhỏ nhất ở cây con bên phải (inorder successor)",
            answer: "findMin(root->right)",
          },
          {
            id: "BLANK_2",
            hint: "Xóa nút thế mạng succ->key khỏi cây con bên phải",
            answer: "succ->key",
          },
        ],
      },
      level2_checkpoints: {
        starterCode: `#include <iostream>
#include <string>
using namespace std;

struct Node {
    int key;
    Node* left;
    Node* right;
    Node(int k) : key(k), left(NULL), right(NULL) {}
};

// [Chặng 1]: Cài đặt insertBST(Node* root, int x) và searchBST(Node* root, int x)

// [Chặng 2]: Cài đặt findMin và deleteBST(Node* root, int x) xử lý đủ 3 trường hợp (0, 1, 2 con)

// [Chặng 3]: Đọc Q lệnh INSERT/DELETE/SEARCH và in kết quả duyệt Inorder cuối cùng
int main() {
    return 0;
}
`,
        checkpoints: [
          {
            id: "cp-1",
            title: "Chặng 1: Chèn và Tìm kiếm trên BST",
            description: "So sánh `x` với `root->key` để rẽ trái (`x < root->key`) hoặc phải (`x > root->key`).",
            requiredPatterns: ["insertBST", "searchBST"],
            patternHint: "Nếu `root == NULL` khi chèn thì trả về `new Node(x)`; khi tìm thì trả về `false`.",
          },
          {
            id: "cp-2",
            title: "Chặng 2: Xóa nút trên BST (đủ 3 trường hợp)",
            description: "Khi nút có 2 con, tìm `succ = findMin(root->right)`, gán `root->key = succ->key` rồi xóa `succ->key` ở `root->right`.",
            requiredPatterns: ["deleteBST", "root->right"],
            patternHint: "Xử lý trường hợp thiếu con trái/phải trước, sau đó xử lý trường hợp đủ 2 con bằng phần tử nhỏ nhất cây con phải.",
          },
          {
            id: "cp-3",
            title: "Chặng 3: Xử lý Q truy vấn và in Inorder",
            description: "In `FOUND`/`NOT FOUND` cho `SEARCH` và in `Inorder: ...` (hoặc `EMPTY`) ở cuối.",
            requiredPatterns: ["FOUND", "NOT FOUND", "Inorder:"],
            patternHint: "Dùng duyệt LNR để in dãy khóa tăng dần sau tất cả các thao tác.",
            testCase: {
              input: "6\nINSERT 30\nINSERT 20\nINSERT 40\nSEARCH 20\nDELETE 30\nSEARCH 30",
              expectedOutput: "FOUND\nNOT FOUND\nInorder: 20 40",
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
              "BST luôn thỏa mãn: mọi khóa ở cây con trái $< \\text{root->key} <$ mọi khóa ở cây con phải. Do đó phép duyệt Inorder (LNR) luôn cho dãy khóa tăng dần. Khi xóa nút có 2 con, thay giá trị nút đó bằng nút trái nhất của cây con phải rồi xóa nút thế mạng.",
          },
          {
            tier: 2,
            label: "Gợi ý 2: Mã giả",
            content:
              "- `insertBST(root, x)`: nếu null trả về `Node(x)`; nhỏ hơn đi trái, lớn hơn đi phải.\n- `deleteBST(root, x)`: tìm nút `x`; nếu $\\le 1$ con thì nối thẳng con còn lại; nếu $2$ con thì tìm `succ = min(root->right)`, chép `succ->key` lên `root`, rồi gọi `deleteBST(root->right, succ->key)`.",
          },
          {
            tier: 3,
            label: "Gợi ý 3: Gợi ý cú pháp C++",
            content:
              "```cpp\nNode* succ = findMin(root->right);\nroot->key = succ->key;\nroot->right = deleteBST(root->right, succ->key);\n```",
          },
        ],
      },
    },
    publicTestCases: [
      {
        id: "pub-1",
        input: "7\nINSERT 30\nINSERT 20\nINSERT 40\nINSERT 10\nSEARCH 20\nDELETE 30\nSEARCH 30",
        expectedOutput: "FOUND\nNOT FOUND\nInorder: 10 20 40",
        explanation: "Xóa nút gốc 30 có 2 con, thay bằng 40; duyệt Inorder cho dãy tăng dần 10 20 40.",
      },
      {
        id: "pub-2",
        input: "5\nINSERT 50\nINSERT 30\nINSERT 70\nDELETE 30\nDELETE 70",
        expectedOutput: "Inorder: 50",
        explanation: "Xóa các nút lá 30 và 70, cây chỉ còn lại 50.",
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        input: "3\nINSERT 10\nDELETE 10\nSEARCH 10",
        expectedOutput: "NOT FOUND\nInorder: EMPTY",
        explanation: "Xóa nút duy nhất khiến cây rỗng hoàn toàn.",
      },
      {
        id: "hid-2",
        input: "5\nINSERT -10\nINSERT -10\nINSERT 0\nDELETE 99\nSEARCH -10",
        expectedOutput: "FOUND\nInorder: -10 0",
        explanation: "Chèn phần tử âm trùng lặp và xóa phần tử không tồn tại.",
      },
      {
        id: "hid-3",
        input: "7\nINSERT 50\nINSERT 30\nINSERT 70\nINSERT 60\nINSERT 80\nDELETE 50\nSEARCH 60",
        expectedOutput: "FOUND\nInorder: 30 60 70 80",
        explanation: "Xóa nút gốc 50 có 2 con, inorder successor là 60 (con trái của 70).",
      },
    ],
    solutionCode: `#include <iostream>
#include <string>
using namespace std;

struct Node {
    int key;
    Node* left;
    Node* right;
    Node(int k) : key(k), left(NULL), right(NULL) {}
};

Node* insertBST(Node* root, int x) {
    if (root == NULL) return new Node(x);
    if (x < root->key) root->left = insertBST(root->left, x);
    else if (x > root->key) root->right = insertBST(root->right, x);
    return root;
}

Node* findMin(Node* root) {
    while (root && root->left != NULL) root = root->left;
    return root;
}

Node* deleteBST(Node* root, int x) {
    if (root == NULL) return NULL;
    if (x < root->key) {
        root->left = deleteBST(root->left, x);
    } else if (x > root->key) {
        root->right = deleteBST(root->right, x);
    } else {
        if (root->left == NULL) {
            Node* temp = root->right;
            delete root;
            return temp;
        } else if (root->right == NULL) {
            Node* temp = root->left;
            delete root;
            return temp;
        }
        Node* succ = findMin(root->right);
        root->key = succ->key;
        root->right = deleteBST(root->right, succ->key);
    }
    return root;
}

bool searchBST(Node* root, int x) {
    if (root == NULL) return false;
    if (x == root->key) return true;
    return (x < root->key) ? searchBST(root->left, x) : searchBST(root->right, x);
}

void inorder(Node* root, bool& first) {
    if (!root) return;
    inorder(root->left, first);
    if (!first) cout << " ";
    cout << root->key;
    first = false;
    inorder(root->right, first);
}

void destroyTree(Node* root) {
    if (!root) return;
    destroyTree(root->left);
    destroyTree(root->right);
    delete root;
}

int main() {
    int q;
    if (!(cin >> q)) return 0;
    Node* root = NULL;
    while (q--) {
        string cmd;
        int x;
        cin >> cmd >> x;
        if (cmd == "INSERT") root = insertBST(root, x);
        else if (cmd == "DELETE") root = deleteBST(root, x);
        else if (cmd == "SEARCH") cout << (searchBST(root, x) ? "FOUND" : "NOT FOUND") << "\\n";
    }
    cout << "Inorder: ";
    bool first = true;
    if (!root) cout << "EMPTY";
    else inorder(root, first);
    destroyTree(root);
    return 0;
}
`,
    solutionExplanation:
      "### Phân tích thuật toán\n- **Chèn / Tìm kiếm**: So sánh khóa với nút hiện tại để đi sang nhánh trái hoặc phải.\n- **Xóa nút**:\n  1. Nút lá hoặc có 1 con: giải phóng nút và trả về con còn lại (hoặc `NULL`).\n  2. Nút có 2 con: tìm khóa nhỏ nhất ở cây con phải (`succ = findMin(root->right)`), chép `succ->key` vào nút hiện tại rồi đệ quy xóa `succ->key` ở cây con phải.\n\n### Đánh giá độ phức tạp\n- **Thời gian**: $O(H)$ cho mỗi thao tác với $H$ là chiều cao cây ($O(\\log N)$ nếu cây cân bằng, $O(N)$ nếu cây suy biến).\n- **Không gian**: $O(N)$ lưu trữ các nút và $O(H)$ cho ngăn xếp đệ quy.",
    solutionVisual: {
      label: "Minh họa chèn nút vào Cây tìm kiếm nhị phân (BST)",
      buildTrace: () => generateBstInsertTrace("30 20 40 10 25 35 50"),
    },
  },
  {
    id: "ex-ch4-avl-insert",
    lessonId: "ch4-bst-balanced-tree",
    title: "Chèn khóa vào Cây cân bằng AVL (Xoay LL, RR, LR, RL)",
    difficulty: "advanced",
    statementMarkdown:
      "Cho dãy $N$ số nguyên ($0 \\le N \\le 1000$). Hãy chèn tuần tự từng số vào một **Cây cân bằng AVL** ban đầu rỗng (bỏ qua nếu khóa đã tồn tại), tự động thực hiện các phép xoay cân bằng **LL, RR, LR, RL** khi hệ số cân bằng $\\text{bf}(P) = \\text{height}(P.\\text{left}) - \\text{height}(P.\\text{right})$ thỏa mãn $|\\text{bf}| > 1$.\n\nSau khi chèn xong tất cả $N$ khóa, in ra phép duyệt **Preorder (NLR)** của cây AVL, mỗi nút in theo định dạng `val(bf)` cách nhau bởi một khoảng trắng (ví dụ `30(0) 20(0) 40(0)`). Nếu $N = 0$, in ra `EMPTY`.",
    constraints: [
      "$0 \\le N \\le 1000$",
      "$-10^9 \\le \\text{val} \\le 10^9$",
      "Quy ước chiều cao nút `NULL` là $0$, nút lá là $1$; $\\text{bf} = h_{\\text{left}} - h_{\\text{right}}$",
      "Độ phức tạp thời gian: $O(N \\log N)$",
    ],
    scaffolding: {
      level1_fill_blank: {
        starterCode: `#include <iostream>
#include <algorithm>
using namespace std;

struct Node {
    int key, height;
    Node* left;
    Node* right;
    Node(int k) : key(k), height(1), left(NULL), right(NULL) {}
};

int h(Node* p) { return p ? p->height : 0; }
int getBF(Node* p) { return p ? h(p->left) - h(p->right) : 0; }
void updateH(Node* p) { p->height = 1 + max(h(p->left), h(p->right)); }

Node* rotateRight(Node* y) {
    Node* x = y->left;
    Node* T2 = x->right;
    x->right = y;
    y->left = T2;
    updateH(y);
    updateH(x);
    return x;
}

Node* rotateLeft(Node* x) {
    Node* y = x->right;
    Node* T2 = y->left;
    y->left = x;
    x->right = T2;
    updateH(x);
    updateH(y);
    return y;
}

// [EDIT_START]
Node* insertAVL(Node* p, int key) {
    if (p == NULL) return new Node(key);
    if (key < p->key) p->left = insertAVL(p->left, key);
    else if (key > p->key) p->right = insertAVL(p->right, key);
    else return p;

    updateH(p);
    int bf = getBF(p);

    if (bf > 1 && key < p->left->key) return /* __BLANK_1__ */;
    if (bf < -1 && key > p->right->key) return rotateLeft(p);
    if (bf > 1 && key > p->left->key) {
        p->left = /* __BLANK_2__ */;
        return rotateRight(p);
    }
    if (bf < -1 && key < p->right->key) {
        p->right = rotateRight(p->right);
        return rotateLeft(p);
    }
    return p;
}
// [EDIT_END]

void preorder(Node* p, bool& first) {
    if (!p) return;
    if (!first) cout << " ";
    cout << p->key << "(" << getBF(p) << ")";
    first = false;
    preorder(p->left, first);
    preorder(p->right, first);
}

int main() {
    int n;
    if (!(cin >> n)) return 0;
    Node* root = NULL;
    for (int i = 0; i < n; ++i) {
        int x;
        cin >> x;
        root = insertAVL(root, x);
    }
    if (!root) cout << "EMPTY";
    else {
        bool first = true;
        preorder(root, first);
    }
    return 0;
}
`,
        blanks: [
          {
            id: "BLANK_1",
            hint: "Trường hợp lệch Trái-Trái (LL): xoay phải tại nút p",
            answer: "rotateRight(p)",
          },
          {
            id: "BLANK_2",
            hint: "Trường hợp lệch Trái-Phải (LR): bước 1 xoay trái tại con trái p->left",
            answer: "rotateLeft(p->left)",
          },
        ],
      },
      level2_checkpoints: {
        starterCode: `#include <iostream>
#include <algorithm>
using namespace std;

struct Node {
    int key, height;
    Node* left;
    Node* right;
    Node(int k) : key(k), height(1), left(NULL), right(NULL) {}
};

// [Chặng 1]: Cài đặt các hàm h, getBF, updateH, rotateRight và rotateLeft

// [Chặng 2]: Cài đặt insertAVL(Node* p, int key) xử lý đủ 4 trường hợp LL, RR, LR, RL

// [Chặng 3]: Duyệt Preorder in ra val(bf) (hoặc EMPTY nếu cây rỗng)
int main() {
    return 0;
}
`,
        checkpoints: [
          {
            id: "cp-1",
            title: "Chặng 1: Xoay đơn Trái/Phải và cập nhật chiều cao",
            description: "Khi xoay, nhớ cập nhật `height` của nút con cũ trước rồi mới cập nhật `height` của gốc mới.",
            requiredPatterns: ["rotateRight", "rotateLeft", "height"],
            patternHint: "Trong `rotateRight(y)`, gọi `updateH(y)` trước rồi mới `updateH(x)`.",
          },
          {
            id: "cp-2",
            title: "Chặng 2: Cân bằng lại 4 trường hợp LL, RR, LR, RL",
            description: "Kiểm tra `bf > 1` (LL, LR) và `bf < -1` (RR, RL) sau khi chèn kiểu BST.",
            requiredPatterns: ["bf\\s*>\\s*1", "bf\\s*<\\s*-1"],
            patternHint: "Kiểm tra `key < p->left->key` cho LL, `key > p->left->key` cho LR, và tương tự cho RR, RL.",
          },
          {
            id: "cp-3",
            title: "Chặng 3: Xuất Preorder kèm hệ số cân bằng",
            description: "In từng nút theo dạng `key(bf)` cách nhau 1 khoảng trắng, hoặc `EMPTY` nếu $N = 0$.",
            requiredPatterns: ["preorder", "EMPTY"],
            patternHint: "In `p->key << \"(\" << getBF(p) << \")\"` trong hàm `preorder`.",
            testCase: {
              input: "6\n30 20 10 40 50 45",
              expectedOutput: "40(0) 20(0) 10(0) 30(0) 50(1) 45(0)",
            },
          },
        ],
      },
      level3_progressive_hints: {
        starterCode: `#include <iostream>
#include <algorithm>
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
              "Mỗi nút AVL lưu thêm `height`. Sau khi chèn đệ quy kiểu BST, cập nhật lại `height` và tính `bf = h(left) - h(right)`. Nếu `bf > 1` (lệch trái) thì xoay LL hoặc LR; nếu `bf < -1` (lệch phải) thì xoay RR hoặc RL.",
          },
          {
            tier: 2,
            label: "Gợi ý 2: Mã giả",
            content:
              "1. Chèn BST bình thường (trùng khóa thì return `p`).\n2. `updateH(p)`, `bf = getBF(p)`.\n3. `bf > 1 && key < p->left->key` -> `rotateRight(p)` (LL).\n4. `bf < -1 && key > p->right->key` -> `rotateLeft(p)` (RR).\n5. `bf > 1 && key > p->left->key` -> `p->left = rotateLeft(p->left); return rotateRight(p);` (LR).\n6. `bf < -1 && key < p->right->key` -> `p->right = rotateRight(p->right); return rotateLeft(p);` (RL).",
          },
          {
            tier: 3,
            label: "Gợi ý 3: Gợi ý cú pháp C++",
            content:
              "```cpp\nNode* rotateRight(Node* y) {\n    Node* x = y->left; Node* T2 = x->right;\n    x->right = y; y->left = T2;\n    updateH(y); updateH(x);\n    return x;\n}\n```",
          },
        ],
      },
    },
    publicTestCases: [
      {
        id: "pub-1",
        input: "6\n30 20 10 40 50 45",
        expectedOutput: "40(0) 20(0) 10(0) 30(0) 50(1) 45(0)",
        explanation: "Kích hoạt xoay LL (tại 30), xoay RR (tại 20 khi chèn 50) và xoay RL (tại 30 khi chèn 45).",
      },
      {
        id: "pub-2",
        input: "3\n30 10 20",
        expectedOutput: "20(0) 10(0) 30(0)",
        explanation: "Trường hợp xoay kép LR tại gốc 30 đưa 20 lên làm gốc.",
      },
    ],
    hiddenTestCases: [
      {
        id: "hid-1",
        input: "0\n",
        expectedOutput: "EMPTY",
        explanation: "Biên N = 0 (cây rỗng).",
      },
      {
        id: "hid-2",
        input: "7\n1 2 3 4 5 6 7",
        expectedOutput: "4(0) 2(0) 1(0) 3(0) 6(0) 5(0) 7(0)",
        explanation: "Chèn dãy tăng dần liên tiếp, cây AVL tự cân bằng thành cây nhị phân hoàn hảo.",
      },
      {
        id: "hid-3",
        input: "5\n10 10 -5 -2 -5",
        expectedOutput: "-2(0) -5(0) 10(0)",
        explanation: "Kiểm tra số âm và bỏ qua khóa trùng lặp.",
      },
    ],
    solutionCode: `#include <iostream>
#include <algorithm>
using namespace std;

struct Node {
    int key, height;
    Node* left;
    Node* right;
    Node(int k) : key(k), height(1), left(NULL), right(NULL) {}
};

int h(Node* p) { return p ? p->height : 0; }
int getBF(Node* p) { return p ? h(p->left) - h(p->right) : 0; }
void updateH(Node* p) { p->height = 1 + max(h(p->left), h(p->right)); }

Node* rotateRight(Node* y) {
    Node* x = y->left;
    Node* T2 = x->right;
    x->right = y;
    y->left = T2;
    updateH(y);
    updateH(x);
    return x;
}

Node* rotateLeft(Node* x) {
    Node* y = x->right;
    Node* T2 = y->left;
    y->left = x;
    x->right = T2;
    updateH(x);
    updateH(y);
    return y;
}

Node* insertAVL(Node* p, int key) {
    if (p == NULL) return new Node(key);
    if (key < p->key) p->left = insertAVL(p->left, key);
    else if (key > p->key) p->right = insertAVL(p->right, key);
    else return p;

    updateH(p);
    int bf = getBF(p);

    if (bf > 1 && key < p->left->key) return rotateRight(p);
    if (bf < -1 && key > p->right->key) return rotateLeft(p);
    if (bf > 1 && key > p->left->key) {
        p->left = rotateLeft(p->left);
        return rotateRight(p);
    }
    if (bf < -1 && key < p->right->key) {
        p->right = rotateRight(p->right);
        return rotateLeft(p);
    }
    return p;
}

void preorder(Node* p, bool& first) {
    if (!p) return;
    if (!first) cout << " ";
    cout << p->key << "(" << getBF(p) << ")";
    first = false;
    preorder(p->left, first);
    preorder(p->right, first);
}

void destroyTree(Node* p) {
    if (!p) return;
    destroyTree(p->left);
    destroyTree(p->right);
    delete p;
}

int main() {
    int n;
    if (!(cin >> n)) return 0;
    Node* root = NULL;
    for (int i = 0; i < n; ++i) {
        int x;
        cin >> x;
        root = insertAVL(root, x);
    }
    if (!root) cout << "EMPTY";
    else {
        bool first = true;
        preorder(root, first);
    }
    destroyTree(root);
    return 0;
}
`,
    solutionExplanation:
      "### Phân tích thuật toán\n- Cây AVL duy trì bất biến $|\\text{bf}(P)| = |h(P.\\text{left}) - h(P.\\text{right})| \\le 1$ tại mọi nút $P$.\n- Khi quay lui từ lá lên gốc sau khi chèn, nếu phát hiện nút mất cân bằng đầu tiên:\n  - **LL** ($\\text{bf} > 1, \\text{key} < P.\\text{left}.\\text{key}$): xoay phải tại $P$.\n  - **RR** ($\\text{bf} < -1, \\text{key} > P.\\text{right}.\\text{key}$): xoay trái tại $P$.\n  - **LR** ($\\text{bf} > 1, \\text{key} > P.\\text{left}.\\text{key}$): xoay trái tại $P.\\text{left}$ rồi xoay phải tại $P$.\n  - **RL** ($\\text{bf} < -1, \\text{key} < P.\\text{right}.\\text{key}$): xoay phải tại $P.\\text{right}$ rồi xoay trái tại $P$.\n\n### Đánh giá độ phức tạp\n- **Thời gian**: Nhờ chiều cao cây AVL luôn bị chặn bởi $O(\\log N)$, mỗi thao tác chèn và xoay cân bằng chỉ tốn $O(\\log N)$; tổng cho $N$ phần tử là $O(N \\log N)$.\n- **Không gian**: $O(N)$ cho các nút cây và $O(\\log N)$ cho ngăn xếp đệ quy.",
    solutionVisual: {
      label: "Minh họa chèn & tự cân bằng Cây AVL (LL/RR/LR/RL)",
      buildTrace: () => generateAvlInsertTrace("30 20 10 40 50 45"),
    },
  },
];

export type ScaffoldingLevel =
  | "level1_fill_blank"
  | "level2_checkpoints"
  | "level3_progressive_hints";

export interface LessonOutline {
  id: string;
  title: string;
  summary: string;
  sourceRef: string;
  structureType:
    | "array"
    | "linked_list"
    | "stack"
    | "queue"
    | "tree"
    | "graph";
  starterSnippets: Record<ScaffoldingLevel, string>;
}

export interface ChapterOutline {
  chapter: number;
  title: string;
  sourceFiles: string[];
  lessons: LessonOutline[];
}

export const ET2100_CHAPTERS: ChapterOutline[] = [
  {
    chapter: 1,
    title: "Tổng quan CTDL & Giải thuật",
    sourceFiles: [
      "W1.Chuong1_TongQuanCTDLvaGT.pdf",
      "W2.Chuong1_TongQuanCTDLvaGT.pdf",
    ],
    lessons: [
      {
        id: "ch1-complexity",
        title: "Phân tích độ phức tạp thuật toán (Big-O)",
        summary:
          "Khái niệm kiểu dữ liệu trừu tượng (ADT), ký pháp tiệm cận O, Ω, Θ và đánh giá chi phí thời gian/bộ nhớ.",
        sourceRef: "W1–W2 · Chương 1",
        structureType: "array",
        starterSnippets: {
          level1_fill_blank: `#include <iostream>
#include <vector>
using namespace std;

// Đếm số cặp (i, j) có tổng bằng target — độ phức tạp O(n^2)
int countPairs(const vector<int>& a, int target) {
    int count = 0;
    for (int i = 0; i < (int)a.size(); ++i) {
        for (int j = i + 1; j < (int)a.size(); ++j) {
            if (/* __BLANK_1__: kiểm tra tổng hai phần tử */ a[i] + a[j] == target) {
                count++;
            }
        }
    }
    return count;
}

int main() {
    vector<int> a = {2, 4, 3, 5, 7, 1};
    cout << countPairs(a, 6) << "\\n";
    return 0;
}`,
          level2_checkpoints: `#include <iostream>
#include <vector>
using namespace std;

int countPairs(const vector<int>& a, int target) {
    // [Checkpoint 1]: Khởi tạo biến đếm count = 0
    // [Checkpoint 2]: Duyệt cặp chỉ số 0 <= i < j < n
    // [Checkpoint 3]: Tăng count khi a[i] + a[j] == target và trả về kết quả
    return 0;
}

int main() {
    vector<int> a = {2, 4, 3, 5, 7, 1};
    cout << countPairs(a, 6) << "\\n";
    return 0;
}`,
          level3_progressive_hints: `#include <iostream>
#include <vector>
using namespace std;

int countPairs(const vector<int>& a, int target) {
    // Tự cài đặt thuật toán đếm cặp có tổng bằng target
    return 0;
}

int main() {
    vector<int> a = {2, 4, 3, 5, 7, 1};
    cout << countPairs(a, 6) << "\\n";
    return 0;
}`,
        },
      },
    ],
  },
  {
    chapter: 2,
    title: "Mảng & Danh sách (Array, List, Stack, Queue)",
    sourceFiles: [
      "W3.Chuong2_Array_List.pdf",
      "W5.Chuong2_Array_List.pdf",
    ],
    lessons: [
      {
        id: "ch2-linked-list",
        title: "Danh sách liên kết đơn & Con trỏ C++",
        summary:
          "Cấu trúc Node, cấp phát động, chèn/xóa đầu-cuối-giữa và đảo ngược danh sách liên kết đơn.",
        sourceRef: "W3 & W5 · Chương 2",
        structureType: "linked_list",
        starterSnippets: {
          level1_fill_blank: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node(int v) : data(v), next(nullptr) {}
};

Node* insertHead(Node* head, int value) {
    Node* node = new Node(value);
    /* __BLANK_1__: nối node mới vào đầu danh sách */
    node->next = head;
    return node;
}

int main() {
    Node* head = nullptr;
    head = insertHead(head, 30);
    head = insertHead(head, 20);
    head = insertHead(head, 10);
    for (Node* p = head; p != nullptr; p = p->next) {
        cout << p->data << " ";
    }
    return 0;
}`,
          level2_checkpoints: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node(int v) : data(v), next(nullptr) {}
};

Node* insertHead(Node* head, int value) {
    // [Checkpoint 1]: Cấp phát động Node mới mang giá trị value
    // [Checkpoint 2]: Trỏ next của Node mới về head hiện tại
    // [Checkpoint 3]: Trả về Node mới làm head mới
    return head;
}

int main() {
    Node* head = nullptr;
    head = insertHead(head, 30);
    head = insertHead(head, 20);
    head = insertHead(head, 10);
    for (Node* p = head; p != nullptr; p = p->next) cout << p->data << " ";
    return 0;
}`,
          level3_progressive_hints: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node(int v) : data(v), next(nullptr) {}
};

Node* insertHead(Node* head, int value) {
    // Viết thao tác chèn phần tử vào đầu danh sách liên kết đơn
    return head;
}

int main() {
    Node* head = nullptr;
    head = insertHead(head, 10);
    return 0;
}`,
        },
      },
      {
        id: "ch2-stack-queue",
        title: "Ngăn xếp (Stack) & Hàng đợi (Queue)",
        summary:
          "Cơ chế LIFO/FIFO, cài đặt bằng mảng vòng và danh sách liên kết, bài toán kiểm tra ngoặc & ký pháp Ba Lan.",
        sourceRef: "W5 · Chương 2",
        structureType: "stack",
        starterSnippets: {
          level1_fill_blank: `#include <iostream>
#include <stack>
#include <string>
using namespace std;

bool isValidParentheses(const string& s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') st.push(c);
        else {
            if (st.empty()) return false;
            char top = st.top();
            /* __BLANK_1__: lấy phần tử đỉnh khỏi stack */
            st.pop();
            if ((c == ')' && top != '(') || (c == ']' && top != '[') || (c == '}' && top != '{'))
                return false;
        }
    }
    return st.empty();
}

int main() {
    cout << (isValidParentheses("({[]})") ? "Hop le" : "Khong hop le") << "\\n";
    return 0;
}`,
          level2_checkpoints: `#include <iostream>
#include <stack>
#include <string>
using namespace std;

bool isValidParentheses(const string& s) {
    // [Checkpoint 1]: Khai báo stack<char>
    // [Checkpoint 2]: Gặp ngoặc mở -> push; gặp ngoặc đóng -> kiểm tra rỗng & khớp cặp
    // [Checkpoint 3]: Trả về st.empty()
    return false;
}

int main() {
    cout << isValidParentheses("({[]})") << "\\n";
    return 0;
}`,
          level3_progressive_hints: `#include <iostream>
#include <string>
using namespace std;

bool isValidParentheses(const string& s) {
    return false;
}

int main() {
    cout << isValidParentheses("({[]})") << "\\n";
    return 0;
}`,
        },
      },
    ],
  },
  {
    chapter: 3,
    title: "Giải thuật Đệ quy (Recursion)",
    sourceFiles: ["W7.Chuong3_GiaiThuatDeQuy.pdf"],
    lessons: [
      {
        id: "ch3-recursion",
        title: "Đệ quy, Quay lui & Ngăn xếp lời gọi",
        summary:
          "Bài toán cơ sở, công thức truy hồi, cây đệ quy và kỹ thuật quay lui (Backtracking).",
        sourceRef: "W7 · Chương 3",
        structureType: "stack",
        starterSnippets: {
          level1_fill_blank: `#include <iostream>
using namespace std;

long long factorial(int n) {
    if (/* __BLANK_1__: điều kiện dừng cơ sở */ n <= 1) return 1;
    return n * factorial(n - 1);
}

int main() {
    cout << "5! = " << factorial(5) << "\\n";
    return 0;
}`,
          level2_checkpoints: `#include <iostream>
using namespace std;

long long factorial(int n) {
    // [Checkpoint 1]: Điều kiện neo (n <= 1)
    // [Checkpoint 2]: Lời gọi đệ quy n * factorial(n - 1)
    return 1;
}

int main() {
    cout << factorial(5) << "\\n";
    return 0;
}`,
          level3_progressive_hints: `#include <iostream>
using namespace std;

long long factorial(int n) {
    return 1;
}

int main() {
    cout << factorial(5) << "\\n";
    return 0;
}`,
        },
      },
    ],
  },
  {
    chapter: 4,
    title: "Cấu trúc Cây (Tree & BST)",
    sourceFiles: ["W8-9.Chuong4_CauTrucCay.pdf"],
    lessons: [
      {
        id: "ch4-binary-tree-bst",
        title: "Cây nhị phân & Cây tìm kiếm nhị phân (BST)",
        summary:
          "Duyệt tiền tự, trung tự, hậu tự, cây BST (tìm kiếm, thêm, xóa) và giới thiệu cây cân bằng.",
        sourceRef: "W8–W9 · Chương 4",
        structureType: "tree",
        starterSnippets: {
          level1_fill_blank: `#include <iostream>
using namespace std;

struct TreeNode {
    int key;
    TreeNode *left, *right;
    TreeNode(int k) : key(k), left(nullptr), right(nullptr) {}
};

void inorder(TreeNode* root) {
    if (!root) return;
    inorder(root->left);
    /* __BLANK_1__: in giá trị node hiện tại */
    cout << root->key << " ";
    inorder(root->right);
}

int main() {
    TreeNode* root = new TreeNode(20);
    root->left = new TreeNode(10);
    root->right = new TreeNode(30);
    inorder(root);
    return 0;
}`,
          level2_checkpoints: `#include <iostream>
using namespace std;

struct TreeNode {
    int key;
    TreeNode *left, *right;
    TreeNode(int k) : key(k), left(nullptr), right(nullptr) {}
};

void inorder(TreeNode* root) {
    // [Checkpoint 1]: Kiểm tra root == nullptr
    // [Checkpoint 2]: Duyệt cây con trái -> xử lý root -> duyệt cây con phải
}

int main() {
    TreeNode* root = new TreeNode(20);
    root->left = new TreeNode(10);
    root->right = new TreeNode(30);
    inorder(root);
    return 0;
}`,
          level3_progressive_hints: `#include <iostream>
using namespace std;

struct TreeNode {
    int key;
    TreeNode *left, *right;
    TreeNode(int k) : key(k), left(nullptr), right(nullptr) {}
};

void inorder(TreeNode* root) {}

int main() {
    return 0;
}`,
        },
      },
    ],
  },
  {
    chapter: 5,
    title: "Các thuật toán Sắp xếp (Sorting)",
    sourceFiles: ["W12.Chuong5_SapXep.pdf"],
    lessons: [
      {
        id: "ch5-sorting",
        title: "Insertion, QuickSort, MergeSort & HeapSort",
        summary:
          "So sánh độ phức tạp, tính ổn định (stability) và bộ nhớ phụ của các thuật toán sắp xếp kinh điển.",
        sourceRef: "W12 · Chương 5",
        structureType: "array",
        starterSnippets: {
          level1_fill_blank: `#include <iostream>
#include <vector>
using namespace std;

void insertionSort(vector<int>& a) {
    for (int i = 1; i < (int)a.size(); ++i) {
        int key = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > key) {
            /* __BLANK_1__: dịch phần tử sang phải */
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;
    }
}

int main() {
    vector<int> a = {9, 4, 7, 2, 5};
    insertionSort(a);
    for (int x : a) cout << x << " ";
    return 0;
}`,
          level2_checkpoints: `#include <iostream>
#include <vector>
using namespace std;

void insertionSort(vector<int>& a) {
    // [Checkpoint 1]: Lưu key = a[i]
    // [Checkpoint 2]: Dịch các phần tử > key sang phải
    // [Checkpoint 3]: Chèn key vào vị trí j + 1
}

int main() {
    vector<int> a = {9, 4, 7, 2, 5};
    insertionSort(a);
    for (int x : a) cout << x << " ";
    return 0;
}`,
          level3_progressive_hints: `#include <iostream>
#include <vector>
using namespace std;

void insertionSort(vector<int>& a) {}

int main() {
    vector<int> a = {9, 4, 7, 2, 5};
    insertionSort(a);
    return 0;
}`,
        },
      },
    ],
  },
  {
    chapter: 6,
    title: "Tìm kiếm & Bảng băm (Searching & Hashing)",
    sourceFiles: ["W13.Chuong6_TimKiem.pdf"],
    lessons: [
      {
        id: "ch6-searching",
        title: "Tìm kiếm nhị phân & Bảng băm (Hash Table)",
        summary:
          "Binary Search trên dãy có thứ tự, hàm băm và xử lý đụng độ (Chaining, Open Addressing).",
        sourceRef: "W13 · Chương 6",
        structureType: "array",
        starterSnippets: {
          level1_fill_blank: `#include <iostream>
#include <vector>
using namespace std;

int binarySearch(const vector<int>& a, int target) {
    int l = 0, r = (int)a.size() - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (a[mid] == target) return mid;
        /* __BLANK_1__: thu hẹp nửa tìm kiếm */
        if (a[mid] < target) l = mid + 1;
        else r = mid - 1;
    }
    return -1;
}

int main() {
    vector<int> a = {2, 5, 8, 12, 16, 23, 38};
    cout << binarySearch(a, 16) << "\\n";
    return 0;
}`,
          level2_checkpoints: `#include <iostream>
#include <vector>
using namespace std;

int binarySearch(const vector<int>& a, int target) {
    // [Checkpoint 1]: Khởi tạo l = 0, r = n - 1
    // [Checkpoint 2]: Tính mid tránh tràn số và so sánh a[mid] với target
    return -1;
}

int main() {
    vector<int> a = {2, 5, 8, 12, 16, 23, 38};
    cout << binarySearch(a, 16) << "\\n";
    return 0;
}`,
          level3_progressive_hints: `#include <iostream>
#include <vector>
using namespace std;

int binarySearch(const vector<int>& a, int target) {
    return -1;
}

int main() {
    return 0;
}`,
        },
      },
    ],
  },
  {
    chapter: 7,
    title: "Cấu trúc Đồ thị (Graph)",
    sourceFiles: ["W15.Chuong7_DoThi.pdf"],
    lessons: [
      {
        id: "ch7-graph",
        title: "Biểu diễn đồ thị, BFS, DFS & Đường đi ngắn nhất",
        summary:
          "Ma trận kề, danh sách kề, duyệt chiều rộng (BFS), chiều sâu (DFS) và thuật toán Dijkstra.",
        sourceRef: "W15 · Chương 7",
        structureType: "graph",
        starterSnippets: {
          level1_fill_blank: `#include <iostream>
#include <queue>
#include <vector>
using namespace std;

void bfs(int start, const vector<vector<int>>& adj) {
    vector<bool> visited(adj.size(), false);
    queue<int> q;
    visited[start] = true;
    q.push(start);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        cout << u << " ";
        for (int v : adj[u]) {
            if (!visited[v]) {
                /* __BLANK_1__: đánh dấu đã thăm và đưa vào hàng đợi */
                visited[v] = true;
                q.push(v);
            }
        }
    }
}

int main() {
    vector<vector<int>> adj = {{1, 2}, {0, 3}, {0, 3}, {1, 2}};
    bfs(0, adj);
    return 0;
}`,
          level2_checkpoints: `#include <iostream>
#include <queue>
#include <vector>
using namespace std;

void bfs(int start, const vector<vector<int>>& adj) {
    // [Checkpoint 1]: Mảng visited + queue<int>
    // [Checkpoint 2]: Lấy đỉnh u từ queue và duyệt các đỉnh kề v
}

int main() {
    vector<vector<int>> adj = {{1, 2}, {0, 3}, {0, 3}, {1, 2}};
    bfs(0, adj);
    return 0;
}`,
          level3_progressive_hints: `#include <iostream>
#include <vector>
using namespace std;

void bfs(int start, const vector<vector<int>>& adj) {}

int main() {
    return 0;
}`,
        },
      },
    ],
  },
];

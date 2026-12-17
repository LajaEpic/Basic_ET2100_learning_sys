import type {
  CallFrame,
  ExecutionTrace,
  TreeNodeData,
  VisualNodeState,
} from "../types";
import {
  createTraceRecorder,
  parseIntParam,
  parseNumberList,
} from "./helpers";

/* -------------------------------------------------------------------------- */
/*  Helper chung cho Cây nhị phân, BST, AVL                                   */
/* -------------------------------------------------------------------------- */

interface InternalNode {
  id: string;
  value: number | string;
  left: InternalNode | null;
  right: InternalNode | null;
  height: number;
}

function getHeight(node: InternalNode | null): number {
  return node ? node.height : 0;
}

function updateHeight(node: InternalNode) {
  node.height = 1 + Math.max(getHeight(node.left), getHeight(node.right));
}

function getBalanceFactor(node: InternalNode | null): number {
  return node ? getHeight(node.left) - getHeight(node.right) : 0;
}

function serializeTree(
  root: InternalNode | null,
  states?: Record<string, VisualNodeState>,
  includeBf = false
): TreeNodeData[] {
  const list: TreeNodeData[] = [];
  const walk = (node: InternalNode | null) => {
    if (!node) return;
    list.push({
      id: node.id,
      value: node.value,
      leftId: node.left ? node.left.id : null,
      rightId: node.right ? node.right.id : null,
      bf: includeBf ? getBalanceFactor(node) : undefined,
      height: includeBf ? node.height : undefined,
      state: states?.[node.id] ?? "default",
    });
    walk(node.left);
    walk(node.right);
  };
  walk(root);
  return list;
}

function buildCompleteBinaryTree(values: number[]): InternalNode | null {
  if (values.length === 0) return null;
  const nodes: InternalNode[] = values.map((v, i) => ({
    id: `bt_${i}`,
    value: v,
    left: null,
    right: null,
    height: 1,
  }));
  for (let i = 0; i < nodes.length; i++) {
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    if (l < nodes.length) nodes[i].left = nodes[l];
    if (r < nodes.length) nodes[i].right = nodes[r];
  }
  return nodes[0];
}

/* -------------------------------------------------------------------------- */
/*  CHƯƠNG 4.1: Cây nhị phân (NLR / LNR / LRN / Level-order / Biểu thức)     */
/* -------------------------------------------------------------------------- */

export function generateBinaryTreeTraversalTrace(
  rawInput: string,
  order: "preorder" | "inorder" | "postorder"
): ExecutionTrace {
  const vals = parseNumberList(rawInput, [1, 2, 3, 4, 5, 6], { maxLen: 11 });
  const root = buildCompleteBinaryTree(vals);

  const meta = {
    preorder: {
      title: "Duyệt Cây nhị phân theo thứ tự trước (NLR - Preorder)",
      fn: "preorder",
      lines: [
        "void preorder(Node* P) {",
        "    if (P == NULL) return;",
        "    visit(P);           // N",
        "    preorder(P->left);  // L",
        "    preorder(P->right); // R",
        "}",
      ],
    },
    inorder: {
      title: "Duyệt Cây nhị phân theo thứ tự giữa (LNR - Inorder)",
      fn: "inorder",
      lines: [
        "void inorder(Node* P) {",
        "    if (P == NULL) return;",
        "    inorder(P->left);   // L",
        "    visit(P);           // N",
        "    inorder(P->right);  // R",
        "}",
      ],
    },
    postorder: {
      title: "Duyệt Cây nhị phân theo thứ tự sau (LRN - Postorder)",
      fn: "postorder",
      lines: [
        "void postorder(Node* P) {",
        "    if (P == NULL) return;",
        "    postorder(P->left);  // L",
        "    postorder(P->right); // R",
        "    visit(P);            // N",
        "}",
      ],
    },
  }[order];

  const rec = createTraceRecorder(meta.title, "tree", meta.lines);
  const visitedSet = new Set<string>();
  const traversalOrder: Array<string | number> = [];
  const stack: CallFrame[] = [];

  const makeStates = (activeId?: string): Record<string, VisualNodeState> => {
    const map: Record<string, VisualNodeState> = {};
    for (const id of visitedSet) map[id] = "visited";
    if (activeId) map[activeId] = "active";
    return map;
  };

  const dfs = (node: InternalNode | null) => {
    if (!node) return;
    stack.push({ funcName: meta.fn, args: `P=${node.value}` });

    rec.pushStep({
      iterationLabel: `Vào ${meta.fn}(${node.value})`,
      lineNumber: 1,
      variables: { P: node.value, visitedCount: traversalOrder.length },
      callStack: stack,
      stdout: traversalOrder.join(" "),
      description: `Đặt con trỏ P tại nút ${node.value}.`,
      snapshot: {
        kind: "tree",
        variant: "binary",
        rootId: root?.id ?? null,
        nodes: serializeTree(root, makeStates(node.id)),
        traversalOrder: [...traversalOrder],
        pointers: [{ name: "P", target: node.id }],
      },
    });

    const visitNow = () => {
      visitedSet.add(node.id);
      traversalOrder.push(node.value);
      rec.pushStep({
        iterationLabel: `Thăm nút ${node.value}`,
        lineNumber: order === "preorder" ? 3 : order === "inorder" ? 4 : 5,
        variables: { P: node.value, output: traversalOrder.join(" ") },
        callStack: stack,
        stdout: traversalOrder.join(" → "),
        description: `Ghi nhận nút ${node.value} vào kết quả duyệt (${order.toUpperCase()}).`,
        snapshot: {
          kind: "tree",
          variant: "binary",
          rootId: root?.id ?? null,
          nodes: serializeTree(root, { ...makeStates(), [node.id]: "found" }),
          traversalOrder: [...traversalOrder],
          pointers: [{ name: "P", target: node.id }],
        },
      });
    };

    if (order === "preorder") {
      visitNow();
      dfs(node.left);
      dfs(node.right);
    } else if (order === "inorder") {
      dfs(node.left);
      visitNow();
      dfs(node.right);
    } else {
      dfs(node.left);
      dfs(node.right);
      visitNow();
    }

    stack.pop();
  };

  dfs(root);
  return rec.build();
}

export function generateBinaryTreeLevelOrderTrace(rawInput: string): ExecutionTrace {
  const vals = parseNumberList(rawInput, [1, 2, 3, 4, 5, 6], { maxLen: 11 });
  const root = buildCompleteBinaryTree(vals);
  const codeLines = [
    "queue<Node*> Q; Q.push(root);",
    "while (!Q.empty()) {",
    "    Node* P = Q.front(); Q.pop();",
    "    visit(P);",
    "    if (P->left) Q.push(P->left);",
    "    if (P->right) Q.push(P->right);",
    "}",
  ];
  const rec = createTraceRecorder(
    "Duyệt Cây nhị phân theo tầng (Level-Order / BFS)",
    "tree",
    codeLines
  );

  if (!root) return rec.build();
  const queue: InternalNode[] = [root];
  const visitedSet = new Set<string>();
  const traversalOrder: Array<string | number> = [];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    visitedSet.add(curr.id);
    traversalOrder.push(curr.value);
    if (curr.left) queue.push(curr.left);
    if (curr.right) queue.push(curr.right);

    const states: Record<string, VisualNodeState> = {};
    for (const id of visitedSet) states[id] = "visited";
    states[curr.id] = "found";
    for (const qn of queue) states[qn.id] = "comparing";

    rec.pushStep({
      iterationLabel: `Lấy P = ${curr.value} từ Queue`,
      lineNumber: 4,
      variables: {
        P: curr.value,
        queue: queue.map((x) => x.value).join(", ") || "rỗng",
      },
      callStack: [{ funcName: "levelOrder", args: "root" }],
      stdout: traversalOrder.join(" → "),
      description: `Lấy ${curr.value} khỏi đầu hàng đợi Q để thăm và đẩy các con (nếu có) vào cuối Q.`,
      snapshot: {
        kind: "tree",
        variant: "binary",
        rootId: root.id,
        nodes: serializeTree(root, states),
        traversalOrder: [...traversalOrder],
        pointers: [{ name: "P", target: curr.id }],
      },
    });
  }

  return rec.build();
}

export function generateExpressionTreeTrace(): ExecutionTrace {
  const codeLines = [
    "double eval(Node* P) {",
    "    if (!P->left && !P->right) return toNum(P->val);",
    "    double L = eval(P->left);",
    "    double R = eval(P->right);",
    "    return apply(P->val, L, R); // Duyệt LRN",
    "}",
  ];
  const rec = createTraceRecorder(
    "Cây biểu thức: (3 + 5) * (7 - 2) — Duyệt hậu tố LRN",
    "tree",
    codeLines
  );

  const n3: InternalNode = { id: "e3", value: 3, left: null, right: null, height: 1 };
  const n5: InternalNode = { id: "e5", value: 5, left: null, right: null, height: 1 };
  const nPlus: InternalNode = { id: "e+", value: "+", left: n3, right: n5, height: 2 };
  const n7: InternalNode = { id: "e7", value: 7, left: null, right: null, height: 1 };
  const n2: InternalNode = { id: "e2", value: 2, left: null, right: null, height: 1 };
  const nMinus: InternalNode = { id: "e-", value: "-", left: n7, right: n2, height: 2 };
  const root: InternalNode = { id: "e*", value: "*", left: nPlus, right: nMinus, height: 3 };

  const order: Array<string | number> = [];
  const stack: CallFrame[] = [];
  const evaluated = new Set<string>();

  const evalNode = (node: InternalNode): number => {
    stack.push({ funcName: "eval", args: `'${node.value}'` });

    if (!node.left && !node.right) {
      const num = Number(node.value);
      evaluated.add(node.id);
      order.push(node.value);
      const states: Record<string, VisualNodeState> = {};
      for (const id of evaluated) states[id] = "visited";
      states[node.id] = "found";

      rec.pushStep({
        iterationLabel: `Lá '${node.value}' → ${num}`,
        lineNumber: 2,
        variables: { node: node.value, val: num },
        callStack: stack,
        stdout: order.join(" "),
        description: `Nút lá chứa toán hạng ${num}, trả về ngay giá trị ${num}.`,
        snapshot: {
          kind: "tree",
          variant: "expression",
          rootId: root.id,
          nodes: serializeTree(root, states),
          traversalOrder: [...order],
          pointers: [{ name: "P", target: node.id }],
        },
      });
      stack.pop();
      return num;
    }

    const lVal = evalNode(node.left!);
    const rVal = evalNode(node.right!);
    const res =
      node.value === "+"
        ? lVal + rVal
        : node.value === "-"
          ? lVal - rVal
          : lVal * rVal;

    evaluated.add(node.id);
    order.push(node.value);
    const states: Record<string, VisualNodeState> = {};
    for (const id of evaluated) states[id] = "visited";
    states[node.id] = "found";

    rec.pushStep({
      iterationLabel: `Tính '${node.value}': ${lVal} ${node.value} ${rVal} = ${res}`,
      lineNumber: 5,
      variables: { op: node.value, L: lVal, R: rVal, res },
      callStack: stack,
      stdout: `${order.join(" ")}  (= ${res})`,
      description: `Áp dụng toán tử '${node.value}' lên kết quả nhánh trái (${lVal}) và phải (${rVal}) được ${res}.`,
      snapshot: {
        kind: "tree",
        variant: "expression",
        rootId: root.id,
        nodes: serializeTree(root, states),
        traversalOrder: [...order],
        pointers: [{ name: "P", target: node.id }],
      },
    });
    stack.pop();
    return res;
  };

  evalNode(root);
  return rec.build();
}

/* -------------------------------------------------------------------------- */
/*  CHƯƠNG 4.2: Cây tìm kiếm nhị phân (BST) & Cây cân bằng AVL                */
/* -------------------------------------------------------------------------- */

function insertIntoBstSilent(root: InternalNode | null, val: number, uid: number): InternalNode {
  if (!root) {
    return { id: `bst_${uid}_${val}`, value: val, left: null, right: null, height: 1 };
  }
  if (val < Number(root.value)) {
    root.left = insertIntoBstSilent(root.left, val, uid);
  } else if (val > Number(root.value)) {
    root.right = insertIntoBstSilent(root.right, val, uid);
  }
  return root;
}

export function generateBstInsertTrace(rawInput: string): ExecutionTrace {
  const vals = parseNumberList(rawInput, [30, 20, 40, 10, 25, 35, 50], { maxLen: 10 });
  const codeLines = [
    "Node* insertBST(Node* P, int x) {",
    "    if (P == NULL) return new Node(x);",
    "    if (x < P->info) P->LP = insertBST(P->LP, x);",
    "    else if (x > P->info) P->RP = insertBST(P->RP, x);",
    "    return P;",
    "}",
  ];
  const rec = createTraceRecorder(
    "Chèn phần tử vào Cây tìm kiếm nhị phân (BST)",
    "tree",
    codeLines
  );

  let root: InternalNode | null = null;
  let uid = 0;

  rec.pushStep({
    iterationLabel: "Khởi tạo BST rỗng (root = NULL)",
    lineNumber: 1,
    variables: { root: null },
    callStack: [{ funcName: "main", args: "" }],
    description: `Bắt đầu dựng cây BST từ dãy khóa: [${vals.join(", ")}].`,
    snapshot: {
      kind: "tree",
      variant: "bst",
      showBranchPointers: true,
      rootId: null,
      nodes: [],
    },
  });

  for (const x of vals) {
    uid++;
    if (!root) {
      root = { id: `bst_${uid}_${x}`, value: x, left: null, right: null, height: 1 };
      rec.pushStep({
        iterationLabel: `Chèn gốc ${x}`,
        lineNumber: 2,
        variables: { x, root: x },
        callStack: [{ funcName: "insertBST", args: `NULL, ${x}` }],
        description: `Cây đang rỗng, tạo nút gốc mới mang giá trị ${x}.`,
        snapshot: {
          kind: "tree",
          variant: "bst",
          showBranchPointers: true,
          rootId: root.id,
          nodes: serializeTree(root, { [root.id]: "found" }),
          pointers: [{ name: "P", target: root.id }],
        },
      });
      continue;
    }

    let curr: InternalNode | null = root;
    let parent: InternalNode | null = null;
    let duplicate = false;

    while (curr) {
      const cv = Number(curr.value);
      rec.pushStep({
        iterationLabel: `Chèn ${x}: So sánh với P = ${cv}`,
        lineNumber: x < cv ? 3 : x > cv ? 4 : 5,
        variables: { x, "P->info": cv },
        callStack: [{ funcName: "insertBST", args: `P=${cv}, x=${x}` }],
        description:
          x < cv
            ? `Vì ${x} < ${cv} → đi xuống nhánh trái LP.`
            : x > cv
              ? `Vì ${x} > ${cv} → đi xuống nhánh phải RP.`
              : `Khóa ${x} đã tồn tại trên BST, bỏ qua.`,
        snapshot: {
          kind: "tree",
          variant: "bst",
          showBranchPointers: true,
          rootId: root.id,
          nodes: serializeTree(root, { [curr.id]: "comparing" }),
          pointers: [{ name: "P", target: curr.id }],
        },
      });

      parent = curr;
      if (x < cv) {
        curr = curr.left;
      } else if (x > cv) {
        curr = curr.right;
      } else {
        duplicate = true;
        break;
      }
    }

    if (!duplicate && parent) {
      const newNode: InternalNode = {
        id: `bst_${uid}_${x}`,
        value: x,
        left: null,
        right: null,
        height: 1,
      };
      if (x < Number(parent.value)) {
        parent.left = newNode;
      } else {
        parent.right = newNode;
      }

      rec.pushStep({
        iterationLabel: `Gắn nút mới ${x} làm con ${x < Number(parent.value) ? "LP" : "RP"} của ${parent.value}`,
        lineNumber: 2,
        variables: { x, parent: parent.value },
        callStack: [{ funcName: "insertBST", args: `NULL, ${x}` }],
        description: `Tạo nút lá mới ${x} nối vào nhánh ${x < Number(parent.value) ? "trái LP" : "phải RP"} của ${parent.value}.`,
        snapshot: {
          kind: "tree",
          variant: "bst",
          showBranchPointers: true,
          rootId: root.id,
          nodes: serializeTree(root, { [newNode.id]: "found", [parent.id]: "active" }),
          pointers: [{ name: "P", target: newNode.id }],
        },
      });
    }
  }

  return rec.build();
}

export function generateBstSearchTrace(
  rawInput: string,
  keyRaw?: string
): ExecutionTrace {
  const vals = parseNumberList(rawInput, [30, 20, 40, 10, 25, 35, 50], { maxLen: 10 });
  let root: InternalNode | null = null;
  for (let idx = 0; idx < vals.length; idx++) {
    root = insertIntoBstSilent(root, vals[idx], idx + 1);
  }

  const target = parseIntParam(keyRaw, vals[Math.min(4, vals.length - 1)] ?? 25);
  const codeLines = [
    "Node* searchBST(Node* P, int x) {",
    "    while (P != NULL) {",
    "        if (x == P->info) return P;",
    "        P = (x < P->info) ? P->LP : P->RP;",
    "    }",
    "    return NULL;",
    "}",
  ];
  const rec = createTraceRecorder(
    `Tìm kiếm khóa x = ${target} trên cây BST`,
    "tree",
    codeLines
  );

  let curr = root as InternalNode | null;
  const visited: Record<string, VisualNodeState> = {};

  while (curr) {
    const cv = Number(curr.value);
    const states: Record<string, VisualNodeState> = { ...visited, [curr.id]: "comparing" };

    rec.pushStep({
      iterationLabel: `So sánh x = ${target} với P->info = ${cv}`,
      lineNumber: 3,
      variables: { x: target, "P->info": cv },
      callStack: [{ funcName: "searchBST", args: `P=${cv}, x=${target}` }],
      description:
        target === cv
          ? `Khớp x == ${cv}! Tìm thấy nút mục tiêu trên BST.`
          : target < cv
            ? `Vì ${target} < ${cv} → rẽ nhánh trái P = P->LP.`
            : `Vì ${target} > ${cv} → rẽ nhánh phải P = P->RP.`,
      snapshot: {
        kind: "tree",
        variant: "bst",
        showBranchPointers: true,
        rootId: root?.id ?? null,
        nodes: serializeTree(root, states),
        pointers: [{ name: "P", target: curr.id }],
      },
    });

    if (target === cv) {
      rec.pushStep({
        iterationLabel: `Tìm thấy ${target}!`,
        lineNumber: 3,
        variables: { x: target, found: true },
        callStack: [{ funcName: "searchBST", args: `P=${cv}, x=${target}`, returnVal: `${cv}` }],
        stdout: `Tim thay khoa ${target} tren BST`,
        description: `Trả về con trỏ P trỏ tới nút ${target}. Chi phí tỷ lệ chiều cao cây O(h).`,
        snapshot: {
          kind: "tree",
          variant: "bst",
          showBranchPointers: true,
          rootId: root?.id ?? null,
          nodes: serializeTree(root, { ...visited, [curr.id]: "found" }),
          pointers: [{ name: "P", target: curr.id }],
        },
      });
      return rec.build();
    }

    visited[curr.id] = "visited";
    curr = target < cv ? curr.left : curr.right;
  }

  rec.pushStep({
    iterationLabel: `P == NULL — Không tìm thấy ${target}`,
    lineNumber: 6,
    variables: { x: target, found: false },
    callStack: [{ funcName: "searchBST", args: `NULL, x=${target}`, returnVal: "NULL" }],
    stdout: `Khong tim thay ${target}`,
    description: `Đi tới nhánh NULL nên khóa ${target} không tồn tại trong BST.`,
    snapshot: {
      kind: "tree",
      variant: "bst",
      showBranchPointers: true,
      rootId: root?.id ?? null,
      nodes: serializeTree(root, visited),
    },
  });

  return rec.build();
}

export function generateBstDeleteTrace(
  rawInput: string,
  keyRaw?: string
): ExecutionTrace {
  const vals = parseNumberList(rawInput, [30, 20, 40, 10, 25, 35, 50], { maxLen: 10 });
  let root: InternalNode | null = null;
  for (let idx = 0; idx < vals.length; idx++) {
    root = insertIntoBstSilent(root, vals[idx], idx + 1);
  }

  // Mặc định xóa nút gốc hoặc nút có 2 con để minh họa rõ trường hợp hay nhất
  const key = parseIntParam(keyRaw, vals[0] ?? 30);
  const codeLines = [
    "Node* deleteBST(Node* P, int x) {",
    "    if (x < P->info) P->LP = deleteBST(P->LP, x);",
    "    else if (x > P->info) P->RP = deleteBST(P->RP, x);",
    "    else { // Tìm thấy nút cần xóa",
    "        if (!P->LP) return P->RP; if (!P->RP) return P->LP;",
    "        Node* Q = findMax(P->LP); // Hoặc Min(P->RP)",
    "        P->info = Q->info; P->LP = deleteBST(P->LP, Q->info);",
    "    } return P;",
    "}",
  ];
  const rec = createTraceRecorder(
    `Xóa nút khóa x = ${key} trên BST`,
    "tree",
    codeLines
  );

  // Tìm đường tới nút cần xóa
  let curr = root as InternalNode | null;
  let parent: InternalNode | null = null;
  let isLeftChild = false;
  const pathVisited: Record<string, VisualNodeState> = {};

  while (curr && Number(curr.value) !== key) {
    rec.pushStep({
      iterationLabel: `Tìm nút ${key}: đang ở ${curr.value}`,
      lineNumber: key < Number(curr.value) ? 2 : 3,
      variables: { x: key, "P->info": curr.value },
      callStack: [{ funcName: "deleteBST", args: `P=${curr.value}, x=${key}` }],
      description: `Tìm nút cần xóa ${key}: đi theo ${key < Number(curr.value) ? "LP" : "RP"}.`,
      snapshot: {
        kind: "tree",
        variant: "bst",
        showBranchPointers: true,
        rootId: root?.id ?? null,
        nodes: serializeTree(root, { ...pathVisited, [curr.id]: "comparing" }),
        pointers: [{ name: "P", target: curr.id }],
      },
    });
    pathVisited[curr.id] = "visited";
    parent = curr;
    if (key < Number(curr.value)) {
      curr = curr.left;
      isLeftChild = true;
    } else {
      curr = curr.right;
      isLeftChild = false;
    }
  }

  if (!curr) {
    rec.pushStep({
      iterationLabel: `Không tìm thấy nút ${key}`,
      lineNumber: 1,
      variables: { x: key, found: false },
      callStack: [{ funcName: "deleteBST", args: `NULL, x=${key}` }],
      description: `Khóa ${key} không có trong cây BST nên không thể xóa.`,
      snapshot: {
        kind: "tree",
        variant: "bst",
        showBranchPointers: true,
        rootId: root?.id ?? null,
        nodes: serializeTree(root, pathVisited),
      },
    });
    return rec.build();
  }

  // Đã tìm thấy nút curr
  rec.pushStep({
    iterationLabel: `Đánh dấu nút cần xóa P = ${curr.value}`,
    lineNumber: 4,
    variables: { x: key, "P->info": curr.value },
    callStack: [{ funcName: "deleteBST", args: `P=${curr.value}, x=${key}` }],
    description: `Tìm thấy nút cần xóa ${curr.value}. Kiểm tra số con của P.`,
    snapshot: {
      kind: "tree",
      variant: "bst",
      showBranchPointers: true,
      rootId: root?.id ?? null,
      nodes: serializeTree(root, { ...pathVisited, [curr.id]: "removed" }),
      pointers: [{ name: "P", target: curr.id }],
    },
  });

  if (!curr.left || !curr.right) {
    const replacement = curr.left ?? curr.right;
    if (!parent) {
      root = replacement;
    } else if (isLeftChild) {
      parent.left = replacement;
    } else {
      parent.right = replacement;
    }
    rec.pushStep({
      iterationLabel: `Xóa nút ${key} (0 hoặc 1 con)`,
      lineNumber: 5,
      variables: { deleted: key, replacement: replacement?.value ?? null },
      callStack: [{ funcName: "deleteBST", args: `P=${key}, x=${key}` }],
      stdout: `Da xoa ${key} khoi BST`,
      description: replacement
        ? `Nút ${key} có 1 con → nối thẳng cha với con ${replacement.value}.`
        : `Nút ${key} là lá → cắt bỏ trực tiếp khỏi cây.`,
      snapshot: {
        kind: "tree",
        variant: "bst",
        showBranchPointers: true,
        rootId: root?.id ?? null,
        nodes: serializeTree(
          root,
          replacement ? { [replacement.id]: "found" } : undefined
        ),
      },
    });
  } else {
    // 2 con: tìm Max(LTree) theo chuẩn slide ET2100
    let maxParent = curr;
    let maxNode = curr.left;
    while (maxNode.right) {
      maxParent = maxNode;
      maxNode = maxNode.right;
    }

    rec.pushStep({
      iterationLabel: `P có 2 con → Tìm Max(LTree) là Q = ${maxNode.value}`,
      lineNumber: 6,
      variables: { "P->info": curr.value, "Q->info": maxNode.value },
      callStack: [{ funcName: "deleteBST", args: `P=${curr.value}, x=${key}` }],
      description: `Nút ${curr.value} có đủ 2 con. Chọn nút lớn nhất cây con trái Q = ${maxNode.value} làm phần tử thế mạng.`,
      snapshot: {
        kind: "tree",
        variant: "bst",
        showBranchPointers: true,
        rootId: root?.id ?? null,
        nodes: serializeTree(root, { [curr.id]: "removed", [maxNode.id]: "active" }),
        pointers: [
          { name: "P", target: curr.id },
          { name: "Q", target: maxNode.id },
        ],
      },
    });

    curr.value = maxNode.value;
    if (maxParent === curr) {
      curr.left = maxNode.left;
    } else {
      maxParent.right = maxNode.left;
    }

    rec.pushStep({
      iterationLabel: `Chép ${curr.value} lên P và xóa nút thế mạng Q`,
      lineNumber: 7,
      variables: { replacedWith: curr.value },
      callStack: [{ funcName: "deleteBST", args: `P=${key}, x=${key}` }],
      stdout: `Da xoa ${key}, the mang bang ${curr.value}`,
      description: `Gán P->info = ${curr.value} và loại bỏ nút Q cũ. Tính chất BST vẫn được bảo toàn!`,
      snapshot: {
        kind: "tree",
        variant: "bst",
        showBranchPointers: true,
        rootId: root?.id ?? null,
        nodes: serializeTree(root, { [curr.id]: "found" }),
        pointers: [{ name: "P", target: curr.id }],
      },
    });
  }

  return rec.build();
}

export function generateAvlInsertTrace(rawInput: string): ExecutionTrace {
  const vals = parseNumberList(rawInput, [30, 20, 10, 40, 50, 45], { maxLen: 9 });
  const codeLines = [
    "Node* insertAVL(Node* P, int x) {",
    "    // 1. Chèn kiểu BST & cập nhật height",
    "    int bf = height(P->LP) - height(P->RP);",
    "    if (bf > 1 && x < P->LP->info) return rotateRight(P); // LL",
    "    if (bf < -1 && x > P->RP->info) return rotateLeft(P); // RR",
    "    if (bf > 1 && x > P->LP->info) { P->LP = rotateLeft(P->LP); return rotateRight(P); } // LR",
    "    if (bf < -1 && x < P->RP->info) { P->RP = rotateRight(P->RP); return rotateLeft(P); } // RL",
    "}",
  ];
  const rec = createTraceRecorder(
    "Chèn & Tự cân bằng Cây AVL (Xoay LL / RR / LR / RL)",
    "tree",
    codeLines
  );

  let root: InternalNode | null = null;
  let uid = 0;

  const rotateRight = (y: InternalNode): InternalNode => {
    const x = y.left!;
    const T2 = x.right;
    x.right = y;
    y.left = T2;
    updateHeight(y);
    updateHeight(x);
    return x;
  };

  const rotateLeft = (x: InternalNode): InternalNode => {
    const y = x.right!;
    const T2 = y.left;
    y.left = x;
    x.right = T2;
    updateHeight(x);
    updateHeight(y);
    return y;
  };

  const insertRec = (node: InternalNode | null, x: number): InternalNode => {
    if (!node) {
      return { id: `avl_${++uid}_${x}`, value: x, left: null, right: null, height: 1 };
    }
    if (x < Number(node.value)) {
      node.left = insertRec(node.left, x);
    } else if (x > Number(node.value)) {
      node.right = insertRec(node.right, x);
    } else {
      return node;
    }

    updateHeight(node);
    const bf = getBalanceFactor(node);

    if (Math.abs(bf) <= 1) return node;

    // Ghi nhận trạng thái mất cân bằng trước khi xoay
    let rotCase: "LL" | "RR" | "LR" | "RL" = "LL";
    let rotDesc = "";
    let lineNo = 4;

    if (bf > 1 && x < Number(node.left!.value)) {
      rotCase = "LL";
      rotDesc = `Xoay phải (LL) tại ${node.value}`;
      lineNo = 4;
    } else if (bf < -1 && x > Number(node.right!.value)) {
      rotCase = "RR";
      rotDesc = `Xoay trái (RR) tại ${node.value}`;
      lineNo = 5;
    } else if (bf > 1 && x > Number(node.left!.value)) {
      rotCase = "LR";
      rotDesc = `Xoay kép Trái-Phải (LR) tại ${node.value}`;
      lineNo = 6;
    } else {
      rotCase = "RL";
      rotDesc = `Xoay kép Phải-Trái (RL) tại ${node.value}`;
      lineNo = 7;
    }

    rec.pushStep({
      iterationLabel: `Mất cân bằng tại ${node.value} (BF = ${bf > 0 ? `+${bf}` : bf})`,
      lineNumber: lineNo,
      variables: { inserted: x, imbalancedNode: node.value, BF: bf, case: rotCase },
      callStack: [{ funcName: "insertAVL", args: `P=${node.value}, x=${x}` }],
      description: `Phát hiện nút ${node.value} có hệ số cân bằng BF = ${bf} (|BF| = 2) sau khi chèn ${x}. Chuẩn bị ${rotDesc}.`,
      snapshot: {
        kind: "tree",
        variant: "avl",
        showBranchPointers: false,
        rotationLabel: rotDesc,
        rootId: root?.id ?? node.id,
        nodes: serializeTree(root ?? node, { [node.id]: "swapping" }, true),
        pointers: [{ name: "P", target: node.id }],
      },
    });

    if (rotCase === "LL") return rotateRight(node);
    if (rotCase === "RR") return rotateLeft(node);
    if (rotCase === "LR") {
      node.left = rotateLeft(node.left!);
      return rotateRight(node);
    }
    node.right = rotateRight(node.right!);
    return rotateLeft(node);
  };

  for (const x of vals) {
    const prevRotCount = rec.count;
    root = insertRec(root, x);
    const rotated = rec.count > prevRotCount;

    rec.pushStep({
      iterationLabel: rotated ? `Đã xoay cân bằng sau khi chèn ${x}` : `Chèn ${x} (Cây cân bằng)`,
      lineNumber: 2,
      variables: { inserted: x, root: root.value, height: root.height },
      callStack: [{ funcName: "insertAVL", args: `root, ${x}` }],
      description: rotated
        ? `Hoàn tất phép xoay cân bằng AVL sau khi chèn ${x}. Mọi nút đều có |BF| ≤ 1.`
        : `Chèn nút ${x} vào cây AVL. Kiểm tra hệ số cân bằng BF mọi nút đều thỏa mãn |BF| ≤ 1.`,
      snapshot: {
        kind: "tree",
        variant: "avl",
        showBranchPointers: false,
        rootId: root.id,
        nodes: serializeTree(root, undefined, true),
      },
    });
  }

  return rec.build();
}

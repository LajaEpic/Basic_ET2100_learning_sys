import type {
  ExecutionTrace,
  LinkedListNode,
  VisualNodeState,
} from "../types";
import {
  buildArrayCells,
  clampNumber,
  createTraceRecorder,
  parseIntParam,
  parseNumberList,
} from "./helpers";

/* -------------------------------------------------------------------------- */
/*  CHƯƠNG 2.1: Mảng & Danh sách tuần tự                                      */
/* -------------------------------------------------------------------------- */

export function generateArrayInsertAtTrace(
  rawInput: string,
  valRaw?: string,
  posRaw?: string
): ExecutionTrace {
  const initArr = parseNumberList(rawInput, [10, 25, 30, 45, 60], { maxLen: 9 });
  const x = parseIntParam(valRaw, 99);
  const pos = clampNumber(
    parseIntParam(posRaw, Math.min(2, initArr.length)),
    0,
    initArr.length
  );

  const codeLines = [
    "for (int i = n; i > pos; i--) {",
    "    a[i] = a[i - 1]; // Dịch phải",
    "}",
    "a[pos] = x;",
    "n++;",
  ];
  const rec = createTraceRecorder(
    `Chèn x = ${x} vào chỉ số pos = ${pos} (Dịch phải mảng)`,
    "array",
    codeLines
  );

  // Mở rộng thêm 1 ô trống ở cuối
  const arr: Array<number | string> = [...initArr, "_"];
  const n = initArr.length;

  rec.pushStep({
    iterationLabel: `Chuẩn bị chèn x = ${x} tại pos = ${pos}`,
    lineNumber: 1,
    variables: { n, pos, x },
    callStack: [{ funcName: "insertAt", args: `a, n=${n}, pos=${pos}, x=${x}` }],
    description: `Mảng có n = ${n} phần tử. Để chèn ${x} vào vị trí pos = ${pos}, ta cần dịch các phần tử từ [${pos}..${n - 1}] sang phải 1 ô.`,
    snapshot: {
      kind: "array",
      label: `Mảng ban đầu (mở rộng 1 ô cuối)`,
      items: buildArrayCells(arr, { [n]: "active" }),
      activeRange: [pos, n],
      pointers: [{ name: "P", target: pos }],
    },
  });

  for (let i = n; i > pos; i--) {
    const beforeStates: Record<number, VisualNodeState> = {
      [i - 1]: "comparing",
      [i]: "active",
    };
    rec.pushStep({
      iterationLabel: `i = ${i}: Dịch a[${i - 1}] (${arr[i - 1]}) → a[${i}]`,
      lineNumber: 2,
      variables: { n, pos, x, i, "a[i-1]": arr[i - 1] },
      callStack: [{ funcName: "insertAt", args: `a, n=${n}, pos=${pos}, x=${x}` }],
      description: `Sao chép phần tử a[${i - 1}] = ${arr[i - 1]} sang phải vào vị trí a[${i}].`,
      snapshot: {
        kind: "array",
        label: `Dịch phải i = ${i}`,
        items: buildArrayCells(arr, beforeStates),
        swapPair: [i - 1, i],
        pointers: [
          { name: "i", target: i },
          { name: "P", target: pos },
        ],
      },
    });

    arr[i] = arr[i - 1];
    arr[i - 1] = "_";
    rec.pushStep({
      iterationLabel: `Đã dịch xong sang a[${i}]`,
      lineNumber: 2,
      variables: { n, pos, x, i },
      callStack: [{ funcName: "insertAt", args: `a, n=${n}, pos=${pos}, x=${x}` }],
      description: `Ô a[${i}] đã nhận giá trị ${arr[i]}; ô trống dịch dần về pos = ${pos}.`,
      snapshot: {
        kind: "array",
        label: `Ô trống tại [${i - 1}]`,
        items: buildArrayCells(arr, { [i]: "visited", [i - 1]: "active" }),
        pointers: [
          { name: "i", target: i - 1 },
          { name: "P", target: pos },
        ],
      },
    });
  }

  arr[pos] = x;
  const newN = n + 1;
  rec.pushStep({
    iterationLabel: `Gán a[${pos}] = ${x}, tăng n = ${newN}`,
    lineNumber: 4,
    variables: { n: newN, pos, x },
    callStack: [{ funcName: "insertAt", args: `a, n=${n}, pos=${pos}, x=${x}` }],
    stdout: `Mang sau khi chen: [${arr.join(", ")}]`,
    description: `Ghi giá trị mới ${x} vào ô trống a[${pos}] và tăng n = ${newN}. Chi phí dịch chuyển: O(n - pos).`,
    snapshot: {
      kind: "array",
      label: `Hoàn tất chèn tại [${pos}] (n = ${newN})`,
      items: buildArrayCells(arr, { [pos]: "found" }),
      pointers: [{ name: "P", target: pos }],
    },
  });

  return rec.build();
}

export function generateArrayDeleteAtTrace(
  rawInput: string,
  posRaw?: string
): ExecutionTrace {
  const initArr = parseNumberList(rawInput, [10, 25, 30, 45, 60], {
    minLen: 2,
    maxLen: 10,
  });
  const n = initArr.length;
  const pos = clampNumber(parseIntParam(posRaw, Math.min(1, n - 1)), 0, n - 1);

  const codeLines = [
    "int removed = a[pos];",
    "for (int i = pos; i < n - 1; i++) {",
    "    a[i] = a[i + 1]; // Dịch trái",
    "}",
    "n--;",
  ];
  const rec = createTraceRecorder(
    `Xóa phần tử tại chỉ số pos = ${pos} (Dịch trái mảng)`,
    "array",
    codeLines
  );

  const arr: Array<number | string> = [...initArr];
  const removedVal = arr[pos];

  rec.pushStep({
    iterationLabel: `Đánh dấu xóa a[${pos}] = ${removedVal}`,
    lineNumber: 1,
    variables: { n, pos, removed: removedVal },
    callStack: [{ funcName: "deleteAt", args: `a, n=${n}, pos=${pos}` }],
    description: `Lưu lại giá trị cần xóa a[${pos}] = ${removedVal}, chuẩn bị dồn các phần tử từ [${pos + 1}..${n - 1}] sang trái.`,
    snapshot: {
      kind: "array",
      label: `Chuẩn bị xóa tại [${pos}]`,
      items: buildArrayCells(arr, { [pos]: "removed" }),
      activeRange: [pos, n - 1],
      pointers: [{ name: "P", target: pos }],
    },
  });

  for (let i = pos; i < n - 1; i++) {
    rec.pushStep({
      iterationLabel: `i = ${i}: Dịch a[${i + 1}] (${arr[i + 1]}) → a[${i}]`,
      lineNumber: 3,
      variables: { n, pos, i, "a[i+1]": arr[i + 1] },
      callStack: [{ funcName: "deleteAt", args: `a, n=${n}, pos=${pos}` }],
      description: `Dịch phần tử a[${i + 1}] = ${arr[i + 1]} sang trái đè vào vị trí a[${i}].`,
      snapshot: {
        kind: "array",
        label: `Dịch trái tại i = ${i}`,
        items: buildArrayCells(arr, { [i]: "active", [i + 1]: "comparing" }),
        swapPair: [i, i + 1],
        pointers: [
          { name: "i", target: i },
          { name: "j", target: i + 1 },
        ],
      },
    });

    arr[i] = arr[i + 1];
  }

  const finalArr = arr.slice(0, n - 1);
  const doneStates: Record<number, VisualNodeState> = {};
  for (let k = pos; k < finalArr.length; k++) doneStates[k] = "visited";

  rec.pushStep({
    iterationLabel: `Giảm kích thước n = ${n - 1}`,
    lineNumber: 5,
    variables: { n: n - 1, pos, removed: removedVal },
    callStack: [{ funcName: "deleteAt", args: `a, n=${n}, pos=${pos}` }],
    stdout: `Da xoa ${removedVal}. Mang moi: [${finalArr.join(", ")}]`,
    description: `Hoàn tất dịch trái và giảm n từ ${n} xuống ${n - 1}. Chi phí dịch chuyển: O(n - pos).`,
    snapshot: {
      kind: "array",
      label: `Mảng sau khi xóa (n = ${n - 1})`,
      items: buildArrayCells(finalArr, doneStates),
    },
  });

  return rec.build();
}

export function generateArrayGetAtTrace(
  rawInput: string,
  posRaw?: string
): ExecutionTrace {
  const arr = parseNumberList(rawInput, [10, 25, 30, 45, 60]);
  const pos = clampNumber(
    parseIntParam(posRaw, Math.min(2, arr.length - 1)),
    0,
    arr.length - 1
  );
  const baseAddr = 1000;
  const elemSize = 4;
  const targetAddr = baseAddr + pos * elemSize;

  const codeLines = [
    "// Hàm địa chỉ: addr(a[pos]) = base + pos * sizeof(int)",
    "if (pos >= 0 && pos < n) {",
    "    return a[pos]; // Truy cập trực tiếp O(1)",
    "}",
  ];
  const rec = createTraceRecorder(
    `Truy cập trực tiếp a[${pos}] bằng hàm địa chỉ — O(1)`,
    "array",
    codeLines
  );

  const labels: Record<number, string> = {};
  arr.forEach((_, idx) => {
    labels[idx] = `0x${(baseAddr + idx * elemSize).toString(16).toUpperCase()}`;
  });

  rec.pushStep({
    iterationLabel: `Tính địa chỉ base + ${pos} * ${elemSize} = ${targetAddr}`,
    lineNumber: 1,
    variables: { n: arr.length, pos, baseAddr, sizeofInt: elemSize, addr: targetAddr },
    callStack: [{ funcName: "getAt", args: `a, pos=${pos}` }],
    description: `Tính trực tiếp địa chỉ ô nhớ: ${baseAddr} + ${pos} × ${elemSize} = ${targetAddr} mà không cần duyệt qua các phần tử trước.`,
    snapshot: {
      kind: "array",
      label: `Hàm địa chỉ bộ nhớ liên tiếp (sizeof = 4B)`,
      items: buildArrayCells(arr, { [pos]: "active" }, labels),
      pointers: [{ name: "i", target: pos }],
    },
  });

  rec.pushStep({
    iterationLabel: `Đọc trực tiếp a[${pos}] = ${arr[pos]} (O(1))`,
    lineNumber: 3,
    variables: { pos, value: arr[pos], addr: targetAddr },
    callStack: [{ funcName: "getAt", args: `a, pos=${pos}`, returnVal: String(arr[pos]) }],
    stdout: `a[${pos}] = ${arr[pos]} (tai dia chi ${targetAddr})`,
    description: `Đọc ngay giá trị a[${pos}] = ${arr[pos]} chỉ trong 1 bước tính toán → độ phức tạp O(1).`,
    snapshot: {
      kind: "array",
      label: `Kết quả a[${pos}] = ${arr[pos]}`,
      items: buildArrayCells(arr, { [pos]: "found" }, labels),
      pointers: [{ name: "i", target: pos }],
    },
  });

  return rec.build();
}

export function generateArrayTraverseTrace(rawInput: string): ExecutionTrace {
  const arr = parseNumberList(rawInput, [10, 25, 30, 45, 60]);
  const codeLines = [
    "for (int i = 0; i < n; i++) {",
    "    cout << a[i] << ' ';",
    "}",
  ];
  const rec = createTraceRecorder(
    "Duyệt tuần tự Danh sách đặc (Mảng 1D) — O(n)",
    "array",
    codeLines
  );

  let out = "";
  for (let i = 0; i < arr.length; i++) {
    out = out ? `${out} ${arr[i]}` : String(arr[i]);
    const states: Record<number, VisualNodeState> = {};
    for (let k = 0; k < i; k++) states[k] = "visited";
    states[i] = "active";

    rec.pushStep({
      iterationLabel: `i = ${i}: Thăm a[${i}] = ${arr[i]}`,
      lineNumber: 2,
      variables: { n: arr.length, i, "a[i]": arr[i] },
      callStack: [{ funcName: "traverse", args: `a, n=${arr.length}` }],
      stdout: out,
      description: `Truy cập phần tử thứ ${i}: a[${i}] = ${arr[i]}.`,
      snapshot: {
        kind: "array",
        label: `Duyệt tuần tự (${i + 1}/${arr.length})`,
        items: buildArrayCells(arr, states),
        pointers: [{ name: "i", target: i }],
      },
    });
  }

  return rec.build();
}

/* -------------------------------------------------------------------------- */
/*  CHƯƠNG 2.2: Danh sách liên kết đơn (Con trỏ H, P, Q)                      */
/* -------------------------------------------------------------------------- */

function buildListNodes(
  values: number[],
  states?: Record<number, VisualNodeState>
): LinkedListNode[] {
  return values.map((v, idx) => ({
    id: `n${idx}`,
    info: v,
    nextId: idx + 1 < values.length ? `n${idx + 1}` : null,
    state: states?.[idx] ?? "default",
    address: `0x${(0x100 + idx * 0x10).toString(16).toUpperCase()}`,
  }));
}

export function generateLinkedListInsertHeadTrace(
  rawInput: string,
  valRaw?: string
): ExecutionTrace {
  const vals = parseNumberList(rawInput, [12, 25, 7, 40], { maxLen: 7 });
  const newVal = parseIntParam(valRaw, 99);
  const codeLines = [
    "Node* P = new Node(x);",
    "P->next = H;",
    "H = P;",
  ];
  const rec = createTraceRecorder(
    `Chèn đầu Danh sách liên kết đơn: x = ${newVal} — O(1)`,
    "linked_list",
    codeLines
  );

  const initialNodes = buildListNodes(vals);
  const newNodeId = "n_new";
  const newAddr = "0x180";

  rec.pushStep({
    iterationLabel: "Trạng thái danh sách H ban đầu",
    lineNumber: 1,
    variables: { x: newVal, H: initialNodes[0]?.address ?? null },
    callStack: [{ funcName: "insertHead", args: `H, x=${newVal}` }],
    description: `Danh sách ban đầu có ${vals.length} nút, con trỏ đầu H trỏ tới nút ${vals[0]}.`,
    snapshot: {
      kind: "linked_list",
      variant: "singly",
      headId: initialNodes[0]?.id ?? null,
      nodes: initialNodes,
      pointers: [{ name: "head", target: initialNodes[0]?.id ?? "NULL" }],
    },
  });

  // Bước 1: Cấp phát nút P rời
  rec.pushStep({
    iterationLabel: `Cấp phát nút mới P(info=${newVal})`,
    lineNumber: 1,
    variables: { x: newVal, "P->info": newVal, "P->next": null },
    callStack: [{ funcName: "insertHead", args: `H, x=${newVal}` }],
    description: `Cấp phát vùng nhớ mới cho con trỏ P mang giá trị ${newVal}, chưa nối vào danh sách H.`,
    snapshot: {
      kind: "linked_list",
      variant: "singly",
      headId: initialNodes[0]?.id ?? null,
      nodes: [
        ...initialNodes,
        { id: newNodeId, info: newVal, nextId: null, state: "active", address: newAddr },
      ],
      pointers: [
        { name: "head", target: initialNodes[0]?.id ?? "NULL" },
        { name: "P", target: newNodeId },
      ],
    },
  });

  // Bước 2: P->next = H
  rec.pushStep({
    iterationLabel: "Nối P->next = H",
    lineNumber: 2,
    variables: { "P->info": newVal, "P->next": initialNodes[0]?.address ?? null },
    callStack: [{ funcName: "insertHead", args: `H, x=${newVal}` }],
    description: `Cho trường next của nút mới P trỏ tới nút đầu danh sách cũ H (${vals[0]}).`,
    snapshot: {
      kind: "linked_list",
      variant: "singly",
      headId: initialNodes[0]?.id ?? null,
      nodes: [
        ...initialNodes,
        {
          id: newNodeId,
          info: newVal,
          nextId: initialNodes[0]?.id ?? null,
          state: "comparing",
          address: newAddr,
        },
      ],
      pointers: [
        { name: "head", target: initialNodes[0]?.id ?? "NULL" },
        { name: "P", target: newNodeId },
      ],
    },
  });

  // Bước 3: H = P
  rec.pushStep({
    iterationLabel: "Cập nhật H = P",
    lineNumber: 3,
    variables: { "H->info": newVal, "P->info": newVal },
    callStack: [{ funcName: "insertHead", args: `H, x=${newVal}` }],
    stdout: `Danh sach moi: ${[newVal, ...vals].join(" -> ")} -> NULL`,
    description: `Dời con trỏ đầu H sang P. Nút ${newVal} chính thức trở thành đầu danh sách mới trong O(1).`,
    snapshot: {
      kind: "linked_list",
      variant: "singly",
      headId: newNodeId,
      nodes: [
        {
          id: newNodeId,
          info: newVal,
          nextId: initialNodes[0]?.id ?? null,
          state: "found",
          address: newAddr,
        },
        ...initialNodes,
      ],
      pointers: [
        { name: "head", target: newNodeId },
        { name: "P", target: newNodeId },
      ],
    },
  });

  return rec.build();
}

export function generateLinkedListInsertAfterTrace(
  rawInput: string,
  valRaw?: string,
  posRaw?: string
): ExecutionTrace {
  const vals = parseNumberList(rawInput, [12, 25, 7, 40], { maxLen: 7 });
  const newVal = parseIntParam(valRaw, 99);
  const targetIdx = clampNumber(
    parseIntParam(posRaw, Math.min(1, vals.length - 1)),
    0,
    vals.length - 1
  );

  const codeLines = [
    "Node* P = H;",
    "for (int k = 0; k < pos && P != NULL; k++) P = P->next;",
    "Node* Q = new Node(x);",
    "Q->next = P->next;",
    "P->next = Q;",
  ];
  const rec = createTraceRecorder(
    `Chèn nút Q(${newVal}) sau nút P ở vị trí ${targetIdx}`,
    "linked_list",
    codeLines
  );

  const baseNodes = buildListNodes(vals);

  // Duyệt P đến targetIdx
  for (let k = 0; k <= targetIdx; k++) {
    const stepNodes = baseNodes.map((nd, idx) => ({
      ...nd,
      state: (idx < k ? "visited" : idx === k ? "active" : "default") as VisualNodeState,
    }));
    rec.pushStep({
      iterationLabel: k === 0 ? "P = H" : `Dịch P = P->next (k = ${k})`,
      lineNumber: k === 0 ? 1 : 2,
      variables: { k, pos: targetIdx, "P->info": vals[k], x: newVal },
      callStack: [{ funcName: "insertAfter", args: `H, pos=${targetIdx}, x=${newVal}` }],
      description:
        k === targetIdx
          ? `Con trỏ P đã dừng đúng tại nút ${vals[k]} (chỉ số ${k}).`
          : `Đang duyệt qua nút ${vals[k]}, tiếp tục dịch P = P->next để tới vị trí ${targetIdx}.`,
      snapshot: {
        kind: "linked_list",
        variant: "singly",
        headId: "n0",
        nodes: stepNodes,
        pointers: [
          { name: "head", target: "n0" },
          { name: "P", target: `n${k}` },
        ],
      },
    });
  }

  // Cấp phát Q
  const pId = `n${targetIdx}`;
  const afterPId = targetIdx + 1 < vals.length ? `n${targetIdx + 1}` : null;
  const qId = "n_q";

  rec.pushStep({
    iterationLabel: `Cấp phát Q(${newVal})`,
    lineNumber: 3,
    variables: { "P->info": vals[targetIdx], "Q->info": newVal },
    callStack: [{ funcName: "insertAfter", args: `H, pos=${targetIdx}, x=${newVal}` }],
    description: `Cấp phát nút mới Q mang giá trị ${newVal}.`,
    snapshot: {
      kind: "linked_list",
      variant: "singly",
      headId: "n0",
      nodes: [
        ...baseNodes.map((nd, i) => ({
          ...nd,
          state: (i === targetIdx ? "active" : "default") as VisualNodeState,
        })),
        { id: qId, info: newVal, nextId: null, state: "comparing", address: "0x190" },
      ],
      pointers: [
        { name: "head", target: "n0" },
        { name: "P", target: pId },
        { name: "Q", target: qId },
      ],
    },
  });

  // Q->next = P->next; P->next = Q
  const linkedNodes = baseNodes.map((nd, idx) => {
    if (idx === targetIdx) {
      return { ...nd, nextId: qId, state: "active" as VisualNodeState };
    }
    return { ...nd };
  });
  linkedNodes.splice(targetIdx + 1, 0, {
    id: qId,
    info: newVal,
    nextId: afterPId,
    state: "found",
    address: "0x190",
  });

  const outVals = [...vals];
  outVals.splice(targetIdx + 1, 0, newVal);

  rec.pushStep({
    iterationLabel: "Q->next = P->next; P->next = Q",
    lineNumber: 5,
    variables: { "P->info": vals[targetIdx], "Q->info": newVal },
    callStack: [{ funcName: "insertAfter", args: `H, pos=${targetIdx}, x=${newVal}` }],
    stdout: `Danh sach moi: ${outVals.join(" -> ")} -> NULL`,
    description: `Cập nhật Q->next trỏ tới nút sau P, rồi cho P->next trỏ tới Q. Nút ${newVal} được chèn thành công!`,
    snapshot: {
      kind: "linked_list",
      variant: "singly",
      headId: "n0",
      nodes: linkedNodes,
      pointers: [
        { name: "head", target: "n0" },
        { name: "P", target: pId },
        { name: "Q", target: qId },
      ],
    },
  });

  return rec.build();
}

export function generateLinkedListDeleteNodeTrace(
  rawInput: string,
  posRaw?: string
): ExecutionTrace {
  const vals = parseNumberList(rawInput, [12, 25, 7, 40], {
    minLen: 2,
    maxLen: 7,
  });
  const delIdx = clampNumber(
    parseIntParam(posRaw, Math.min(1, vals.length - 1)),
    0,
    vals.length - 1
  );

  const codeLines = [
    "if (pos == 0) { Node* P = H; H = H->next; delete P; }",
    "Node* Q = H;",
    "for (int k = 0; k < pos - 1; k++) Q = Q->next;",
    "Node* P = Q->next;",
    "Q->next = P->next; delete P;",
  ];
  const rec = createTraceRecorder(
    `Xóa nút tại vị trí ${delIdx} (giá trị ${vals[delIdx]}) trong DSLK đơn`,
    "linked_list",
    codeLines
  );

  const baseNodes = buildListNodes(vals);

  if (delIdx === 0) {
    rec.pushStep({
      iterationLabel: `P = H (nút đầu ${vals[0]})`,
      lineNumber: 1,
      variables: { pos: 0, "P->info": vals[0] },
      callStack: [{ funcName: "deleteAt", args: "H, pos=0" }],
      description: `Cần xóa nút đầu danh sách: giữ P = H (${vals[0]}).`,
      snapshot: {
        kind: "linked_list",
        variant: "singly",
        headId: "n0",
        nodes: baseNodes.map((nd, idx) => ({
          ...nd,
          state: (idx === 0 ? "removed" : "default") as VisualNodeState,
        })),
        pointers: [
          { name: "head", target: "n0" },
          { name: "P", target: "n0" },
        ],
      },
    });

    const remain = baseNodes.slice(1);
    rec.pushStep({
      iterationLabel: "H = H->next; delete P",
      lineNumber: 1,
      variables: { deleted: vals[0], "H->info": vals[1] ?? null },
      callStack: [{ funcName: "deleteAt", args: "H, pos=0" }],
      stdout: `Da xoa nut dau ${vals[0]}`,
      description: `Dời H sang nút kế tiếp (${vals[1]}) và giải phóng nút P (${vals[0]}).`,
      snapshot: {
        kind: "linked_list",
        variant: "singly",
        headId: remain[0]?.id ?? null,
        nodes: remain,
        pointers: [{ name: "head", target: remain[0]?.id ?? "NULL" }],
      },
    });
    return rec.build();
  }

  // Duyệt Q tới delIdx - 1
  for (let k = 0; k <= delIdx - 1; k++) {
    rec.pushStep({
      iterationLabel: k === 0 ? "Q = H" : `Dịch Q = Q->next (k = ${k})`,
      lineNumber: k === 0 ? 2 : 3,
      variables: { k, pos: delIdx, "Q->info": vals[k] },
      callStack: [{ funcName: "deleteAt", args: `H, pos=${delIdx}` }],
      description:
        k === delIdx - 1
          ? `Con trỏ Q đã đứng ngay trước nút cần xóa (Q->info = ${vals[k]}).`
          : `Di chuyển Q tới nút đứng trước vị trí ${delIdx}.`,
      snapshot: {
        kind: "linked_list",
        variant: "singly",
        headId: "n0",
        nodes: baseNodes.map((nd, idx) => ({
          ...nd,
          state: (idx === k ? "active" : idx < k ? "visited" : "default") as VisualNodeState,
        })),
        pointers: [
          { name: "head", target: "n0" },
          { name: "Q", target: `n${k}` },
        ],
      },
    });
  }

  // Đánh dấu P = Q->next chuẩn bị xóa
  rec.pushStep({
    iterationLabel: `P = Q->next (nút ${vals[delIdx]} sẽ xóa)`,
    lineNumber: 4,
    variables: { "Q->info": vals[delIdx - 1], "P->info": vals[delIdx] },
    callStack: [{ funcName: "deleteAt", args: `H, pos=${delIdx}` }],
    description: `Gán P = Q->next (${vals[delIdx]}). Sau đó sẽ bắc cầu Q->next = P->next.`,
    snapshot: {
      kind: "linked_list",
      variant: "singly",
      headId: "n0",
      nodes: baseNodes.map((nd, idx) => ({
        ...nd,
        state: (idx === delIdx - 1
          ? "active"
          : idx === delIdx
            ? "removed"
            : "default") as VisualNodeState,
      })),
      pointers: [
        { name: "head", target: "n0" },
        { name: "Q", target: `n${delIdx - 1}` },
        { name: "P", target: `n${delIdx}` },
      ],
    },
  });

  // Bắc cầu và giải phóng P
  const afterNodes = baseNodes
    .filter((_, idx) => idx !== delIdx)
    .map((nd, idx) => {
      const origIdx = idx >= delIdx ? idx + 1 : idx;
      if (origIdx === delIdx - 1) {
        return {
          ...nd,
          nextId: delIdx + 1 < vals.length ? `n${delIdx + 1}` : null,
          state: "found" as VisualNodeState,
        };
      }
      return { ...nd };
    });

  const outVals = vals.filter((_, idx) => idx !== delIdx);
  rec.pushStep({
    iterationLabel: "Q->next = P->next; delete P",
    lineNumber: 5,
    variables: { deleted: vals[delIdx], remainCount: outVals.length },
    callStack: [{ funcName: "deleteAt", args: `H, pos=${delIdx}` }],
    stdout: `Danh sach sau xoa: ${outVals.join(" -> ")} -> NULL`,
    description: `Nối Q->next vượt qua P tới nút kế tiếp và giải phóng bộ nhớ nút ${vals[delIdx]}.`,
    snapshot: {
      kind: "linked_list",
      variant: "singly",
      headId: "n0",
      nodes: afterNodes,
      pointers: [
        { name: "head", target: "n0" },
        { name: "Q", target: `n${delIdx - 1}` },
      ],
    },
  });

  return rec.build();
}

export function generateLinkedListTraverseTrace(rawInput: string): ExecutionTrace {
  const vals = parseNumberList(rawInput, [12, 25, 7, 40], { maxLen: 7 });
  const codeLines = [
    "Node* P = H;",
    "int count = 0;",
    "while (P != NULL) {",
    "    cout << P->info << \" -> \";",
    "    count++; P = P->next;",
    "}",
  ];
  const rec = createTraceRecorder(
    "Duyệt & Đếm số nút Danh sách liên kết đơn — O(n)",
    "linked_list",
    codeLines
  );
  const baseNodes = buildListNodes(vals);
  let out = "";

  for (let i = 0; i < vals.length; i++) {
    out += `${vals[i]} -> `;
    rec.pushStep({
      iterationLabel: `Bước ${i + 1}: P tại nút ${vals[i]}`,
      lineNumber: 4,
      variables: { count: i + 1, "P->info": vals[i] },
      callStack: [{ funcName: "traverse", args: "H" }],
      stdout: out,
      description: `Thăm nút P->info = ${vals[i]}, tăng biến đếm count = ${i + 1} rồi dịch P = P->next.`,
      snapshot: {
        kind: "linked_list",
        variant: "singly",
        headId: "n0",
        nodes: baseNodes.map((nd, idx) => ({
          ...nd,
          state: (idx < i ? "visited" : idx === i ? "active" : "default") as VisualNodeState,
        })),
        pointers: [
          { name: "head", target: "n0" },
          { name: "P", target: `n${i}` },
        ],
      },
    });
  }

  rec.pushStep({
    iterationLabel: `P == NULL (Dừng vòng lặp, count = ${vals.length})`,
    lineNumber: 3,
    variables: { count: vals.length, P: null },
    callStack: [{ funcName: "traverse", args: "H", returnVal: String(vals.length) }],
    stdout: `${out}NULL`,
    description: `Con trỏ P chạm NULL, kết thúc duyệt. Tổng số nút = ${vals.length}.`,
    snapshot: {
      kind: "linked_list",
      variant: "singly",
      headId: "n0",
      nodes: baseNodes.map((nd) => ({ ...nd, state: "visited" as VisualNodeState })),
      pointers: [
        { name: "head", target: "n0" },
        { name: "P", target: "NULL" },
      ],
    },
  });

  return rec.build();
}

/* -------------------------------------------------------------------------- */
/*  CHƯƠNG 2.3: Ngăn xếp (Stack — LIFO)                                       */
/* -------------------------------------------------------------------------- */

export function generateStackPushTrace(
  rawInput: string,
  valRaw?: string
): ExecutionTrace {
  const vals = parseNumberList(rawInput, [10, 20, 30, 40], { maxLen: 7 });
  const extraVal = parseIntParam(valRaw, 50);
  const codeLines = [
    "void Push(Stack &S, int x) {",
    "    if (S.top < MAX - 1) {",
    "        S.top++;",
    "        S.data[S.top] = x;",
    "    }",
    "}",
  ];
  const rec = createTraceRecorder(
    "Ngăn xếp (Stack LIFO): Đẩy phần tử Push(S, x)",
    "stack_queue",
    codeLines
  );

  const items: Array<{ id: string; value: number; state?: VisualNodeState }> = [];
  const seq = [...vals, extraVal];

  rec.pushStep({
    iterationLabel: "Khởi tạo ngăn xếp rỗng (top = -1)",
    lineNumber: 1,
    variables: { top: -1 },
    callStack: [{ funcName: "main", args: "" }],
    description: "Ngăn xếp S ban đầu rỗng, con trỏ đỉnh top = -1.",
    snapshot: {
      kind: "stack_queue",
      variant: "stack",
      lastAction: "none",
      capacity: Math.max(6, seq.length),
      items: [],
      pointers: [{ name: "S", target: -1 }],
    },
  });

  seq.forEach((v, idx) => {
    items.push({ id: `stk-${idx}`, value: v });
    const snapshotItems = items.map((it, k) => ({
      ...it,
      state: (k === items.length - 1 ? "active" : "default") as VisualNodeState,
    }));

    rec.pushStep({
      iterationLabel: `Push(${v}) → top = ${idx}`,
      lineNumber: 4,
      variables: { x: v, top: idx, size: items.length },
      callStack: [{ funcName: "Push", args: `S, ${v}` }],
      stdout: `Push(${v}) thanh cong, top = ${idx}`,
      description: `Tăng top lên ${idx} và đặt phần tử ${v} lên đỉnh ngăn xếp S.`,
      snapshot: {
        kind: "stack_queue",
        variant: "stack",
        lastAction: "push",
        capacity: Math.max(6, seq.length),
        items: snapshotItems,
        pointers: [{ name: "S", target: idx }],
      },
    });
  });

  return rec.build();
}

export function generateStackPopTrace(rawInput: string): ExecutionTrace {
  const vals = parseNumberList(rawInput, [10, 20, 30, 40], { maxLen: 7 });
  const codeLines = [
    "int Pop(Stack &S) {",
    "    if (!isEmpty(S)) {",
    "        int x = S.data[S.top];",
    "        S.top--;",
    "        return x;",
    "    }",
    "}",
  ];
  const rec = createTraceRecorder(
    "Ngăn xếp (Stack LIFO): Lấy phần tử Pop(S)",
    "stack_queue",
    codeLines
  );

  let stack = vals.map((v, i) => ({ id: `stk-${i}`, value: v }));

  rec.pushStep({
    iterationLabel: `Ngăn xếp ban đầu (${stack.length} phần tử)`,
    lineNumber: 1,
    variables: { top: stack.length - 1, size: stack.length },
    callStack: [{ funcName: "main", args: "" }],
    description: `Ngăn xếp S có ${stack.length} phần tử, đỉnh S là ${stack[stack.length - 1]?.value}.`,
    snapshot: {
      kind: "stack_queue",
      variant: "stack",
      lastAction: "none",
      capacity: Math.max(6, vals.length),
      items: stack,
      pointers: [{ name: "S", target: stack.length - 1 }],
    },
  });

  while (stack.length > 0) {
    const topItem = stack[stack.length - 1];
    rec.pushStep({
      iterationLabel: `Đọc đỉnh S[${stack.length - 1}] = ${topItem.value}`,
      lineNumber: 3,
      variables: { top: stack.length - 1, x: topItem.value },
      callStack: [{ funcName: "Pop", args: "S" }],
      description: `Lấy giá trị tại đỉnh ngăn xếp x = ${topItem.value} trước khi giảm S.top.`,
      snapshot: {
        kind: "stack_queue",
        variant: "stack",
        lastAction: "peek",
        capacity: Math.max(6, vals.length),
        items: stack.map((it, idx) => ({
          ...it,
          state: (idx === stack.length - 1 ? "removed" : "default") as VisualNodeState,
        })),
        pointers: [{ name: "S", target: stack.length - 1 }],
      },
    });

    stack = stack.slice(0, -1);
    rec.pushStep({
      iterationLabel: `Pop() trả về ${topItem.value} → top = ${stack.length - 1}`,
      lineNumber: 4,
      variables: { top: stack.length - 1, popped: topItem.value },
      callStack: [{ funcName: "Pop", args: "S", returnVal: String(topItem.value) }],
      stdout: `Pop -> ${topItem.value}`,
      description: `Loại bỏ ${topItem.value} khỏi đỉnh theo quy tắc LIFO (Vào sau Ra trước).`,
      snapshot: {
        kind: "stack_queue",
        variant: "stack",
        lastAction: "pop",
        capacity: Math.max(6, vals.length),
        items: stack.map((it, idx) => ({
          ...it,
          state: (idx === stack.length - 1 ? "active" : "default") as VisualNodeState,
        })),
        pointers: [{ name: "S", target: stack.length - 1 }],
      },
    });
  }

  return rec.build();
}

/* -------------------------------------------------------------------------- */
/*  CHƯƠNG 2.4: Hàng đợi (Queue — FIFO, con trỏ F & R)                        */
/* -------------------------------------------------------------------------- */

export function generateQueueEnqueueTrace(
  rawInput: string,
  valRaw?: string
): ExecutionTrace {
  const vals = parseNumberList(rawInput, [15, 22, 38, 51], { maxLen: 7 });
  const extra = parseIntParam(valRaw, 64);
  const seq = [...vals, extra];

  const codeLines = [
    "void InsertQ(Queue &Q, int x) {",
    "    Node* P = new Node(x);",
    "    if (Q.F == NULL) Q.F = Q.R = P;",
    "    else { Q.R->next = P; Q.R = P; }",
    "}",
  ];
  const rec = createTraceRecorder(
    "Hàng đợi (Queue FIFO): Thêm vào cuối InsertQ / Enqueue",
    "stack_queue",
    codeLines
  );

  const items: Array<{ id: string; value: number; state?: VisualNodeState }> = [];
  rec.pushStep({
    iterationLabel: "Khởi tạo hàng đợi rỗng (F = R = NULL)",
    lineNumber: 1,
    variables: { F: null, R: null },
    callStack: [{ funcName: "main", args: "" }],
    description: "Hàng đợi ban đầu rỗng: cả con trỏ đầu F và cuối R đều bằng NULL.",
    snapshot: {
      kind: "stack_queue",
      variant: "queue",
      lastAction: "none",
      items: [],
    },
  });

  seq.forEach((v, idx) => {
    items.push({ id: `q-${idx}`, value: v });
    rec.pushStep({
      iterationLabel: `InsertQ(${v}) → R trỏ phần tử [${idx}]`,
      lineNumber: idx === 0 ? 3 : 4,
      variables: { x: v, F_idx: 0, R_idx: idx, size: items.length },
      callStack: [{ funcName: "InsertQ", args: `Q, ${v}` }],
      stdout: `Enqueue(${v})`,
      description:
        idx === 0
          ? `Hàng đợi đang rỗng nên F và R cùng trỏ tới phần tử đầu tiên ${v}.`
          : `Nối phần tử mới ${v} vào sau cuối R và dời R tới ${v}.`,
      snapshot: {
        kind: "stack_queue",
        variant: "queue",
        lastAction: "enqueue",
        items: items.map((it, k) => ({
          ...it,
          state: (k === items.length - 1 ? "active" : "default") as VisualNodeState,
        })),
        pointers: [
          { name: "F", target: 0 },
          { name: "R", target: items.length - 1 },
        ],
      },
    });
  });

  return rec.build();
}

export function generateQueueDequeueTrace(rawInput: string): ExecutionTrace {
  const vals = parseNumberList(rawInput, [15, 22, 38, 51], { maxLen: 7 });
  const codeLines = [
    "int DeleteQ(Queue &Q) {",
    "    Node* P = Q.F;",
    "    int x = P->info;",
    "    Q.F = Q.F->next;",
    "    if (Q.F == NULL) Q.R = NULL;",
    "    delete P; return x;",
    "}",
  ];
  const rec = createTraceRecorder(
    "Hàng đợi (Queue FIFO): Lấy ở đầu DeleteQ / Dequeue",
    "stack_queue",
    codeLines
  );

  let q = vals.map((v, i) => ({ id: `q-${i}`, value: v }));
  rec.pushStep({
    iterationLabel: `Hàng đợi ban đầu (${q.length} phần tử)`,
    lineNumber: 1,
    variables: { size: q.length, F_val: q[0]?.value ?? null, R_val: q[q.length - 1]?.value ?? null },
    callStack: [{ funcName: "main", args: "" }],
    description: `Hàng đợi FIFO có F tại ${q[0]?.value} và R tại ${q[q.length - 1]?.value}.`,
    snapshot: {
      kind: "stack_queue",
      variant: "queue",
      lastAction: "none",
      items: q,
      pointers: [
        { name: "F", target: 0 },
        { name: "R", target: q.length - 1 },
      ],
    },
  });

  while (q.length > 0) {
    const frontItem = q[0];
    rec.pushStep({
      iterationLabel: `Lấy đầu F = ${frontItem.value}`,
      lineNumber: 3,
      variables: { x: frontItem.value, size: q.length },
      callStack: [{ funcName: "DeleteQ", args: "Q" }],
      description: `Chuẩn bị lấy phần tử đầu hàng đợi F = ${frontItem.value} và dời F sang phần tử sau.`,
      snapshot: {
        kind: "stack_queue",
        variant: "queue",
        lastAction: "peek",
        items: q.map((it, idx) => ({
          ...it,
          state: (idx === 0 ? "removed" : "default") as VisualNodeState,
        })),
        pointers: [
          { name: "F", target: 0 },
          { name: "R", target: q.length - 1 },
        ],
      },
    });

    q = q.slice(1);
    rec.pushStep({
      iterationLabel: `DeleteQ() trả về ${frontItem.value}`,
      lineNumber: 6,
      variables: {
        dequeued: frontItem.value,
        size: q.length,
        F_val: q[0]?.value ?? null,
      },
      callStack: [{ funcName: "DeleteQ", args: "Q", returnVal: String(frontItem.value) }],
      stdout: `Dequeue -> ${frontItem.value}`,
      description:
        q.length > 0
          ? `Đã xóa ${frontItem.value} ở đầu hàng. F trỏ tới ${q[0].value}.`
          : `Đã xóa ${frontItem.value}. Hàng đợi trở nên rỗng (F = R = NULL).`,
      snapshot: {
        kind: "stack_queue",
        variant: "queue",
        lastAction: "dequeue",
        items: q.map((it, idx) => ({
          ...it,
          state: (idx === 0 ? "found" : "default") as VisualNodeState,
        })),
        pointers:
          q.length > 0
            ? [
                { name: "F", target: 0 },
                { name: "R", target: q.length - 1 },
              ]
            : [],
      },
    });
  }

  return rec.build();
}

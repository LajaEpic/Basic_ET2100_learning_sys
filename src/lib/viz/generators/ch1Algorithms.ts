import type { ExecutionTrace, VisualNodeState } from "../types";
import {
  buildArrayCells,
  createTraceRecorder,
  parseIntParam,
  parseNumberList,
} from "./helpers";

/* -------------------------------------------------------------------------- */
/*  CHƯƠNG 1: Tổng quan CTDL & Phân tích độ phức tạp (Big-O)                  */
/* -------------------------------------------------------------------------- */

export function generateCh1AverageTrace(rawInput: string): ExecutionTrace {
  const arr = parseNumberList(rawInput, [85, 92, 74, 88, 65]);
  const n = arr.length;
  const codeLines = [
    "int sum = 0;",
    "for (int i = 0; i < n; i++) {",
    "    sum += a[i];",
    "}",
    "double avg = (double)sum / n;",
  ];
  const rec = createTraceRecorder(
    "Duyệt danh sách & Tính trung bình cộng — O(n)",
    "array",
    codeLines
  );

  let sum = 0;
  rec.pushStep({
    iterationLabel: "Khởi tạo sum = 0",
    lineNumber: 1,
    variables: { n, sum: 0, i: 0, ops: 1 },
    callStack: [{ funcName: "calcAverage", args: `a, n=${n}` }],
    description: `Khởi tạo tổng sum = 0 trước khi duyệt ${n} phần tử.`,
    snapshot: {
      kind: "array",
      label: `Danh sách điểm (${n} phần tử)`,
      items: buildArrayCells(arr),
      pointers: [{ name: "i", target: 0 }],
    },
  });

  let ops = 1;
  for (let i = 0; i < n; i++) {
    sum += arr[i];
    ops += 2; // 1 phép lặp + 1 phép cộng
    const states: Record<number, VisualNodeState> = {};
    for (let k = 0; k < i; k++) states[k] = "visited";
    states[i] = "active";

    rec.pushStep({
      iterationLabel: `Vòng lặp i = ${i}: sum += ${arr[i]}`,
      lineNumber: 3,
      variables: { n, i, "a[i]": arr[i], sum, ops },
      callStack: [{ funcName: "calcAverage", args: `a, n=${n}` }],
      description: `Cộng a[${i}] = ${arr[i]} vào sum → sum = ${sum} (đã thực hiện ${ops} phép toán).`,
      snapshot: {
        kind: "array",
        label: `Tổng tích lũy sum = ${sum}`,
        items: buildArrayCells(arr, states),
        pointers: [{ name: "i", target: i }],
      },
    });
  }

  const avg = Number((sum / n).toFixed(2));
  const doneStates: Record<number, VisualNodeState> = {};
  for (let k = 0; k < n; k++) doneStates[k] = "visited";

  rec.pushStep({
    iterationLabel: `Hoàn tất: avg = ${avg}`,
    lineNumber: 5,
    variables: { n, sum, avg, ops: ops + 1 },
    callStack: [
      { funcName: "calcAverage", args: `a, n=${n}`, returnVal: String(avg) },
    ],
    stdout: `sum = ${sum}, avg = ${avg}`,
    description: `Chia tổng cho n = ${n} được trung bình avg = ${avg}. Độ phức tạp thời gian T(n) = O(n).`,
    snapshot: {
      kind: "array",
      label: `Kết quả avg = ${avg}`,
      items: buildArrayCells(arr, doneStates),
    },
  });

  return rec.build();
}

export function generateCh1FindMaxTrace(rawInput: string): ExecutionTrace {
  const arr = parseNumberList(rawInput, [12, 45, 7, 23, 89, 14]);
  const n = arr.length;
  const codeLines = [
    "int maxVal = a[0], maxIdx = 0;",
    "for (int i = 1; i < n; i++) {",
    "    if (a[i] > maxVal) {",
    "        maxVal = a[i]; maxIdx = i;",
    "    }",
    "}",
  ];
  const rec = createTraceRecorder(
    "Tìm phần tử lớn nhất & Đếm số phép toán — O(n)",
    "array",
    codeLines
  );

  let maxVal = arr[0];
  let maxIdx = 0;
  let comparisons = 0;

  rec.pushStep({
    iterationLabel: `Khởi tạo maxVal = a[0] = ${maxVal}`,
    lineNumber: 1,
    variables: { n, maxVal, maxIdx, comparisons },
    callStack: [{ funcName: "findMax", args: `a, n=${n}` }],
    description: `Giả sử phần tử đầu tiên a[0] = ${maxVal} là lớn nhất tạm thời.`,
    snapshot: {
      kind: "array",
      label: `Mảng đầu vào (maxVal = ${maxVal})`,
      items: buildArrayCells(arr, { 0: "found" }),
      pointers: [{ name: "P", target: 0 }],
    },
  });

  for (let i = 1; i < n; i++) {
    comparisons++;
    const statesBefore: Record<number, VisualNodeState> = {};
    for (let k = 0; k < i; k++) statesBefore[k] = "visited";
    statesBefore[maxIdx] = "found";
    statesBefore[i] = "comparing";

    rec.pushStep({
      iterationLabel: `i = ${i}: So sánh a[${i}] (${arr[i]}) > maxVal (${maxVal})?`,
      lineNumber: 3,
      variables: { n, i, "a[i]": arr[i], maxVal, maxIdx, comparisons },
      callStack: [{ funcName: "findMax", args: `a, n=${n}` }],
      description: `Phép so sánh thứ ${comparisons}: kiểm tra a[${i}] = ${arr[i]} với maxVal = ${maxVal}.`,
      snapshot: {
        kind: "array",
        label: `Số phép so sánh: ${comparisons}`,
        items: buildArrayCells(arr, statesBefore),
        pointers: [
          { name: "P", target: maxIdx },
          { name: "i", target: i },
        ],
      },
    });

    if (arr[i] > maxVal) {
      maxVal = arr[i];
      maxIdx = i;
      const statesUpdated: Record<number, VisualNodeState> = {};
      for (let k = 0; k <= i; k++) statesUpdated[k] = "visited";
      statesUpdated[maxIdx] = "active";

      rec.pushStep({
        iterationLabel: `Cập nhật maxVal = ${maxVal} tại chỉ số ${i}`,
        lineNumber: 4,
        variables: { n, i, maxVal, maxIdx, comparisons },
        callStack: [{ funcName: "findMax", args: `a, n=${n}` }],
        description: `Vì ${arr[i]} > giá trị cũ nên cập nhật maxVal = ${maxVal}, maxIdx = ${i}.`,
        snapshot: {
          kind: "array",
          label: `maxVal mới = ${maxVal}`,
          items: buildArrayCells(arr, statesUpdated),
          pointers: [{ name: "P", target: maxIdx }],
        },
      });
    }
  }

  const finalStates: Record<number, VisualNodeState> = {};
  for (let k = 0; k < n; k++) finalStates[k] = "visited";
  finalStates[maxIdx] = "found";

  rec.pushStep({
    iterationLabel: `Kết thúc: max = ${maxVal} (tổng ${comparisons} so sánh)`,
    lineNumber: 6,
    variables: { n, maxVal, maxIdx, comparisons },
    callStack: [
      { funcName: "findMax", args: `a, n=${n}`, returnVal: String(maxVal) },
    ],
    stdout: `Max = ${maxVal} tai vi tri ${maxIdx} (${comparisons} phep so sanh)`,
    description: `Tìm xong maxVal = ${maxVal} tại [${maxIdx}]. Tổng số phép so sánh đúng bằng n - 1 = ${comparisons} → O(n).`,
    snapshot: {
      kind: "array",
      label: `Kết quả: maxVal = ${maxVal} tại [${maxIdx}]`,
      items: buildArrayCells(arr, finalStates),
      pointers: [{ name: "P", target: maxIdx }],
    },
  });

  return rec.build();
}

export function generateCh1LinearSearchTrace(
  rawInput: string,
  targetRaw?: string
): ExecutionTrace {
  const arr = parseNumberList(rawInput, [12, 45, 7, 23, 89, 14]);
  const target = parseIntParam(targetRaw, arr[Math.min(3, arr.length - 1)] ?? 23);
  const n = arr.length;

  const codeLines = [
    "int containsValue(int a[], int n, int x) {",
    "    for (int i = 0; i < n; i++) {",
    "        if (a[i] == x) return i;",
    "    }",
    "    return -1;",
    "}",
  ];
  const rec = createTraceRecorder(
    `Tìm kiếm tuyến tính x = ${target} — Đánh giá O(n)`,
    "array",
    codeLines
  );

  let ops = 0;
  for (let i = 0; i < n; i++) {
    ops++;
    const states: Record<number, VisualNodeState> = {};
    for (let k = 0; k < i; k++) states[k] = "visited";
    states[i] = "comparing";

    rec.pushStep({
      iterationLabel: `i = ${i}: So sánh a[${i}] (${arr[i]}) == ${target}`,
      lineNumber: 3,
      variables: { n, x: target, i, "a[i]": arr[i], ops },
      callStack: [{ funcName: "containsValue", args: `a, ${n}, ${target}` }],
      description: `Kiểm tra phần tử tại i = ${i}: a[${i}] = ${arr[i]} so với khóa x = ${target}.`,
      snapshot: {
        kind: "array",
        label: `Tìm x = ${target} · Số phép so sánh: ${ops}`,
        items: buildArrayCells(arr, states),
        pointers: [{ name: "i", target: i }],
      },
    });

    if (arr[i] === target) {
      const foundStates: Record<number, VisualNodeState> = { ...states, [i]: "found" };
      rec.pushStep({
        iterationLabel: `Tìm thấy x = ${target} tại chỉ số ${i}`,
        lineNumber: 3,
        variables: { n, x: target, i, foundAt: i, ops },
        callStack: [
          {
            funcName: "containsValue",
            args: `a, ${n}, ${target}`,
            returnVal: String(i),
          },
        ],
        stdout: `Tim thay ${target} tai chi so ${i} sau ${ops} buoc`,
        description: `Khớp a[${i}] == ${target}! Trả về chỉ số ${i} sau ${ops} phép so sánh.`,
        snapshot: {
          kind: "array",
          label: `Tìm thấy tại [${i}]`,
          items: buildArrayCells(arr, foundStates),
          pointers: [{ name: "i", target: i }],
        },
      });
      return rec.build();
    }
  }

  const allVisited: Record<number, VisualNodeState> = {};
  for (let k = 0; k < n; k++) allVisited[k] = "visited";
  rec.pushStep({
    iterationLabel: `Không tìm thấy x = ${target} (return -1)`,
    lineNumber: 5,
    variables: { n, x: target, foundAt: -1, ops },
    callStack: [
      { funcName: "containsValue", args: `a, ${n}, ${target}`, returnVal: "-1" },
    ],
    stdout: `Khong tim thay ${target} (da duyet ${ops}/${n} phan tu)`,
    description: `Trường hợp xấu nhất O(n): đã duyệt hết toàn bộ ${n} phần tử mà không thấy ${target}.`,
    snapshot: {
      kind: "array",
      label: `Không tìm thấy x = ${target} (${ops} bước)`,
      items: buildArrayCells(arr, allVisited),
    },
  });

  return rec.build();
}

export function generateCh1NestedCountOpsTrace(rawInput: string): ExecutionTrace {
  const arr = parseNumberList(rawInput, [12, 45, 7, 23, 12, 14], { maxLen: 7 });
  const n = arr.length;
  const codeLines = [
    "int ops = 0;",
    "for (int i = 0; i < n; i++) {",
    "    for (int j = i + 1; j < n; j++) {",
    "        ops++;",
    "        if (a[i] == a[j]) return true;",
    "    }",
    "}",
  ];
  const rec = createTraceRecorder(
    "Đếm phép toán cặp lồng nhau — Minh họa O(n²)",
    "array",
    codeLines
  );

  let ops = 0;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      ops++;
      const isDup = arr[i] === arr[j];
      const states: Record<number, VisualNodeState> = {
        [i]: isDup ? "found" : "active",
        [j]: isDup ? "found" : "comparing",
      };

      rec.pushStep({
        iterationLabel: `(i=${i}, j=${j}) · ops = ${ops}`,
        lineNumber: isDup ? 5 : 4,
        variables: { n, i, j, "a[i]": arr[i], "a[j]": arr[j], ops },
        callStack: [{ funcName: "hasDuplicatePair", args: `a, ${n}` }],
        stdout: isDup ? `Trung nhau: a[${i}] == a[${j}] == ${arr[i]}` : undefined,
        description: isDup
          ? `Phát hiện cặp trùng a[${i}] == a[${j}] == ${arr[i]} tại phép toán thứ ${ops}!`
          : `Vòng lặp kép so sánh cặp (a[${i}]=${arr[i]}, a[${j}]=${arr[j]}). Tổng phép toán ops = ${ops}.`,
        snapshot: {
          kind: "array",
          label: `Đếm cặp O(n²): n=${n}, ops=${ops}/${(n * (n - 1)) / 2}`,
          items: buildArrayCells(arr, states),
          pointers: [
            { name: "i", target: i },
            { name: "j", target: j },
          ],
        },
      });

      if (isDup) return rec.build();
    }
  }

  rec.pushStep({
    iterationLabel: `Hoàn tất: Tổng ops = ${ops} = n(n-1)/2`,
    lineNumber: 7,
    variables: { n, ops },
    callStack: [{ funcName: "hasDuplicatePair", args: `a, ${n}`, returnVal: "false" }],
    stdout: `Tong so phep so sanh: ${ops} = ${n}*(${n}-1)/2`,
    description: `Không có cặp trùng. Vòng lặp lồng nhau chạy đúng n(n-1)/2 = ${ops} lần → độ phức tạp O(n²).`,
    snapshot: {
      kind: "array",
      label: `Hoàn tất O(n²): ${ops} phép toán`,
      items: buildArrayCells(arr),
    },
  });

  return rec.build();
}

export function generateCh1InsertTailTrace(
  rawInput: string,
  valRaw?: string
): ExecutionTrace {
  const arr = parseNumberList(rawInput, [85, 92, 74, 88, 65], { maxLen: 10 });
  const newVal = parseIntParam(valRaw, 95);
  const codeLines = [
    "if (n < MAX_SIZE) {",
    "    a[n] = x;",
    "    n = n + 1;",
    "}",
  ];
  const rec = createTraceRecorder(
    `Thêm phần tử ${newVal} vào cuối cấu trúc — O(1)`,
    "array",
    codeLines
  );

  rec.pushStep({
    iterationLabel: `Trước khi chèn (n = ${arr.length})`,
    lineNumber: 1,
    variables: { n: arr.length, x: newVal },
    callStack: [{ funcName: "addEnd", args: `a, n=${arr.length}, x=${newVal}` }],
    description: `Kiểm tra còn chỗ trống trong mảng (n = ${arr.length}). Chuẩn bị ghi vào vị trí cuối a[${arr.length}].`,
    snapshot: {
      kind: "array",
      label: `Mảng hiện tại (n = ${arr.length})`,
      items: buildArrayCells(arr),
      pointers: [{ name: "i", target: arr.length - 1 }],
    },
  });

  const nextArr = [...arr, newVal];
  rec.pushStep({
    iterationLabel: `a[${arr.length}] = ${newVal}; n = ${nextArr.length}`,
    lineNumber: 2,
    variables: { n: nextArr.length, x: newVal, pos: arr.length },
    callStack: [{ funcName: "addEnd", args: `a, n=${arr.length}, x=${newVal}` }],
    stdout: `Da them ${newVal} tai chi so ${arr.length}`,
    description: `Ghi trực tiếp ${newVal} vào ô cuối a[${arr.length}] và tăng kích thước n = ${nextArr.length} trong O(1).`,
    snapshot: {
      kind: "array",
      label: `Sau khi thêm ${newVal} (n = ${nextArr.length})`,
      items: buildArrayCells(nextArr, { [nextArr.length - 1]: "found" }),
      pointers: [{ name: "i", target: nextArr.length - 1 }],
    },
  });

  return rec.build();
}

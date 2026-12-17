import type { ArrayCell, ExecutionTrace, VisualNodeState } from "../types";
import {
  buildArrayCells,
  createTraceRecorder,
  parseIntParam,
  parseNumberList,
} from "./helpers";

/* -------------------------------------------------------------------------- */
/*  CHƯƠNG 6.1: Tìm kiếm Tuần tự, Nhị phân & KMP                              */
/* -------------------------------------------------------------------------- */

export function generateBinarySearchTrace(
  rawInput: string,
  keyRaw?: string
): ExecutionTrace {
  const parsed = parseNumberList(rawInput, [2, 5, 8, 12, 16, 23, 38], { maxLen: 12 });
  const arr = [...parsed].sort((a, b) => a - b);
  const wasUnsorted = parsed.some((v, idx) => v !== arr[idx]);
  const x = parseIntParam(keyRaw, arr[Math.min(4, arr.length - 1)] ?? 16);

  const codeLines = [
    "int left = 0, right = n - 1;",
    "while (left <= right) {",
    "    int mid = left + (right - left) / 2;",
    "    if (a[mid] == x) return mid;",
    "    if (a[mid] < x) left = mid + 1;",
    "    else right = mid - 1;",
    "}",
  ];
  const rec = createTraceRecorder(
    `Tìm kiếm nhị phân x = ${x} — O(log n)`,
    "array",
    codeLines
  );

  let left = 0;
  let right = arr.length - 1;
  let iter = 0;

  while (left <= right) {
    iter++;
    const mid = left + Math.floor((right - left) / 2);
    const states: Record<number, VisualNodeState> = {};
    for (let k = 0; k < arr.length; k++) {
      if (k < left || k > right) states[k] = "visited";
    }
    states[mid] = "comparing";

    rec.pushStep({
      iterationLabel: `Lần ${iter}: [${left}..${right}], mid = ${mid} (a[mid]=${arr[mid]})`,
      lineNumber: 3,
      variables: { x, left, right, mid, "a[mid]": arr[mid], iter },
      callStack: [{ funcName: "binarySearch", args: `a, n=${arr.length}, x=${x}` }],
      description:
        (iter === 1 && wasUnsorted
          ? "(Mảng đầu vào được tự động sắp tăng dần) "
          : "") +
        `Khoảng tìm [${left}..${right}], chọn phần tử giữa mid = ${mid} có giá trị ${arr[mid]} để so sánh với ${x}.`,
      snapshot: {
        kind: "array",
        label: `Khoảng [${left}..${right}] · mid = ${mid}`,
        items: buildArrayCells(arr, states),
        activeRange: [left, right],
        pointers: [
          { name: "i", target: left },
          { name: "mid", target: mid },
          { name: "j", target: right },
        ],
      },
    });

    if (arr[mid] === x) {
      rec.pushStep({
        iterationLabel: `Tìm thấy x = ${x} tại mid = ${mid}!`,
        lineNumber: 4,
        variables: { x, mid, iter },
        callStack: [
          { funcName: "binarySearch", args: `a, n=${arr.length}, x=${x}`, returnVal: String(mid) },
        ],
        stdout: `Tim thay ${x} tai chi so ${mid} sau ${iter} lan chia doi`,
        description: `Khớp a[${mid}] == ${x}! Trả về chỉ số ${mid} chỉ sau ${iter} bước chia đôi.`,
        snapshot: {
          kind: "array",
          label: `Tìm thấy tại [${mid}]`,
          items: buildArrayCells(arr, { ...states, [mid]: "found" }),
          pointers: [{ name: "mid", target: mid }],
        },
      });
      return rec.build();
    }

    if (arr[mid] < x) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  rec.pushStep({
    iterationLabel: `left (${left}) > right (${right}) — Không tìm thấy ${x}`,
    lineNumber: 7,
    variables: { x, left, right, iter },
    callStack: [
      { funcName: "binarySearch", args: `a, n=${arr.length}, x=${x}`, returnVal: "-1" },
    ],
    stdout: `Khong tim thay ${x} (return -1)`,
    description: `Khoảng tìm rỗng (left > right), kết luận ${x} không có trong mảng.`,
    snapshot: {
      kind: "array",
      label: `Không tìm thấy ${x}`,
      items: buildArrayCells(
        arr,
        Object.fromEntries(arr.map((_, k) => [k, "visited"]))
      ),
    },
  });

  return rec.build();
}

export function generateKmpSearchTrace(rawPatternOrText?: string): ExecutionTrace {
  let text = "ABABDABABCABAB";
  let pat = "ABABC";

  if (rawPatternOrText && /[A-Za-z]{2,}/.test(rawPatternOrText)) {
    const parts = rawPatternOrText
      .split(/[|,;\s]+/)
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
    if (parts.length >= 2) {
      text = parts[0].slice(0, 14);
      pat = parts[1].slice(0, 7);
    } else if (parts.length === 1 && parts[0].length >= 2) {
      pat = parts[0].slice(0, 7);
    }
  }

  const codeLines = [
    "// So khớp chuỗi KMP với bảng lps (next[])",
    "while (i < n) {",
    "    if (pat[j] == txt[i]) { i++; j++; }",
    "    if (j == m) return i - j; // Khớp toàn mẫu",
    "    else if (i < n && pat[j] != txt[i])",
    "        j = (j != 0) ? lps[j - 1] : (i++, 0);",
    "}",
  ];
  const rec = createTraceRecorder(
    `Tìm chuỗi con KMP: mẫu "${pat}" trong "${text}"`,
    "array",
    codeLines
  );

  // Xây bảng lps[]
  const m = pat.length;
  const lps = new Array<number>(m).fill(0);
  let len = 0;
  for (let k = 1; k < m; ) {
    if (pat[k] === pat[len]) {
      len++;
      lps[k++] = len;
    } else if (len !== 0) {
      len = lps[len - 1];
    } else {
      lps[k++] = 0;
    }
  }

  const buildKmpMatrix = (
    iIdx: number,
    jIdx: number,
    offset: number,
    matchState: "comparing" | "found" | "removed"
  ): ArrayCell[][] => {
    const rowText: ArrayCell[] = text.split("").map((ch, idx) => ({
      id: `t-${idx}`,
      value: ch,
      state: idx === iIdx ? matchState : "default",
    }));
    const rowPat: ArrayCell[] = text.split("").map((_, idx) => {
      const pIdx = idx - offset;
      if (pIdx < 0 || pIdx >= pat.length) {
        return { id: `p-${idx}`, value: "·", state: "default" };
      }
      let st: VisualNodeState = "default";
      if (pIdx < jIdx) st = "visited";
      else if (pIdx === jIdx) st = matchState;
      return { id: `p-${idx}`, value: pat[pIdx], state: st };
    });
    return [rowText, rowPat];
  };

  let i = 0;
  let j = 0;
  while (i < text.length && !rec.isTruncated) {
    const offset = i - j;
    const isMatch = pat[j] === text[i];

    rec.pushStep({
      iterationLabel: `i=${i}, j=${j}: '${text[i]}' vs '${pat[j]}'`,
      lineNumber: isMatch ? 3 : 5,
      variables: { i, j, "txt[i]": text[i], "pat[j]": pat[j], lps: `[${lps.join(",")}]` },
      callStack: [{ funcName: "kmpSearch", args: `txt, pat="${pat}"` }],
      description: isMatch
        ? `Khớp ký tự '${text[i]}' == '${pat[j]}' → tăng đồng thời i = ${i + 1}, j = ${j + 1}.`
        : `Lệch '${text[i]}' != '${pat[j]}' → ${j !== 0 ? `nhảy j về lps[${j - 1}] = ${lps[j - 1]} (không lùi i!)` : `tăng i = ${i + 1}`}.`,
      snapshot: {
        kind: "array",
        label: `Hàng [0]: Text | Hàng [1]: Pattern "${pat}" (lps=[${lps.join(",")}])`,
        matrix: buildKmpMatrix(i, j, offset, isMatch ? "found" : "removed"),
        pointers: [
          { name: "i", target: `0,${i}` },
          { name: "j", target: `1,${Math.min(text.length - 1, Math.max(0, offset + j))}` },
        ],
      },
    });

    if (isMatch) {
      i++;
      j++;
      if (j === m) {
        const startPos = i - j;
        rec.pushStep({
          iterationLabel: `Khớp toàn bộ mẫu "${pat}" tại vị trí ${startPos}!`,
          lineNumber: 4,
          variables: { foundAt: startPos, lps: `[${lps.join(",")}]` },
          callStack: [{ funcName: "kmpSearch", args: `txt, pat="${pat}"`, returnVal: String(startPos) }],
          stdout: `Tim thay "${pat}" tai chi so ${startPos}`,
          description: `Đã khớp đủ ${m} ký tự! Vị trí xuất hiện đầu tiên trong Text là chỉ số ${startPos}.`,
          snapshot: {
            kind: "array",
            label: `Khớp mẫu tại chỉ số ${startPos}`,
            matrix: buildKmpMatrix(i - 1, m - 1, startPos, "found"),
          },
        });
        return rec.build();
      }
    } else if (j !== 0) {
      j = lps[j - 1];
    } else {
      i++;
    }
  }

  return rec.build();
}

/* -------------------------------------------------------------------------- */
/*  CHƯƠNG 6.2: Bảng băm (Hash Table — Móc nối Buckets m = 7)                 */
/* -------------------------------------------------------------------------- */

export function generateHashTableTrace(
  rawInput: string,
  mode: "insert" | "search" | "remove",
  keyRaw?: string
): ExecutionTrace {
  const keys = parseNumberList(rawInput, [72, 27, 36, 24, 63, 81, 92], { maxLen: 10 });
  const m = 7;
  const targetKey = parseIntParam(keyRaw, keys[Math.min(2, keys.length - 1)] ?? 36);

  const codeLines = [
    "int h(int key) { return ((key % 7) + 7) % 7; }",
    "void insertKey(int key) { buckets[h(key)].push_back(key); }",
    "bool searchKey(int key) { /* duyệt bucket[h(key)] */ }",
    "void removeKey(int key) { /* xóa khỏi bucket[h(key)] */ }",
  ];

  const titleMap = {
    insert: `Bảng băm (m = ${m}): Chèn khóa & Xử lý đụng độ móc nối`,
    search: `Bảng băm (m = ${m}): Tìm kiếm khóa x = ${targetKey}`,
    remove: `Bảng băm (m = ${m}): Xóa khóa x = ${targetKey}`,
  };
  const rec = createTraceRecorder(titleMap[mode], "array", codeLines);

  const buckets: number[][] = Array.from({ length: m }, () => []);
  const hashFn = (k: number) => ((k % m) + m) % m;

  const toMatrix = (
    highlightBucket?: number,
    highlightKey?: number,
    highlightState: VisualNodeState = "active"
  ): ArrayCell[][] => {
    const maxCols = Math.max(2, ...buckets.map((b) => b.length));
    return buckets.map((bucket, bIdx) => {
      const row: ArrayCell[] = [];
      for (let c = 0; c < maxCols; c++) {
        if (c < bucket.length) {
          const val = bucket[c];
          const isTarget =
            bIdx === highlightBucket &&
            (highlightKey === undefined || val === highlightKey);
          row.push({
            id: `b${bIdx}-c${c}`,
            value: val,
            state: isTarget
              ? highlightState
              : bIdx === highlightBucket
                ? "comparing"
                : "default",
          });
        } else {
          row.push({
            id: `b${bIdx}-c${c}`,
            value: "·",
            state: bIdx === highlightBucket && c === bucket.length ? "visited" : "default",
          });
        }
      }
      return row;
    });
  };

  if (mode === "insert") {
    for (const k of keys) {
      const b = hashFn(k);
      const collision = buckets[b].length > 0;
      buckets[b].push(k);

      rec.pushStep({
        iterationLabel: `h(${k}) = ${k} % ${m} = ${b}${collision ? " (Đụng độ → móc nối)" : ""}`,
        lineNumber: 2,
        variables: { key: k, m, bucket: b, collision, chainLen: buckets[b].length },
        callStack: [{ funcName: "insertKey", args: `key=${k}` }],
        description: collision
          ? `Bucket [${b}] đã có phần tử → đụng độ! Móc nối thêm ${k} vào cuối danh sách bucket [${b}].`
          : `Tính hàm băm h(${k}) = ${b} và đặt ${k} vào bucket [${b}].`,
        snapshot: {
          kind: "array",
          label: `Bảng băm ${m} buckets (hàng [0..${m - 1}])`,
          matrix: toMatrix(b, k, collision ? "swapping" : "found"),
          pointers: [{ name: "P", target: `${b},${buckets[b].length - 1}` }],
        },
      });
    }
    return rec.build();
  }

  // Nạp trước toàn bộ khóa cho chế độ search / remove
  for (const k of keys) {
    buckets[hashFn(k)].push(k);
  }

  const b = hashFn(targetKey);
  rec.pushStep({
    iterationLabel: `Tính h(${targetKey}) = ${targetKey} % ${m} = ${b}`,
    lineNumber: 1,
    variables: { key: targetKey, m, bucket: b },
    callStack: [{ funcName: mode === "search" ? "searchKey" : "removeKey", args: `key=${targetKey}` }],
    description: `Nhảy thẳng tới bucket [${b}] nhờ hàm băm h(${targetKey}) = ${b}.`,
    snapshot: {
      kind: "array",
      label: `Kiểm tra bucket [${b}]`,
      matrix: toMatrix(b),
      pointers: [{ name: "P", target: `${b},0` }],
    },
  });

  const idxInBucket = buckets[b].indexOf(targetKey);
  if (idxInBucket === -1) {
    rec.pushStep({
      iterationLabel: `Không thấy ${targetKey} trong bucket [${b}]`,
      lineNumber: mode === "search" ? 3 : 4,
      variables: { key: targetKey, bucket: b, found: false },
      callStack: [{ funcName: mode === "search" ? "searchKey" : "removeKey", args: `key=${targetKey}`, returnVal: "false" }],
      stdout: `Khong tim thay ${targetKey} tai bucket[${b}]`,
      description: `Duyệt hết danh sách của bucket [${b}] nhưng không có ${targetKey}.`,
      snapshot: {
        kind: "array",
        label: `Không tìm thấy ${targetKey}`,
        matrix: toMatrix(b),
      },
    });
    return rec.build();
  }

  if (mode === "search") {
    rec.pushStep({
      iterationLabel: `Tìm thấy ${targetKey} tại bucket[${b}][${idxInBucket}]`,
      lineNumber: 3,
      variables: { key: targetKey, bucket: b, offset: idxInBucket, found: true },
      callStack: [{ funcName: "searchKey", args: `key=${targetKey}`, returnVal: "true" }],
      stdout: `Tim thay ${targetKey} tai bucket[${b}]`,
      description: `Khớp khóa ${targetKey} ngay trong bucket [${b}] ở vị trí thứ ${idxInBucket}.`,
      snapshot: {
        kind: "array",
        label: `Tìm thấy ${targetKey} tại [${b}][${idxInBucket}]`,
        matrix: toMatrix(b, targetKey, "found"),
        pointers: [{ name: "P", target: `${b},${idxInBucket}` }],
      },
    });
  } else {
    rec.pushStep({
      iterationLabel: `Đánh dấu xóa ${targetKey} tại bucket[${b}][${idxInBucket}]`,
      lineNumber: 4,
      variables: { key: targetKey, bucket: b },
      callStack: [{ funcName: "removeKey", args: `key=${targetKey}` }],
      description: `Tìm thấy ${targetKey} trong bucket [${b}], chuẩn bị gỡ nút khỏi danh sách móc nối.`,
      snapshot: {
        kind: "array",
        label: `Chuẩn bị xóa ${targetKey}`,
        matrix: toMatrix(b, targetKey, "removed"),
        pointers: [{ name: "P", target: `${b},${idxInBucket}` }],
      },
    });

    buckets[b].splice(idxInBucket, 1);
    rec.pushStep({
      iterationLabel: `Đã xóa ${targetKey} khỏi bucket [${b}]`,
      lineNumber: 4,
      variables: { deleted: targetKey, bucket: b, newLen: buckets[b].length },
      callStack: [{ funcName: "removeKey", args: `key=${targetKey}` }],
      stdout: `Da xoa ${targetKey} khoi bucket[${b}]`,
      description: `Đã loại bỏ ${targetKey} khỏi bucket [${b}] và cập nhật liên kết.`,
      snapshot: {
        kind: "array",
        label: `Sau khi xóa ${targetKey}`,
        matrix: toMatrix(b),
      },
    });
  }

  return rec.build();
}

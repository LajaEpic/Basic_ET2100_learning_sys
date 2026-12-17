import type { CallFrame, ExecutionTrace, VisualNodeState } from "../types";
import { buildArrayCells, createTraceRecorder, parseNumberList } from "./helpers";

/* -------------------------------------------------------------------------- */
/*  CHƯƠNG 5.1: Selection Sort, Bubble Sort, Insertion Sort                   */
/* -------------------------------------------------------------------------- */

export function generateSelectionSortTrace(rawInput: string): ExecutionTrace {
  const arr = parseNumberList(rawInput, [3, 2, 5, 4, 1, 7, 6], { maxLen: 10 });
  const n = arr.length;
  const codeLines = [
    "for (int i = 0; i < n - 1; i++) {",
    "    int minIdx = i;",
    "    for (int j = i + 1; j < n; j++)",
    "        if (a[j] < a[minIdx]) minIdx = j;",
    "    if (minIdx != i) swap(a[i], a[minIdx]);",
    "}",
  ];
  const rec = createTraceRecorder(
    "Selection Sort (Sắp xếp chọn) — O(n²)",
    "array",
    codeLines
  );

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      const states: Record<number, VisualNodeState> = {};
      for (let k = 0; k < i; k++) states[k] = "visited";
      states[minIdx] = "active";
      states[j] = "comparing";

      rec.pushStep({
        iterationLabel: `i = ${i}, j = ${j}: So sánh a[${j}]=${arr[j]} < a[minIdx]=${arr[minIdx]}?`,
        lineNumber: 4,
        variables: { n, i, j, minIdx, "a[minIdx]": arr[minIdx], "a[j]": arr[j] },
        callStack: [{ funcName: "selectionSort", args: `a, n=${n}` }],
        description: `Tìm phần tử nhỏ nhất đoạn [${i}..${n - 1}]: so sánh a[${j}] = ${arr[j]} với ứng viên min a[${minIdx}] = ${arr[minIdx]}.`,
        snapshot: {
          kind: "array",
          label: `Đoạn chưa sắp [${i}..${n - 1}]`,
          items: buildArrayCells(arr, states),
          activeRange: [i, n - 1],
          pointers: [
            { name: "i", target: i },
            { name: "P", target: minIdx },
            { name: "j", target: j },
          ],
        },
      });

      if (arr[j] < arr[minIdx]) {
        minIdx = j;
      }
    }

    if (minIdx !== i) {
      const swapStates: Record<number, VisualNodeState> = {};
      for (let k = 0; k < i; k++) swapStates[k] = "visited";
      swapStates[i] = "swapping";
      swapStates[minIdx] = "swapping";

      rec.pushStep({
        iterationLabel: `Hoán đổi a[${i}] (${arr[i]}) ↔ a[${minIdx}] (${arr[minIdx]})`,
        lineNumber: 5,
        variables: { i, minIdx, "a[i]": arr[i], "a[minIdx]": arr[minIdx] },
        callStack: [{ funcName: "selectionSort", args: `a, n=${n}` }],
        description: `Đưa phần tử nhỏ nhất đoạn [${i}..${n - 1}] là ${arr[minIdx]} về đầu đoạn tại chỉ số ${i}.`,
        snapshot: {
          kind: "array",
          label: `Hoán đổi [${i}] ↔ [${minIdx}]`,
          items: buildArrayCells(arr, swapStates),
          swapPair: [i, minIdx],
          pointers: [
            { name: "i", target: i },
            { name: "P", target: minIdx },
          ],
        },
      });

      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
    }
  }

  const done: Record<number, VisualNodeState> = {};
  for (let k = 0; k < n; k++) done[k] = "found";
  rec.pushStep({
    iterationLabel: "Hoàn tất Selection Sort",
    lineNumber: 6,
    variables: { n },
    callStack: [{ funcName: "selectionSort", args: `a, n=${n}` }],
    stdout: `Ket qua: [${arr.join(", ")}]`,
    description: `Mảng đã sắp xếp tăng dần: [${arr.join(", ")}].`,
    snapshot: {
      kind: "array",
      label: "Mảng đã sắp xếp tăng dần",
      items: buildArrayCells(arr, done),
    },
  });

  return rec.build();
}

export function generateBubbleSortTrace(rawInput: string): ExecutionTrace {
  const arr = parseNumberList(rawInput, [3, 2, 5, 4, 1, 7, 6], { maxLen: 9 });
  const n = arr.length;
  const codeLines = [
    "for (int i = 0; i < n - 1; i++) {",
    "    bool swapped = false;",
    "    for (int j = 0; j < n - 1 - i; j++) {",
    "        if (a[j] > a[j + 1]) { swap(a[j], a[j + 1]); swapped = true; }",
    "    }",
    "    if (!swapped) break;",
    "}",
  ];
  const rec = createTraceRecorder(
    "Bubble Sort (Sắp xếp nổi bọt) — O(n²)",
    "array",
    codeLines
  );

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      const states: Record<number, VisualNodeState> = {};
      for (let k = n - i; k < n; k++) states[k] = "visited";
      states[j] = "comparing";
      states[j + 1] = "comparing";

      rec.pushStep({
        iterationLabel: `i=${i}, j=${j}: So sánh a[${j}]=${arr[j]} > a[${j + 1}]=${arr[j + 1]}?`,
        lineNumber: 4,
        variables: { i, j, "a[j]": arr[j], "a[j+1]": arr[j + 1], swapped },
        callStack: [{ funcName: "bubbleSort", args: `a, n=${n}` }],
        description: `So sánh cặp liền kề (${arr[j]}, ${arr[j + 1]}).`,
        snapshot: {
          kind: "array",
          label: `Lượt i = ${i} · Biên chưa sắp [0..${n - 1 - i}]`,
          items: buildArrayCells(arr, states),
          activeRange: [0, n - 1 - i],
          pointers: [
            { name: "j", target: j },
            { name: "P", target: j + 1 },
          ],
        },
      });

      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
        const swapStates: Record<number, VisualNodeState> = {};
        for (let k = n - i; k < n; k++) swapStates[k] = "visited";
        swapStates[j] = "swapping";
        swapStates[j + 1] = "swapping";

        rec.pushStep({
          iterationLabel: `Hoán đổi a[${j}] ↔ a[${j + 1}]`,
          lineNumber: 4,
          variables: { i, j, swapped: true },
          callStack: [{ funcName: "bubbleSort", args: `a, n=${n}` }],
          description: `Nghịch thế! Đổi chỗ ${arr[j + 1]} và ${arr[j]} để đẩy phần tử lớn về cuối.`,
          snapshot: {
            kind: "array",
            label: `Đã hoán đổi [${j}] ↔ [${j + 1}]`,
            items: buildArrayCells(arr, swapStates),
            swapPair: [j, j + 1],
            pointers: [{ name: "j", target: j + 1 }],
          },
        });
      }
    }

    if (!swapped) {
      rec.pushStep({
        iterationLabel: `swapped == false → Dừng sớm tại lượt i = ${i}`,
        lineNumber: 6,
        variables: { i, swapped: false },
        callStack: [{ funcName: "bubbleSort", args: `a, n=${n}` }],
        description: `Không có hoán đổi nào ở lượt i = ${i}: mảng đã hoàn toàn có thứ tự!`,
        snapshot: {
          kind: "array",
          label: "Dừng sớm (Early Exit)",
          items: buildArrayCells(
            arr,
            Object.fromEntries(arr.map((_, idx) => [idx, "found"]))
          ),
        },
      });
      return rec.build();
    }
  }

  rec.pushStep({
    iterationLabel: "Hoàn tất Bubble Sort",
    lineNumber: 7,
    variables: { n },
    callStack: [{ funcName: "bubbleSort", args: `a, n=${n}` }],
    stdout: `Ket qua: [${arr.join(", ")}]`,
    description: `Hoàn tất sắp xếp nổi bọt: [${arr.join(", ")}].`,
    snapshot: {
      kind: "array",
      label: "Mảng đã sắp xếp",
      items: buildArrayCells(
        arr,
        Object.fromEntries(arr.map((_, idx) => [idx, "found"]))
      ),
    },
  });

  return rec.build();
}

export function generateInsertionSortTrace(rawInput: string): ExecutionTrace {
  const arr = parseNumberList(rawInput, [3, 2, 5, 4, 1, 7, 6], { maxLen: 10 });
  const n = arr.length;
  const codeLines = [
    "for (int i = 1; i < n; i++) {",
    "    int key = a[i], j = i - 1;",
    "    while (j >= 0 && a[j] > key) {",
    "        a[j + 1] = a[j]; j--;",
    "    }",
    "    a[j + 1] = key;",
    "}",
  ];
  const rec = createTraceRecorder(
    "Insertion Sort (Sắp xếp chèn) — O(n²)",
    "array",
    codeLines
  );

  for (let i = 1; i < n; i++) {
    const key = arr[i];
    let j = i - 1;

    const pickStates: Record<number, VisualNodeState> = {};
    for (let k = 0; k < i; k++) pickStates[k] = "visited";
    pickStates[i] = "active";

    rec.pushStep({
      iterationLabel: `i = ${i}: Chọn key = a[${i}] = ${key}`,
      lineNumber: 2,
      variables: { i, key, j },
      callStack: [{ funcName: "insertionSort", args: `a, n=${n}` }],
      description: `Lấy key = ${key} để chèn vào đúng vị trí trong đoạn đã sắp [0..${i - 1}].`,
      snapshot: {
        kind: "array",
        label: `key = ${key}`,
        items: buildArrayCells(arr, pickStates),
        activeRange: [0, i - 1],
        pointers: [
          { name: "i", target: i },
          { name: "j", target: j },
        ],
      },
    });

    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      const shiftStates: Record<number, VisualNodeState> = {};
      for (let k = 0; k <= i; k++) shiftStates[k] = "visited";
      shiftStates[j] = "swapping";
      shiftStates[j + 1] = "comparing";

      rec.pushStep({
        iterationLabel: `Dịch a[${j}]=${arr[j]} sang a[${j + 1}] (key=${key})`,
        lineNumber: 4,
        variables: { i, key, j, "a[j]": arr[j] },
        callStack: [{ funcName: "insertionSort", args: `a, n=${n}` }],
        description: `Vì a[${j}] = ${arr[j]} > key (${key}) → dịch a[${j}] sang phải 1 ô.`,
        snapshot: {
          kind: "array",
          label: `Đang chèn key = ${key}`,
          items: buildArrayCells(arr, shiftStates),
          swapPair: [j, j + 1],
          pointers: [{ name: "j", target: j }],
        },
      });
      j--;
    }

    arr[j + 1] = key;
    const insStates: Record<number, VisualNodeState> = {};
    for (let k = 0; k <= i; k++) insStates[k] = "visited";
    insStates[j + 1] = "found";

    rec.pushStep({
      iterationLabel: `Đặt key = ${key} vào a[${j + 1}]`,
      lineNumber: 6,
      variables: { i, key, insertedAt: j + 1 },
      callStack: [{ funcName: "insertionSort", args: `a, n=${n}` }],
      description: `Chèn key = ${key} vào vị trí [${j + 1}]. Đoạn [0..${i}] đã có thứ tự.`,
      snapshot: {
        kind: "array",
        label: `Đoạn [0..${i}] đã sắp xếp`,
        items: buildArrayCells(arr, insStates),
        activeRange: [0, i],
        pointers: [{ name: "P", target: j + 1 }],
      },
    });
  }

  return rec.build();
}

/* -------------------------------------------------------------------------- */
/*  CHƯƠNG 5.2: QuickSort, MergeSort, HeapSort                                */
/* -------------------------------------------------------------------------- */

export function generateQuickSortTrace(rawInput: string): ExecutionTrace {
  const arr = parseNumberList(rawInput, [8, 4, 7, 1, 3, 5, 9, 2], { maxLen: 10 });
  const codeLines = [
    "int partition(int a[], int low, int high) {",
    "    int pivot = a[high], i = low - 1;",
    "    for (int j = low; j < high; j++)",
    "        if (a[j] < pivot) swap(a[++i], a[j]);",
    "    swap(a[i + 1], a[high]); return i + 1;",
    "}",
  ];
  const rec = createTraceRecorder(
    "QuickSort (Phân hoạch Lomuto) — O(n log n)",
    "array",
    codeLines
  );

  const stack: CallFrame[] = [];
  const fixedPivot = new Set<number>();

  const makeStates = (extra: Record<number, VisualNodeState> = {}) => {
    const map: Record<number, VisualNodeState> = {};
    for (const idx of fixedPivot) map[idx] = "found";
    return { ...map, ...extra };
  };

  const quickSort = (low: number, high: number) => {
    if (low >= high || rec.isTruncated) {
      if (low === high) fixedPivot.add(low);
      return;
    }

    stack.push({ funcName: "quickSort", args: `low=${low}, high=${high}` });
    const pivot = arr[high];
    let i = low - 1;

    rec.pushStep({
      iterationLabel: `quickSort(${low}, ${high}): pivot = a[${high}] = ${pivot}`,
      lineNumber: 2,
      variables: { low, high, pivot, i },
      callStack: stack,
      description: `Chọn chốt pivot = a[${high}] = ${pivot} để phân hoạch đoạn [${low}..${high}].`,
      snapshot: {
        kind: "array",
        label: `Phân hoạch [${low}..${high}] · pivot = ${pivot}`,
        items: buildArrayCells(arr, makeStates({ [high]: "active" })),
        activeRange: [low, high],
        pointers: [{ name: "P", target: high }],
      },
    });

    for (let j = low; j < high; j++) {
      if (rec.isTruncated) break;
      if (arr[j] < pivot) {
        i++;
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          rec.pushStep({
            iterationLabel: `a[${j}] < ${pivot} → hoán đổi [${i}] ↔ [${j}]`,
            lineNumber: 4,
            variables: { low, high, pivot, i, j },
            callStack: stack,
            description: `Đưa phần tử nhỏ hơn chốt sang vùng bên trái: hoán đổi a[${i}] và a[${j}].`,
            snapshot: {
              kind: "array",
              label: `pivot = ${pivot}`,
              items: buildArrayCells(
                arr,
                makeStates({ [i]: "swapping", [j]: "swapping", [high]: "active" })
              ),
              activeRange: [low, high],
              swapPair: [i, j],
              pointers: [
                { name: "i", target: i },
                { name: "j", target: j },
                { name: "P", target: high },
              ],
            },
          });
        }
      }
    }

    const pi = i + 1;
    if (pi !== high) {
      [arr[pi], arr[high]] = [arr[high], arr[pi]];
    }
    fixedPivot.add(pi);

    rec.pushStep({
      iterationLabel: `Đặt pivot ${pivot} vào đúng vị trí [${pi}]`,
      lineNumber: 5,
      variables: { low, high, pi, pivot },
      callStack: stack,
      description: `Đưa pivot = ${pivot} về chỉ số ${pi}. Bên trái ≤ ${pivot}, bên phải > ${pivot}.`,
      snapshot: {
        kind: "array",
        label: `Chốt ${pivot} cố định tại [${pi}]`,
        items: buildArrayCells(arr, makeStates({ [pi]: "found" })),
        activeRange: [low, high],
        pointers: [{ name: "P", target: pi }],
      },
    });

    quickSort(low, pi - 1);
    quickSort(pi + 1, high);
    stack.pop();
  };

  quickSort(0, arr.length - 1);
  rec.pushStep({
    iterationLabel: "Hoàn tất QuickSort",
    lineNumber: 6,
    variables: { n: arr.length },
    callStack: [],
    stdout: `Ket qua: [${arr.join(", ")}]`,
    description: `Mảng đã sắp xếp hoàn chỉnh bằng QuickSort: [${arr.join(", ")}].`,
    snapshot: {
      kind: "array",
      label: "Mảng đã sắp xếp (QuickSort)",
      items: buildArrayCells(
        arr,
        Object.fromEntries(arr.map((_, idx) => [idx, "found"]))
      ),
    },
  });

  return rec.build();
}

export function generateMergeSortTrace(rawInput: string): ExecutionTrace {
  const arr = parseNumberList(rawInput, [8, 4, 7, 1, 3, 5, 9, 2], { maxLen: 10 });
  const codeLines = [
    "void mergeSort(int a[], int l, int r) {",
    "    if (l >= r) return;",
    "    int m = (l + r) / 2;",
    "    mergeSort(a, l, m); mergeSort(a, m + 1, r);",
    "    merge(a, l, m, r); // Trộn 2 nửa vào mảng phụ",
    "}",
  ];
  const rec = createTraceRecorder(
    "MergeSort (Sắp xếp trộn — Chia để trị) — O(n log n)",
    "array",
    codeLines
  );
  const stack: CallFrame[] = [];

  const mergeSort = (l: number, r: number) => {
    if (l >= r || rec.isTruncated) return;
    const m = Math.floor((l + r) / 2);
    stack.push({ funcName: "mergeSort", args: `l=${l}, r=${r}` });

    rec.pushStep({
      iterationLabel: `Chia [${l}..${r}] tại mid = ${m}`,
      lineNumber: 3,
      variables: { l, r, mid: m },
      callStack: stack,
      description: `Chia đôi đoạn [${l}..${r}] thành [${l}..${m}] và [${m + 1}..${r}].`,
      snapshot: {
        kind: "array",
        label: `Chia đoạn [${l}..${r}] (mid = ${m})`,
        items: buildArrayCells(arr, { [m]: "active" }),
        activeRange: [l, r],
        pointers: [{ name: "mid", target: m }],
      },
    });

    mergeSort(l, m);
    mergeSort(m + 1, r);

    // Trộn 2 nửa
    const leftPart = arr.slice(l, m + 1);
    const rightPart = arr.slice(m + 1, r + 1);
    let i = 0;
    let j = 0;
    let k = l;
    while (i < leftPart.length && j < rightPart.length) {
      if (leftPart[i] <= rightPart[j]) {
        arr[k++] = leftPart[i++];
      } else {
        arr[k++] = rightPart[j++];
      }
    }
    while (i < leftPart.length) arr[k++] = leftPart[i++];
    while (j < rightPart.length) arr[k++] = rightPart[j++];

    const mergedStates: Record<number, VisualNodeState> = {};
    for (let p = l; p <= r; p++) mergedStates[p] = "found";

    rec.pushStep({
      iterationLabel: `Trộn [${l}..${m}] + [${m + 1}..${r}] → [${arr.slice(l, r + 1).join(",")}]`,
      lineNumber: 5,
      variables: { l, m, r },
      callStack: stack,
      description: `Trộn hai nửa đã có thứ tự thành đoạn tăng dần [${l}..${r}].`,
      snapshot: {
        kind: "array",
        label: `Sau khi trộn [${l}..${r}]`,
        items: buildArrayCells(arr, mergedStates),
        activeRange: [l, r],
      },
    });

    stack.pop();
  };

  mergeSort(0, arr.length - 1);
  return rec.build();
}

export function generateHeapSortTrace(rawInput: string): ExecutionTrace {
  const arr = parseNumberList(rawInput, [8, 4, 7, 1, 3, 5, 9, 2], { maxLen: 10 });
  const n = arr.length;
  const codeLines = [
    "// 1. Xây dựng Max-Heap từ i = n/2 - 1 xuống 0",
    "for (int i = n / 2 - 1; i >= 0; i--) heapify(a, n, i);",
    "// 2. Đưa phần tử max ở gốc a[0] về cuối mảng",
    "for (int i = n - 1; i > 0; i--) {",
    "    swap(a[0], a[i]); heapify(a, i, 0);",
    "}",
  ];
  const rec = createTraceRecorder(
    "HeapSort (Sắp xếp vun đống Max-Heap) — O(n log n)",
    "array",
    codeLines
  );

  const heapify = (size: number, rootIdx: number, sortedFrom: number) => {
    let largest = rootIdx;
    const l = 2 * rootIdx + 1;
    const r = 2 * rootIdx + 2;
    if (l < size && arr[l] > arr[largest]) largest = l;
    if (r < size && arr[r] > arr[largest]) largest = r;

    if (largest !== rootIdx) {
      [arr[rootIdx], arr[largest]] = [arr[largest], arr[rootIdx]];
      const st: Record<number, VisualNodeState> = {};
      for (let k = sortedFrom; k < n; k++) st[k] = "visited";
      st[rootIdx] = "swapping";
      st[largest] = "swapping";

      rec.pushStep({
        iterationLabel: `Heapify(size=${size}, i=${rootIdx}): đổi [${rootIdx}] ↔ [${largest}]`,
        lineNumber: 2,
        variables: { size, rootIdx, largest, "a[root]": arr[rootIdx] },
        callStack: [{ funcName: "heapify", args: `n=${size}, i=${rootIdx}` }],
        description: `Vun đống Max-Heap: đẩy nút lớn hơn ${arr[rootIdx]} lên làm cha tại [${rootIdx}].`,
        snapshot: {
          kind: "array",
          label: `Max-Heap kích thước ${size}`,
          items: buildArrayCells(arr, st),
          activeRange: [0, size - 1],
          swapPair: [rootIdx, largest],
        },
      });
      heapify(size, largest, sortedFrom);
    }
  };

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    heapify(n, i, n);
  }

  for (let i = n - 1; i > 0; i--) {
    [arr[0], arr[i]] = [arr[i], arr[0]];
    const st: Record<number, VisualNodeState> = {};
    for (let k = i; k < n; k++) st[k] = "found";
    st[0] = "swapping";
    st[i] = "found";

    rec.pushStep({
      iterationLabel: `Đưa max a[0]=${arr[i]} về cuối [${i}]`,
      lineNumber: 5,
      variables: { heapSize: i, maxVal: arr[i] },
      callStack: [{ funcName: "heapSort", args: `a, n=${n}` }],
      description: `Hoán đổi gốc Max-Heap a[0] với phần tử cuối heap a[${i}], cố định ${arr[i]} ở cuối.`,
      snapshot: {
        kind: "array",
        label: `Đã cố định [${i}..${n - 1}]`,
        items: buildArrayCells(arr, st),
        activeRange: [0, i - 1],
        swapPair: [0, i],
      },
    });
    heapify(i, 0, i);
  }

  return rec.build();
}

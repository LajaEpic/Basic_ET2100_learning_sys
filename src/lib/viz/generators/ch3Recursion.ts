import type {
  CallFrame,
  ExecutionTrace,
  RecursionNode,
  VisualNodeState,
} from "../types";
import {
  clampNumber,
  createTraceRecorder,
  parseIntParam,
  parseNumberList,
} from "./helpers";

/* -------------------------------------------------------------------------- */
/*  CHƯƠNG 3.1: Đệ quy cơ bản, Call Stack & Khử đệ quy                        */
/* -------------------------------------------------------------------------- */

export function generateFactorialRecursionTrace(rawInput: string): ExecutionTrace {
  const nums = parseNumberList(rawInput, [4]);
  const n = clampNumber(nums[0] ?? 4, 1, 6);

  const codeLines = [
    "int fact(int n) {",
    "    if (n <= 1) return 1;",
    "    return n * fact(n - 1);",
    "}",
  ];
  const rec = createTraceRecorder(
    `Đệ quy tính ${n}! — Pha Gọi xuống & Pha Trả về`,
    "recursion_tree",
    codeLines
  );

  const nodes: RecursionNode[] = [];
  const stack: CallFrame[] = [];

  const cloneNodes = (activeId: string): RecursionNode[] =>
    nodes.map((nd) => ({ ...nd, state: nd.id === activeId ? "active" : nd.state }));

  // Pha đi xuống
  for (let k = n; k >= 1; k--) {
    const id = `f_${k}`;
    const parentId = k === n ? null : `f_${k + 1}`;
    nodes.push({
      id,
      parentId,
      label: `fact(${k})`,
      edgeLabel: parentId ? `n-1=${k}` : undefined,
      state: "active",
    });
    stack.push({ funcName: "fact", args: `n=${k}` });

    rec.pushStep({
      iterationLabel: `Pha gọi: Push frame fact(${k})`,
      lineNumber: k === 1 ? 2 : 3,
      variables: { n: k, depth: stack.length },
      callStack: stack,
      description:
        k <= 1
          ? `Chạm neo đệ quy n = ${k} ≤ 1: chuẩn bị trả về 1.`
          : `Gọi đệ quy fact(${k - 1}) và đẩy khung hàm fact(${k}) vào Call Stack.`,
      snapshot: {
        kind: "recursion_tree",
        label: `Cây lời gọi fact(${n})`,
        activeNodeId: id,
        nodes: cloneNodes(id),
      },
    });
  }

  // Pha trả về ngược
  let res = 1;
  for (let k = 1; k <= n; k++) {
    if (k > 1) res *= k;
    const id = `f_${k}`;
    const nodeRef = nodes.find((nd) => nd.id === id);
    if (nodeRef) {
      nodeRef.returnValue = String(res);
      nodeRef.state = "found";
    }
    const topFrame = stack[stack.length - 1];
    if (topFrame) topFrame.returnVal = String(res);

    rec.pushStep({
      iterationLabel: `Pha trả về: fact(${k}) = ${res}`,
      lineNumber: k === 1 ? 2 : 3,
      variables: { n: k, returnVal: res },
      callStack: stack,
      stdout: k === n ? `${n}! = ${res}` : undefined,
      description:
        k === 1
          ? `Neo fact(1) trả về 1 và bắt đầu rút khung hàm khỏi Call Stack.`
          : `Nhận kết quả từ fact(${k - 1}) = ${res / k}, tính ${k} × ${res / k} = ${res} rồi trả về.`,
      snapshot: {
        kind: "recursion_tree",
        label: `Pha quay lui tính tích (${k}! = ${res})`,
        activeNodeId: id,
        nodes: nodes.map((nd) => ({ ...nd })),
      },
    });

    stack.pop();
  }

  return rec.build();
}

export function generateFactorialStackElimTrace(rawInput: string): ExecutionTrace {
  const nums = parseNumberList(rawInput, [5]);
  const n = clampNumber(nums[0] ?? 5, 1, 7);

  const codeLines = [
    "Stack S; int k = n;",
    "while (k > 1) { Push(S, k); k--; } // Pha 1: Đẩy vào Stack",
    "int res = 1;",
    "while (!isEmpty(S)) { res *= Pop(S); } // Pha 2: Nhân ngược",
  ];
  const rec = createTraceRecorder(
    `Khử đệ quy ${n}! bằng Ngăn xếp (Stack)`,
    "stack_queue",
    codeLines
  );

  const items: Array<{ id: string; value: number; state?: VisualNodeState }> = [];

  for (let k = n; k >= 2; k--) {
    items.push({ id: `st-${k}`, value: k });
    rec.pushStep({
      iterationLabel: `Pha 1: Push(${k}) vào Stack`,
      lineNumber: 2,
      variables: { n, k, top: items.length - 1 },
      callStack: [{ funcName: "factWithStack", args: `n=${n}` }],
      description: `Lưu giá trị trung gian k = ${k} vào ngăn xếp S thay cho lời gọi đệ quy.`,
      snapshot: {
        kind: "stack_queue",
        variant: "stack",
        lastAction: "push",
        capacity: n,
        items: items.map((it, idx) => ({
          ...it,
          state: (idx === items.length - 1 ? "active" : "default") as VisualNodeState,
        })),
        pointers: [{ name: "S", target: items.length - 1 }],
      },
    });
  }

  let res = 1;
  let stack = [...items];
  while (stack.length > 0) {
    const popped = stack[stack.length - 1];
    const prevRes = res;
    res *= popped.value;
    stack = stack.slice(0, -1);

    rec.pushStep({
      iterationLabel: `Pha 2: Pop(${popped.value}) → res = ${prevRes} × ${popped.value} = ${res}`,
      lineNumber: 4,
      variables: { popped: popped.value, res, remain: stack.length },
      callStack: [{ funcName: "factWithStack", args: `n=${n}` }],
      stdout: stack.length === 0 ? `${n}! = ${res}` : undefined,
      description: `Rút ${popped.value} từ đỉnh Stack và nhân dồn vào res = ${res}.`,
      snapshot: {
        kind: "stack_queue",
        variant: "stack",
        lastAction: "pop",
        capacity: n,
        items: stack.map((it, idx) => ({
          ...it,
          state: (idx === stack.length - 1 ? "found" : "default") as VisualNodeState,
        })),
        pointers: [{ name: "S", target: stack.length - 1 }],
      },
    });
  }

  return rec.build();
}

export function generateFibonacciRecursionTrace(rawInput: string): ExecutionTrace {
  const nums = parseNumberList(rawInput, [4]);
  const n = clampNumber(nums[0] ?? 4, 2, 5);

  const codeLines = [
    "int fib(int n) {",
    "    if (n <= 1) return n;",
    "    return fib(n - 1) + fib(n - 2);",
    "}",
  ];
  const rec = createTraceRecorder(
    `Cây đệ quy nhị phân Fibonacci fib(${n})`,
    "recursion_tree",
    codeLines
  );

  const nodes: RecursionNode[] = [];
  const stack: CallFrame[] = [];
  let uid = 0;

  const solve = (k: number, parentId: string | null, edgeLabel?: string): number => {
    const id = `fib_${++uid}`;
    const node: RecursionNode = {
      id,
      parentId,
      label: `fib(${k})`,
      edgeLabel,
      state: "active",
    };
    nodes.push(node);
    stack.push({ funcName: "fib", args: `n=${k}` });

    rec.pushStep({
      iterationLabel: `Gọi fib(${k})`,
      lineNumber: k <= 1 ? 2 : 3,
      variables: { n: k, stackDepth: stack.length },
      callStack: stack,
      description:
        k <= 1
          ? `Neo đệ quy fib(${k}) = ${k}.`
          : `Mở nhánh đệ quy nhị phân cho fib(${k}) = fib(${k - 1}) + fib(${k - 2}).`,
      snapshot: {
        kind: "recursion_tree",
        label: `Cây đệ quy nhị phân fib(${n})`,
        activeNodeId: id,
        nodes: nodes.map((nd) => ({
          ...nd,
          state: nd.id === id ? "active" : nd.state,
        })),
      },
    });

    let val: number;
    if (k <= 1) {
      val = k;
    } else {
      const a = solve(k - 1, id, `n-1`);
      const b = solve(k - 2, id, `n-2`);
      val = a + b;
    }

    node.returnValue = String(val);
    node.state = "found";
    const top = stack[stack.length - 1];
    if (top) top.returnVal = String(val);

    rec.pushStep({
      iterationLabel: `fib(${k}) trả về ${val}`,
      lineNumber: k <= 1 ? 2 : 3,
      variables: { n: k, returnVal: val },
      callStack: stack,
      stdout: parentId === null ? `fib(${n}) = ${val}` : undefined,
      description: `Hoàn tất nhánh fib(${k}), trả về giá trị ${val}.`,
      snapshot: {
        kind: "recursion_tree",
        label: `Cây đệ quy fib(${n})`,
        activeNodeId: id,
        nodes: nodes.map((nd) => ({ ...nd })),
      },
    });

    stack.pop();
    return val;
  };

  solve(n, null);
  return rec.build();
}

export function generateGcdRecursionTrace(
  rawInput: string,
  bRaw?: string
): ExecutionTrace {
  const nums = parseNumberList(rawInput, [48, 18]);
  const a0 = clampNumber(Math.abs(nums[0] ?? 48), 1, 999);
  const b0 = clampNumber(
    Math.abs(parseIntParam(bRaw, nums[1] ?? 18)),
    0,
    999
  );

  const codeLines = [
    "int gcd(int a, int b) {",
    "    if (b == 0) return a;",
    "    return gcd(b, a % b); // Đệ quy đuôi",
    "}",
  ];
  const rec = createTraceRecorder(
    `Đệ quy đuôi Euclid: gcd(${a0}, ${b0})`,
    "recursion_tree",
    codeLines
  );

  const nodes: RecursionNode[] = [];
  const stack: CallFrame[] = [];
  let a = a0;
  let b = b0;
  let prevId: string | null = null;
  let stepCount = 0;

  while (true) {
    stepCount++;
    const id = `g_${stepCount}`;
    const node: RecursionNode = {
      id,
      parentId: prevId,
      label: `gcd(${a}, ${b})`,
      edgeLabel: prevId ? `a%b` : undefined,
      state: b === 0 ? "found" : "active",
    };
    nodes.push(node);
    stack.push({ funcName: "gcd", args: `${a}, ${b}` });

    rec.pushStep({
      iterationLabel: `gcd(${a}, ${b})`,
      lineNumber: b === 0 ? 2 : 3,
      variables: { a, b, mod: b === 0 ? 0 : a % b },
      callStack: stack,
      stdout: b === 0 ? `USCLN(${a0}, ${b0}) = ${a}` : undefined,
      description:
        b === 0
          ? `Vì b == 0 nên kết quả USCLN là a = ${a}.`
          : `Tính a % b = ${a} % ${b} = ${a % b}, tiếp tục gọi đuôi gcd(${b}, ${a % b}).`,
      snapshot: {
        kind: "recursion_tree",
        label: `Chuỗi gọi đệ quy đuôi gcd(${a0}, ${b0})`,
        activeNodeId: id,
        nodes: nodes.map((nd) => ({ ...nd })),
      },
    });

    if (b === 0 || stepCount >= 12) {
      for (let i = nodes.length - 1; i >= 0; i--) {
        nodes[i].returnValue = String(a);
        nodes[i].state = "found";
      }
      break;
    }

    const nextB = a % b;
    a = b;
    b = nextB;
    prevId = id;
  }

  return rec.build();
}

/* -------------------------------------------------------------------------- */
/*  CHƯƠNG 3.2: Tháp Hà Nội & Giải thuật Quay lui (Backtracking)              */
/* -------------------------------------------------------------------------- */

export function generateHanoiTrace(rawInput: string): ExecutionTrace {
  const nums = parseNumberList(rawInput, [3]);
  const n = clampNumber(nums[0] ?? 3, 1, 3);

  const codeLines = [
    "void Hanoi(int n, char A, char B, char C) {",
    "    if (n == 1) { move(A, C); return; }",
    "    Hanoi(n - 1, A, C, B);",
    "    move(A, C);",
    "    Hanoi(n - 1, B, A, C);",
    "}",
  ];
  const rec = createTraceRecorder(
    `Bài toán Tháp Hà Nội (n = ${n} đĩa)`,
    "recursion_tree",
    codeLines
  );

  const nodes: RecursionNode[] = [];
  const stack: CallFrame[] = [];
  const moves: string[] = [];
  let uid = 0;

  const hanoi = (
    k: number,
    from: string,
    aux: string,
    to: string,
    parentId: string | null,
    edgeLabel?: string
  ) => {
    const id = `h_${++uid}`;
    const node: RecursionNode = {
      id,
      parentId,
      label: `H(${k},${from},${aux},${to})`,
      edgeLabel,
      state: "active",
    };
    nodes.push(node);
    stack.push({ funcName: "Hanoi", args: `${k}, '${from}', '${aux}', '${to}'` });

    if (k === 1) {
      const mv = `${from}→${to}`;
      moves.push(mv);
      node.returnValue = mv;
      node.state = "found";
      rec.pushStep({
        iterationLabel: `Đĩa 1: Chuyển ${mv}`,
        lineNumber: 2,
        variables: { n: 1, from, to, totalMoves: moves.length },
        callStack: stack,
        stdout: moves.join(" | "),
        description: `Trường hợp cơ sở n = 1: chuyển trực tiếp đĩa trên cùng từ cọc ${from} sang cọc ${to}.`,
        snapshot: {
          kind: "recursion_tree",
          label: `Cây đệ quy Tháp Hà Nội (n = ${n})`,
          activeNodeId: id,
          nodes: nodes.map((nd) => ({ ...nd })),
          solutions: moves,
        },
      });
      stack.pop();
      return;
    }

    rec.pushStep({
      iterationLabel: `Gọi H(${k}, ${from}, ${aux}, ${to})`,
      lineNumber: 3,
      variables: { n: k, from, aux, to, totalMoves: moves.length },
      callStack: stack,
      stdout: moves.join(" | "),
      description: `Chia bài toán ${k} đĩa: chuyển ${k - 1} đĩa từ ${from} → ${aux}, rồi chuyển đĩa ${k} từ ${from} → ${to}.`,
      snapshot: {
        kind: "recursion_tree",
        label: `Cây đệ quy Tháp Hà Nội (n = ${n})`,
        activeNodeId: id,
        nodes: nodes.map((nd) => ({ ...nd })),
        solutions: moves,
      },
    });

    hanoi(k - 1, from, to, aux, id, `1) n-1`);

    const mv = `${from}→${to}`;
    moves.push(mv);
    rec.pushStep({
      iterationLabel: `Đĩa ${k}: Chuyển ${mv}`,
      lineNumber: 4,
      variables: { disk: k, from, to, totalMoves: moves.length },
      callStack: stack,
      stdout: moves.join(" | "),
      description: `Chuyển đĩa lớn số ${k} từ cọc ${from} sang cọc ${to}.`,
      snapshot: {
        kind: "recursion_tree",
        label: `Cây đệ quy Tháp Hà Nội (n = ${n})`,
        activeNodeId: id,
        nodes: nodes.map((nd) => ({ ...nd })),
        solutions: moves,
      },
    });

    hanoi(k - 1, aux, from, to, id, `2) n-1`);

    node.state = "visited";
    node.returnValue = "ok";
    stack.pop();
  };

  hanoi(n, "A", "B", "C", null);
  return rec.build();
}

export function generateBacktrackBinaryTrace(rawInput: string): ExecutionTrace {
  const nums = parseNumberList(rawInput, [3]);
  const n = clampNumber(nums[0] ?? 3, 2, 3);

  const codeLines = [
    "void Try(int i) {",
    "    for (int v = 0; v <= 1; v++) {",
    "        x[i] = v;",
    "        if (i == n) printSolution();",
    "        else Try(i + 1);",
    "    }",
    "} // Tự động quay lui khi hết vòng lặp",
  ];
  const rec = createTraceRecorder(
    `Quay lui sinh xâu nhị phân độ dài n = ${n}`,
    "recursion_tree",
    codeLines
  );

  const nodes: RecursionNode[] = [
    { id: "root", parentId: null, label: "Try(1)", stateVector: "<>", state: "active" },
  ];
  const stack: CallFrame[] = [{ funcName: "Try", args: "i=1" }];
  const x: number[] = [];
  const solutions: string[] = [];
  let uid = 0;

  rec.pushStep({
    iterationLabel: "Khởi tạo Try(1)",
    lineNumber: 1,
    variables: { n, i: 1 },
    callStack: stack,
    description: `Bắt đầu tìm kiếm quay lui sinh tất cả xâu nhị phân độ dài n = ${n}.`,
    snapshot: {
      kind: "recursion_tree",
      label: `Cây không gian trạng thái nhị phân (n = ${n})`,
      activeNodeId: "root",
      nodes: nodes.map((nd) => ({ ...nd })),
    },
  });

  const backtrack = (i: number, parentId: string) => {
    for (let v = 0; v <= 1; v++) {
      x[i - 1] = v;
      const vec = `<${x.slice(0, i).join(",")}>`;
      const nodeId = `bt_${++uid}`;
      const isSol = i === n;
      const node: RecursionNode = {
        id: nodeId,
        parentId,
        label: isSol ? `Nghiệm` : `Try(${i + 1})`,
        edgeLabel: `x[${i}]=${v}`,
        stateVector: vec,
        state: isSol ? "found" : "active",
      };
      nodes.push(node);

      if (isSol) {
        const solStr = x.slice(0, n).join("");
        solutions.push(solStr);
        rec.pushStep({
          iterationLabel: `i = ${i}: Ghi nhận nghiệm ${solStr}`,
          lineNumber: 4,
          variables: { i, [`x[${i}]`]: v, vector: vec, solutions: solutions.length },
          callStack: stack,
          stdout: solutions.join(", "),
          description: `Đạt độ dài n = ${n}, thu được cấu hình hợp lệ ${solStr}.`,
          snapshot: {
            kind: "recursion_tree",
            label: `Đã tìm được ${solutions.length} nghiệm`,
            activeNodeId: nodeId,
            nodes: nodes.map((nd) => ({ ...nd })),
            solutions: [...solutions],
          },
        });
      } else {
        stack.push({ funcName: "Try", args: `i=${i + 1}` });
        rec.pushStep({
          iterationLabel: `Thử x[${i}] = ${v} → Try(${i + 1})`,
          lineNumber: 5,
          variables: { i, [`x[${i}]`]: v, vector: vec },
          callStack: stack,
          description: `Gán x[${i}] = ${v}, mở rộng xuống mức đệ quy i + 1 = ${i + 1}.`,
          snapshot: {
            kind: "recursion_tree",
            label: `Mở rộng nhánh ${vec}`,
            activeNodeId: nodeId,
            nodes: nodes.map((nd) => ({ ...nd })),
            solutions: [...solutions],
          },
        });

        backtrack(i + 1, nodeId);

        node.isBacktracked = true;
        node.state = "visited";
        stack.pop();
        rec.pushStep({
          iterationLabel: `Quay lui từ Try(${i + 1}) về Try(${i})`,
          lineNumber: 7,
          variables: { i, vector: `<${x.slice(0, i - 1).join(",")}>` },
          callStack: stack,
          description: `Hoàn tất nhánh x[${i}] = ${v}, quay lui về Try(${i}) để thử nhánh tiếp theo.`,
          snapshot: {
            kind: "recursion_tree",
            label: `Quay lui về Try(${i})`,
            activeNodeId: parentId,
            nodes: nodes.map((nd) => ({ ...nd })),
            solutions: [...solutions],
          },
        });
      }
    }
  };

  backtrack(1, "root");
  return rec.build();
}

export function generateBacktrackNQueensTrace(rawInput: string): ExecutionTrace {
  const nums = parseNumberList(rawInput, [4]);
  const n = clampNumber(parseIntParam(String(nums[0] ?? 4), 4), 3, 4);

  const codeLines = [
    "void Try(int row) {",
    "    for (int col = 1; col <= n; col++) {",
    "        if (isSafe(row, col)) {",
    "            x[row] = col;",
    "            if (row == n) saveSolution();",
    "            else Try(row + 1);",
    "        } // Ngược lại: Cắt tỉa & thử cột kế",
    "    }",
    "}",
  ];
  const rec = createTraceRecorder(
    `Quay lui N-Queens (n = ${n}) — Thử, Cắt tỉa & Quay lui`,
    "recursion_tree",
    codeLines
  );

  const nodes: RecursionNode[] = [
    { id: "q_root", parentId: null, label: "Hàng 1", stateVector: "<>", state: "active" },
  ];
  const stack: CallFrame[] = [{ funcName: "Try", args: "row=1" }];
  const x: number[] = [];
  const solutions: string[] = [];
  let uid = 0;

  const isSafe = (row: number, col: number): boolean => {
    for (let r = 0; r < row - 1; r++) {
      const c = x[r];
      if (c === col || Math.abs(c - col) === Math.abs(r + 1 - row)) return false;
    }
    return true;
  };

  const solve = (row: number, parentId: string): boolean => {
    for (let col = 1; col <= n; col++) {
      if (rec.isTruncated) return false;
      const safe = isSafe(row, col);
      const id = `qn_${++uid}`;

      if (!safe) {
        // Chỉ hiển thị cắt tỉa cho 2 hàng đầu để cây gọn, dễ đọc
        if (row <= 2) {
          nodes.push({
            id,
            parentId,
            label: `Cắt (${row},${col})`,
            edgeLabel: `c=${col}`,
            state: "removed",
            isBacktracked: true,
          });
          rec.pushStep({
            iterationLabel: `Hàng ${row}, cột ${col}: Xung đột → Cắt tỉa`,
            lineNumber: 3,
            variables: { row, col, safe: false },
            callStack: stack,
            description: `Đặt hậu tại (${row}, ${col}) bị trùng cột hoặc đường chéo → cắt tỉa nhánh ngay.`,
            snapshot: {
              kind: "recursion_tree",
              label: `Quay lui ${n}-Queens`,
              activeNodeId: id,
              nodes: nodes.map((nd) => ({ ...nd })),
              solutions: [...solutions],
            },
          });
        }
        continue;
      }

      x[row - 1] = col;
      const vec = `<${x.slice(0, row).join(",")}>`;
      const isSol = row === n;
      const node: RecursionNode = {
        id,
        parentId,
        label: isSol ? `Nghiệm` : `Hàng ${row + 1}`,
        edgeLabel: `c=${col}`,
        stateVector: vec,
        state: isSol ? "found" : "active",
      };
      nodes.push(node);

      if (isSol) {
        solutions.push(vec);
        rec.pushStep({
          iterationLabel: `Tìm thấy nghiệm ${n}-Queens: ${vec}`,
          lineNumber: 5,
          variables: { row, col, solution: vec },
          callStack: stack,
          stdout: `Nghiem ${n}-Queens: ${vec}`,
          description: `Đặt đủ ${n} quân hậu hợp lệ tại các cột ${vec}!`,
          snapshot: {
            kind: "recursion_tree",
            label: `Tìm được nghiệm ${vec}`,
            activeNodeId: id,
            nodes: nodes.map((nd) => ({ ...nd })),
            solutions: [...solutions],
          },
        });
        return true; // Dừng ở nghiệm đầu tiên cho trực quan, sắc nét
      }

      stack.push({ funcName: "Try", args: `row=${row + 1}` });
      rec.pushStep({
        iterationLabel: `Đặt hậu (${row}, ${col}) → Try(${row + 1})`,
        lineNumber: 6,
        variables: { row, col, vector: vec },
        callStack: stack,
        description: `Ô (${row}, ${col}) an toàn. Gán x[${row}] = ${col} và đi xuống hàng ${row + 1}.`,
        snapshot: {
          kind: "recursion_tree",
          label: `Đang thử ${vec}`,
          activeNodeId: id,
          nodes: nodes.map((nd) => ({ ...nd })),
          solutions: [...solutions],
        },
      });

      const found = solve(row + 1, id);
      if (found) return true;

      node.isBacktracked = true;
      node.state = "removed";
      stack.pop();
      rec.pushStep({
        iterationLabel: `Quay lui từ hàng ${row + 1} (bỏ (${row}, ${col}))`,
        lineNumber: 8,
        variables: { row, backtrackFromCol: col },
        callStack: stack,
        description: `Nhánh (${row}, ${col}) không dẫn tới nghiệm → quay lui lên hàng ${row} để thử cột khác.`,
        snapshot: {
          kind: "recursion_tree",
          label: `Quay lui về hàng ${row}`,
          activeNodeId: parentId,
          nodes: nodes.map((nd) => ({ ...nd })),
          solutions: [...solutions],
        },
      });
    }
    return false;
  };

  solve(1, "q_root");
  return rec.build();
}

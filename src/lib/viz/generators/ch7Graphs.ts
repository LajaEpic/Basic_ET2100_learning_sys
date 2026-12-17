import type {
  CallFrame,
  ExecutionTrace,
  GraphEdgeData,
  GraphNodeData,
  VisualNodeState,
} from "../types";
import { createTraceRecorder, parseGraphInput } from "./helpers";

const DEFAULT_TRAVERSAL_GRAPH = {
  nodes: [0, 1, 2, 3, 4],
  edges: [
    [0, 1],
    [0, 2],
    [1, 3],
    [2, 3],
    [3, 4],
  ],
};

const DEFAULT_WEIGHTED_GRAPH = {
  nodes: [0, 1, 2, 3, 4],
  edges: [
    [0, 1, 9],
    [0, 2, 14],
    [0, 3, 15],
    [1, 4, 24],
    [2, 4, 18],
  ],
};

function buildAdjList(
  nodes: string[],
  edges: Array<{ from: string; to: string; weight?: number }>,
  directed: boolean
) {
  const adj = new Map<string, Array<{ to: string; weight: number }>>();
  for (const n of nodes) adj.set(n, []);
  for (const e of edges) {
    adj.get(e.from)?.push({ to: e.to, weight: e.weight ?? 1 });
    if (!directed) {
      adj.get(e.to)?.push({ to: e.from, weight: e.weight ?? 1 });
    }
  }
  return adj;
}

function edgeKey(u: string, v: string, directed: boolean): string {
  if (directed) return `${u}->${v}`;
  return u < v ? `${u}-${v}` : `${v}-${u}`;
}

/* -------------------------------------------------------------------------- */
/*  CHƯƠNG 7.1: Duyệt Đồ thị BFS & DFS                                        */
/* -------------------------------------------------------------------------- */

export function generateBfsTrace(
  rawInput: string,
  startRaw?: string
): ExecutionTrace {
  const graph = parseGraphInput(rawInput, false, DEFAULT_TRAVERSAL_GRAPH);
  const start =
    startRaw && graph.nodes.includes(startRaw.trim())
      ? startRaw.trim()
      : graph.nodes[0] ?? "0";

  const codeLines = [
    "queue<int> Q; Q.push(vs); visited[vs] = true;",
    "while (!Q.empty()) {",
    "    int u = Q.front(); Q.pop();",
    "    for (int v : adj[u]) {",
    "        if (!visited[v]) { visited[v] = true; Q.push(v); }",
    "    }",
    "}",
  ];
  const rec = createTraceRecorder(
    `Duyệt Đồ thị theo Chiều rộng (BFS) từ đỉnh ${start}`,
    "graph",
    codeLines
  );

  const adj = buildAdjList(graph.nodes, graph.edges, false);
  const visited = new Set<string>([start]);
  const queue: string[] = [start];
  const order: string[] = [];
  const treeEdges = new Set<string>();

  const makeSnapshot = (
    activeNode?: string,
    comparingNode?: string,
    activeEdge?: string
  ) => {
    const nodes: GraphNodeData[] = graph.nodes.map((id) => ({
      id,
      label: id,
      state:
        id === activeNode
          ? "active"
          : id === comparingNode
            ? "comparing"
            : visited.has(id)
              ? "visited"
              : "default",
    }));
    const edges: GraphEdgeData[] = graph.edges.map((e) => {
      const k = edgeKey(e.from, e.to, false);
      return {
        from: e.from,
        to: e.to,
        state:
          k === activeEdge
            ? "active"
            : treeEdges.has(k)
              ? "found"
              : "default",
      };
    });
    return {
      kind: "graph" as const,
      label: `BFS từ đỉnh xuất phát vs = ${start}`,
      directed: false,
      nodes,
      edges,
      auxStructure: { label: "Hàng đợi Q", items: [...queue] },
      pointers: activeNode ? [{ name: "P", target: activeNode }] : undefined,
    };
  };

  rec.pushStep({
    iterationLabel: `Khởi tạo BFS: Đưa vs = ${start} vào Q`,
    lineNumber: 1,
    variables: { vs: start, Q: `[${start}]` },
    callStack: [{ funcName: "BFS", args: `vs=${start}` }],
    description: `Đánh dấu đỉnh xuất phát ${start} đã thăm và đẩy vào hàng đợi Q.`,
    snapshot: makeSnapshot(start),
  });

  while (queue.length > 0 && !rec.isTruncated) {
    const u = queue.shift()!;
    order.push(u);

    rec.pushStep({
      iterationLabel: `Lấy u = ${u} khỏi đầu hàng đợi Q`,
      lineNumber: 3,
      variables: { u, order: order.join(" → "), Q: `[${queue.join(", ")}]` },
      callStack: [{ funcName: "BFS", args: `vs=${start}` }],
      stdout: `Thu tu BFS: ${order.join(" -> ")}`,
      description: `Lấy đỉnh ${u} ra khỏi Q để duyệt các đỉnh kề chưa thăm.`,
      snapshot: makeSnapshot(u),
    });

    for (const nb of adj.get(u) ?? []) {
      const v = nb.to;
      const k = edgeKey(u, v, false);
      if (!visited.has(v)) {
        visited.add(v);
        queue.push(v);
        treeEdges.add(k);

        rec.pushStep({
          iterationLabel: `Thăm kề v = ${v} từ u = ${u} → Push(${v})`,
          lineNumber: 5,
          variables: { u, v, Q: `[${queue.join(", ")}]` },
          callStack: [{ funcName: "BFS", args: `vs=${start}` }],
          stdout: `Thu tu BFS: ${order.join(" -> ")}`,
          description: `Đỉnh kề ${v} chưa thăm → đánh dấu đã thăm và đẩy ${v} vào cuối hàng đợi Q.`,
          snapshot: makeSnapshot(u, v, k),
        });
      }
    }
  }

  return rec.build();
}

export function generateDfsTrace(
  rawInput: string,
  startRaw?: string
): ExecutionTrace {
  const graph = parseGraphInput(rawInput, false, DEFAULT_TRAVERSAL_GRAPH);
  const start =
    startRaw && graph.nodes.includes(startRaw.trim())
      ? startRaw.trim()
      : graph.nodes[0] ?? "0";

  const codeLines = [
    "void DFS(int u) {",
    "    visited[u] = true; cout << u;",
    "    for (int v : adj[u]) {",
    "        if (!visited[v]) DFS(v);",
    "    }",
    "}",
  ];
  const rec = createTraceRecorder(
    `Duyệt Đồ thị theo Chiều sâu (DFS) từ đỉnh ${start}`,
    "graph",
    codeLines
  );

  const adj = buildAdjList(graph.nodes, graph.edges, false);
  const visited = new Set<string>();
  const order: string[] = [];
  const treeEdges = new Set<string>();
  const stack: CallFrame[] = [];

  const makeSnapshot = (activeNode?: string, activeEdge?: string) => ({
    kind: "graph" as const,
    label: `DFS từ đỉnh xuất phát vs = ${start}`,
    directed: false,
    nodes: graph.nodes.map((id) => ({
      id,
      label: id,
      state: (id === activeNode
        ? "active"
        : visited.has(id)
          ? "visited"
          : "default") as VisualNodeState,
    })),
    edges: graph.edges.map((e) => {
      const k = edgeKey(e.from, e.to, false);
      return {
        from: e.from,
        to: e.to,
        state: (k === activeEdge
          ? "active"
          : treeEdges.has(k)
            ? "found"
            : "default") as VisualNodeState,
      };
    }),
    auxStructure: { label: "Thứ tự DFS", items: [...order] },
    pointers: activeNode ? [{ name: "P", target: activeNode }] : undefined,
  });

  const dfs = (u: string) => {
    if (rec.isTruncated) return;
    visited.add(u);
    order.push(u);
    stack.push({ funcName: "DFS", args: `u=${u}` });

    rec.pushStep({
      iterationLabel: `Thăm u = ${u} (Call Stack sâu ${stack.length})`,
      lineNumber: 2,
      variables: { u, depth: stack.length, order: order.join(" → ") },
      callStack: stack,
      stdout: `Thu tu DFS: ${order.join(" -> ")}`,
      description: `Đánh dấu đã thăm đỉnh ${u} và xét lần lượt các đỉnh kề.`,
      snapshot: makeSnapshot(u),
    });

    for (const nb of adj.get(u) ?? []) {
      const v = nb.to;
      if (!visited.has(v)) {
        const k = edgeKey(u, v, false);
        treeEdges.add(k);
        rec.pushStep({
          iterationLabel: `Đi sâu theo cạnh (${u} → ${v})`,
          lineNumber: 4,
          variables: { u, v },
          callStack: stack,
          description: `Đỉnh kề ${v} chưa thăm → gọi đệ quy DFS(${v}).`,
          snapshot: makeSnapshot(u, k),
        });
        dfs(v);
      }
    }

    stack.pop();
  };

  dfs(start);
  return rec.build();
}

/* -------------------------------------------------------------------------- */
/*  CHƯƠNG 7.2: Dijkstra, Kruskal MST & Phát hiện chu trình                   */
/* -------------------------------------------------------------------------- */

export function generateDijkstraTrace(
  rawInput: string,
  startRaw?: string
): ExecutionTrace {
  const graph = parseGraphInput(rawInput, true, DEFAULT_WEIGHTED_GRAPH);
  const start =
    startRaw && graph.nodes.includes(startRaw.trim())
      ? startRaw.trim()
      : graph.nodes[0] ?? "0";

  const codeLines = [
    "dist[vs] = 0; // Các đỉnh khác = +∞",
    "while (!PQ.empty()) {",
    "    u = popMin(PQ);",
    "    for (auto [v, w] : adj[u])",
    "        if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;",
    "}",
  ];
  const rec = createTraceRecorder(
    `Thuật toán Dijkstra — Đường đi ngắn nhất từ ${start}`,
    "graph",
    codeLines
  );

  const adj = buildAdjList(graph.nodes, graph.edges, true);
  const dist = new Map<string, number>();
  const parentEdge = new Map<string, string>();
  const fixed = new Set<string>();
  for (const id of graph.nodes) dist.set(id, Infinity);
  dist.set(start, 0);

  const makeSnap = (activeNode?: string, relaxedNode?: string, activeEdge?: string) => ({
    kind: "graph" as const,
    label: `Dijkstra từ nguồn ${start}`,
    directed: true,
    weighted: true,
    nodes: graph.nodes.map((id) => {
      const d = dist.get(id) ?? Infinity;
      return {
        id,
        label: id,
        dist: d === Infinity ? "∞" : d,
        state: (id === activeNode
          ? "active"
          : id === relaxedNode
            ? "comparing"
            : fixed.has(id)
              ? "found"
              : "default") as VisualNodeState,
      };
    }),
    edges: graph.edges.map((e) => {
      const k = `${e.from}->${e.to}`;
      const isChosen = Array.from(parentEdge.values()).includes(k);
      return {
        from: e.from,
        to: e.to,
        weight: e.weight,
        state: (k === activeEdge
          ? "active"
          : isChosen
            ? "found"
            : "default") as VisualNodeState,
      };
    }),
    auxStructure: {
      label: "Đã chốt S",
      items: Array.from(fixed),
    },
    pointers: activeNode ? [{ name: "P", target: activeNode }] : undefined,
  });

  rec.pushStep({
    iterationLabel: `Khởi tạo dist[${start}] = 0`,
    lineNumber: 1,
    variables: { vs: start, [`dist[${start}]`]: 0 },
    callStack: [{ funcName: "dijkstra", args: `vs=${start}` }],
    description: `Gán khoảng cách từ nguồn ${start} đến chính nó bằng 0, các đỉnh khác bằng ∞.`,
    snapshot: makeSnap(start),
  });

  while (fixed.size < graph.nodes.length && !rec.isTruncated) {
    let u: string | null = null;
    let bestD = Infinity;
    for (const id of graph.nodes) {
      const d = dist.get(id) ?? Infinity;
      if (!fixed.has(id) && d < bestD) {
        bestD = d;
        u = id;
      }
    }
    if (!u) break;
    fixed.add(u);

    rec.pushStep({
      iterationLabel: `Chốt đỉnh u = ${u} (dist = ${bestD})`,
      lineNumber: 3,
      variables: { u, [`dist[${u}]`]: bestD },
      callStack: [{ funcName: "dijkstra", args: `vs=${start}` }],
      description: `Chọn đỉnh ${u} có khoảng cách nhỏ nhất chưa chốt (${bestD}) và cố định nhãn d[${u}].`,
      snapshot: makeSnap(u),
    });

    for (const nb of adj.get(u) ?? []) {
      const v = nb.to;
      const w = nb.weight;
      const cand = bestD + w;
      const oldD = dist.get(v) ?? Infinity;
      if (cand < oldD) {
        dist.set(v, cand);
        parentEdge.set(v, `${u}->${v}`);
        rec.pushStep({
          iterationLabel: `Cập nhật d[${v}] = ${bestD} + ${w} = ${cand}`,
          lineNumber: 5,
          variables: { u, v, w, oldDist: oldD === Infinity ? "∞" : oldD, newDist: cand },
          callStack: [{ funcName: "dijkstra", args: `vs=${start}` }],
          description: `Nới lỏng cạnh (${u} → ${v}, w=${w}): ${cand} < ${oldD === Infinity ? "∞" : oldD}, cập nhật d[${v}] = ${cand}.`,
          snapshot: makeSnap(u, v, `${u}->${v}`),
        });
      }
    }
  }

  const distSummary = graph.nodes
    .map((id) => `${id}:${dist.get(id) === Infinity ? "∞" : dist.get(id)}`)
    .join(", ");
  rec.pushStep({
    iterationLabel: "Hoàn tất Dijkstra",
    lineNumber: 6,
    variables: { result: distSummary },
    callStack: [{ funcName: "dijkstra", args: `vs=${start}` }],
    stdout: `Khoang cach tu ${start}: ${distSummary}`,
    description: `Hoàn tất tìm đường đi ngắn nhất từ ${start}: ${distSummary}.`,
    snapshot: makeSnap(),
  });

  return rec.build();
}

export function generateKruskalMstTrace(rawInput: string): ExecutionTrace {
  const graph = parseGraphInput(rawInput, true, DEFAULT_WEIGHTED_GRAPH);
  const codeLines = [
    "sort(edges.begin(), edges.end()); // Tăng dần theo w",
    "for (auto &e : edges) {",
    "    if (findSet(e.u) != findSet(e.v)) {",
    "        unionSet(e.u, e.v); MST.push_back(e);",
    "    } // Ngược lại bỏ qua vì tạo chu trình",
    "}",
  ];
  const rec = createTraceRecorder(
    "Thuật toán Kruskal — Cây khung cực tiểu (MST)",
    "graph",
    codeLines
  );

  const sortedEdges = [...graph.edges].sort((a, b) => (a.weight ?? 1) - (b.weight ?? 1));
  const parent = new Map<string, string>(graph.nodes.map((id) => [id, id]));
  const find = (x: string): string => {
    while (parent.get(x) !== x) x = parent.get(x)!;
    return x;
  };

  const accepted = new Set<string>();
  const rejected = new Set<string>();
  let totalWeight = 0;

  const makeSnap = (testingKey?: string) => ({
    kind: "graph" as const,
    label: `Kruskal MST · Tổng trọng số hiện tại: ${totalWeight}`,
    directed: false,
    weighted: true,
    nodes: graph.nodes.map((id) => ({ id, label: id, state: "default" as VisualNodeState })),
    edges: graph.edges.map((e) => {
      const k = edgeKey(e.from, e.to, false);
      return {
        from: e.from,
        to: e.to,
        weight: e.weight,
        state: (k === testingKey
          ? "comparing"
          : accepted.has(k)
            ? "found"
            : rejected.has(k)
              ? "removed"
              : "default") as VisualNodeState,
      };
    }),
    auxStructure: {
      label: "Cạnh MST",
      items: Array.from(accepted),
    },
  });

  for (const e of sortedEdges) {
    const k = edgeKey(e.from, e.to, false);
    const ru = find(e.from);
    const rv = find(e.to);

    if (ru !== rv) {
      parent.set(ru, rv);
      accepted.add(k);
      totalWeight += e.weight ?? 1;
      rec.pushStep({
        iterationLabel: `Chọn cạnh (${e.from}-${e.to}, w=${e.weight ?? 1})`,
        lineNumber: 4,
        variables: { edge: `${e.from}-${e.to}`, weight: e.weight ?? 1, totalWeight },
        callStack: [{ funcName: "kruskalMST", args: `|V|=${graph.nodes.length}` }],
        stdout: `MST weight = ${totalWeight}`,
        description: `Cạnh (${e.from}-${e.to}, w=${e.weight ?? 1}) nối 2 thành phần khác nhau → thêm vào MST.`,
        snapshot: makeSnap(),
      });
    } else {
      rejected.add(k);
      rec.pushStep({
        iterationLabel: `Bỏ cạnh (${e.from}-${e.to}, w=${e.weight ?? 1}) — Tạo chu trình`,
        lineNumber: 5,
        variables: { edge: `${e.from}-${e.to}`, weight: e.weight ?? 1, cycle: true },
        callStack: [{ funcName: "kruskalMST", args: `|V|=${graph.nodes.length}` }],
        description: `Hai đỉnh ${e.from} và ${e.to} đã cùng thành phần liên thông → loại bỏ để tránh chu trình.`,
        snapshot: makeSnap(k),
      });
    }
  }

  return rec.build();
}

export function generateCycleDetectionTrace(rawInput: string): ExecutionTrace {
  const graph = parseGraphInput(rawInput, true, DEFAULT_TRAVERSAL_GRAPH);
  const codeLines = [
    "// color: 0 = chưa thăm, 1 = đang thăm, 2 = đã xong",
    "bool hasCycle(int u) {",
    "    color[u] = 1;",
    "    for (int v : adj[u]) {",
    "        if (color[v] == 1) return true; // Cạnh ngược -> Chu trình",
    "        if (color[v] == 0 && hasCycle(v)) return true;",
    "    }",
    "    color[u] = 2; return false;",
    "}",
  ];
  const rec = createTraceRecorder(
    "Kiểm tra chu trình trên Đồ thị bằng DFS 3 trạng thái",
    "graph",
    codeLines
  );

  const adj = buildAdjList(graph.nodes, graph.edges, false);
  const color = new Map<string, 0 | 1 | 2>(graph.nodes.map((id) => [id, 0]));
  const stack: CallFrame[] = [];
  let foundCycle = false;

  const makeSnap = (activeEdge?: string, cycleNode?: string) => ({
    kind: "graph" as const,
    label: "DFS kiểm tra chu trình (vô hướng)",
    directed: false,
    nodes: graph.nodes.map((id) => {
      const c = color.get(id) ?? 0;
      return {
        id,
        label: id,
        state: (id === cycleNode
          ? "removed"
          : c === 1
            ? "active"
            : c === 2
              ? "visited"
              : "default") as VisualNodeState,
      };
    }),
    edges: graph.edges.map((e) => ({
      from: e.from,
      to: e.to,
      state: (edgeKey(e.from, e.to, false) === activeEdge
        ? "swapping"
        : "default") as VisualNodeState,
    })),
    auxStructure: {
      label: "Đang trên Stack",
      items: graph.nodes.filter((id) => color.get(id) === 1),
    },
  });

  const dfsCycle = (u: string, parent: string | null): boolean => {
    color.set(u, 1);
    stack.push({ funcName: "hasCycle", args: `u=${u}, p=${parent ?? "-"}` });

    rec.pushStep({
      iterationLabel: `Thăm u = ${u} (color = 1)`,
      lineNumber: 3,
      variables: { u, parent: parent ?? "NULL" },
      callStack: stack,
      description: `Đưa đỉnh ${u} vào nhánh đệ quy hiện tại (color = 1).`,
      snapshot: makeSnap(),
    });

    for (const nb of adj.get(u) ?? []) {
      const v = nb.to;
      if (v === parent) continue;
      const k = edgeKey(u, v, false);
      if (color.get(v) === 1) {
        foundCycle = true;
        rec.pushStep({
          iterationLabel: `Phát hiện chu trình qua cạnh (${u} → ${v})!`,
          lineNumber: 5,
          variables: { u, v, hasCycle: true },
          callStack: stack,
          stdout: `Phat hien chu trinh tai canh (${u}, ${v})`,
          description: `Đỉnh ${v} đang nằm trên đường đi DFS hiện tại (color = 1) → tồn tại chu trình!`,
          snapshot: makeSnap(k, v),
        });
        stack.pop();
        return true;
      }
      if (color.get(v) === 0 && dfsCycle(v, u)) {
        stack.pop();
        return true;
      }
    }

    color.set(u, 2);
    stack.pop();
    return false;
  };

  for (const id of graph.nodes) {
    if (color.get(id) === 0) {
      if (dfsCycle(id, null)) break;
    }
  }

  if (!foundCycle) {
    rec.pushStep({
      iterationLabel: "Không phát hiện chu trình (Đồ thị không chu trình)",
      lineNumber: 8,
      variables: { hasCycle: false },
      callStack: [],
      stdout: "Khong co chu trinh",
      description: "Duyệt xong mọi đỉnh mà không gặp cạnh ngược nào về đỉnh đang thăm.",
      snapshot: makeSnap(),
    });
  }

  return rec.build();
}

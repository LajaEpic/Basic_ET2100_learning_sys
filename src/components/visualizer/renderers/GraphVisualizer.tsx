"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ListTree } from "lucide-react";
import type {
  GraphAdjacencyEntry,
  GraphNodeData,
  GraphSnapshot,
} from "@/lib/viz/types";
import { getPointerColor, getStateStyle, SVG_SPRING } from "@/lib/viz/theme";

interface GraphVisualizerProps {
  snapshot: GraphSnapshot;
}

const NODE_R = 19;

function computeNodePositions(
  nodes: GraphNodeData[],
  width: number,
  height: number
): Map<string, { x: number; y: number }> {
  const map = new Map<string, { x: number; y: number }>();
  if (nodes.length === 0) return map;

  const hasExplicit = nodes.every(
    (n) => typeof n.x === "number" && typeof n.y === "number"
  );

  if (hasExplicit) {
    const maxCoord = Math.max(
      ...nodes.map((n) => Math.max(n.x ?? 0, n.y ?? 0))
    );
    const normalized = maxCoord <= 100;
    const padX = 48;
    const padY = 48;
    const usableW = width - padX * 2;
    const usableH = height - padY * 2;

    for (const n of nodes) {
      map.set(n.id, {
        x: normalized ? padX + ((n.x ?? 50) / 100) * usableW : (n.x ?? 0),
        y: normalized ? padY + ((n.y ?? 50) / 100) * usableH : (n.y ?? 0),
      });
    }
    return map;
  }

  // Tự động bố trí đỉnh gọn trên elip đều góc
  const cx = width / 2;
  const cy = height / 2 + 8;
  const rx = Math.min(width * 0.35, 165);
  const ry = Math.min(height * 0.34, 110);

  nodes.forEach((n, idx) => {
    if (nodes.length === 1) {
      map.set(n.id, { x: cx, y: cy });
      return;
    }
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / nodes.length;
    map.set(n.id, {
      x: cx + rx * Math.cos(angle),
      y: cy + ry * Math.sin(angle),
    });
  });

  return map;
}

export function GraphVisualizer({ snapshot }: GraphVisualizerProps) {
  const [showAdjList, setShowAdjList] = useState(false);

  const width = 460;
  const height = 290;
  const nodePositions = useMemo(
    () => computeNodePositions(snapshot.nodes, width, height),
    [snapshot.nodes]
  );

  // Tự suy danh sách kề V[i] nếu snapshot không truyền sẵn
  const derivedAdj = useMemo(() => {
    if (snapshot.adjacencyList) return snapshot.adjacencyList;
    const map: Record<string, Array<string | GraphAdjacencyEntry>> = {};
    for (const n of snapshot.nodes) {
      map[n.id] = [];
    }
    for (const e of snapshot.edges) {
      map[e.from] = map[e.from] ?? [];
      map[e.from].push(
        e.weight !== undefined ? { to: e.to, weight: e.weight } : e.to
      );
      if (!snapshot.directed) {
        map[e.to] = map[e.to] ?? [];
        map[e.to].push(
          e.weight !== undefined ? { to: e.from, weight: e.weight } : e.from
        );
      }
    }
    return map;
  }, [snapshot.adjacencyList, snapshot.nodes, snapshot.edges, snapshot.directed]);

  // Kiểm tra cặp cạnh ngược nhau trong đồ thị có hướng để uốn cong tránh đè
  const edgePairSet = useMemo(() => {
    const set = new Set<string>();
    for (const e of snapshot.edges) {
      set.add(`${e.from}->${e.to}`);
    }
    return set;
  }, [snapshot.edges]);

  return (
    <div className="w-full h-full flex flex-col gap-2">
      {/* Thanh tiêu đề nhỏ + Nút bật xem Danh sách kề V[i] */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 px-1"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <span className="text-[11px] font-mono text-[#8B949E]">
          {snapshot.label ??
            (snapshot.directed
              ? "Đồ thị có hướng (Directed)"
              : "Đồ thị vô hướng (Undirected)")}
          {snapshot.weighted ? " · Có trọng số" : ""}
        </span>

        <div className="flex items-center gap-2">
          {snapshot.auxStructure && (
            <div className="flex items-center gap-1.5 text-[10px] font-mono bg-[#161B22] border border-[#30363D] px-2 py-0.5 rounded-[2px]">
              <span className="text-[#8B949E]">
                {snapshot.auxStructure.label}:
              </span>
              <span className="text-[#38BDF8] font-semibold">
                [
                {snapshot.auxStructure.items.length > 0
                  ? snapshot.auxStructure.items.join(", ")
                  : "rỗng"}
                ]
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowAdjList((v) => !v)}
            className={`h-6 px-2 flex items-center gap-1 rounded-[2px] border text-[10px] font-mono transition-colors cursor-pointer ${
              showAdjList
                ? "border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]"
                : "border-[#30363D] bg-[#161B22] text-[#8B949E] hover:text-[#E6EDF3]"
            }`}
          >
            <ListTree className="w-3 h-3" />
            <span>DS kề V[i]</span>
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 flex flex-col sm:flex-row items-stretch gap-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="flex-1 w-full h-full max-h-[340px]"
          role="img"
          aria-label={snapshot.label ?? "Đồ thị"}
        >
          <defs>
            {(["default", "active", "comparing", "visited", "found", "removed"] as const).map(
              (stKey) => {
                const st = getStateStyle(stKey);
                return (
                  <marker
                    key={stKey}
                    id={`graph-arrow-${stKey}`}
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto"
                  >
                    <path
                      d="M 0 1 L 8 5 L 0 9 z"
                      fill={stKey === "default" ? "#6E7681" : st.stroke}
                    />
                  </marker>
                );
              }
            )}
          </defs>

          {/* Các cạnh đồ thị */}
          {snapshot.edges.map((edge, idx) => {
            const p1 = nodePositions.get(edge.from);
            const p2 = nodePositions.get(edge.to);
            if (!p1 || !p2) return null;

            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const len = Math.hypot(dx, dy) || 1;
            const ux = dx / len;
            const uy = dy / len;

            const stKey = edge.state ?? "default";
            const st = getStateStyle(stKey);
            const strokeColor = stKey === "default" ? "#484F58" : st.stroke;
            const isHighlighted = stKey !== "default";

            const hasReverse =
              snapshot.directed && edgePairSet.has(`${edge.to}->${edge.from}`);

            // Rút ngắn điểm đầu & cuối đúng bán kính NODE_R
            const sx = p1.x + ux * (NODE_R + 1);
            const sy = p1.y + uy * (NODE_R + 1);
            const ex = p2.x - ux * (NODE_R + (snapshot.directed ? 5 : 1));
            const ey = p2.y - uy * (NODE_R + (snapshot.directed ? 5 : 1));

            let midX = (sx + ex) / 2;
            let midY = (sy + ey) / 2;
            let pathD = `M ${sx} ${sy} L ${ex} ${ey}`;

            if (hasReverse) {
              const nx = -uy;
              const ny = ux;
              const curveOffset = 22;
              const ctrlX = (p1.x + p2.x) / 2 + nx * curveOffset;
              const ctrlY = (p1.y + p2.y) / 2 + ny * curveOffset;
              pathD = `M ${sx} ${sy} Q ${ctrlX} ${ctrlY} ${ex} ${ey}`;
              midX = (sx + 2 * ctrlX + ex) / 4;
              midY = (sy + 2 * ctrlY + ey) / 4;
            }

            const markerRef = snapshot.directed
              ? `url(#graph-arrow-${
                  stKey === "swapping" ? "comparing" : stKey
                })`
              : undefined;

            return (
              <g key={edge.id ?? `${edge.from}-${edge.to}-${idx}`}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={isHighlighted ? 2.4 : 1.5}
                  strokeDasharray={st.dashed ? "4 3" : undefined}
                  markerEnd={markerRef}
                />
                {edge.weight !== undefined && (
                  <g transform={`translate(${midX}, ${midY})`}>
                    <rect
                      x={-11}
                      y={-8}
                      width={22}
                      height={15}
                      rx={2}
                      fill="#0D1117"
                      stroke={isHighlighted ? strokeColor : "#30363D"}
                    />
                    <text
                      y={3}
                      textAnchor="middle"
                      fill={isHighlighted ? st.text : "#E3B341"}
                      fontSize={9.5}
                      fontWeight={700}
                      fontFamily="var(--font-mono), monospace"
                    >
                      {String(edge.weight)}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Các đỉnh đồ thị */}
          {snapshot.nodes.map((node) => {
            const pos = nodePositions.get(node.id);
            if (!pos) return null;
            const st = getStateStyle(node.state);

            return (
              <motion.g
                key={node.id}
                initial={false}
                animate={{ x: pos.x, y: pos.y }}
                transition={SVG_SPRING}
              >
                <motion.circle
                  r={NODE_R}
                  animate={{ fill: st.fill, stroke: st.stroke }}
                  transition={{ duration: 0.2 }}
                  strokeWidth={2}
                />
                <text
                  y={4.5}
                  textAnchor="middle"
                  fill={st.text}
                  fontSize={12.5}
                  fontWeight={700}
                  fontFamily="var(--font-mono), monospace"
                >
                  {String(node.label)}
                </text>

                {node.dist !== undefined && (
                  <g transform={`translate(0, ${NODE_R + 12})`}>
                    <rect
                      x={-18}
                      y={-8}
                      width={36}
                      height={14}
                      rx={2}
                      fill="#161B22"
                      stroke="#30363D"
                    />
                    <text
                      y={2}
                      textAnchor="middle"
                      fill="#38BDF8"
                      fontSize={9}
                      fontFamily="var(--font-mono), monospace"
                    >
                      d={String(node.dist)}
                    </text>
                  </g>
                )}
              </motion.g>
            );
          })}

          {/* Con trỏ trỏ tới đỉnh (nếu có) */}
          {(snapshot.pointers ?? []).map((ptr, idx) => {
            const pos = nodePositions.get(String(ptr.target));
            if (!pos) return null;
            const color = getPointerColor(ptr.name, ptr.color);
            const pillW = Math.max(24, ptr.name.length * 7.5 + 10);
            return (
              <motion.g
                key={`g-ptr-${ptr.name}-${idx}`}
                initial={false}
                animate={{ x: pos.x, y: pos.y - NODE_R - 12 }}
                transition={SVG_SPRING}
              >
                <rect
                  x={-pillW / 2}
                  y={-14}
                  width={pillW}
                  height={14}
                  rx={2}
                  fill="#0D1117"
                  stroke={color}
                />
                <text
                  y={-4}
                  textAnchor="middle"
                  fill={color}
                  fontSize={9.5}
                  fontWeight={700}
                  fontFamily="var(--font-mono), monospace"
                >
                  {ptr.name}
                </text>
              </motion.g>
            );
          })}
        </svg>

        {/* Bảng nhỏ Danh sách kề V[i] có thể bật/tắt */}
        {showAdjList && (
          <div
            className="sm:w-44 shrink-0 border border-[#30363D] bg-[#161B22] rounded-[3px] p-2 font-mono text-[10.5px] overflow-y-auto max-h-[260px]"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="text-[#8B949E] font-semibold mb-1.5 border-b border-[#30363D] pb-1">
              Danh sách kề V[i]
            </div>
            <div className="space-y-1">
              {Object.entries(derivedAdj).map(([vertex, neighbors]) => (
                <div key={vertex} className="flex items-start gap-1.5">
                  <span className="text-[#38BDF8] font-semibold shrink-0">
                    {vertex}:
                  </span>
                  <span className="text-[#E6EDF3] break-words">
                    {neighbors.length === 0
                      ? "∅"
                      : neighbors
                          .map((nb) =>
                            typeof nb === "string"
                              ? nb
                              : nb.weight !== undefined
                                ? `${nb.to}(${nb.weight})`
                                : nb.to
                          )
                          .join(" → ")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

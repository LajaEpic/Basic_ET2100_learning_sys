"use client";

import { motion } from "framer-motion";
import type { RecursionNode, RecursionTreeSnapshot } from "@/lib/viz/types";
import { getStateStyle, SVG_SPRING } from "@/lib/viz/theme";

interface RecursionVisualizerProps {
  snapshot: RecursionTreeSnapshot;
}

interface LayoutNode {
  node: RecursionNode;
  x: number;
  y: number;
}

function layoutRecursionTree(nodes: RecursionNode[]): {
  positions: Map<string, LayoutNode>;
  width: number;
  height: number;
} {
  const positions = new Map<string, LayoutNode>();
  if (nodes.length === 0) {
    return { positions, width: 360, height: 220 };
  }

  const childrenMap = new Map<string, RecursionNode[]>();
  const roots: RecursionNode[] = [];

  for (const n of nodes) {
    if (!n.parentId) {
      roots.push(n);
    } else {
      const list = childrenMap.get(n.parentId) ?? [];
      list.push(n);
      childrenMap.set(n.parentId, list);
    }
  }

  const unitW = 128;
  const levelH = 82;
  const widthCache = new Map<string, number>();

  const computeSubtreeUnits = (id: string): number => {
    if (widthCache.has(id)) return widthCache.get(id)!;
    const kids = childrenMap.get(id) ?? [];
    if (kids.length === 0) {
      widthCache.set(id, 1);
      return 1;
    }
    const sum = kids.reduce((acc, k) => acc + computeSubtreeUnits(k.id), 0);
    widthCache.set(id, Math.max(1, sum));
    return Math.max(1, sum);
  };

  for (const r of roots) {
    computeSubtreeUnits(r.id);
  }

  let maxDepth = 0;
  const assignCoords = (node: RecursionNode, leftX: number, depth: number) => {
    maxDepth = Math.max(maxDepth, depth);
    const totalUnits = widthCache.get(node.id) ?? 1;
    const cx = leftX + (totalUnits * unitW) / 2;
    const cy = 54 + depth * levelH;
    positions.set(node.id, { node, x: cx, y: cy });

    const kids = childrenMap.get(node.id) ?? [];
    let cursorX = leftX;
    for (const k of kids) {
      const kUnits = widthCache.get(k.id) ?? 1;
      assignCoords(k, cursorX, depth + 1);
      cursorX += kUnits * unitW;
    }
  };

  let rootCursor = 24;
  for (const r of roots) {
    const rUnits = widthCache.get(r.id) ?? 1;
    assignCoords(r, rootCursor, 0);
    rootCursor += rUnits * unitW + 24;
  }

  const width = Math.max(380, rootCursor);
  const height = Math.max(220, 54 + (maxDepth + 1) * levelH + 46);
  return { positions, width, height };
}

export function RecursionVisualizer({ snapshot }: RecursionVisualizerProps) {
  const { positions, width, height } = layoutRecursionTree(snapshot.nodes);
  const hasSolutions = (snapshot.solutions?.length ?? 0) > 0;
  const totalH = hasSolutions ? height + 32 : height;

  return (
    <svg
      viewBox={`0 0 ${width} ${totalH}`}
      className="w-full h-full max-h-[400px]"
      role="img"
      aria-label={snapshot.label ?? "Cây đệ quy và quay lui"}
    >
      <text
        x={16}
        y={20}
        fill="#8B949E"
        fontSize={11}
        fontFamily="var(--font-mono), monospace"
      >
        {snapshot.label ?? "Cây gọi đệ quy / Cây trạng thái quay lui"}
      </text>

      {/* Cạnh nối cha -> con */}
      {snapshot.nodes.map((node) => {
        if (!node.parentId) return null;
        const parentPos = positions.get(node.parentId);
        const childPos = positions.get(node.id);
        if (!parentPos || !childPos) return null;

        const isBack = node.isBacktracked || node.state === "removed";
        const isActive =
          snapshot.activeNodeId === node.id || node.state === "active";

        const x1 = parentPos.x;
        const y1 = parentPos.y + 18;
        const x2 = childPos.x;
        const y2 = childPos.y - 20;
        const midY = (y1 + y2) / 2;

        return (
          <g key={`rec-edge-${node.id}`}>
            <path
              d={`M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`}
              fill="none"
              stroke={
                isBack ? "#F85149" : isActive ? "#38BDF8" : "#30363D"
              }
              strokeWidth={isActive ? 2 : 1.5}
              strokeDasharray={isBack ? "4 3" : undefined}
              strokeOpacity={isBack ? 0.7 : 1}
            />
            {node.edgeLabel && (
              <g transform={`translate(${(x1 + x2) / 2}, ${midY})`}>
                <rect
                  x={-24}
                  y={-8}
                  width={48}
                  height={15}
                  rx={2}
                  fill="#0D1117"
                  stroke="#30363D"
                />
                <text
                  y={3}
                  textAnchor="middle"
                  fill="#E3B341"
                  fontSize={9}
                  fontFamily="var(--font-mono), monospace"
                >
                  {node.edgeLabel}
                </text>
              </g>
            )}
          </g>
        );
      })}

      {/* Các Node đệ quy */}
      {snapshot.nodes.map((node) => {
        const pos = positions.get(node.id);
        if (!pos) return null;

        const isActive = snapshot.activeNodeId === node.id;
        const effectiveState = isActive && !node.state ? "active" : node.state;
        const st = getStateStyle(effectiveState);
        const boxW = Math.max(96, node.label.length * 7.5 + 18);
        const boxH = node.stateVector ? 38 : 28;

        return (
          <motion.g
            key={node.id}
            initial={{ opacity: 0, scale: 0.85, x: pos.x, y: pos.y }}
            animate={{ opacity: node.isBacktracked ? 0.65 : 1, scale: 1, x: pos.x, y: pos.y }}
            transition={SVG_SPRING}
          >
            <motion.rect
              x={-boxW / 2}
              y={-boxH / 2}
              width={boxW}
              height={boxH}
              rx={4}
              animate={{ fill: st.fill, stroke: st.stroke }}
              strokeWidth={isActive ? 2.2 : 1.5}
              strokeDasharray={
                st.dashed || node.isBacktracked ? "4 3" : undefined
              }
            />
            <text
              y={node.stateVector ? -2 : 4}
              textAnchor="middle"
              fill={st.text}
              fontSize={11}
              fontWeight={700}
              fontFamily="var(--font-mono), monospace"
            >
              {node.label}
            </text>
            {node.stateVector && (
              <text
                y={12}
                textAnchor="middle"
                fill="#8B949E"
                fontSize={9.5}
                fontFamily="var(--font-mono), monospace"
              >
                {node.stateVector}
              </text>
            )}
            {node.returnValue !== undefined && (
              <g transform={`translate(${boxW / 2 - 4}, ${-boxH / 2 - 6})`}>
                <rect
                  x={-18}
                  y={-7}
                  width={42}
                  height={15}
                  rx={2}
                  fill="#112D1A"
                  stroke="#3FB950"
                />
                <text
                  x={3}
                  y={3}
                  textAnchor="middle"
                  fill="#7EE787"
                  fontSize={9}
                  fontWeight={700}
                  fontFamily="var(--font-mono), monospace"
                >
                  ={node.returnValue}
                </text>
              </g>
            )}
          </motion.g>
        );
      })}

      {/* Nghiệm tìm được (nếu có) */}
      {hasSolutions && (
        <g transform={`translate(16, ${totalH - 22})`}>
          <text
            fill="#3FB950"
            fontSize={11}
            fontFamily="var(--font-mono), monospace"
          >
            Nghiệm: {snapshot.solutions!.join("  |  ")}
          </text>
        </g>
      )}
    </svg>
  );
}

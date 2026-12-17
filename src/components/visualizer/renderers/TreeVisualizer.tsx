"use client";

import { motion } from "framer-motion";
import type { TreeNodeData, TreeSnapshot } from "@/lib/viz/types";
import { getPointerColor, getStateStyle, SVG_SPRING } from "@/lib/viz/theme";

interface TreeVisualizerProps {
  snapshot: TreeSnapshot;
}

interface PositionedTreeNode {
  node: TreeNodeData;
  x: number;
  y: number;
}

const NODE_RADIUS = 20;

function layoutBinaryTree(
  rootId: string | null,
  nodes: TreeNodeData[]
): {
  positions: Map<string, PositionedTreeNode>;
  width: number;
  height: number;
} {
  const positions = new Map<string, PositionedTreeNode>();
  if (!rootId || nodes.length === 0) {
    return { positions, width: 380, height: 220 };
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const slotX = new Map<string, number>();
  const depthMap = new Map<string, number>();
  let cursor = 0;
  let maxDepth = 0;
  const visited = new Set<string>();

  const inorder = (id: string | null, depth: number) => {
    if (!id || visited.has(id)) return;
    const node = nodeMap.get(id);
    if (!node) return;
    visited.add(id);
    maxDepth = Math.max(maxDepth, depth);
    depthMap.set(id, depth);

    if (node.leftId) {
      inorder(node.leftId, depth + 1);
    } else if (node.rightId) {
      // Tạo khoảng trống ảo bên trái để phân biệt rõ nhánh con phải
      cursor += 0.6;
    }

    slotX.set(id, cursor);
    cursor += 1;

    if (node.rightId) {
      inorder(node.rightId, depth + 1);
    } else if (node.leftId) {
      // Tạo khoảng trống ảo bên phải để phân biệt rõ nhánh con trái
      cursor += 0.6;
    }
  };

  inorder(rootId, 0);

  const unitX = 64;
  const levelY = 74;
  const padX = 48;
  const padTop = 52;

  for (const [id, col] of slotX.entries()) {
    const node = nodeMap.get(id)!;
    const d = depthMap.get(id) ?? 0;
    positions.set(id, {
      node,
      x: padX + col * unitX + NODE_RADIUS,
      y: padTop + d * levelY,
    });
  }

  const width = Math.max(380, padX * 2 + Math.max(1, cursor) * unitX);
  const height = Math.max(220, padTop + (maxDepth + 1) * levelY + 28);
  return { positions, width, height };
}

export function TreeVisualizer({ snapshot }: TreeVisualizerProps) {
  const { positions, width, height } = layoutBinaryTree(
    snapshot.rootId,
    snapshot.nodes
  );

  const showBranch =
    snapshot.showBranchPointers ?? snapshot.variant === "bst";
  const showBF = snapshot.variant === "avl";
  const hasTraversal = (snapshot.traversalOrder?.length ?? 0) > 0;
  const totalH = hasTraversal ? height + 34 : height;

  const variantLabel: Record<TreeSnapshot["variant"], string> = {
    binary: "Cây nhị phân (Binary Tree)",
    expression: "Cây biểu thức (Expression Tree)",
    bst: "Cây tìm kiếm nhị phân (BST)",
    avl: "Cây cân bằng AVL",
  };

  const ptrByTarget = new Map<string, typeof snapshot.pointers>();
  for (const p of snapshot.pointers ?? []) {
    const k = String(p.target);
    const list = ptrByTarget.get(k) ?? [];
    list.push(p);
    ptrByTarget.set(k, list);
  }

  return (
    <svg
      viewBox={`0 0 ${width} ${totalH}`}
      className="w-full h-full max-h-[400px]"
      role="img"
      aria-label={snapshot.label ?? variantLabel[snapshot.variant]}
    >
      <text
        x={16}
        y={20}
        fill="#8B949E"
        fontSize={11}
        fontFamily="var(--font-mono), monospace"
      >
        {snapshot.label ?? variantLabel[snapshot.variant]}
      </text>

      {/* Banner phép xoay AVL */}
      {snapshot.rotationLabel && (
        <g transform={`translate(${width - 14}, 10)`}>
          <rect
            x={-Math.max(130, snapshot.rotationLabel.length * 6.8 + 16)}
            y={0}
            width={Math.max(130, snapshot.rotationLabel.length * 6.8 + 16)}
            height={20}
            rx={3}
            fill="#351C18"
            stroke="#F78166"
          />
          <text
            x={-8}
            y={13}
            textAnchor="end"
            fill="#FFA198"
            fontSize={10}
            fontWeight={600}
            fontFamily="var(--font-mono), monospace"
          >
            {snapshot.rotationLabel}
          </text>
        </g>
      )}

      {!snapshot.rootId || snapshot.nodes.length === 0 ? (
        <text
          x={width / 2}
          y={height / 2}
          textAnchor="middle"
          fill="#8B949E"
          fontSize={12}
          fontFamily="var(--font-mono), monospace"
        >
          [ Cây rỗng (root = NULL) ]
        </text>
      ) : (
        <>
          {/* Cạnh nối Cha -> Con Trái / Con Phải */}
          {snapshot.nodes.map((node) => {
            const pPos = positions.get(node.id);
            if (!pPos) return null;

            const renderBranch = (
              childId: string | null,
              branchName: "LP" | "RP"
            ) => {
              if (!childId) return null;
              const cPos = positions.get(childId);
              if (!cPos) return null;

              const cState = cPos.node.state;
              const edgeColor =
                cState === "active" || cState === "comparing"
                  ? "#38BDF8"
                  : cState === "found"
                    ? "#3FB950"
                    : cState === "swapping"
                      ? "#F78166"
                      : "#30363D";

              const midX = (pPos.x + cPos.x) / 2;
              const midY = (pPos.y + cPos.y) / 2;

              return (
                <g key={`edge-${node.id}-${childId}-${branchName}`}>
                  <line
                    x1={pPos.x}
                    y1={pPos.y}
                    x2={cPos.x}
                    y2={cPos.y}
                    stroke={edgeColor}
                    strokeWidth={cState && cState !== "default" ? 2 : 1.5}
                  />
                  {showBranch && (
                    <g transform={`translate(${midX}, ${midY})`}>
                      <rect
                        x={-11}
                        y={-7}
                        width={22}
                        height={13}
                        rx={2}
                        fill="#0D1117"
                        stroke={branchName === "LP" ? "#38BDF8" : "#F78166"}
                        strokeOpacity={0.7}
                      />
                      <text
                        y={3}
                        textAnchor="middle"
                        fill={branchName === "LP" ? "#38BDF8" : "#F78166"}
                        fontSize={8.5}
                        fontWeight={700}
                        fontFamily="var(--font-mono), monospace"
                      >
                        {branchName}
                      </text>
                    </g>
                  )}
                </g>
              );
            };

            return (
              <g key={`branches-${node.id}`}>
                {renderBranch(node.leftId, "LP")}
                {renderBranch(node.rightId, "RP")}
              </g>
            );
          })}

          {/* Các nút cây */}
          {snapshot.nodes.map((node) => {
            const pos = positions.get(node.id);
            if (!pos) return null;
            const st = getStateStyle(node.state);
            const isImbalanced =
              node.bf !== undefined && Math.abs(node.bf) > 1;

            return (
              <motion.g
                key={node.id}
                initial={false}
                animate={{ x: pos.x, y: pos.y }}
                transition={SVG_SPRING}
              >
                <motion.circle
                  r={NODE_RADIUS}
                  animate={{ fill: st.fill, stroke: st.stroke }}
                  transition={{ duration: 0.2 }}
                  strokeWidth={2}
                  strokeDasharray={st.dashed ? "4 3" : undefined}
                />
                <text
                  y={5}
                  textAnchor="middle"
                  fill={st.text}
                  fontSize={String(node.value).length > 3 ? 11 : 13}
                  fontWeight={700}
                  fontFamily="var(--font-mono), monospace"
                >
                  {String(node.value)}
                </text>

                {/* Hệ số cân bằng BF cho cây AVL */}
                {(showBF || node.bf !== undefined) &&
                  node.bf !== undefined && (
                    <g transform="translate(18, -16)">
                      <rect
                        x={-2}
                        y={-8}
                        width={34}
                        height={15}
                        rx={2}
                        fill={isImbalanced ? "#2B1416" : "#161B22"}
                        stroke={isImbalanced ? "#F85149" : "#30363D"}
                      />
                      <text
                        x={15}
                        y={3}
                        textAnchor="middle"
                        fill={isImbalanced ? "#FF7B72" : "#8B949E"}
                        fontSize={8.5}
                        fontWeight={700}
                        fontFamily="var(--font-mono), monospace"
                      >
                        BF={node.bf > 0 ? `+${node.bf}` : node.bf}
                      </text>
                    </g>
                  )}

                {node.badge && (
                  <text
                    y={NODE_RADIUS + 13}
                    textAnchor="middle"
                    fill="#E3B341"
                    fontSize={9}
                    fontFamily="var(--font-mono), monospace"
                  >
                    {node.badge}
                  </text>
                )}
              </motion.g>
            );
          })}

          {/* Con trỏ P, Q, LP, RP trỏ vào node */}
          {(snapshot.pointers ?? []).map((ptr, idx) => {
            const pos = positions.get(String(ptr.target));
            if (!pos) return null;
            const same = ptrByTarget.get(String(ptr.target)) ?? [];
            const stackIdx = Math.max(0, same.indexOf(ptr));
            const color = getPointerColor(ptr.name, ptr.color);
            const pillW = Math.max(26, ptr.name.length * 7.5 + 10);

            return (
              <motion.g
                key={`tree-ptr-${ptr.name}-${idx}`}
                initial={false}
                animate={{
                  x: pos.x,
                  y: pos.y - NODE_RADIUS - 10 - stackIdx * 19,
                }}
                transition={SVG_SPRING}
              >
                <rect
                  x={-pillW / 2}
                  y={-15}
                  width={pillW}
                  height={15}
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
        </>
      )}

      {/* Thứ tự duyệt cây */}
      {hasTraversal && (
        <g transform={`translate(16, ${totalH - 18})`}>
          <text
            fill="#3FB950"
            fontSize={11}
            fontFamily="var(--font-mono), monospace"
          >
            Thứ tự duyệt: {snapshot.traversalOrder!.join(" → ")}
          </text>
        </g>
      )}
    </svg>
  );
}

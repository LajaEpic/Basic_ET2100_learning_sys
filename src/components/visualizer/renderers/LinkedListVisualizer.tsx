"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { LinkedListNode, LinkedListSnapshot } from "@/lib/viz/types";
import { getPointerColor, getStateStyle, SVG_SPRING } from "@/lib/viz/theme";

interface LinkedListVisualizerProps {
  snapshot: LinkedListSnapshot;
}

interface PositionedNode {
  node: LinkedListNode;
  x: number;
  y: number;
  row: number;
}

export function LinkedListVisualizer({ snapshot }: LinkedListVisualizerProps) {
  const isDoubly = snapshot.variant === "doubly";
  const isCircular = snapshot.variant === "circular";

  const infoW = 54;
  const nextW = 26;
  const prevW = isDoubly ? 24 : 0;
  const nodeW = prevW + infoW + nextW;
  const nodeH = 42;
  const gapX = 48;

  const nodeMap = new Map(snapshot.nodes.map((n) => [n.id, n]));
  const orderedChain: LinkedListNode[] = [];
  const visited = new Set<string>();

  // Đi theo chuỗi từ headId
  let currId = snapshot.headId;
  while (currId && !visited.has(currId)) {
    const found = nodeMap.get(currId);
    if (!found) break;
    visited.add(currId);
    orderedChain.push(found);
    currId = found.nextId;
  }

  // Các node đang cấp phát rời (VD: node P mới tạo trước khi nối vào DSLK)
  const detachedNodes = snapshot.nodes.filter((n) => !visited.has(n.id));

  const padX = 40;
  const mainY = 82;
  const detachedY = 178;

  const positioned = new Map<string, PositionedNode>();
  orderedChain.forEach((node, idx) => {
    positioned.set(node.id, {
      node,
      x: padX + idx * (nodeW + gapX),
      y: mainY,
      row: 0,
    });
  });

  detachedNodes.forEach((node, idx) => {
    positioned.set(node.id, {
      node,
      x: padX + idx * (nodeW + gapX),
      y: detachedY,
      row: 1,
    });
  });

  const maxRowCols = Math.max(orderedChain.length, detachedNodes.length, 1);
  const nullX = padX + orderedChain.length * (nodeW + gapX);
  const width = Math.max(
    420,
    padX * 2 + maxRowCols * (nodeW + gapX) + (!isCircular ? 52 : 16)
  );
  const height = detachedNodes.length > 0 ? 255 : isCircular ? 185 : 165;

  // Đếm stack con trỏ cho từng target
  const ptrByTarget = new Map<string, typeof snapshot.pointers>();
  for (const ptr of snapshot.pointers ?? []) {
    const key = String(ptr.target);
    const list = ptrByTarget.get(key) ?? [];
    list.push(ptr);
    ptrByTarget.set(key, list);
  }

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-full max-h-[360px]"
      role="img"
      aria-label={snapshot.label ?? "Danh sách liên kết"}
    >
      <defs>
        <marker
          id="ll-arrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#8B949E" />
        </marker>
        <marker
          id="ll-arrow-accent"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#38BDF8" />
        </marker>
        <marker
          id="ll-arrow-prev"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5"
          markerHeight="5"
          orient="auto"
        >
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#A371F7" />
        </marker>
      </defs>

      {/* Tiêu đề */}
      <text
        x={16}
        y={18}
        fill="#8B949E"
        fontSize={11}
        fontFamily="var(--font-mono), monospace"
      >
        {snapshot.label ??
          (isCircular
            ? "DSLK Vòng (Circular)"
            : isDoubly
              ? "DSLK Kép (Doubly)"
              : "DSLK Đơn (Singly)")}
      </text>

      {detachedNodes.length > 0 && (
        <text
          x={16}
          y={detachedY - 14}
          fill="#8B949E"
          fontSize={10}
          fontFamily="var(--font-mono), monospace"
        >
          Node tạm / đang cấp phát:
        </text>
      )}

      {/* Mũi tên liên kết nextId & prevId */}
      {snapshot.nodes.map((node) => {
        const src = positioned.get(node.id);
        if (!src) return null;

        const nextTarget = node.nextId ? positioned.get(node.nextId) : null;
        const startX = src.x + nodeW - nextW / 2;
        const startY = src.y + nodeH / 2;

        // Xử lý vòng (tail -> head)
        if (
          isCircular &&
          nextTarget &&
          node.nextId === snapshot.headId &&
          orderedChain.length > 1 &&
          src.row === 0
        ) {
          const endX = nextTarget.x + nodeW / 2;
          const endY = nextTarget.y + nodeH;
          const arcY = mainY + nodeH + 42;
          return (
            <motion.path
              key={`next-${node.id}`}
              d={`M ${startX} ${startY} C ${startX + 30} ${arcY}, ${endX - 30} ${arcY}, ${endX} ${endY + 3}`}
              fill="none"
              stroke="#38BDF8"
              strokeWidth={1.6}
              markerEnd="url(#ll-arrow-accent)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            />
          );
        }

        return (
          <g key={`links-${node.id}`}>
            {/* Mũi tên next */}
            {nextTarget ? (
              src.row === nextTarget.row && nextTarget.x > src.x ? (
                <line
                  x1={startX}
                  y1={startY - (isDoubly ? 4 : 0)}
                  x2={nextTarget.x - 3}
                  y2={nextTarget.y + nodeH / 2 - (isDoubly ? 4 : 0)}
                  stroke="#8B949E"
                  strokeWidth={1.6}
                  markerEnd="url(#ll-arrow)"
                />
              ) : (
                <path
                  d={`M ${startX} ${startY} C ${startX + 26} ${startY - 34}, ${nextTarget.x - 26} ${nextTarget.y - 34}, ${nextTarget.x - 3} ${nextTarget.y + nodeH / 2}`}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth={1.6}
                  markerEnd="url(#ll-arrow-accent)"
                />
              )
            ) : (
              src.row === 0 && (
                <line
                  x1={startX}
                  y1={startY}
                  x2={nullX - 3}
                  y2={mainY + nodeH / 2}
                  stroke="#8B949E"
                  strokeWidth={1.5}
                  markerEnd="url(#ll-arrow)"
                />
              )
            )}

            {/* Mũi tên prev cho DSLK kép */}
            {isDoubly &&
              node.prevId &&
              positioned.get(node.prevId) &&
              (() => {
                const prevTarget = positioned.get(node.prevId)!;
                const px1 = src.x + prevW / 2;
                const py1 = src.y + nodeH / 2 + 8;
                const px2 = prevTarget.x + nodeW + 3;
                const py2 = prevTarget.y + nodeH / 2 + 8;
                return (
                  <line
                    x1={px1}
                    y1={py1}
                    x2={px2}
                    y2={py2}
                    stroke="#A371F7"
                    strokeWidth={1.4}
                    strokeDasharray="3 2"
                    markerEnd="url(#ll-arrow-prev)"
                  />
                );
              })()}
          </g>
        );
      })}

      {/* Ô NULL cuối danh sách (hoặc khi head == NULL) */}
      {(!isCircular || orderedChain.length === 0) && (
        <g transform={`translate(${orderedChain.length === 0 ? padX : nullX}, ${mainY + 6})`}>
          <rect
            width={44}
            height={30}
            rx={3}
            fill="#161B22"
            stroke="#F85149"
            strokeOpacity={0.65}
            strokeDasharray="3 2"
          />
          <text
            x={22}
            y={19}
            textAnchor="middle"
            fill="#FF7B72"
            fontSize={10}
            fontWeight={700}
            fontFamily="var(--font-mono), monospace"
          >
            NULL
          </text>
        </g>
      )}

      {/* Các Node [prev | info | next] */}
      <AnimatePresence>
        {snapshot.nodes.map((node) => {
          const pos = positioned.get(node.id);
          if (!pos) return null;
          const st = getStateStyle(node.state);

          return (
            <motion.g
              key={node.id}
              initial={{ opacity: 0, scale: 0.85, x: pos.x, y: pos.y }}
              animate={{ opacity: 1, scale: 1, x: pos.x, y: pos.y }}
              exit={{ opacity: 0, scale: 0.75 }}
              transition={SVG_SPRING}
            >
              {/* Khung ngoài Node */}
              <motion.rect
                width={nodeW}
                height={nodeH}
                rx={3}
                animate={{ fill: st.fill, stroke: st.stroke }}
                transition={{ duration: 0.2 }}
                strokeWidth={1.75}
                strokeDasharray={st.dashed ? "4 3" : undefined}
              />

              {/* Ô prev nếu là DSLK kép */}
              {isDoubly && (
                <>
                  <line
                    x1={prevW}
                    y1={0}
                    x2={prevW}
                    y2={nodeH}
                    stroke={st.stroke}
                    strokeWidth={1}
                  />
                  <circle
                    cx={prevW / 2}
                    cy={nodeH / 2}
                    r={3}
                    fill={node.prevId ? "#A371F7" : "#484F58"}
                  />
                </>
              )}

              {/* Ô info */}
              <text
                x={prevW + infoW / 2}
                y={nodeH / 2 + 5}
                textAnchor="middle"
                fill={st.text}
                fontSize={13}
                fontWeight={700}
                fontFamily="var(--font-mono), monospace"
              >
                {String(node.info)}
              </text>

              {/* Vách ngăn info | next */}
              <line
                x1={prevW + infoW}
                y1={0}
                x2={prevW + infoW}
                y2={nodeH}
                stroke={st.stroke}
                strokeWidth={1}
              />

              {/* Chấm địa chỉ next */}
              <circle
                cx={prevW + infoW + nextW / 2}
                cy={nodeH / 2}
                r={3.5}
                fill={node.nextId ? "#E6EDF3" : "#F85149"}
              />

              {/* Nhãn nhỏ tên trường hoặc địa chỉ */}
              {node.address && (
                <text
                  x={nodeW / 2}
                  y={nodeH + 12}
                  textAnchor="middle"
                  fill="#6E7681"
                  fontSize={9}
                  fontFamily="var(--font-mono), monospace"
                >
                  {node.address}
                </text>
              )}
            </motion.g>
          );
        })}
      </AnimatePresence>

      {/* Nhãn con trỏ head, P, Q, NULL di chuyển mượt */}
      {(snapshot.pointers ?? []).map((ptr, idx) => {
        const targetStr = String(ptr.target);
        const pos = positioned.get(targetStr);
        let tx = 0;
        let ty = 0;

        if (pos) {
          tx = pos.x + nodeW / 2;
          ty = pos.y - 10;
        } else if (targetStr === "NULL") {
          tx = (orderedChain.length === 0 ? padX : nullX) + 22;
          ty = mainY - 4;
        } else {
          return null;
        }

        const sameList = ptrByTarget.get(targetStr) ?? [];
        const stackIdx = Math.max(0, sameList.indexOf(ptr));
        const color = getPointerColor(ptr.name, ptr.color);
        const pillW = Math.max(30, ptr.name.length * 7.5 + 10);

        return (
          <motion.g
            key={`ll-ptr-${ptr.name}-${idx}`}
            initial={false}
            animate={{ x: tx, y: ty - stackIdx * 21 }}
            transition={SVG_SPRING}
          >
            {stackIdx === 0 && (
              <>
                <line
                  x1={0}
                  y1={-4}
                  x2={0}
                  y2={7}
                  stroke={color}
                  strokeWidth={1.6}
                />
                <polygon points="-4,4 4,4 0,10" fill={color} />
              </>
            )}
            <rect
              x={-pillW / 2}
              y={-21}
              width={pillW}
              height={16}
              rx={3}
              fill="#0D1117"
              stroke={color}
              strokeWidth={1.25}
            />
            <text
              x={0}
              y={-10}
              textAnchor="middle"
              fill={color}
              fontSize={10}
              fontWeight={700}
              fontFamily="var(--font-mono), monospace"
            >
              {ptr.name}
            </text>
          </motion.g>
        );
      })}
    </svg>
  );
}

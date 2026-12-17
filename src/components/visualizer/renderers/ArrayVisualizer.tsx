"use client";

import { motion } from "framer-motion";
import type { ArraySnapshot, PointerMarker } from "@/lib/viz/types";
import { getPointerColor, getStateStyle, SVG_SPRING } from "@/lib/viz/theme";

interface ArrayVisualizerProps {
  snapshot: ArraySnapshot;
}

const CELL_W = 56;
const CELL_H = 44;
const CELL_GAP = 8;

function groupPointersByTarget(pointers: PointerMarker[] = []) {
  const map = new Map<string, PointerMarker[]>();
  for (const ptr of pointers) {
    const key = String(ptr.target);
    const list = map.get(key) ?? [];
    list.push(ptr);
    map.set(key, list);
  }
  return map;
}

export function ArrayVisualizer({ snapshot }: ArrayVisualizerProps) {
  // Chế độ mảng 2 chiều (ma trận)
  if (snapshot.matrix && snapshot.matrix.length > 0) {
    const rows = snapshot.matrix;
    const colCount = Math.max(...rows.map((r) => r.length), 1);
    const cellW = 48;
    const cellH = 38;
    const gap = 5;
    const padLeft = 42;
    const padTop = 34;
    const width = Math.max(260, padLeft + colCount * (cellW + gap) + 24);
    const height = Math.max(160, padTop + rows.length * (cellH + gap) + 24);
    const ptrMap = groupPointersByTarget(snapshot.pointers);

    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-full max-h-[380px]"
        role="img"
        aria-label={snapshot.label ?? "Mảng 2 chiều"}
      >
        {snapshot.label && (
          <text
            x={padLeft}
            y={16}
            fill="#8B949E"
            fontSize={11}
            fontFamily="var(--font-mono), monospace"
          >
            {snapshot.label}
          </text>
        )}

        {/* Chỉ số cột */}
        {Array.from({ length: colCount }).map((_, c) => (
          <text
            key={`col-${c}`}
            x={padLeft + c * (cellW + gap) + cellW / 2}
            y={padTop - 8}
            textAnchor="middle"
            fill="#8B949E"
            fontSize={10}
            fontFamily="var(--font-mono), monospace"
          >
            [{c}]
          </text>
        ))}

        {rows.map((row, r) => (
          <g key={`row-${r}`}>
            <text
              x={padLeft - 10}
              y={padTop + r * (cellH + gap) + cellH / 2 + 4}
              textAnchor="end"
              fill="#8B949E"
              fontSize={10}
              fontFamily="var(--font-mono), monospace"
            >
              [{r}]
            </text>
            {row.map((cell, c) => {
              const x = padLeft + c * (cellW + gap);
              const y = padTop + r * (cellH + gap);
              const st = getStateStyle(cell.state);
              const cellPtrs = ptrMap.get(`${r},${c}`) ?? [];

              return (
                <motion.g
                  key={cell.id ?? `${r}-${c}`}
                  animate={{ x, y }}
                  transition={SVG_SPRING}
                >
                  <motion.rect
                    width={cellW}
                    height={cellH}
                    rx={3}
                    animate={{ fill: st.fill, stroke: st.stroke }}
                    transition={{ duration: 0.2 }}
                    strokeWidth={1.5}
                    strokeDasharray={st.dashed ? "4 3" : undefined}
                  />
                  <text
                    x={cellW / 2}
                    y={cellH / 2 + 5}
                    textAnchor="middle"
                    fill={st.text}
                    fontSize={13}
                    fontWeight={600}
                    fontFamily="var(--font-mono), monospace"
                  >
                    {String(cell.value)}
                  </text>
                  {cellPtrs.map((ptr, pIdx) => {
                    const color = getPointerColor(ptr.name, ptr.color);
                    return (
                      <g
                        key={`${ptr.name}-${pIdx}`}
                        transform={`translate(${cellW - 4 - pIdx * 20}, -6)`}
                      >
                        <rect
                          x={-10}
                          y={-7}
                          width={20}
                          height={14}
                          rx={2}
                          fill="#0D1117"
                          stroke={color}
                          strokeWidth={1}
                        />
                        <text
                          textAnchor="middle"
                          y={3}
                          fill={color}
                          fontSize={9}
                          fontWeight={600}
                          fontFamily="var(--font-mono), monospace"
                        >
                          {ptr.name}
                        </text>
                      </g>
                    );
                  })}
                </motion.g>
              );
            })}
          </g>
        ))}
      </svg>
    );
  }

  // Chế độ mảng 1 chiều
  const items = snapshot.items ?? [];
  const ptrMap = groupPointersByTarget(snapshot.pointers);
  const maxTopPointers = Math.max(
    1,
    ...items.map((_, idx) => (ptrMap.get(String(idx)) ?? []).length)
  );

  const padX = 32;
  const topSpace = 28 + maxTopPointers * 22;
  const bottomSpace = 44;
  const totalContentW = Math.max(1, items.length) * (CELL_W + CELL_GAP) - CELL_GAP;
  const width = Math.max(320, padX * 2 + totalContentW);
  const height = topSpace + CELL_H + bottomSpace;
  const startX = (width - totalContentW) / 2;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-full max-h-[340px]"
      role="img"
      aria-label={snapshot.label ?? "Mảng 1 chiều"}
    >
      <defs>
        <marker
          id="arr-ptr-down"
          viewBox="0 0 10 10"
          refX="5"
          refY="8"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M1 2 L5 8 L9 2 Z" fill="currentColor" />
        </marker>
      </defs>

      {snapshot.label && (
        <text
          x={16}
          y={18}
          fill="#8B949E"
          fontSize={11}
          fontFamily="var(--font-mono), monospace"
        >
          {snapshot.label}
        </text>
      )}

      {/* Vùng đoạn chỉ số [left, right] đang xét */}
      {snapshot.activeRange && items.length > 0 && (
        (() => {
          const [l, r] = snapshot.activeRange;
          const clampedL = Math.max(0, Math.min(items.length - 1, l));
          const clampedR = Math.max(clampedL, Math.min(items.length - 1, r));
          const rx = startX + clampedL * (CELL_W + CELL_GAP) - 5;
          const rw =
            (clampedR - clampedL + 1) * (CELL_W + CELL_GAP) - CELL_GAP + 10;
          return (
            <rect
              x={rx}
              y={topSpace - 6}
              width={rw}
              height={CELL_H + 12}
              rx={4}
              fill="#38BDF8"
              fillOpacity={0.05}
              stroke="#38BDF8"
              strokeOpacity={0.35}
              strokeDasharray="4 3"
            />
          );
        })()
      )}

      {/* Cung cong thể hiện hoán đổi 2 phần tử */}
      {snapshot.swapPair &&
        snapshot.swapPair[0] >= 0 &&
        snapshot.swapPair[1] >= 0 &&
        snapshot.swapPair[0] < items.length &&
        snapshot.swapPair[1] < items.length &&
        snapshot.swapPair[0] !== snapshot.swapPair[1] &&
        (() => {
          const [a, b] = snapshot.swapPair;
          const x1 = startX + a * (CELL_W + CELL_GAP) + CELL_W / 2;
          const x2 = startX + b * (CELL_W + CELL_GAP) + CELL_W / 2;
          const yBase = topSpace + CELL_H + 26;
          const midX = (x1 + x2) / 2;
          const arcY = yBase + Math.min(34, Math.abs(x2 - x1) * 0.25);
          return (
            <g>
              <motion.path
                d={`M ${x1} ${yBase} Q ${midX} ${arcY} ${x2} ${yBase}`}
                fill="none"
                stroke="#F78166"
                strokeWidth={1.75}
                strokeDasharray="4 2"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.3 }}
              />
              <text
                x={midX}
                y={arcY + 4}
                textAnchor="middle"
                fill="#FFA198"
                fontSize={10}
                fontFamily="var(--font-mono), monospace"
              >
                swap
              </text>
            </g>
          );
        })()}

      {/* Các ô phần tử mảng */}
      {items.length === 0 ? (
        <text
          x={width / 2}
          y={height / 2}
          textAnchor="middle"
          fill="#8B949E"
          fontSize={12}
          fontFamily="var(--font-mono), monospace"
        >
          [ Mảng rỗng ]
        </text>
      ) : (
        items.map((cell, idx) => {
          const x = startX + idx * (CELL_W + CELL_GAP);
          const y = topSpace;
          const st = getStateStyle(cell.state);

          return (
            <g key={`slot-${idx}`}>
              {/* Chỉ số phía dưới */}
              <text
                x={x + CELL_W / 2}
                y={y + CELL_H + 17}
                textAnchor="middle"
                fill="#8B949E"
                fontSize={11}
                fontFamily="var(--font-mono), monospace"
              >
                [{idx}]
              </text>

              <motion.g
                key={cell.id ?? `cell-${idx}`}
                initial={false}
                animate={{ x, y }}
                transition={SVG_SPRING}
              >
                <motion.rect
                  width={CELL_W}
                  height={CELL_H}
                  rx={3}
                  animate={{ fill: st.fill, stroke: st.stroke }}
                  transition={{ duration: 0.2 }}
                  strokeWidth={1.75}
                  strokeDasharray={st.dashed ? "4 3" : undefined}
                />
                <text
                  x={CELL_W / 2}
                  y={CELL_H / 2 + 5}
                  textAnchor="middle"
                  fill={st.text}
                  fontSize={14}
                  fontWeight={700}
                  fontFamily="var(--font-mono), monospace"
                >
                  {String(cell.value)}
                </text>
                {cell.label && (
                  <text
                    x={CELL_W / 2}
                    y={CELL_H - 5}
                    textAnchor="middle"
                    fill="#8B949E"
                    fontSize={9}
                    fontFamily="var(--font-mono), monospace"
                  >
                    {cell.label}
                  </text>
                )}
              </motion.g>
            </g>
          );
        })
      )}

      {/* Nhãn con trỏ i, j, mid, P, Q... chuyển động mượt giữa các chỉ số */}
      {(snapshot.pointers ?? []).map((ptr, pGlobalIdx) => {
        const idxNum = Number(ptr.target);
        if (Number.isNaN(idxNum) || idxNum < 0 || idxNum >= items.length) {
          return null;
        }
        const sameTargetPtrs = ptrMap.get(String(ptr.target)) ?? [];
        const stackOffset = sameTargetPtrs.indexOf(ptr);
        const targetX = startX + idxNum * (CELL_W + CELL_GAP) + CELL_W / 2;
        const targetY = topSpace - 10 - stackOffset * 22;
        const color = getPointerColor(ptr.name, ptr.color);
        const pillW = Math.max(24, ptr.name.length * 8 + 10);

        return (
          <motion.g
            key={`ptr-${ptr.name}-${pGlobalIdx}`}
            initial={false}
            animate={{ x: targetX, y: targetY }}
            transition={SVG_SPRING}
          >
            {stackOffset === 0 && (
              <line
                x1={0}
                y1={-4}
                x2={0}
                y2={8}
                stroke={color}
                strokeWidth={1.6}
              />
            )}
            {stackOffset === 0 && (
              <polygon points="-4,4 4,4 0,10" fill={color} />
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

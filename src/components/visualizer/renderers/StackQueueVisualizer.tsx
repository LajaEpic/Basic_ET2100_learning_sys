"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { PointerMarker, StackQueueSnapshot } from "@/lib/viz/types";
import { getPointerColor, getStateStyle, SVG_SPRING } from "@/lib/viz/theme";

interface StackQueueVisualizerProps {
  snapshot: StackQueueSnapshot;
}

const ACTION_BADGE: Record<
  NonNullable<StackQueueSnapshot["lastAction"]>,
  { label: string; color: string }
> = {
  push: { label: "PUSH", color: "#3FB950" },
  pop: { label: "POP", color: "#F85149" },
  enqueue: { label: "ENQUEUE", color: "#3FB950" },
  dequeue: { label: "DEQUEUE", color: "#F85149" },
  peek: { label: "PEEK", color: "#38BDF8" },
  none: { label: "", color: "#8B949E" },
};

export function StackQueueVisualizer({ snapshot }: StackQueueVisualizerProps) {
  const items = snapshot.items;
  const actionInfo = snapshot.lastAction
    ? ACTION_BADGE[snapshot.lastAction]
    : undefined;

  // 1. Chế độ Ngăn xếp LIFO (Cột đứng)
  if (snapshot.variant === "stack") {
    const capacity = Math.max(snapshot.capacity ?? 6, items.length, 4);
    const slotW = 110;
    const slotH = 34;
    const gap = 6;
    const padTop = 44;
    const padBottom = 34;
    const bucketH = capacity * (slotH + gap) + 12;
    const width = 380;
    const height = padTop + bucketH + padBottom;
    const bucketX = (width - slotW) / 2;
    const baseY = padTop + bucketH;

    const topIdx = items.length - 1;
    const topY =
      topIdx >= 0 ? baseY - 10 - topIdx * (slotH + gap) - slotH / 2 : baseY - 8;

    const stackPtrs: PointerMarker[] = snapshot.pointers?.length
      ? snapshot.pointers
      : [{ name: "S", target: topIdx }];

    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-full max-h-[360px]"
        role="img"
        aria-label={snapshot.label ?? "Ngăn xếp LIFO"}
      >
        <text
          x={16}
          y={20}
          fill="#8B949E"
          fontSize={11}
          fontFamily="var(--font-mono), monospace"
        >
          {snapshot.label ?? "Ngăn xếp (Stack LIFO)"}
        </text>

        {actionInfo && actionInfo.label && (
          <g transform={`translate(${width - 82}, 10)`}>
            <rect
              width={66}
              height={18}
              rx={3}
              fill="#161B22"
              stroke={actionInfo.color}
            />
            <text
              x={33}
              y={12}
              textAnchor="middle"
              fill={actionInfo.color}
              fontSize={10}
              fontWeight={700}
              fontFamily="var(--font-mono), monospace"
            >
              {actionInfo.label}
            </text>
          </g>
        )}

        {/* Khung chữ U của Stack */}
        <path
          d={`M ${bucketX - 8} ${padTop} L ${bucketX - 8} ${baseY} L ${bucketX + slotW + 8} ${baseY} L ${bucketX + slotW + 8} ${padTop}`}
          fill="none"
          stroke="#30363D"
          strokeWidth={2.5}
          strokeLinejoin="round"
        />

        <text
          x={bucketX + slotW / 2}
          y={baseY + 18}
          textAnchor="middle"
          fill="#6E7681"
          fontSize={10}
          fontFamily="var(--font-mono), monospace"
        >
          Đáy Stack (Bottom)
        </text>

        {/* Các phần tử từ đáy lên đỉnh */}
        <AnimatePresence>
          {items.map((item, idx) => {
            const y = baseY - 10 - idx * (slotH + gap) - slotH;
            const st = getStateStyle(item.state);
            return (
              <motion.g
                key={item.id}
                initial={{ opacity: 0, x: bucketX, y: padTop - 28 }}
                animate={{ opacity: 1, x: bucketX, y }}
                exit={{ opacity: 0, x: bucketX, y: padTop - 34 }}
                transition={SVG_SPRING}
              >
                <motion.rect
                  width={slotW}
                  height={slotH}
                  rx={3}
                  animate={{ fill: st.fill, stroke: st.stroke }}
                  strokeWidth={1.6}
                />
                <text
                  x={slotW / 2}
                  y={slotH / 2 + 5}
                  textAnchor="middle"
                  fill={st.text}
                  fontSize={13}
                  fontWeight={700}
                  fontFamily="var(--font-mono), monospace"
                >
                  {String(item.value)}
                </text>
                <text
                  x={-18}
                  y={slotH / 2 + 4}
                  textAnchor="end"
                  fill="#6E7681"
                  fontSize={10}
                  fontFamily="var(--font-mono), monospace"
                >
                  [{idx}]
                </text>
              </motion.g>
            );
          })}
        </AnimatePresence>

        {/* Con trỏ S / top */}
        {stackPtrs.map((ptr, idx) => {
          const targetIdx = Number(ptr.target);
          const py =
            !Number.isNaN(targetIdx) && targetIdx >= 0
              ? baseY - 10 - targetIdx * (slotH + gap) - slotH / 2
              : topY;
          const color = getPointerColor(ptr.name, ptr.color ?? "#A371F7");
          return (
            <motion.g
              key={`st-ptr-${ptr.name}-${idx}`}
              initial={false}
              animate={{ x: bucketX + slotW + 16, y: py + idx * 18 }}
              transition={SVG_SPRING}
            >
              <line
                x1={0}
                y1={0}
                x2={18}
                y2={0}
                stroke={color}
                strokeWidth={1.75}
              />
              <polygon points="0,0 7,-4 7,4" fill={color} />
              <rect
                x={20}
                y={-9}
                width={Math.max(40, ptr.name.length * 7 + 12)}
                height={18}
                rx={3}
                fill="#0D1117"
                stroke={color}
              />
              <text
                x={20 + Math.max(40, ptr.name.length * 7 + 12) / 2}
                y={4}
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

  // 2. Chế độ Hàng đợi FIFO / Hàng đợi ưu tiên (Hàng ngang)
  const isPriority = snapshot.variant === "priority_queue";
  const boxW = 64;
  const boxH = isPriority ? 52 : 42;
  const gap = 10;
  const padX = 56;
  const rowY = 76;
  const totalW = Math.max(1, items.length) * (boxW + gap) - gap;
  const width = Math.max(420, padX * 2 + totalW);
  const height = 185;
  const startX = (width - totalW) / 2;

  const defaultPtrs: PointerMarker[] =
    items.length > 0
      ? [
          { name: "F", target: 0 },
          { name: "R", target: items.length - 1 },
        ]
      : [];
  const ptrs: PointerMarker[] = snapshot.pointers?.length
    ? snapshot.pointers
    : defaultPtrs;

  const ptrMap = new Map<string, typeof ptrs>();
  for (const p of ptrs) {
    const k = String(p.target);
    const list = ptrMap.get(k) ?? [];
    list.push(p);
    ptrMap.set(k, list);
  }

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-full max-h-[320px]"
      role="img"
      aria-label={snapshot.label ?? "Hàng đợi FIFO"}
    >
      <text
        x={16}
        y={20}
        fill="#8B949E"
        fontSize={11}
        fontFamily="var(--font-mono), monospace"
      >
        {snapshot.label ??
          (isPriority
            ? "Hàng đợi ưu tiên (Priority Queue)"
            : "Hàng đợi (Queue FIFO)")}
      </text>

      {actionInfo && actionInfo.label && (
        <g transform={`translate(${width - 94}, 10)`}>
          <rect
            width={78}
            height={18}
            rx={3}
            fill="#161B22"
            stroke={actionInfo.color}
          />
          <text
            x={39}
            y={12}
            textAnchor="middle"
            fill={actionInfo.color}
            fontSize={10}
            fontWeight={700}
            fontFamily="var(--font-mono), monospace"
          >
            {actionInfo.label}
          </text>
        </g>
      )}

      {/* Đường ray ống hàng đợi */}
      <line
        x1={26}
        y1={rowY - 8}
        x2={width - 26}
        y2={rowY - 8}
        stroke="#30363D"
        strokeWidth={2}
      />
      <line
        x1={26}
        y1={rowY + boxH + 8}
        x2={width - 26}
        y2={rowY + boxH + 8}
        stroke="#30363D"
        strokeWidth={2}
      />
      <text
        x={26}
        y={rowY + boxH + 26}
        fill="#3FB950"
        fontSize={10}
        fontFamily="var(--font-mono), monospace"
      >
        ← Dequeue (Đầu F)
      </text>
      <text
        x={width - 26}
        y={rowY + boxH + 26}
        textAnchor="end"
        fill="#F78166"
        fontSize={10}
        fontFamily="var(--font-mono), monospace"
      >
        Enqueue (Cuối R) ←
      </text>

      {items.length === 0 ? (
        <text
          x={width / 2}
          y={rowY + boxH / 2 + 4}
          textAnchor="middle"
          fill="#8B949E"
          fontSize={12}
          fontFamily="var(--font-mono), monospace"
        >
          [ Hàng đợi rỗng ]
        </text>
      ) : (
        <AnimatePresence>
          {items.map((item, idx) => {
            const x = startX + idx * (boxW + gap);
            const st = getStateStyle(item.state);
            return (
              <motion.g
                key={item.id}
                initial={{ opacity: 0, x: x + 40, y: rowY }}
                animate={{ opacity: 1, x, y: rowY }}
                exit={{ opacity: 0, x: x - 40, y: rowY }}
                transition={SVG_SPRING}
              >
                <motion.rect
                  width={boxW}
                  height={boxH}
                  rx={3}
                  animate={{ fill: st.fill, stroke: st.stroke }}
                  strokeWidth={1.6}
                />
                <text
                  x={boxW / 2}
                  y={isPriority ? 23 : boxH / 2 + 5}
                  textAnchor="middle"
                  fill={st.text}
                  fontSize={13}
                  fontWeight={700}
                  fontFamily="var(--font-mono), monospace"
                >
                  {String(item.value)}
                </text>
                {isPriority && item.priority !== undefined && (
                  <text
                    x={boxW / 2}
                    y={41}
                    textAnchor="middle"
                    fill="#E3B341"
                    fontSize={10}
                    fontFamily="var(--font-mono), monospace"
                  >
                    p={item.priority}
                  </text>
                )}
              </motion.g>
            );
          })}
        </AnimatePresence>
      )}

      {/* Con trỏ F / front, R / rear */}
      {ptrs.map((ptr, idx) => {
        const targetIdx = Number(ptr.target);
        if (
          Number.isNaN(targetIdx) ||
          targetIdx < 0 ||
          targetIdx >= items.length
        ) {
          return null;
        }
        const same = ptrMap.get(String(ptr.target)) ?? [];
        const stackIdx = Math.max(0, same.indexOf(ptr));
        const tx = startX + targetIdx * (boxW + gap) + boxW / 2;
        const ty = rowY - 14 - stackIdx * 20;
        const color = getPointerColor(ptr.name, ptr.color);
        const pillW = Math.max(24, ptr.name.length * 8 + 10);

        return (
          <motion.g
            key={`q-ptr-${ptr.name}-${idx}`}
            initial={false}
            animate={{ x: tx, y: ty }}
            transition={SVG_SPRING}
          >
            {stackIdx === 0 && (
              <>
                <line
                  x1={0}
                  y1={-4}
                  x2={0}
                  y2={6}
                  stroke={color}
                  strokeWidth={1.6}
                />
                <polygon points="-4,3 4,3 0,9" fill={color} />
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

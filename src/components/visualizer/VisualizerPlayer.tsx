"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  PanelRightClose,
  PanelRightOpen,
  Info,
} from "lucide-react";
import type { ExecutionTrace, TraceStep } from "@/lib/viz/types";
import { VISUAL_STATE_STYLES } from "@/lib/viz/theme";
import { Level1Inspector } from "./Level1Inspector";
import { SnapshotRenderer } from "./SnapshotRenderer";

export interface VisualizerPlayerProps {
  trace: ExecutionTrace;
  onStepChange?: (step: TraceStep, index: number) => void;
  defaultSidePanelOpen?: boolean;
}

const SPEED_OPTIONS = [0.5, 1, 1.5, 2] as const;
type PlaybackSpeed = (typeof SPEED_OPTIONS)[number];

const LEGEND_STATES = [
  "active",
  "comparing",
  "swapping",
  "visited",
  "found",
  "removed",
] as const;

export function VisualizerPlayer({
  trace,
  onStepChange,
  defaultSidePanelOpen = true,
}: VisualizerPlayerProps) {
  const totalSteps = trace.steps.length;
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [sideOpen, setSideOpen] = useState(defaultSidePanelOpen);

  // Zoom & Pan state cho Canvas SVG
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({ dragging: false, startX: 0, startY: 0, originX: 0, originY: 0 });

  // Reset khi nạp trace mới
  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [trace]);

  const safeIndex =
    totalSteps > 0 ? Math.min(Math.max(stepIndex, 0), totalSteps - 1) : 0;
  const currentStep = trace.steps[safeIndex];
  const prevStep = safeIndex > 0 ? trace.steps[safeIndex - 1] : undefined;

  useEffect(() => {
    if (currentStep && onStepChange) {
      onStepChange(currentStep, safeIndex);
    }
  }, [currentStep, safeIndex, onStepChange]);

  // Bộ đếm thời gian phát tự động
  useEffect(() => {
    if (!isPlaying || totalSteps <= 1) return;
    if (safeIndex >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }
    const intervalMs = Math.round(1000 / speed);
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => {
        if (prev >= totalSteps - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, intervalMs);

    return () => window.clearTimeout(timer);
  }, [isPlaying, safeIndex, totalSteps, speed]);

  const handleStepBack = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleStepForward = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.min(totalSteps - 1, prev + 1));
  }, [totalSteps]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setStepIndex(0);
  }, []);

  const handleTogglePlay = useCallback(() => {
    if (totalSteps <= 1) return;
    if (!isPlaying && safeIndex >= totalSteps - 1) {
      setStepIndex(0);
    }
    setIsPlaying((p) => !p);
  }, [isPlaying, safeIndex, totalSteps]);

  const handleZoomIn = () =>
    setZoom((z) => Math.min(2.4, Number((z + 0.2).toFixed(2))));
  const handleZoomOut = () =>
    setZoom((z) => Math.max(0.5, Number((z - 0.2).toFixed(2))));
  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  if (totalSteps === 0 || !currentStep) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-[#0D1117] border border-[#30363D] rounded-[3px] p-6 text-xs text-[#8B949E]">
        Chưa có dữ liệu bước thực thi (<code>ExecutionTrace.steps</code> rỗng).
      </div>
    );
  }

  return (
    <div className="h-full w-full flex flex-col bg-[#0D1117] border border-[#30363D] rounded-[3px] overflow-hidden select-none">
      {/* Header tiêu đề + Iteration Label + Nút thu gọn panel Mức 1 */}
      <div className="h-9 shrink-0 bg-[#161B22] border-b border-[#30363D] px-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-semibold text-[#E6EDF3] truncate">
            {trace.title}
          </span>
          <span className="shrink-0 text-[10px] font-mono px-1.5 py-0.5 rounded-[2px] bg-[#0D1117] border border-[#30363D] text-[#38BDF8]">
            {trace.algorithmType}
          </span>
          {trace.truncated && (
            <span className="shrink-0 text-[10px] font-mono px-1.5 py-0.5 rounded-[2px] bg-[#2D2310] border border-[#E3B341]/50 text-[#F2CC60]">
              Giới hạn bước
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline-block text-[11px] font-mono text-[#E3B341] bg-[#2D2310] border border-[#E3B341]/40 px-2 py-0.5 rounded-[2px] max-w-[260px] truncate">
            {currentStep.iterationLabel}
          </span>
          <button
            type="button"
            onClick={() => setSideOpen((v) => !v)}
            title={sideOpen ? "Thu gọn cột Biến & Call Stack" : "Mở cột Biến & Call Stack"}
            className="h-6 px-2 flex items-center gap-1 rounded-[3px] border border-[#30363D] bg-[#0D1117] hover:border-[#38BDF8] text-[11px] text-[#8B949E] hover:text-[#E6EDF3] transition-colors cursor-pointer"
          >
            {sideOpen ? (
              <PanelRightClose className="w-3.5 h-3.5" />
            ) : (
              <PanelRightOpen className="w-3.5 h-3.5" />
            )}
            <span className="hidden md:inline">
              {sideOpen ? "Ẩn Mức 1" : "Hiện Mức 1"}
            </span>
          </button>
        </div>
      </div>

      {/* Thanh điều khiển Playback & Timeline */}
      <div className="shrink-0 bg-[#161B22] border-b border-[#30363D] px-2.5 py-1.5 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleReset}
            title="Reset về bước đầu"
            className="h-7 w-7 flex items-center justify-center rounded-[3px] border border-[#30363D] bg-[#0D1117] hover:bg-[#21262D] text-[#E6EDF3] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleStepBack}
            disabled={safeIndex <= 0}
            title="Lùi 1 bước"
            className="h-7 w-7 flex items-center justify-center rounded-[3px] border border-[#30363D] bg-[#0D1117] hover:bg-[#21262D] disabled:opacity-40 disabled:cursor-not-allowed text-[#E6EDF3] transition-colors cursor-pointer"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleTogglePlay}
            disabled={totalSteps <= 1}
            title={isPlaying ? "Tạm dừng" : "Phát tự động"}
            className="h-7 px-2.5 flex items-center gap-1 rounded-[3px] border border-[#2EA043] bg-[#238636] hover:bg-[#2EA043] disabled:opacity-40 text-xs font-medium text-white transition-colors cursor-pointer"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Play</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleStepForward}
            disabled={safeIndex >= totalSteps - 1}
            title="Tiến 1 bước"
            className="h-7 w-7 flex items-center justify-center rounded-[3px] border border-[#30363D] bg-[#0D1117] hover:bg-[#21262D] disabled:opacity-40 disabled:cursor-not-allowed text-[#E6EDF3] transition-colors cursor-pointer"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Thanh kéo Timeline */}
        <div className="flex-1 min-w-[140px] flex items-center gap-2">
          <input
            type="range"
            aria-label="Thanh tua từng bước"
            min={0}
            max={Math.max(0, totalSteps - 1)}
            value={safeIndex}
            onChange={(e) => {
              setIsPlaying(false);
              setStepIndex(Number(e.target.value));
            }}
            className="w-full h-1.5 accent-[#38BDF8] bg-[#30363D] rounded-[2px] cursor-pointer"
          />
          <span className="shrink-0 font-mono text-[11px] text-[#E6EDF3] min-w-[78px] text-right">
            Bước {safeIndex + 1} / {totalSteps}
          </span>
        </div>

        {/* Tốc độ */}
        <div className="flex items-center gap-0.5 bg-[#0D1117] border border-[#30363D] rounded-[3px] p-0.5">
          {SPEED_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setSpeed(opt)}
              className={`px-1.5 py-0.5 text-[10px] font-mono rounded-[2px] transition-colors cursor-pointer ${
                speed === opt
                  ? "bg-[#38BDF8]/20 text-[#38BDF8] font-semibold"
                  : "text-[#8B949E] hover:text-[#E6EDF3]"
              }`}
            >
              {opt}x
            </button>
          ))}
        </div>
      </div>

      {/* Thân chính: Vùng SVG + Mô tả (trái) & Cột Mức 1 (phải, thu gọn được) */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row">
        {/* Vùng chính */}
        <div className="flex-1 min-w-0 min-h-[260px] flex flex-col bg-[#0D1117]">
          {/* Thanh chú giải màu + Zoom controls */}
          <div className="shrink-0 px-2.5 py-1 border-b border-[#30363D] bg-[#0D1117] flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2.5">
              {LEGEND_STATES.map((st) => {
                const style = VISUAL_STATE_STYLES[st];
                return (
                  <span
                    key={st}
                    className="flex items-center gap-1 text-[10px] text-[#8B949E]"
                  >
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-[2px] border"
                      style={{
                        backgroundColor: style.fill,
                        borderColor: style.stroke,
                        borderStyle: style.dashed ? "dashed" : "solid",
                      }}
                    />
                    {style.badgeLabel}
                  </span>
                );
              })}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleZoomOut}
                title="Thu nhỏ"
                className="h-6 w-6 flex items-center justify-center rounded-[2px] border border-[#30363D] bg-[#161B22] hover:border-[#38BDF8] text-[#8B949E] hover:text-[#E6EDF3] cursor-pointer"
              >
                <ZoomOut className="w-3 h-3" />
              </button>
              <span className="font-mono text-[10px] text-[#8B949E] min-w-[38px] text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={handleZoomIn}
                title="Phóng to"
                className="h-6 w-6 flex items-center justify-center rounded-[2px] border border-[#30363D] bg-[#161B22] hover:border-[#38BDF8] text-[#8B949E] hover:text-[#E6EDF3] cursor-pointer"
              >
                <ZoomIn className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={handleResetView}
                title="Đặt lại góc nhìn"
                className="h-6 px-1.5 flex items-center gap-1 rounded-[2px] border border-[#30363D] bg-[#161B22] hover:border-[#38BDF8] text-[10px] text-[#8B949E] hover:text-[#E6EDF3] cursor-pointer"
              >
                <Maximize2 className="w-3 h-3" />
                <span>Reset View</span>
              </button>
            </div>
          </div>

          {/* Canvas SVG hỗ trợ kéo Pan & Zoom */}
          <div
            className="flex-1 min-h-0 relative overflow-hidden bg-[#0D1117] cursor-grab active:cursor-grabbing"
            style={{
              backgroundImage:
                "radial-gradient(circle, #21262D 1px, transparent 1px)",
              backgroundSize: "18px 18px",
            }}
            onPointerDown={(e) => {
              if ((e.target as HTMLElement).closest("button")) return;
              dragRef.current = {
                dragging: true,
                startX: e.clientX,
                startY: e.clientY,
                originX: pan.x,
                originY: pan.y,
              };
            }}
            onPointerMove={(e) => {
              if (!dragRef.current.dragging) return;
              setPan({
                x: dragRef.current.originX + (e.clientX - dragRef.current.startX),
                y: dragRef.current.originY + (e.clientY - dragRef.current.startY),
              });
            }}
            onPointerUp={() => {
              dragRef.current.dragging = false;
            }}
            onPointerLeave={() => {
              dragRef.current.dragging = false;
            }}
          >
            <div
              className="w-full h-full flex items-center justify-center p-3 transition-transform duration-75"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: "center center",
              }}
            >
              {currentStep.snapshot ? (
                <SnapshotRenderer snapshot={currentStep.snapshot} />
              ) : (
                <div className="text-xs text-[#8B949E] font-mono border border-[#30363D] bg-[#161B22] px-3 py-2 rounded-[3px]">
                  Bước chỉ cập nhật Mức 1 (Biến & Call Stack).
                </div>
              )}
            </div>
          </div>

          {/* Hộp mô tả thao tác ở bước hiện tại */}
          <div className="shrink-0 border-t border-[#30363D] bg-[#161B22] px-3 py-2 flex items-start gap-2">
            <Info className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="sm:hidden text-[10px] font-mono text-[#E3B341]">
                {currentStep.iterationLabel}
              </div>
              <p className="text-xs text-[#E6EDF3] leading-relaxed select-text">
                {currentStep.description}
              </p>
            </div>
          </div>
        </div>

        {/* Cột phụ bên cạnh: Mức 1 (Biến + Call Stack + Code Lines) */}
        {sideOpen && (
          <aside className="w-full md:w-[225px] xl:w-[255px] shrink-0 border-t md:border-t-0 md:border-l border-[#30363D] max-h-[260px] md:max-h-none overflow-hidden">
            <Level1Inspector
              step={currentStep}
              prevStep={prevStep}
              codeLines={trace.codeLines}
            />
          </aside>
        )}
      </div>
    </div>
  );
}

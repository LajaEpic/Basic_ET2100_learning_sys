"use client";

import { useCallback } from "react";
import {
  AlertTriangle,
  Cpu,
  Eye,
  Loader2,
  Play,
  Terminal,
} from "lucide-react";
import type { ExecuteResponse } from "@/lib/compiler/types";
import type { ExecutionTrace, TraceStep } from "@/lib/viz/types";
import { VisualizerPlayer } from "./VisualizerPlayer";

export interface UserCodeVisualizerProps {
  visualEnabled: boolean;
  isExecuting: boolean;
  trace: ExecutionTrace | null;
  traceRunKey: number;
  execResult: ExecuteResponse | null;
  onEnableVisualAndRun: () => void;
  onRunVisual: () => void;
  onJumpToConsole: () => void;
  onActiveLineChange: (lineNumber: number | null) => void;
}

export function UserCodeVisualizer({
  visualEnabled,
  isExecuting,
  trace,
  traceRunKey,
  execResult,
  onEnableVisualAndRun,
  onRunVisual,
  onJumpToConsole,
  onActiveLineChange,
}: UserCodeVisualizerProps) {
  const handleStepChange = useCallback(
    (step: TraceStep) => {
      onActiveLineChange(step.lineNumber ?? null);
    },
    [onActiveLineChange]
  );

  const handleReset = useCallback(() => {
    onActiveLineChange(null);
  }, [onActiveLineChange]);

  // 1. Chưa bật Toggle Visual
  if (!visualEnabled) {
    return (
      <div className="h-full flex items-center justify-center p-4">
        <div className="w-full max-w-md border border-[#30363D] bg-[#161B22] rounded-[3px] p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[#E6EDF3]">
            <Eye className="w-4 h-4 text-[#38BDF8] shrink-0" />
            <span>Chế độ Visual Code của tôi đang tắt</span>
          </div>
          <p className="text-xs text-[#8B949E] leading-relaxed">
            Bật <span className="text-[#38BDF8]">Toggle Visual</span> để tự động
            ghi vết biến, Call Stack và vẽ cấu trúc dữ liệu C++ của bạn theo từng
            bước.
          </p>
          <button
            type="button"
            onClick={onEnableVisualAndRun}
            disabled={isExecuting}
            className="h-7 px-3 inline-flex items-center gap-1.5 rounded-[3px] border border-[#38BDF8]/60 bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 disabled:opacity-50 text-xs font-medium text-[#38BDF8] transition-colors cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Bật Visual &amp; Chạy thử</span>
          </button>
        </div>
      </div>
    );
  }

  // 2. Đang biên dịch & ghi vết
  if (isExecuting) {
    return (
      <div className="h-full flex items-center justify-center p-4">
        <div className="border border-[#30363D] bg-[#161B22] rounded-[3px] px-4 py-3 flex items-center gap-2.5 text-xs text-[#E6EDF3]">
          <Loader2 className="w-4 h-4 animate-spin text-[#38BDF8]" />
          <span>Đang biên dịch &amp; ghi vết thực thi C++ (et2100_viz.h)...</span>
        </div>
      </div>
    );
  }

  // 3. Có lỗi biên dịch (CE)
  if (execResult?.status === "CE") {
    return (
      <div className="h-full flex items-center justify-center p-4">
        <div className="w-full max-w-lg border border-[#FF7B72]/50 bg-[#161B22] rounded-[3px] p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#FF7B72]">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              Không thể tạo Visual do lỗi biên dịch (CE)
              {execResult.errorLine ? ` tại dòng ${execResult.errorLine}` : ""}
            </span>
          </div>
          <p className="text-xs text-[#8B949E] leading-relaxed">
            Hãy sửa lỗi cú pháp C++ rồi bấm <span className="text-[#E6EDF3]">Run</span>{" "}
            lại để xem mô phỏng trực quan.
          </p>
          <button
            type="button"
            onClick={onJumpToConsole}
            className="h-7 px-2.5 inline-flex items-center gap-1.5 rounded-[3px] border border-[#FF7B72]/50 bg-[#FF7B72]/10 hover:bg-[#FF7B72]/20 text-xs text-[#FF7B72] transition-colors cursor-pointer"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Mở tab Console</span>
          </button>
        </div>
      </div>
    );
  }

  // 4. Đã chạy nhưng không thu được trace (hoặc có traceWarning / fallback)
  if (!trace || trace.steps.length === 0) {
    const warningMsg = execResult?.traceWarning;
    const hasRanVisual = Boolean(execResult && (warningMsg || execResult.traceFallback));

    return (
      <div className="h-full flex items-center justify-center p-4">
        <div className="w-full max-w-lg border border-[#30363D] bg-[#161B22] rounded-[3px] p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[#E6EDF3]">
            {hasRanVisual ? (
              <AlertTriangle className="w-4 h-4 text-[#E3B341] shrink-0" />
            ) : (
              <Cpu className="w-4 h-4 text-[#38BDF8] shrink-0" />
            )}
            <span>
              {hasRanVisual
                ? "Không thu được dữ liệu Visual cho lần chạy này"
                : "Sẵn sàng trực quan hóa code C++ của bạn"}
            </span>
          </div>

          <p className="text-xs text-[#8B949E] leading-relaxed">
            {warningMsg
              ? warningMsg
              : "Bấm nút Run (Ctrl + Enter) để biên dịch và theo dõi từng bước biến, Call Stack cùng cấu trúc dữ liệu ngay tại đây."}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onRunVisual}
              className="h-7 px-3 inline-flex items-center gap-1.5 rounded-[3px] border border-[#2EA043] bg-[#238636] hover:bg-[#2EA043] text-xs font-medium text-white transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Chạy &amp; Visual ngay</span>
            </button>
            {hasRanVisual && (
              <button
                type="button"
                onClick={onJumpToConsole}
                className="h-7 px-2.5 inline-flex items-center gap-1.5 rounded-[3px] border border-[#30363D] bg-[#0D1117] hover:border-[#38BDF8] text-xs text-[#E6EDF3] transition-colors cursor-pointer"
              >
                <Terminal className="w-3.5 h-3.5 text-[#8B949E]" />
                <span>Xem Console</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const isTruncated = Boolean(trace.truncated || execResult?.traceTruncated);
  const effectiveTrace: ExecutionTrace =
    isTruncated && !trace.truncated ? { ...trace, truncated: true } : trace;

  return (
    <div className="h-full flex flex-col min-h-0 gap-1.5">
      {(execResult?.traceWarning || isTruncated) && (
        <div className="shrink-0 px-2.5 py-1 border border-[#30363D] bg-[#161B22] rounded-[3px] flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-2 min-w-0">
            {isTruncated && (
              <span className="shrink-0 font-mono text-[10px] px-1.5 py-0.5 rounded-[2px] border border-[#E3B341]/50 bg-[#2D2310] text-[#F2CC60]">
                Giới hạn 250 bước
              </span>
            )}
            <span className="text-[#8B949E] truncate">
              {execResult?.traceWarning ??
                "Trace đã dừng tại bước 250 để bảo vệ hiệu năng trình duyệt."}
            </span>
          </div>
          {execResult?.traceWarning && (
            <button
              type="button"
              onClick={onJumpToConsole}
              className="shrink-0 px-2 py-0.5 rounded-[2px] border border-[#30363D] bg-[#0D1117] hover:border-[#38BDF8] text-[10px] text-[#E6EDF3] cursor-pointer"
            >
              Console
            </button>
          )}
        </div>
      )}

      <div className="flex-1 min-h-0">
        <VisualizerPlayer
          key={traceRunKey}
          trace={effectiveTrace}
          onStepChange={handleStepChange}
          onReset={handleReset}
          defaultSidePanelOpen={true}
          sidePanelPosition="left"
          hideCodeLinesInInspector={true}
          compact={true}
        />
      </div>
    </div>
  );
}

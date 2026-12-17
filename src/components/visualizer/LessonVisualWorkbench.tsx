"use client";

import { useEffect, useMemo, useState } from "react";
import { Play, RotateCcw, SlidersHorizontal } from "lucide-react";
import { getLessonVisualSpec } from "@/lib/viz/lessonVisualRegistry";
import { VisualizerPlayer } from "./VisualizerPlayer";

interface LessonVisualWorkbenchProps {
  lessonId: string;
  compact?: boolean;
  defaultSidePanelOpen?: boolean;
  heightClassName?: string;
}

export function LessonVisualWorkbench({
  lessonId,
  compact = false,
  defaultSidePanelOpen = true,
  heightClassName,
}: LessonVisualWorkbenchProps) {
  const spec = useMemo(() => getLessonVisualSpec(lessonId), [lessonId]);
  const firstOp = spec.operations[0];

  const [activeOpId, setActiveOpId] = useState(firstOp.id);
  const [rawInput, setRawInput] = useState(firstOp.defaultInput);
  const [param1, setParam1] = useState(firstOp.defaultParam ?? "");
  const [param2, setParam2] = useState(firstOp.defaultSecondParam ?? "");

  const [committedRun, setCommittedRun] = useState(() => ({
    opId: firstOp.id,
    input: firstOp.defaultInput,
    param1: firstOp.defaultParam ?? "",
    param2: firstOp.defaultSecondParam ?? "",
    runCounter: 0,
  }));

  // Reset toàn bộ trạng thái khi chuyển bài học trên Sidebar
  useEffect(() => {
    const nextFirst = spec.operations[0];
    setActiveOpId(nextFirst.id);
    setRawInput(nextFirst.defaultInput);
    setParam1(nextFirst.defaultParam ?? "");
    setParam2(nextFirst.defaultSecondParam ?? "");
    setCommittedRun({
      opId: nextFirst.id,
      input: nextFirst.defaultInput,
      param1: nextFirst.defaultParam ?? "",
      param2: nextFirst.defaultSecondParam ?? "",
      runCounter: 0,
    });
  }, [spec]);

  const activeOp =
    spec.operations.find((op) => op.id === activeOpId) ?? spec.operations[0];

  const handleSelectOperation = (opId: string) => {
    const nextOp = spec.operations.find((o) => o.id === opId);
    if (!nextOp) return;
    setActiveOpId(nextOp.id);
    setRawInput(nextOp.defaultInput);
    setParam1(nextOp.defaultParam ?? "");
    setParam2(nextOp.defaultSecondParam ?? "");
    setCommittedRun((prev) => ({
      opId: nextOp.id,
      input: nextOp.defaultInput,
      param1: nextOp.defaultParam ?? "",
      param2: nextOp.defaultSecondParam ?? "",
      runCounter: prev.runCounter + 1,
    }));
  };

  const handleRunSimulation = (e?: React.FormEvent) => {
    e?.preventDefault();
    setCommittedRun((prev) => ({
      opId: activeOp.id,
      input: rawInput,
      param1,
      param2,
      runCounter: prev.runCounter + 1,
    }));
  };

  const handleResetDefault = () => {
    setRawInput(activeOp.defaultInput);
    setParam1(activeOp.defaultParam ?? "");
    setParam2(activeOp.defaultSecondParam ?? "");
    setCommittedRun((prev) => ({
      opId: activeOp.id,
      input: activeOp.defaultInput,
      param1: activeOp.defaultParam ?? "",
      param2: activeOp.defaultSecondParam ?? "",
      runCounter: prev.runCounter + 1,
    }));
  };

  const trace = useMemo(() => {
    const opForRun =
      spec.operations.find((o) => o.id === committedRun.opId) ?? spec.operations[0];
    return opForRun.generate(
      committedRun.input,
      committedRun.param1,
      committedRun.param2
    );
  }, [spec, committedRun]);

  const playerHeight =
    heightClassName ?? (compact ? "h-[420px]" : "h-[520px]");

  return (
    <div className="space-y-2">
      {/* Thanh chọn thao tác & nhập dữ liệu tùy chỉnh (Flat Dark Mode) */}
      <div className="border border-[#30363D] bg-[#161B22] rounded-[3px] p-2.5 space-y-2">
        {/* Thanh chọn nhanh Thao tác minh họa */}
        {spec.operations.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-[#8B949E] mr-1">
              <SlidersHorizontal className="w-3 h-3 text-[#38BDF8]" />
              Thao tác:
            </span>
            {spec.operations.map((op) => {
              const isSelected = op.id === activeOp.id;
              return (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => handleSelectOperation(op.id)}
                  className={`h-6 px-2 text-[11px] font-mono rounded-[2px] border transition-colors cursor-pointer ${
                    isSelected
                      ? "border-[#38BDF8] bg-[#38BDF8]/15 text-[#E6EDF3] font-medium"
                      : "border-[#30363D] bg-[#0D1117] text-[#8B949E] hover:text-[#E6EDF3] hover:border-[#484F58]"
                  }`}
                >
                  {op.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Form nhập dữ liệu mẫu tùy chỉnh */}
        <form
          onSubmit={handleRunSimulation}
          className="flex flex-wrap items-end gap-2"
        >
          <label className="flex-1 min-w-[180px] space-y-1">
            <span className="block text-[10px] font-mono text-[#8B949E]">
              {activeOp.inputLabel}
            </span>
            <input
              type="text"
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              placeholder={activeOp.inputPlaceholder}
              className="w-full h-7 px-2 bg-[#0D1117] border border-[#30363D] rounded-[2px] font-mono text-[11px] text-[#E6EDF3] placeholder:text-[#6E7681] focus:outline-none focus:border-[#38BDF8]"
            />
          </label>

          {activeOp.paramLabel && (
            <label className="w-24 sm:w-28 space-y-1">
              <span className="block text-[10px] font-mono text-[#8B949E] truncate">
                {activeOp.paramLabel}
              </span>
              <input
                type="text"
                value={param1}
                onChange={(e) => setParam1(e.target.value)}
                className="w-full h-7 px-2 bg-[#0D1117] border border-[#30363D] rounded-[2px] font-mono text-[11px] text-[#E6EDF3] focus:outline-none focus:border-[#38BDF8]"
              />
            </label>
          )}

          {activeOp.secondParamLabel && (
            <label className="w-20 sm:w-24 space-y-1">
              <span className="block text-[10px] font-mono text-[#8B949E] truncate">
                {activeOp.secondParamLabel}
              </span>
              <input
                type="text"
                value={param2}
                onChange={(e) => setParam2(e.target.value)}
                className="w-full h-7 px-2 bg-[#0D1117] border border-[#30363D] rounded-[2px] font-mono text-[11px] text-[#E6EDF3] focus:outline-none focus:border-[#38BDF8]"
              />
            </label>
          )}

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="submit"
              className="h-7 px-2.5 flex items-center gap-1 rounded-[2px] border border-[#2EA043] bg-[#238636] hover:bg-[#2EA043] text-[11px] font-medium text-white transition-colors cursor-pointer"
            >
              <Play className="w-3 h-3" />
              <span>Chạy mô phỏng</span>
            </button>

            <button
              type="button"
              onClick={handleResetDefault}
              title="Khôi phục dữ liệu mặc định"
              className="h-7 w-7 flex items-center justify-center rounded-[2px] border border-[#30363D] bg-[#0D1117] hover:border-[#484F58] text-[#8B949E] hover:text-[#E6EDF3] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        </form>
      </div>

      {/* Trình phát mô phỏng từng bước ExecutionTrace */}
      <div className={playerHeight}>
        <VisualizerPlayer
          key={`${lessonId}-${committedRun.opId}-${committedRun.runCounter}`}
          trace={trace}
          defaultSidePanelOpen={defaultSidePanelOpen}
        />
      </div>
    </div>
  );
}

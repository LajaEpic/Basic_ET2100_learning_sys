"use client";

import { useEffect, useRef } from "react";
import { Braces, Layers, Code2, Terminal } from "lucide-react";
import type { TraceStep, TraceVariableValue } from "@/lib/viz/types";

interface Level1InspectorProps {
  step: TraceStep;
  prevStep?: TraceStep;
  codeLines?: string[];
  hideCodeLines?: boolean;
}

function formatVarValue(val: TraceVariableValue): string {
  if (val === null) return "NULL";
  if (typeof val === "boolean") return val ? "true" : "false";
  return String(val);
}

export function Level1Inspector({
  step,
  prevStep,
  codeLines,
  hideCodeLines = false,
}: Level1InspectorProps) {
  const activeLineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    activeLineRef.current?.scrollIntoView({
      block: "nearest",
      behavior: "smooth",
    });
  }, [step.lineNumber]);

  const varEntries = Object.entries(step.variables);

  return (
    <div className="h-full flex flex-col bg-[#0D1117] text-xs divide-y divide-[#30363D] overflow-y-auto">
      {/* 1. Biến hiện tại */}
      <div className="p-2.5 space-y-2 shrink-0">
        <div className="flex items-center justify-between text-[11px] font-medium text-[#8B949E] uppercase tracking-wider">
          <span className="flex items-center gap-1.5">
            <Braces className="w-3.5 h-3.5 text-[#38BDF8]" />
            Biến hiện tại
          </span>
          <span className="font-mono text-[10px] text-[#8B949E]">
            {varEntries.length}
          </span>
        </div>

        {varEntries.length === 0 ? (
          <div className="text-[11px] text-[#8B949E] italic">
            Chưa có biến cục bộ ở bước này.
          </div>
        ) : (
          <div className="border border-[#30363D] rounded-[3px] divide-y divide-[#30363D] bg-[#161B22]">
            {varEntries.map(([name, value]) => {
              const prevValue = prevStep?.variables[name];
              const changed =
                prevStep !== undefined && prevValue !== value;
              return (
                <div
                  key={name}
                  title={
                    changed
                      ? `Trước: ${
                          prevValue === undefined
                            ? "(mới tạo)"
                            : formatVarValue(prevValue)
                        }`
                      : undefined
                  }
                  className={`px-2 py-1 flex items-center justify-between gap-2 font-mono text-[11px] border-l-2 ${
                    changed
                      ? "bg-[#38BDF8]/12 border-l-[#38BDF8]"
                      : "border-l-transparent"
                  }`}
                >
                  <span className="text-[#8B949E] truncate flex items-center gap-1.5">
                    <span className="truncate">{name}</span>
                    {changed && (
                      <span className="shrink-0 text-[9px] px-1 rounded-[2px] border border-[#38BDF8]/40 bg-[#38BDF8]/15 text-[#38BDF8]">
                        đổi
                      </span>
                    )}
                  </span>
                  <span
                    className={`truncate font-medium ${
                      value === null
                        ? "text-[#F85149]"
                        : changed
                          ? "text-[#38BDF8]"
                          : "text-[#E6EDF3]"
                    }`}
                  >
                    {formatVarValue(value)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Ngăn xếp gọi hàm (Call Stack) */}
      <div className="p-2.5 space-y-2 shrink-0">
        <div className="flex items-center justify-between text-[11px] font-medium text-[#8B949E] uppercase tracking-wider">
          <span className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#A371F7]" />
            Ngăn xếp gọi hàm
          </span>
          <span className="font-mono text-[10px] text-[#8B949E]">
            {step.callStack.length} frame
          </span>
        </div>

        {step.callStack.length === 0 ? (
          <div className="text-[11px] text-[#8B949E] italic">
            Call stack trống.
          </div>
        ) : (
          <div className="flex flex-col-reverse gap-1">
            {step.callStack.map((frame, idx) => {
              const isTop = idx === step.callStack.length - 1;
              return (
                <div
                  key={`${frame.funcName}-${idx}`}
                  className={`px-2 py-1.5 rounded-[3px] border font-mono text-[11px] ${
                    isTop
                      ? "bg-[#22193A] border-[#A371F7]/70 text-[#E6EDF3]"
                      : "bg-[#161B22] border-[#30363D] text-[#8B949E]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate">
                      <span className={isTop ? "text-[#D2A8FF] font-semibold" : ""}>
                        {frame.funcName}
                      </span>
                      <span className="text-[#8B949E]">({frame.args})</span>
                    </span>
                    {isTop && (
                      <span className="shrink-0 text-[9px] px-1 py-0.2 rounded-[2px] bg-[#A371F7]/20 text-[#D2A8FF] border border-[#A371F7]/40">
                        TOP
                      </span>
                    )}
                  </div>
                  {frame.returnVal !== undefined && (
                    <div className="mt-0.5 text-[10px] text-[#3FB950]">
                      ↳ return {frame.returnVal}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Stdout (nếu có) */}
      {step.stdout !== undefined && step.stdout.length > 0 && (
        <div className="p-2.5 space-y-1.5 shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#8B949E] uppercase tracking-wider">
            <Terminal className="w-3.5 h-3.5 text-[#3FB950]" />
            Console Output
          </div>
          <pre className="p-2 bg-[#161B22] border border-[#30363D] rounded-[3px] font-mono text-[11px] text-[#7EE787] whitespace-pre-wrap break-all">
            {step.stdout}
          </pre>
        </div>
      )}

      {/* 4. Mã nguồn / Mã giả đồng bộ lineNumber */}
      {!hideCodeLines && codeLines && codeLines.length > 0 && (
        <div className="p-2.5 space-y-1.5 flex-1 min-h-[140px] flex flex-col">
          <div className="flex items-center justify-between text-[11px] font-medium text-[#8B949E] uppercase tracking-wider shrink-0">
            <span className="flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5 text-[#E3B341]" />
              Theo dõi dòng lệnh
            </span>
            {step.lineNumber !== undefined && (
              <span className="font-mono text-[10px] text-[#38BDF8]">
                Dòng {step.lineNumber}
              </span>
            )}
          </div>

          <div className="flex-1 overflow-y-auto border border-[#30363D] rounded-[3px] bg-[#1E1E1E] py-1 font-mono text-[11px] leading-5">
            {codeLines.map((line, i) => {
              const lineNo = i + 1;
              const isActive = step.lineNumber === lineNo;
              return (
                <div
                  key={lineNo}
                  ref={isActive ? activeLineRef : undefined}
                  className={`px-2 flex gap-2 border-l-2 ${
                    isActive
                      ? "bg-[#38BDF8]/15 border-l-[#38BDF8] text-[#E6EDF3]"
                      : "border-l-transparent text-[#8B949E]"
                  }`}
                >
                  <span className="w-5 shrink-0 text-right select-none text-[#6E7681]">
                    {lineNo}
                  </span>
                  <span className="whitespace-pre">{line || " "}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

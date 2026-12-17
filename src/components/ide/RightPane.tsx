"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PanelGroup, Panel, PanelResizeHandle } from "react-resizable-panels";
import {
  Play,
  Send,
  Eye,
  EyeOff,
  Terminal,
  FlaskConical,
  Cpu,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Lock,
  ArrowUpRight,
} from "lucide-react";
import type { CurriculumLesson } from "@/data/curriculum";
import type { ExerciseItem } from "@/data/exercises";
import type { ExecutionTrace } from "@/lib/viz/types";
import { UserCodeVisualizer } from "@/components/visualizer/UserCodeVisualizer";
import {
  CodeEditor,
  type CodeEditorHandle,
  type EditorDiagnostic,
} from "@/components/editor/CodeEditor";
import type {
  CompilerEngine,
  ExecuteResponse,
  JudgeStatus,
  TestCaseInput,
} from "@/lib/compiler/types";

export type ScaffoldingLevel =
  | "level1_fill_blank"
  | "level2_checkpoints"
  | "level3_progressive_hints";

type BottomTab = "test_cases" | "my_visual" | "console";

interface RightPaneProps {
  lesson: CurriculumLesson;
  activeExercise?: ExerciseItem;
  scaffolding: ScaffoldingLevel;
  onChangeScaffolding: (level: ScaffoldingLevel) => void;
  code: string;
  onChangeCode: (nextCode: string) => void;
  isAdmin?: boolean;
}

const SCAFFOLD_OPTIONS: { value: ScaffoldingLevel; label: string }[] = [
  { value: "level1_fill_blank", label: "Cấp 1: Điền khuyết" },
  { value: "level2_checkpoints", label: "Cấp 2: Checkpoint" },
  { value: "level3_progressive_hints", label: "Cấp 3: Gợi ý mở dần" },
];

const STATUS_STYLE: Record<
  JudgeStatus,
  { label: string; cls: string; icon: typeof CheckCircle2 }
> = {
  AC: {
    label: "AC · Chính xác",
    cls: "border-[#2EA043]/60 bg-[#2EA043]/15 text-[#3FB950]",
    icon: CheckCircle2,
  },
  WA: {
    label: "WA · Sai kết quả",
    cls: "border-[#F85149]/60 bg-[#F85149]/15 text-[#F85149]",
    icon: XCircle,
  },
  TLE: {
    label: "TLE · Quá thời gian",
    cls: "border-[#D29922]/60 bg-[#D29922]/15 text-[#D29922]",
    icon: Clock,
  },
  CE: {
    label: "CE · Lỗi biên dịch",
    cls: "border-[#FF7B72]/60 bg-[#FF7B72]/15 text-[#FF7B72]",
    icon: AlertTriangle,
  },
  RE: {
    label: "RE · Lỗi thực thi",
    cls: "border-[#F0883E]/60 bg-[#F0883E]/15 text-[#F0883E]",
    icon: AlertTriangle,
  },
};

function formatEngineLabel(
  engine: CompilerEngine,
  cppStandard?: "C++14" | "C++17"
): string {
  const stdText = cppStandard ? ` · ${cppStandard}` : "";
  if (engine === "local-g++") return `Local g++${stdText}`;
  if (engine === "onlinecompiler") return `Online API (OnlineCompiler${stdText})`;
  return `Online API (Wandbox${stdText})`;
}

const VISUAL_MODE_STORAGE_KEY = "et2100_visual_mode";

export function RightPane({
  lesson,
  activeExercise,
  scaffolding,
  onChangeScaffolding,
  code,
  onChangeCode,
  isAdmin = false,
}: RightPaneProps) {
  const editorRef = useRef<CodeEditorHandle | null>(null);

  const [visualMode, setVisualMode] = useState(true);
  const [bottomTab, setBottomTab] = useState<BottomTab>("test_cases");
  const [isExecuting, setIsExecuting] = useState(false);
  const [lastMode, setLastMode] = useState<"run" | "submit" | null>(null);
  const [execResult, setExecResult] = useState<ExecuteResponse | null>(null);
  const [userTrace, setUserTrace] = useState<ExecutionTrace | null>(null);
  const [traceRunKey, setTraceRunKey] = useState(0);
  const [highlightedLine, setHighlightedLine] = useState<number | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [diagnostics, setDiagnostics] = useState<EditorDiagnostic[]>([]);
  const [customInputEnabled, setCustomInputEnabled] = useState(false);
  const [customInput, setCustomInput] = useState(
    activeExercise?.publicTestCases[0]?.input ?? ""
  );
  const [consoleLog, setConsoleLog] = useState<string>(
    `[LajaOS IDE] Sẵn sàng biên dịch C/C++ cho bài: ${lesson.title}`
  );

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(VISUAL_MODE_STORAGE_KEY);
      if (saved === "false") setVisualMode(false);
      else if (saved === "true") setVisualMode(true);
    } catch {
      // Bỏ qua nếu localStorage bị chặn
    }
  }, []);

  const updateVisualMode = useCallback((next: boolean) => {
    setVisualMode(next);
    if (!next) {
      setHighlightedLine(null);
    }
    try {
      window.localStorage.setItem(VISUAL_MODE_STORAGE_KEY, String(next));
    } catch {
      // Bỏ qua nếu localStorage bị chặn
    }
  }, []);

  useEffect(() => {
    setHighlightedLine(null);
  }, [scaffolding]);

  useEffect(() => {
    setExecResult(null);
    setUserTrace(null);
    setHighlightedLine(null);
    setRequestError(null);
    setDiagnostics([]);
    setLastMode(null);
    setConsoleLog(
      `[LajaOS IDE] Đã nạp mã nguồn cho bài: ${activeExercise?.title ?? lesson.title}`
    );
    if (activeExercise?.publicTestCases[0]?.input !== undefined) {
      setCustomInput(activeExercise.publicTestCases[0].input);
    }
  }, [lesson.id, lesson.title, activeExercise]);

  const handleEditorCodeChange = useCallback(
    (nextCode: string) => {
      setHighlightedLine(null);
      onChangeCode(nextCode);
    },
    [onChangeCode]
  );

  const runExecution = useCallback(
    async (mode: "run" | "submit", forceVisual?: boolean) => {
      if (isExecuting) return;
      const enableVisual = mode === "run" && (forceVisual ?? visualMode);

      setIsExecuting(true);
      setLastMode(mode);
      setRequestError(null);
      setDiagnostics([]);
      setHighlightedLine(null);

      let testCases: TestCaseInput[] | undefined;
      let sendCustomInput: string | undefined;

      if (mode === "run" && customInputEnabled) {
        sendCustomInput = customInput;
      } else if (mode === "run" && enableVisual) {
        const firstPublic = activeExercise?.publicTestCases[0];
        if (firstPublic) {
          testCases = [
            {
              id: firstPublic.id,
              input: firstPublic.input,
              expectedOutput: firstPublic.expectedOutput,
              explanation: firstPublic.explanation,
              isHidden: false,
            },
          ];
        } else {
          sendCustomInput = customInput;
        }
      } else if (mode === "run") {
        if (activeExercise && activeExercise.publicTestCases.length > 0) {
          testCases = activeExercise.publicTestCases.map((tc) => ({
            id: tc.id,
            input: tc.input,
            expectedOutput: tc.expectedOutput,
            explanation: tc.explanation,
            isHidden: false,
          }));
        } else {
          sendCustomInput = customInput;
        }
      } else {
        if (activeExercise) {
          testCases = [
            ...activeExercise.publicTestCases.map((tc) => ({
              id: tc.id,
              input: tc.input,
              expectedOutput: tc.expectedOutput,
              explanation: tc.explanation,
              isHidden: false,
            })),
            ...activeExercise.hiddenTestCases.map((tc) => ({
              id: tc.id,
              input: tc.input,
              expectedOutput: tc.expectedOutput,
              isHidden: true,
            })),
          ];
        } else {
          sendCustomInput = customInput;
        }
      }

      try {
        const res = await fetch("/api/execute", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code,
            testCases,
            customInput: sendCustomInput,
            timeoutMs: 2000,
            enableTrace: enableVisual,
            enableVisual,
            traceTitle: activeExercise?.title ?? lesson.title,
          }),
        });

        const data = (await res.json()) as ExecuteResponse & { error?: string };
        if (!res.ok) {
          const msg = data.error ?? `Lỗi HTTP ${res.status}`;
          setRequestError(msg);
          setBottomTab("console");
          setConsoleLog(`[Lỗi gọi /api/execute] ${msg}`);
          return;
        }

        setExecResult(data);
        setDiagnostics(data.diagnostics ?? []);

        const timeText = new Date().toLocaleTimeString("vi-VN");
        const engineLabel = formatEngineLabel(data.engineUsed, data.cppStandard);

        if (data.status === "CE") {
          setUserTrace(null);
          setHighlightedLine(null);
          setBottomTab("console");
          setConsoleLog(
            `[${mode === "submit" ? "Submit" : "Run"} · ${timeText}] ${engineLabel}\n` +
              `Trạng thái: CE (Lỗi biên dịch)${data.errorLine ? ` tại dòng ${data.errorLine}` : ""}\n\n` +
              `${data.compileError ?? data.stderr ?? "Không rõ chi tiết lỗi."}`
          );
        } else {
          const firstOut = data.results[0]?.actualOutput ?? data.stdout ?? "";
          const firstErr =
            data.results.find((r) => r.stderr)?.stderr ?? data.stderr ?? "";
          setConsoleLog(
            `[${mode === "submit" ? "Submit" : "Run"} · ${timeText}] ${engineLabel}\n` +
              `Trạng thái: ${data.status} | Điểm: ${data.score}/${data.maxScore} | Tổng thời gian: ${data.totalRuntimeMs}ms\n` +
              (data.fallbackNotice ? `Lưu ý: ${data.fallbackNotice}\n` : "") +
              (data.traceWarning ? `Visual: ${data.traceWarning}\n` : "") +
              `\n--- stdout (Test #1) ---\n${firstOut || "(trống)"}` +
              (firstErr ? `\n\n--- stderr ---\n${firstErr}` : "")
          );

          if (enableVisual && data.trace && data.trace.steps.length > 0) {
            setUserTrace(data.trace);
            setTraceRunKey((k) => k + 1);
            setBottomTab("my_visual");
            setHighlightedLine(data.trace.steps[0].lineNumber ?? null);
          } else if (enableVisual) {
            setUserTrace(null);
            setHighlightedLine(null);
            setBottomTab("my_visual");
          } else {
            setBottomTab("test_cases");
          }
        }
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Không thể kết nối /api/execute";
        setRequestError(msg);
        setBottomTab("console");
        setConsoleLog(`[Lỗi kết nối] ${msg}`);
      } finally {
        setIsExecuting(false);
      }
    },
    [
      isExecuting,
      visualMode,
      customInputEnabled,
      customInput,
      activeExercise,
      lesson.title,
      code,
    ]
  );

  const handleRun = useCallback(() => {
    void runExecution("run");
  }, [runExecution]);

  const handleSubmit = useCallback(() => {
    void runExecution("submit");
  }, [runExecution]);

  const handleEnableVisualAndRun = useCallback(() => {
    updateVisualMode(true);
    void runExecution("run", true);
  }, [updateVisualMode, runExecution]);

  const statusMeta = execResult ? STATUS_STYLE[execResult.status] : null;
  const StatusIcon = statusMeta?.icon;
  const enforceEditMarkers =
    scaffolding === "level1_fill_blank" &&
    code.includes("// [EDIT_START]") &&
    code.includes("// [EDIT_END]");

  return (
    <PanelGroup direction="vertical" className="h-full w-full bg-[#0D1117]">
      {/* Tầng trên: Toolbar + Monaco C++ Editor */}
      <Panel defaultSize={64} minSize={30} className="flex flex-col min-h-0">
        <div className="h-9 shrink-0 bg-[#161B22] border-b border-[#30363D] px-2.5 flex items-center justify-between gap-2 overflow-x-auto">
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] font-mono text-[#8B949E] px-1.5 py-0.5 bg-[#0D1117] border border-[#30363D] rounded-[2px]">
              main.cpp
            </span>

            <select
              aria-label="Cấp độ Ôm sát"
              value={scaffolding}
              onChange={(e) =>
                onChangeScaffolding(e.target.value as ScaffoldingLevel)
              }
              className="h-6 bg-[#0D1117] border border-[#30363D] rounded-[3px] px-2 text-xs text-[#E6EDF3] focus:outline-none focus:border-[#38BDF8] cursor-pointer"
            >
              {SCAFFOLD_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            {enforceEditMarkers && (
              <span
                title="Vùng ngoài // [EDIT_START] ... // [EDIT_END] đang được bảo vệ"
                className="text-[10px] font-mono px-1.5 py-0.5 border border-[#38BDF8]/40 bg-[#38BDF8]/10 text-[#38BDF8] rounded-[2px] hidden lg:inline"
              >
                Khóa khung ngoài
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              aria-pressed={visualMode}
              onClick={() => updateVisualMode(!visualMode)}
              title="Bật/Tắt chế độ ghi vết trực quan khi bấm Run"
              className={`h-6 px-2 flex items-center gap-1.5 rounded-[3px] border text-xs transition-colors cursor-pointer ${
                visualMode
                  ? "border-[#38BDF8]/60 bg-[#38BDF8]/10 text-[#38BDF8]"
                  : "border-[#30363D] bg-[#0D1117] text-[#8B949E] hover:text-[#E6EDF3]"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  visualMode ? "bg-[#38BDF8]" : "bg-[#6E7681]"
                }`}
              />
              {visualMode ? (
                <Eye className="w-3.5 h-3.5" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" />
              )}
              <span>Toggle Visual: {visualMode ? "ON" : "OFF"}</span>
            </button>

            <button
              type="button"
              disabled={isExecuting}
              onClick={handleRun}
              title="Chạy thử (Ctrl + Enter)"
              className="h-6 px-2.5 flex items-center gap-1 rounded-[3px] border border-[#30363D] bg-[#21262D] hover:bg-[#30363D] disabled:opacity-50 text-xs font-medium text-[#E6EDF3] transition-colors cursor-pointer"
            >
              {isExecuting && lastMode === "run" ? (
                <Loader2 className="w-3 h-3 animate-spin text-[#38BDF8]" />
              ) : (
                <Play className="w-3 h-3 text-[#3FB950]" />
              )}
              <span>Run</span>
            </button>

            <button
              type="button"
              disabled={isExecuting}
              onClick={handleSubmit}
              title="Nộp bài chấm toàn bộ test (Ctrl + Shift + Enter)"
              className="h-6 px-2.5 flex items-center gap-1 rounded-[3px] border border-[#2EA043] bg-[#238636] hover:bg-[#2EA043] disabled:opacity-50 text-xs font-medium text-white transition-colors cursor-pointer"
            >
              {isExecuting && lastMode === "submit" ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Send className="w-3 h-3" />
              )}
              <span>Submit</span>
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 bg-[#0D1117]">
          <CodeEditor
            ref={editorRef}
            value={code}
            onChange={handleEditorCodeChange}
            onRun={handleRun}
            onSubmit={handleSubmit}
            highlightedLine={highlightedLine}
            enforceEditMarkers={enforceEditMarkers}
            diagnostics={diagnostics}
          />
        </div>
      </Panel>

      <PanelResizeHandle className="h-[3px] bg-[#30363D] hover:bg-[#38BDF8] transition-colors cursor-row-resize" />

      {/* Tầng dưới: Test Cases | Visual Code của tôi | Console */}
      <Panel defaultSize={36} minSize={18} className="flex flex-col min-h-0">
        <div className="h-8 shrink-0 bg-[#161B22] border-b border-[#30363D] flex items-center justify-between pr-2.5 overflow-x-auto">
          <div className="flex items-center h-full shrink-0">
            <button
              type="button"
              onClick={() => setBottomTab("test_cases")}
              className={`h-full px-3 flex items-center gap-1.5 text-xs border-r border-[#30363D] border-b-2 transition-colors cursor-pointer ${
                bottomTab === "test_cases"
                  ? "bg-[#0D1117] text-[#E6EDF3] font-medium border-b-[#38BDF8]"
                  : "text-[#8B949E] hover:text-[#E6EDF3] border-b-transparent"
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Test Cases</span>
            </button>

            <button
              type="button"
              onClick={() => setBottomTab("my_visual")}
              className={`h-full px-3 flex items-center gap-1.5 text-xs border-r border-[#30363D] border-b-2 transition-colors cursor-pointer ${
                bottomTab === "my_visual"
                  ? "bg-[#0D1117] text-[#E6EDF3] font-medium border-b-[#38BDF8]"
                  : "text-[#8B949E] hover:text-[#E6EDF3] border-b-transparent"
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Visual Code của tôi</span>
            </button>

            <button
              type="button"
              onClick={() => setBottomTab("console")}
              className={`h-full px-3 flex items-center gap-1.5 text-xs border-r border-[#30363D] border-b-2 transition-colors cursor-pointer ${
                bottomTab === "console"
                  ? "bg-[#0D1117] text-[#E6EDF3] font-medium border-b-[#38BDF8]"
                  : "text-[#8B949E] hover:text-[#E6EDF3] border-b-transparent"
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Console</span>
            </button>
          </div>

          {/* Nhãn trạng thái + Engine đang chấm */}
          <div className="flex items-center gap-2 shrink-0 pl-2">
            {isExecuting && (
              <span className="text-[11px] font-mono text-[#38BDF8] flex items-center gap-1">
                <Loader2 className="w-3 h-3 animate-spin" />
                Đang biên dịch...
              </span>
            )}
            {!isExecuting && statusMeta && StatusIcon && (
              <span
                className={`text-[11px] font-mono px-1.5 py-0.5 rounded-[2px] border flex items-center gap-1 ${statusMeta.cls}`}
              >
                <StatusIcon className="w-3 h-3" />
                <span>{statusMeta.label}</span>
              </span>
            )}
            {!isExecuting && execResult && (
              <span className="text-[10px] font-mono text-[#8B949E] border border-[#30363D] bg-[#0D1117] px-1.5 py-0.5 rounded-[2px] hidden sm:inline">
                {formatEngineLabel(execResult.engineUsed, execResult.cppStandard)}
              </span>
            )}
          </div>
        </div>

        <div
          className={`flex-1 min-h-0 bg-[#0D1117] text-xs ${
            bottomTab === "my_visual" ? "p-2 overflow-hidden" : "p-3 overflow-y-auto"
          }`}
        >
          {bottomTab === "test_cases" && (
            <div className="space-y-3">
              {/* Thanh điều khiển Custom Input */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#30363D] pb-2">
                <div className="text-[#8B949E]">
                  Bài tập:{" "}
                  <span className="text-[#E6EDF3] font-medium">
                    {activeExercise?.title ?? lesson.title}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCustomInputEnabled((v) => !v)}
                    className={`h-6 px-2 rounded-[3px] border text-[11px] transition-colors cursor-pointer ${
                      customInputEnabled
                        ? "border-[#38BDF8] bg-[#38BDF8]/10 text-[#38BDF8]"
                        : "border-[#30363D] bg-[#161B22] text-[#8B949E] hover:text-[#E6EDF3]"
                    }`}
                  >
                    Custom Input: {customInputEnabled ? "Bật" : "Tắt"}
                  </button>
                </div>
              </div>

              {customInputEnabled && (
                <div className="border border-[#30363D] bg-[#161B22] rounded-[3px] p-2.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-[#E6EDF3]">
                      Dữ liệu đầu vào tùy chỉnh (stdin)
                    </span>
                    <button
                      type="button"
                      disabled={isExecuting}
                      onClick={handleRun}
                      className="h-6 px-2 rounded-[3px] border border-[#30363D] bg-[#21262D] hover:bg-[#30363D] text-[11px] text-[#E6EDF3] cursor-pointer"
                    >
                      Chạy Custom Input
                    </button>
                  </div>
                  <textarea
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    rows={3}
                    placeholder="Nhập stdin tại đây..."
                    className="w-full bg-[#0D1117] border border-[#30363D] rounded-[2px] p-2 font-mono text-xs text-[#E6EDF3] focus:outline-none focus:border-[#38BDF8]"
                  />
                </div>
              )}

              {requestError && (
                <div className="border border-[#F85149]/50 bg-[#F85149]/10 text-[#F85149] rounded-[3px] p-2.5">
                  {requestError}
                </div>
              )}

              {/* Thanh điểm số & tóm tắt kết quả */}
              {execResult && (
                <div className="border border-[#30363D] bg-[#161B22] rounded-[3px] p-2.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#E6EDF3]">
                        Điểm: {execResult.score}/{execResult.maxScore}
                      </span>
                      <span className="text-[#8B949E] font-mono">
                        (
                        {execResult.maxScore > 0
                          ? Math.round(
                              (execResult.score / execResult.maxScore) * 100
                            )
                          : 0}
                        %)
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-mono text-[#8B949E]">
                      <span>Tổng thời gian: {execResult.totalRuntimeMs}ms</span>
                      <span>·</span>
                      <span>
                        {formatEngineLabel(
                          execResult.engineUsed,
                          execResult.cppStandard
                        )}
                      </span>
                    </div>
                  </div>

                  {execResult.maxScore > 0 && (
                    <div className="h-1.5 w-full bg-[#0D1117] border border-[#30363D] rounded-[2px] overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          execResult.score === execResult.maxScore
                            ? "bg-[#3FB950]"
                            : "bg-[#38BDF8]"
                        }`}
                        style={{
                          width: `${Math.round(
                            (execResult.score / execResult.maxScore) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  )}

                  {execResult.status === "CE" && (
                    <div className="flex items-center justify-between gap-2 text-[#FF7B72] pt-1">
                      <span>
                        Biên dịch thất bại
                        {execResult.errorLine
                          ? ` tại dòng ${execResult.errorLine}`
                          : ""}
                        .
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setBottomTab("console");
                          if (execResult.errorLine) {
                            editorRef.current?.jumpToLine(execResult.errorLine);
                          }
                        }}
                        className="px-2 py-0.5 border border-[#FF7B72]/50 rounded-[2px] hover:bg-[#FF7B72]/15 cursor-pointer"
                      >
                        Xem lỗi ở Console
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Danh sách từng test case */}
              {execResult && execResult.results.length > 0 ? (
                <div className="space-y-2">
                  {execResult.results.map((tc, idx) => {
                    const tcMeta = STATUS_STYLE[tc.status];
                    const hideDetail = tc.isHidden && !isAdmin;
                    return (
                      <div
                        key={`${tc.id}-${idx}`}
                        className="border border-[#30363D] bg-[#161B22] rounded-[3px] p-2.5 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 font-mono text-[11px]">
                            <span className="text-[#E6EDF3] font-semibold">
                              Test #{idx + 1} ({tc.id})
                            </span>
                            {tc.isHidden && (
                              <span className="px-1.5 py-0.5 border border-[#30363D] bg-[#0D1117] text-[#8B949E] rounded-[2px] flex items-center gap-1">
                                <Lock className="w-2.5 h-2.5" />
                                Hidden
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 font-mono text-[11px]">
                            <span className="text-[#8B949E]">
                              {tc.runtimeMs}ms
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded-[2px] border ${tcMeta.cls}`}
                            >
                              {tc.status}
                            </span>
                          </div>
                        </div>

                        {hideDetail ? (
                          <div className="text-[11px] text-[#8B949E] italic">
                            Chi tiết Input / Output của Hidden Test chỉ hiển thị ở
                            chế độ Admin.
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                            <div>
                              <div className="text-[10px] uppercase text-[#8B949E] mb-0.5">
                                Input
                              </div>
                              <pre className="p-1.5 bg-[#0D1117] border border-[#30363D] rounded-[2px] font-mono text-[11px] text-[#E6EDF3] whitespace-pre-wrap max-h-24 overflow-y-auto">
                                {tc.input || "(trống)"}
                              </pre>
                            </div>
                            <div>
                              <div className="text-[10px] uppercase text-[#8B949E] mb-0.5">
                                Expected
                              </div>
                              <pre className="p-1.5 bg-[#0D1117] border border-[#30363D] rounded-[2px] font-mono text-[11px] text-[#3FB950] whitespace-pre-wrap max-h-24 overflow-y-auto">
                                {tc.expectedOutput !== undefined
                                  ? tc.expectedOutput || "(trống)"
                                  : "(Custom Input)"}
                              </pre>
                            </div>
                            <div>
                              <div className="text-[10px] uppercase text-[#8B949E] mb-0.5">
                                Actual
                              </div>
                              <pre
                                className={`p-1.5 bg-[#0D1117] border border-[#30363D] rounded-[2px] font-mono text-[11px] whitespace-pre-wrap max-h-24 overflow-y-auto ${
                                  tc.status === "AC"
                                    ? "text-[#E6EDF3]"
                                    : "text-[#F85149]"
                                }`}
                              >
                                {tc.actualOutput || "(trống)"}
                              </pre>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                !execResult &&
                activeExercise && (
                  <div className="space-y-2">
                    <div className="text-[#8B949E]">
                      Bấm <span className="text-[#E6EDF3]">Run</span> (
                      <code>Ctrl + Enter</code>) để chạy{" "}
                      {activeExercise.publicTestCases.length} test public, hoặc{" "}
                      <span className="text-[#3FB950]">Submit</span> (
                      <code>Ctrl + Shift + Enter</code>) để chấm cả{" "}
                      {activeExercise.hiddenTestCases.length} test hidden.
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeExercise.publicTestCases.map((tc, i) => (
                        <div
                          key={tc.id}
                          className="border border-[#30363D] bg-[#161B22] rounded-[3px] p-2 space-y-1"
                        >
                          <div className="text-[11px] font-mono text-[#8B949E]">
                            Public #{i + 1} · {tc.id}
                          </div>
                          <pre className="p-1.5 bg-[#0D1117] border border-[#30363D] rounded-[2px] font-mono text-[11px] text-[#E6EDF3] whitespace-pre-wrap">
                            {tc.input}
                          </pre>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              )}
            </div>
          )}

          {bottomTab === "my_visual" && (
            <UserCodeVisualizer
              visualEnabled={visualMode}
              isExecuting={isExecuting}
              trace={userTrace}
              traceRunKey={traceRunKey}
              execResult={execResult}
              onEnableVisualAndRun={handleEnableVisualAndRun}
              onRunVisual={handleRun}
              onJumpToConsole={() => setBottomTab("console")}
              onActiveLineChange={setHighlightedLine}
            />
          )}

          {bottomTab === "console" && (
            <div className="space-y-2.5">
              {diagnostics.length > 0 && (
                <div className="border border-[#FF7B72]/50 bg-[#FF7B72]/10 rounded-[3px] p-2.5 space-y-1.5">
                  <div className="text-[11px] font-semibold text-[#FF7B72]">
                    Phát hiện {diagnostics.length} chẩn đoán biên dịch (bấm để
                    nhảy tới dòng lỗi):
                  </div>
                  <div className="space-y-1">
                    {diagnostics.map((d, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          editorRef.current?.jumpToLine(d.line, d.column ?? 1)
                        }
                        className="w-full text-left px-2 py-1 rounded-[2px] border border-[#30363D] bg-[#0D1117] hover:border-[#38BDF8] flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="font-mono text-[11px] text-[#E6EDF3] truncate">
                          <span className="text-[#FF7B72] font-semibold">
                            Dòng {d.line}
                            {d.column ? `:${d.column}` : ""}
                          </span>{" "}
                          — {d.message}
                        </span>
                        <span className="text-[10px] text-[#38BDF8] flex items-center gap-0.5 shrink-0">
                          Nhảy tới dòng {d.line}
                          <ArrowUpRight className="w-3 h-3" />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <pre className="font-mono text-xs text-[#E6EDF3] whitespace-pre-wrap leading-relaxed border border-[#30363D] bg-[#161B22] rounded-[3px] p-2.5">
                {consoleLog}
              </pre>
            </div>
          )}
        </div>
      </Panel>
    </PanelGroup>
  );
}

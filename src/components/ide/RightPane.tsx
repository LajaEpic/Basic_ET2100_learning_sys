"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { PanelGroup, Panel, PanelResizeHandle } from "react-resizable-panels";
import {
  Play,
  Send,
  Eye,
  EyeOff,
  Terminal,
  FlaskConical,
  Cpu,
} from "lucide-react";
import type { CurriculumLesson } from "@/data/curriculum";
import { getLessonVisualSpec } from "@/lib/viz/lessonVisualRegistry";
import { VisualizerPlayer } from "@/components/visualizer/VisualizerPlayer";

export type ScaffoldingLevel =
  | "level1_fill_blank"
  | "level2_checkpoints"
  | "level3_progressive_hints";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full bg-[#1E1E1E] flex items-center justify-center text-xs font-mono text-[#8B949E]">
      Đang tải Monaco C++ Editor...
    </div>
  ),
});

type BottomTab = "test_cases" | "my_visual" | "console";

interface RightPaneProps {
  lesson: CurriculumLesson;
  scaffolding: ScaffoldingLevel;
  onChangeScaffolding: (level: ScaffoldingLevel) => void;
  code: string;
  onChangeCode: (nextCode: string) => void;
}

const SCAFFOLD_OPTIONS: { value: ScaffoldingLevel; label: string }[] = [
  { value: "level1_fill_blank", label: "Cấp 1: Điền khuyết" },
  { value: "level2_checkpoints", label: "Cấp 2: Checkpoint" },
  { value: "level3_progressive_hints", label: "Cấp 3: Gợi ý mở dần" },
];

export function RightPane({
  lesson,
  scaffolding,
  onChangeScaffolding,
  code,
  onChangeCode,
}: RightPaneProps) {
  const [visualMode, setVisualMode] = useState(true);
  const [bottomTab, setBottomTab] = useState<BottomTab>("console");
  const [consoleLog, setConsoleLog] = useState<string>(
    `[LajaOS IDE] Sẵn sàng biên dịch C/C++ cho bài: ${lesson.title}`
  );

  useEffect(() => {
    setConsoleLog(
      `[LajaOS IDE] Đã nạp starterCode cho bài: ${lesson.title} (${lesson.id})`
    );
  }, [lesson.id, lesson.title]);

  const previewTrace = useMemo(() => {
    const spec = getLessonVisualSpec(lesson.id);
    const first = spec.operations[0];
    return first.generate(
      first.defaultInput,
      first.defaultParam,
      first.defaultSecondParam
    );
  }, [lesson.id]);

  const handleRun = () => {
    setBottomTab("console");
    setConsoleLog(
      `[Run · ${new Date().toLocaleTimeString("vi-VN")}] Bài: ${lesson.id}\n` +
        `Chế độ Ôm sát: ${scaffolding}\n` +
        `Visual Trace: ${visualMode ? "BẬT (sẵn sàng chèn et2100_viz.h ở Phiên 4)" : "TẮT"}\n` +
        `Độ dài mã nguồn: ${code.split("\n").length} dòng.\n` +
        `> Trình biên dịch Hybrid (/api/compile) sẽ được kích hoạt ở Phiên 4.`
    );
  };

  const handleSubmit = () => {
    setBottomTab("test_cases");
    setConsoleLog(
      `[Submit · ${new Date().toLocaleTimeString("vi-VN")}] Đã gửi bài ${lesson.id} tới bộ chấm test (Phiên 5).`
    );
  };

  return (
    <PanelGroup direction="vertical" className="h-full w-full bg-[#0D1117]">
      {/* Tầng trên: Toolbar + Monaco C++ Editor */}
      <Panel defaultSize={65} minSize={30} className="flex flex-col min-h-0">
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
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setVisualMode((v) => !v)}
              className={`h-6 px-2 flex items-center gap-1 rounded-[3px] border text-xs transition-colors cursor-pointer ${
                visualMode
                  ? "border-[#38BDF8]/60 bg-[#38BDF8]/10 text-[#38BDF8]"
                  : "border-[#30363D] bg-[#0D1117] text-[#8B949E] hover:text-[#E6EDF3]"
              }`}
            >
              {visualMode ? (
                <Eye className="w-3.5 h-3.5" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" />
              )}
              <span>Visual: {visualMode ? "Bật" : "Tắt"}</span>
            </button>

            <button
              type="button"
              onClick={handleRun}
              className="h-6 px-2.5 flex items-center gap-1 rounded-[3px] border border-[#30363D] bg-[#21262D] hover:bg-[#30363D] text-xs font-medium text-[#E6EDF3] transition-colors cursor-pointer"
            >
              <Play className="w-3 h-3 text-[#3FB950]" />
              <span>Run</span>
            </button>

            <button
              type="button"
              onClick={handleSubmit}
              className="h-6 px-2.5 flex items-center gap-1 rounded-[3px] border border-[#2EA043] bg-[#238636] hover:bg-[#2EA043] text-xs font-medium text-white transition-colors cursor-pointer"
            >
              <Send className="w-3 h-3" />
              <span>Submit</span>
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 bg-[#1E1E1E]">
          <MonacoEditor
            height="100%"
            language="cpp"
            theme="vs-dark"
            value={code}
            onChange={(val) => onChangeCode(val ?? "")}
            options={{
              minimap: { enabled: false },
              fontSize: 13,
              fontFamily: "var(--font-mono), Consolas, monospace",
              lineNumbers: "on",
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 4,
              padding: { top: 10 },
            }}
          />
        </div>
      </Panel>

      <PanelResizeHandle className="h-[3px] bg-[#30363D] hover:bg-[#38BDF8] transition-colors cursor-row-resize" />

      {/* Tầng dưới: Test Cases | Visual Code của tôi | Console */}
      <Panel defaultSize={35} minSize={18} className="flex flex-col min-h-0">
        <div className="h-8 shrink-0 bg-[#161B22] border-b border-[#30363D] flex items-center">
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

        <div className="flex-1 overflow-y-auto p-3 bg-[#0D1117] text-xs">
          {bottomTab === "test_cases" && (
            <div className="text-[#8B949E] space-y-2">
              <div className="font-medium text-[#E6EDF3]">
                Kiểm thử bài: {lesson.title}
              </div>
              <p>
                Các bộ test public và hidden theo chuẩn{" "}
                <code>guided-exercise-author</code> sẽ hiển thị tại đây sau khi
                nhấn <span className="text-[#E6EDF3]">Submit</span> (Phiên 5).
              </p>
            </div>
          )}

          {bottomTab === "my_visual" && (
            <div className="h-full flex flex-col gap-2">
              {!visualMode ? (
                <div className="text-[#8B949E] space-y-2">
                  <div className="font-medium text-[#E6EDF3]">
                    Chế độ Visual đang tắt
                  </div>
                  <p>
                    Bật nút <span className="text-[#38BDF8]">Visual: Bật</span>{" "}
                    trên thanh công cụ Editor để theo dõi trực quan từng bước.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8B949E] shrink-0">
                    <span>
                      Đang hiển thị mô phỏng mẫu của bài{" "}
                      <span className="text-[#E6EDF3] font-medium">
                        {lesson.title}
                      </span>{" "}
                      (sẽ nhận <code>userTrace</code> trực tiếp từ{" "}
                      <code>et2100_viz.h</code> khi chạy Run ở Phiên 4).
                    </span>
                  </div>
                  <div className="flex-1 min-h-[260px]">
                    <VisualizerPlayer
                      key={`right-viz-${lesson.id}`}
                      trace={previewTrace}
                      defaultSidePanelOpen={false}
                    />
                  </div>
                </>
              )}
            </div>
          )}

          {bottomTab === "console" && (
            <pre className="font-mono text-xs text-[#E6EDF3] whitespace-pre-wrap leading-relaxed">
              {consoleLog}
            </pre>
          )}
        </div>
      </Panel>
    </PanelGroup>
  );
}

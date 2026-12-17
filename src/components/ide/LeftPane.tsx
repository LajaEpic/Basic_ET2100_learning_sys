"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import {
  BookText,
  Check,
  Code2,
  Copy,
  Eye,
  EyeOff,
  FileCode2,
  PlaySquare,
  Bot,
  Sparkles,
} from "lucide-react";
import type { CurriculumChapter, CurriculumLesson } from "@/data/curriculum";
import type { ExerciseItem, ScaffoldingKey } from "@/data/exercises";
import type { ExecuteResponse } from "@/lib/compiler/types";
import { LessonVisualWorkbench } from "@/components/visualizer/LessonVisualWorkbench";
import { VisualizerPlayer } from "@/components/visualizer/VisualizerPlayer";
import { TheoryViewer } from "./TheoryViewer";
import { ExercisePanel } from "./ExercisePanel";
import { AiTutorPane } from "./AiTutorPane";

type LeftTab = "theory" | "exercise" | "solution_viz" | "ai_tutor";
type SolutionSubTab = "solution" | "theory_viz";

interface LeftPaneProps {
  chapter: CurriculumChapter;
  lesson: CurriculumLesson;
  exercises: ExerciseItem[];
  activeExercise: ExerciseItem;
  scaffolding: ScaffoldingKey;
  code: string;
  lastExecution: ExecuteResponse | null;
  isAdmin: boolean;
  onSelectExercise: (exerciseId: string) => void;
  onLoadCodeToEditor: (code: string) => void;
}

const TABS: { id: LeftTab; label: string; icon: typeof BookText }[] = [
  { id: "theory", label: "Lý thuyết", icon: BookText },
  { id: "exercise", label: "Bài tập", icon: Code2 },
  { id: "solution_viz", label: "Lời giải & Visual", icon: PlaySquare },
  { id: "ai_tutor", label: "AI Tutor", icon: Bot },
];

export function LeftPane({
  chapter,
  lesson,
  exercises,
  activeExercise,
  scaffolding,
  code,
  lastExecution,
  isAdmin,
  onSelectExercise,
  onLoadCodeToEditor,
}: LeftPaneProps) {
  const [activeTab, setActiveTab] = useState<LeftTab>("theory");
  const [solutionSubTab, setSolutionSubTab] =
    useState<SolutionSubTab>("solution");
  const [solutionRevealed, setSolutionRevealed] = useState(false);
  const [copiedSolution, setCopiedSolution] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollContainerRef.current?.scrollTo({ top: 0 });
  }, [lesson.id]);

  // Tự ẩn lại lời giải khi chuyển sang bài tập khác để tránh lộ đáp án
  useEffect(() => {
    setSolutionRevealed(false);
    setCopiedSolution(false);
  }, [activeExercise.id]);

  // Phím tắt chuyển nhanh 4 tab trái (Alt+1..4)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (document.querySelector('[role="dialog"]')) return;
      const tabIndexMap: Record<string, LeftTab> = {
        "1": "theory",
        "2": "exercise",
        "3": "solution_viz",
        "4": "ai_tutor",
      };
      const targetTab = tabIndexMap[e.key];
      if (!targetTab) return;
      e.preventDefault();
      setActiveTab(targetTab);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const solutionTrace = useMemo(() => {
    if (!activeExercise.solutionVisual) return null;
    return activeExercise.solutionVisual.buildTrace();
  }, [activeExercise]);

  const handleCopySolution = async () => {
    try {
      await navigator.clipboard.writeText(activeExercise.solutionCode);
      setCopiedSolution(true);
      setTimeout(() => setCopiedSolution(false), 1800);
    } catch {
      // Bỏ qua nếu trình duyệt chặn quyền clipboard
    }
  };

  return (
    <section className="h-full flex flex-col bg-[#0D1117] min-w-0">
      {/* Thanh Tab phẳng */}
      <div className="h-9 shrink-0 bg-[#161B22] border-b border-[#30363D] flex items-center overflow-x-auto">
        {TABS.map((tab, idx) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              title={`${tab.label} (Alt+${idx + 1})`}
              onClick={() => setActiveTab(tab.id)}
              className={`h-full px-3 flex items-center gap-1.5 text-xs whitespace-nowrap border-r border-[#30363D] border-b-2 transition-colors cursor-pointer ${
                active
                  ? "bg-[#0D1117] text-[#E6EDF3] font-medium border-b-[#38BDF8]"
                  : "bg-[#161B22] text-[#8B949E] hover:text-[#E6EDF3] border-b-transparent"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Nội dung Tab */}
      <div
        ref={scrollContainerRef}
        className={`flex-1 min-h-0 text-sm leading-relaxed text-[#E6EDF3] ${
          activeTab === "ai_tutor"
            ? "overflow-hidden p-0"
            : "overflow-y-auto p-4"
        }`}
      >
        {activeTab === "theory" && (
          <TheoryViewer
            chapter={chapter}
            lesson={lesson}
            onLoadCodeToEditor={onLoadCodeToEditor}
            onOpenVisual={() => {
              setSolutionSubTab("theory_viz");
              setActiveTab("solution_viz");
            }}
          />
        )}

        {activeTab === "exercise" && (
          <ExercisePanel
            exercises={exercises}
            activeExercise={activeExercise}
            activeLessonId={lesson.id}
            scaffolding={scaffolding}
            isAdmin={isAdmin}
            onSelectExercise={onSelectExercise}
            onLoadStarterCode={onLoadCodeToEditor}
            onLoadSolutionCode={onLoadCodeToEditor}
          />
        )}

        {activeTab === "solution_viz" && (
          <div className="space-y-3">
            {/* Thanh chuyển Sub-tab phẳng */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#30363D] pb-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSolutionSubTab("solution")}
                  className={`h-7 px-2.5 text-xs rounded-[2px] border transition-colors cursor-pointer ${
                    solutionSubTab === "solution"
                      ? "border-[#38BDF8] bg-[#38BDF8]/15 text-[#E6EDF3] font-medium"
                      : "border-[#30363D] bg-[#161B22] text-[#8B949E] hover:text-[#E6EDF3]"
                  }`}
                >
                  Lời giải bài tập
                </button>
                <button
                  type="button"
                  onClick={() => setSolutionSubTab("theory_viz")}
                  className={`h-7 px-2.5 text-xs rounded-[2px] border transition-colors cursor-pointer ${
                    solutionSubTab === "theory_viz"
                      ? "border-[#38BDF8] bg-[#38BDF8]/15 text-[#E6EDF3] font-medium"
                      : "border-[#30363D] bg-[#161B22] text-[#8B949E] hover:text-[#E6EDF3]"
                  }`}
                >
                  Mô phỏng lý thuyết ({lesson.visualConfig.structureType})
                </button>
              </div>

              {isAdmin && (
                <span className="text-[11px] font-mono px-2 py-0.5 border border-[#2EA043]/50 bg-[#2EA043]/15 text-[#3FB950] rounded-[2px]">
                  Đã mở khóa Admin
                </span>
              )}
            </div>

            {solutionSubTab === "solution" ? (
              <div className="space-y-3">
                {/* Header bài tập & Nút mở lời giải */}
                <div className="border border-[#30363D] bg-[#161B22] rounded-[3px] p-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#E6EDF3] truncate">
                      {activeExercise.title}
                    </div>
                    <div className="text-[11px] font-mono text-[#8B949E] mt-0.5">
                      {activeExercise.id} · {activeExercise.lessonId}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSolutionRevealed((v) => !v)}
                    className={`h-7 px-2.5 flex items-center gap-1.5 rounded-[2px] border text-xs font-medium transition-colors cursor-pointer ${
                      solutionRevealed
                        ? "border-[#30363D] bg-[#0D1117] text-[#E6EDF3] hover:border-[#484F58]"
                        : "border-[#38BDF8]/60 bg-[#38BDF8]/15 text-[#38BDF8] hover:bg-[#38BDF8]/25"
                    }`}
                  >
                    {solutionRevealed ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Ẩn lời giải</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Xem lời giải chuẩn</span>
                      </>
                    )}
                  </button>
                </div>

                {!solutionRevealed ? (
                  <div className="border border-[#30363D] bg-[#161B22]/60 rounded-[3px] p-3 text-xs text-[#8B949E]">
                    Lời giải mẫu và phân tích Big-O đang được ẩn để tránh lộ đáp án. Hãy thử tự hoàn thành bài tập hoặc bấm{" "}
                    <button
                      type="button"
                      onClick={() => setSolutionRevealed(true)}
                      className="text-[#38BDF8] hover:underline cursor-pointer"
                    >
                      Xem lời giải chuẩn
                    </button>{" "}
                    khi cần đối chiếu.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activeExercise.solutionExplanation && (
                      <div className="border border-[#30363D] bg-[#161B22] rounded-[3px] p-3 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#38BDF8]">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Phân tích thuật toán & Độ phức tạp Big-O</span>
                        </div>
                        <div className="prose prose-invert prose-xs max-w-none text-xs leading-relaxed text-[#E6EDF3] [&_p]:my-1.5 [&_ul]:my-1.5 [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:my-1.5 [&_ol]:list-decimal [&_ol]:pl-4 [&_code]:font-mono [&_code]:text-[11px] [&_code]:px-1 [&_code]:py-0.5 [&_code]:bg-[#0D1117] [&_code]:border [&_code]:border-[#30363D] [&_code]:rounded-[2px]">
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm, remarkMath]}
                            rehypePlugins={[rehypeKatex]}
                          >
                            {activeExercise.solutionExplanation}
                          </ReactMarkdown>
                        </div>
                      </div>
                    )}

                    {/* Khung Code Lời giải chuẩn */}
                    <div className="border border-[#30363D] bg-[#0D1117] rounded-[3px] overflow-hidden">
                      <div className="px-3 py-1.5 bg-[#161B22] border-b border-[#30363D] flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-mono text-[#8B949E]">
                          Lời giải chuẩn (C++14 · MinGW GCC 6.3.0)
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleCopySolution()}
                            className="h-6 px-2 flex items-center gap-1 rounded-[2px] border border-[#30363D] bg-[#0D1117] hover:border-[#484F58] text-[11px] text-[#E6EDF3] transition-colors cursor-pointer"
                          >
                            {copiedSolution ? (
                              <>
                                <Check className="w-3 h-3 text-[#3FB950]" />
                                <span className="text-[#3FB950]">Đã copy</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3 text-[#8B949E]" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onLoadCodeToEditor(activeExercise.solutionCode)
                            }
                            className="h-6 px-2 flex items-center gap-1 rounded-[2px] border border-[#2EA043]/60 bg-[#2EA043]/15 hover:bg-[#2EA043]/25 text-[11px] text-[#3FB950] transition-colors cursor-pointer"
                          >
                            <FileCode2 className="w-3 h-3" />
                            <span>Nạp vào Editor</span>
                          </button>
                        </div>
                      </div>
                      <pre className="p-3 text-xs font-mono text-[#E6EDF3] overflow-x-auto leading-relaxed">
                        <code>{activeExercise.solutionCode}</code>
                      </pre>
                    </div>
                  </div>
                )}

                {/* Trình phát Visualizer từng vòng lặp lời giải */}
                {solutionTrace ? (
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-semibold text-[#E6EDF3]">
                        Mô phỏng trực quan từng bước:{" "}
                        <span className="text-[#38BDF8] font-mono">
                          {activeExercise.solutionVisual?.label}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-[#8B949E]">
                        {solutionTrace.steps.length} bước
                      </span>
                    </div>
                    <div className="h-[480px]">
                      <VisualizerPlayer
                        key={`sol-viz-${activeExercise.id}`}
                        trace={solutionTrace}
                        defaultSidePanelOpen={true}
                      />
                    </div>
                  </div>
                ) : (
                  <LessonVisualWorkbench
                    key={`left-viz-fallback-${lesson.id}`}
                    lessonId={lesson.id}
                    defaultSidePanelOpen={true}
                    heightClassName="h-[480px]"
                  />
                )}
              </div>
            ) : (
              <LessonVisualWorkbench
                key={`left-viz-${lesson.id}`}
                lessonId={lesson.id}
                defaultSidePanelOpen={true}
                heightClassName="h-[520px]"
              />
            )}
          </div>
        )}

        {activeTab === "ai_tutor" && (
          <AiTutorPane
            chapter={chapter}
            lesson={lesson}
            activeExercise={activeExercise}
            scaffolding={scaffolding}
            code={code}
            lastExecution={lastExecution}
            onLoadCodeToEditor={onLoadCodeToEditor}
          />
        )}
      </div>
    </section>
  );
}

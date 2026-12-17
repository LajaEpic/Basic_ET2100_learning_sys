"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookText,
  Code2,
  PlaySquare,
  Bot,
} from "lucide-react";
import type { CurriculumChapter, CurriculumLesson } from "@/data/curriculum";
import type { ExerciseItem, ScaffoldingKey } from "@/data/exercises";
import type { ExecuteResponse } from "@/lib/compiler/types";
import { LessonVisualWorkbench } from "@/components/visualizer/LessonVisualWorkbench";
import { TheoryViewer } from "./TheoryViewer";
import { ExercisePanel } from "./ExercisePanel";
import { AiTutorPane } from "./AiTutorPane";

type LeftTab = "theory" | "exercise" | "solution_viz" | "ai_tutor";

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
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollContainerRef.current?.scrollTo({ top: 0 });
  }, [lesson.id]);

  return (
    <section className="h-full flex flex-col bg-[#0D1117] min-w-0">
      {/* Thanh Tab phẳng */}
      <div className="h-9 shrink-0 bg-[#161B22] border-b border-[#30363D] flex items-center overflow-x-auto">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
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
            onOpenVisual={() => setActiveTab("solution_viz")}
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
            <div className="border-b border-[#30363D] pb-2.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold">
                  Lời giải & Trình mô phỏng trực quan ({lesson.visualConfig.structureType})
                </h2>
                <p className="text-[11px] text-[#8B949E] mt-0.5">
                  Chọn thao tác minh họa hoặc nhập bộ dữ liệu mới để quan sát Mức 1 (Biến, Call Stack, Code) & Mức 2 (Cấu trúc SVG) từng vòng lặp.
                </p>
              </div>
              {isAdmin && (
                <span className="text-[11px] font-mono px-2 py-0.5 border border-[#2EA043]/50 bg-[#2EA043]/15 text-[#3FB950] rounded-[2px]">
                  Đã mở khóa Admin
                </span>
              )}
            </div>

            <LessonVisualWorkbench
              key={`left-viz-${lesson.id}`}
              lessonId={lesson.id}
              defaultSidePanelOpen={true}
              heightClassName="h-[520px]"
            />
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

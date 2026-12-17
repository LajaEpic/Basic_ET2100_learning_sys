"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookText,
  Code2,
  PlaySquare,
  Bot,
  Sparkles,
} from "lucide-react";
import type { CurriculumChapter, CurriculumLesson } from "@/data/curriculum";
import { LessonVisualWorkbench } from "@/components/visualizer/LessonVisualWorkbench";
import { TheoryViewer } from "./TheoryViewer";

type LeftTab = "theory" | "exercise" | "solution_viz" | "ai_tutor";

interface LeftPaneProps {
  chapter: CurriculumChapter;
  lesson: CurriculumLesson;
  isAdmin: boolean;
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
  isAdmin,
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
        className="flex-1 overflow-y-auto p-4 text-sm leading-relaxed text-[#E6EDF3]"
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
          <div className="space-y-3">
            <div className="border-b border-[#30363D] pb-2.5 flex items-center justify-between">
              <h2 className="text-sm font-semibold">
                Bài tập thực hành — {lesson.title}
              </h2>
              <span className="text-[11px] font-mono px-2 py-0.5 border border-[#30363D] bg-[#161B22] rounded-[2px] text-[#8B949E]">
                C/C++
              </span>
            </div>
            <p className="text-xs text-[#8B949E]">
              Chọn chế độ Ôm sát trên thanh công cụ bên phải để chuyển đổi giữa{" "}
              <span className="text-[#E6EDF3]">Điền khuyết (Cấp 1)</span>,{" "}
              <span className="text-[#E6EDF3]">Checkpoint (Cấp 2)</span> và{" "}
              <span className="text-[#E6EDF3]">Gợi ý mở dần (Cấp 3)</span>.
            </p>
            <div className="border border-[#30363D] bg-[#161B22] rounded-[3px] p-3 text-xs text-[#8B949E]">
              Bộ đề bài 3 mức độ khó (<code>basic</code>, <code>medium</code>,{" "}
              <code>advanced</code>) kèm test cases public/hidden sẽ được nạp từ{" "}
              <code className="text-[#E6EDF3]">src/data/exercises/</code> ở Phiên 5.
            </div>
          </div>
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
          <div className="space-y-3">
            <div className="border-b border-[#30363D] pb-2.5 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#38BDF8]" />
              <h2 className="text-sm font-semibold">
                AI Tutor ET2100 (Gemini)
              </h2>
            </div>
            <p className="text-xs text-[#8B949E]">
              Trợ giảng AI bám sát bài học{" "}
              <span className="text-[#E6EDF3] font-medium">{lesson.title}</span>
              , đọc code C/C++ hiện tại và giải thích lỗi biên dịch sẽ được kết nối
              qua <code>@google/genai</code> ở Phiên 6.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import {
  BookText,
  Code2,
  PlaySquare,
  Bot,
  FileText,
  Sparkles,
} from "lucide-react";
import type { ChapterOutline, LessonOutline } from "@/data/et2100-outline";

type LeftTab = "theory" | "exercise" | "solution_viz" | "ai_tutor";

interface LeftPaneProps {
  chapter: ChapterOutline;
  lesson: LessonOutline;
  isAdmin: boolean;
}

const TABS: { id: LeftTab; label: string; icon: typeof BookText }[] = [
  { id: "theory", label: "Lý thuyết", icon: BookText },
  { id: "exercise", label: "Bài tập", icon: Code2 },
  { id: "solution_viz", label: "Lời giải & Visual", icon: PlaySquare },
  { id: "ai_tutor", label: "AI Tutor", icon: Bot },
];

export function LeftPane({ chapter, lesson, isAdmin }: LeftPaneProps) {
  const [activeTab, setActiveTab] = useState<LeftTab>("theory");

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
      <div className="flex-1 overflow-y-auto p-4 text-sm leading-relaxed text-[#E6EDF3]">
        {activeTab === "theory" && (
          <div className="space-y-4">
            <div className="border-b border-[#30363D] pb-3">
              <div className="text-[11px] font-mono text-[#38BDF8] mb-1">
                CHƯƠNG {chapter.chapter} · {lesson.sourceRef}
              </div>
              <h1 className="text-base font-semibold text-[#E6EDF3]">
                {lesson.title}
              </h1>
              <p className="mt-1.5 text-xs text-[#8B949E]">{lesson.summary}</p>
            </div>

            <div className="border border-[#30363D] bg-[#161B22] rounded-[3px] p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#E6EDF3] mb-1.5">
                <FileText className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>Tài liệu nguồn ET2100 (Sources_gốc)</span>
              </div>
              <ul className="list-disc list-inside text-xs text-[#8B949E] font-mono space-y-0.5">
                {chapter.sourceFiles.map((file) => (
                  <li key={file}>{file}</li>
                ))}
              </ul>
              <p className="mt-2.5 text-xs text-[#8B949E]">
                Nội dung lý thuyết chi tiết (khái niệm, ký pháp, bảng độ phức tạp
                KaTeX và kiến thức nền bổ sung) sẽ được nạp từ{" "}
                <code className="text-[#E6EDF3] font-mono">
                  src/data/curriculum/
                </code>{" "}
                ở Phiên 2.
              </p>
            </div>
          </div>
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
            <div className="border-b border-[#30363D] pb-2.5 flex items-center justify-between">
              <h2 className="text-sm font-semibold">
                Lời giải mẫu & Trình mô phỏng ({lesson.structureType})
              </h2>
              {isAdmin && (
                <span className="text-[11px] font-mono px-2 py-0.5 border border-[#2EA043]/50 bg-[#2EA043]/15 text-[#3FB950] rounded-[2px]">
                  Đã mở khóa Admin
                </span>
              )}
            </div>
            <p className="text-xs text-[#8B949E]">
              Engine phát lại từng bước <code>ExecutionTrace</code> (Mức 1:
              Biến & Call Stack; Mức 2: Cấu trúc{" "}
              <code className="text-[#38BDF8]">{lesson.structureType}</code>) sẽ
              hoạt động tại đây ở Phiên 3.
            </p>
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

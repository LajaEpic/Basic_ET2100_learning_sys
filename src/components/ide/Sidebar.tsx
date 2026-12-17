"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, BookOpen, FileCode2 } from "lucide-react";
import type { ChapterOutline } from "@/data/et2100-outline";

interface SidebarProps {
  chapters: ChapterOutline[];
  activeLessonId: string;
  onSelectLesson: (lessonId: string) => void;
  isAdmin: boolean;
}

export function Sidebar({
  chapters,
  activeLessonId,
  onSelectLesson,
  isAdmin,
}: SidebarProps) {
  const [expanded, setExpanded] = useState<Record<number, boolean>>({
    1: true,
    2: true,
    3: true,
    4: true,
    5: true,
    6: true,
    7: true,
  });

  const toggleChapter = (chapterNum: number) => {
    setExpanded((prev) => ({ ...prev, [chapterNum]: !prev[chapterNum] }));
  };

  return (
    <aside className="w-64 shrink-0 bg-[#161B22] border-r border-[#30363D] flex flex-col h-full select-none">
      <div className="h-9 px-3 border-b border-[#30363D] flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#8B949E]">
          <BookOpen className="w-3.5 h-3.5 text-[#38BDF8]" />
          <span>Giáo trình ET2100</span>
        </div>
        <span className="text-[10px] font-mono text-[#8B949E] border border-[#30363D] px-1.5 py-0.5 rounded-[2px]">
          {isAdmin ? "ADMIN" : "HUST"}
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto py-1">
        {chapters.map((ch) => {
          const isOpen = !!expanded[ch.chapter];
          return (
            <div key={ch.chapter} className="border-b border-[#30363D]/40 last:border-b-0">
              <button
                type="button"
                onClick={() => toggleChapter(ch.chapter)}
                className="w-full px-2.5 py-2 flex items-start gap-1.5 text-left hover:bg-[#1F242C] transition-colors cursor-pointer"
              >
                {isOpen ? (
                  <ChevronDown className="w-3.5 h-3.5 text-[#8B949E] mt-0.5 shrink-0" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-[#8B949E] mt-0.5 shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-[#38BDF8]">
                    Chương {ch.chapter}
                  </div>
                  <div className="text-xs font-medium text-[#E6EDF3] leading-snug">
                    {ch.title}
                  </div>
                </div>
              </button>

              {isOpen && (
                <div className="pb-1">
                  {ch.lessons.map((lesson) => {
                    const active = lesson.id === activeLessonId;
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => onSelectLesson(lesson.id)}
                        className={`w-full pl-7 pr-3 py-1.5 flex items-center gap-2 text-left text-xs transition-colors cursor-pointer border-l-2 ${
                          active
                            ? "bg-[#38BDF8]/10 border-[#38BDF8] text-[#E6EDF3] font-medium"
                            : "border-transparent text-[#8B949E] hover:text-[#E6EDF3] hover:bg-[#1F242C]/60"
                        }`}
                      >
                        <FileCode2 className="w-3.5 h-3.5 shrink-0 opacity-80" />
                        <span className="truncate">{lesson.title}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}

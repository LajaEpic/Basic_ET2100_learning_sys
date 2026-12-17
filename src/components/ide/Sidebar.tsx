"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  BookOpen,
  FileCode2,
  Search,
  X,
  CheckCircle2,
} from "lucide-react";
import type { CurriculumChapter } from "@/data/curriculum";

interface SidebarProps {
  chapters: CurriculumChapter[];
  activeLessonId: string;
  completedLessonIds: string[];
  onSelectLesson: (lessonId: string) => void;
  isAdmin: boolean;
}

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

export function Sidebar({
  chapters,
  activeLessonId,
  completedLessonIds,
  onSelectLesson,
  isAdmin,
}: SidebarProps) {
  const [query, setQuery] = useState("");
  const totalLessons = useMemo(
    () => chapters.reduce((sum, ch) => sum + ch.lessons.length, 0),
    [chapters]
  );
  const completedSet = useMemo(
    () => new Set(completedLessonIds),
    [completedLessonIds]
  );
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

  const filteredChapters = useMemo(() => {
    const q = normalizeText(query.trim());
    if (!q) return chapters;

    return chapters
      .map((ch) => {
        const chapterMatches =
          normalizeText(`chuong ${ch.chapter} ${ch.title}`).includes(q);
        const matchedLessons = chapterMatches
          ? ch.lessons
          : ch.lessons.filter(
              (l) =>
                normalizeText(l.title).includes(q) ||
                normalizeText(l.summary).includes(q) ||
                normalizeText(l.id).includes(q)
            );
        return { ...ch, lessons: matchedLessons };
      })
      .filter((ch) => ch.lessons.length > 0);
  }, [chapters, query]);

  const isSearching = query.trim().length > 0;

  return (
    <aside className="w-64 shrink-0 bg-[#161B22] border-r border-[#30363D] flex flex-col h-full select-none">
      <div className="h-9 px-3 border-b border-[#30363D] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#8B949E]">
          <BookOpen className="w-3.5 h-3.5 text-[#38BDF8]" />
          <span>Giáo trình ET2100</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            title="Số bài lý thuyết đã đánh dấu hoàn thành"
            className="text-[10px] font-mono text-[#3FB950] border border-[#2EA043]/40 bg-[#2EA043]/10 px-1.5 py-0.5 rounded-[2px]"
          >
            {completedLessonIds.length}/{totalLessons}
          </span>
          <span className="text-[10px] font-mono text-[#8B949E] border border-[#30363D] px-1.5 py-0.5 rounded-[2px]">
            {isAdmin ? "ADMIN" : "HUST"}
          </span>
        </div>
      </div>

      {/* Ô tìm nhanh bài học */}
      <div className="px-2.5 py-2 border-b border-[#30363D] shrink-0">
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-[#8B949E] absolute left-2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm nhanh bài học..."
            aria-label="Tìm nhanh bài học"
            className="w-full h-7 pl-7 pr-6 bg-[#0D1117] border border-[#30363D] rounded-[3px] text-xs text-[#E6EDF3] placeholder:text-[#8B949E]/70 focus:outline-none focus:border-[#38BDF8]"
          />
          {isSearching && (
            <button
              type="button"
              onClick={() => setQuery("")}
              title="Xóa tìm kiếm"
              className="absolute right-1.5 text-[#8B949E] hover:text-[#E6EDF3] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-1">
        {filteredChapters.length === 0 ? (
          <div className="px-3 py-6 text-center text-xs text-[#8B949E]">
            Không tìm thấy bài học phù hợp.
          </div>
        ) : (
          filteredChapters.map((ch) => {
            const isOpen = isSearching || !!expanded[ch.chapter];
            const hasActiveLesson = ch.lessons.some(
              (l) => l.id === activeLessonId
            );
            return (
              <div
                key={ch.chapter}
                className="border-b border-[#30363D]/40 last:border-b-0"
              >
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
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={`text-[11px] font-mono ${
                          hasActiveLesson ? "text-[#38BDF8]" : "text-[#8B949E]"
                        }`}
                      >
                        Chương {ch.chapter}
                      </span>
                      <span className="text-[10px] font-mono text-[#8B949E]">
                        {ch.weekRef}
                      </span>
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
                      const done = completedSet.has(lesson.id);
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          title={lesson.title}
                          onClick={() => onSelectLesson(lesson.id)}
                          className={`w-full pl-7 pr-3 py-1.5 flex items-center justify-between gap-2 text-left text-xs transition-colors cursor-pointer border-l-2 ${
                            active
                              ? "bg-[#38BDF8]/10 border-[#38BDF8] text-[#E6EDF3] font-medium"
                              : "border-transparent text-[#8B949E] hover:text-[#E6EDF3] hover:bg-[#1F242C]/60"
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <FileCode2
                              className={`w-3.5 h-3.5 shrink-0 ${
                                active ? "text-[#38BDF8]" : "opacity-80"
                              }`}
                            />
                            <span className="truncate">{lesson.title}</span>
                          </span>
                          {done && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#3FB950] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </nav>
    </aside>
  );
}

"use client";

import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import {
  CheckCircle2,
  Code2,
  Eye,
  FileCode2,
  HelpCircle,
  Lightbulb,
  ListChecks,
  ShieldCheck,
} from "lucide-react";
import type { ExerciseItem, ScaffoldingKey } from "@/data/exercises";

interface ExercisePanelProps {
  exercises: ExerciseItem[];
  activeExercise: ExerciseItem;
  activeLessonId: string;
  scaffolding: ScaffoldingKey;
  isAdmin: boolean;
  onSelectExercise: (exerciseId: string) => void;
  onLoadStarterCode: (code: string) => void;
  onLoadSolutionCode: (code: string) => void;
}

const DIFFICULTY_LABEL: Record<
  ExerciseItem["difficulty"],
  { text: string; cls: string }
> = {
  basic: {
    text: "Cơ bản",
    cls: "border-[#2EA043]/50 bg-[#2EA043]/15 text-[#3FB950]",
  },
  medium: {
    text: "Trung bình",
    cls: "border-[#D29922]/50 bg-[#D29922]/15 text-[#D29922]",
  },
  advanced: {
    text: "Nâng cao",
    cls: "border-[#F85149]/50 bg-[#F85149]/15 text-[#F85149]",
  },
};

function MarkdownBlock({ content }: { content: string }) {
  return (
    <div className="prose prose-invert prose-xs max-w-none text-xs leading-relaxed text-[#E6EDF3] [&_p]:my-1.5 [&_ul]:my-1.5 [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:my-1.5 [&_ol]:list-decimal [&_ol]:pl-4 [&_code]:font-mono [&_code]:text-[11px] [&_code]:px-1 [&_code]:py-0.5 [&_code]:bg-[#161B22] [&_code]:border [&_code]:border-[#30363D] [&_code]:rounded-[2px]">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export function ExercisePanel({
  exercises,
  activeExercise,
  activeLessonId,
  scaffolding,
  isAdmin,
  onSelectExercise,
  onLoadStarterCode,
  onLoadSolutionCode,
}: ExercisePanelProps) {
  const [revealedBlankHints, setRevealedBlankHints] = useState<
    Record<string, boolean>
  >({});
  const [revealedHintCount, setRevealedHintCount] = useState(0);

  useEffect(() => {
    setRevealedBlankHints({});
    setRevealedHintCount(0);
  }, [activeExercise.id, scaffolding]);

  const diffBadge = DIFFICULTY_LABEL[activeExercise.difficulty];
  const currentStarter = activeExercise.scaffolding[scaffolding].starterCode;
  const totalHints =
    activeExercise.scaffolding.level3_progressive_hints.hints.length;

  return (
    <div className="space-y-4">
      {/* Thanh chọn nhanh 3 bài tập mẫu ET2100 */}
      <div className="space-y-1.5">
        <div className="text-[11px] uppercase tracking-wider text-[#8B949E] font-medium">
          Bộ bài tập thực hành ET2100 ({exercises.length} bài mẫu)
        </div>
        <div className="grid grid-cols-1 gap-1.5">
          {exercises.map((ex, idx) => {
            const isSelected = ex.id === activeExercise.id;
            const matchesLesson = ex.lessonId === activeLessonId;
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => onSelectExercise(ex.id)}
                className={`w-full text-left px-2.5 py-2 rounded-[3px] border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  isSelected
                    ? "border-[#38BDF8] bg-[#38BDF8]/10 text-[#E6EDF3]"
                    : "border-[#30363D] bg-[#161B22] text-[#8B949E] hover:text-[#E6EDF3] hover:border-[#484F58]"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-[11px] text-[#38BDF8] shrink-0">
                    #{idx + 1}
                  </span>
                  <span className="text-xs font-medium truncate">
                    {ex.title}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {matchesLesson && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-[2px] border border-[#38BDF8]/40 bg-[#38BDF8]/10 text-[#38BDF8]">
                      Bài đang học
                    </span>
                  )}
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded-[2px] border ${DIFFICULTY_LABEL[ex.difficulty].cls}`}
                  >
                    {DIFFICULTY_LABEL[ex.difficulty].text}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tiêu đề & Nút nạp code */}
      <div className="border-t border-b border-[#30363D] py-3 space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Code2 className="w-4 h-4 text-[#38BDF8]" />
              <h2 className="text-sm font-semibold text-[#E6EDF3]">
                {activeExercise.title}
              </h2>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-[#8B949E] font-mono">
              <span>ID: {activeExercise.id}</span>
              <span>·</span>
              <span>Bài: {activeExercise.lessonId}</span>
            </div>
          </div>

          <span
            className={`text-[11px] font-mono px-2 py-0.5 rounded-[2px] border ${diffBadge.cls}`}
          >
            {diffBadge.text}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onLoadStarterCode(currentStarter)}
            className="h-7 px-2.5 flex items-center gap-1.5 rounded-[3px] border border-[#30363D] bg-[#21262D] hover:bg-[#30363D] text-xs text-[#E6EDF3] transition-colors cursor-pointer"
          >
            <FileCode2 className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span>Nạp khung code</span>
          </button>

          <button
            type="button"
            onClick={() => onLoadSolutionCode(activeExercise.solutionCode)}
            className={`h-7 px-2.5 flex items-center gap-1.5 rounded-[3px] border text-xs transition-colors cursor-pointer ${
              isAdmin
                ? "border-[#2EA043]/60 bg-[#2EA043]/15 text-[#3FB950] hover:bg-[#2EA043]/25"
                : "border-[#30363D] bg-[#161B22] text-[#8B949E] hover:text-[#E6EDF3] hover:border-[#484F58]"
            }`}
          >
            {isAdmin ? (
              <ShieldCheck className="w-3.5 h-3.5" />
            ) : (
              <Eye className="w-3.5 h-3.5" />
            )}
            <span>
              {isAdmin ? "Nạp lời giải (Admin)" : "Thử lời giải mẫu"}
            </span>
          </button>
        </div>
      </div>

      {/* Đề bài & Ràng buộc */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-[#E6EDF3]">Đề bài</div>
        <MarkdownBlock content={activeExercise.statementMarkdown} />

        {activeExercise.constraints.length > 0 && (
          <div className="border border-[#30363D] bg-[#161B22] rounded-[3px] p-2.5 space-y-1">
            <div className="text-[11px] font-semibold text-[#8B949E]">
              Ràng buộc & Yêu cầu
            </div>
            <ul className="space-y-1">
              {activeExercise.constraints.map((c, idx) => (
                <li key={idx} className="text-xs text-[#E6EDF3] flex gap-1.5">
                  <span className="text-[#38BDF8]">•</span>
                  <MarkdownBlock content={c} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Hỗ trợ Ôm sát 3 cấp */}
      <div className="border border-[#30363D] bg-[#161B22] rounded-[3px] p-3 space-y-2">
        {scaffolding === "level1_fill_blank" && (
          <>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#38BDF8]">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>
                {"Cấp 1 · Điền khuyết (Khóa vùng ngoài // [EDIT_START])"}
              </span>
            </div>
            <div className="space-y-1.5">
              {activeExercise.scaffolding.level1_fill_blank.blanks.map(
                (blank) => {
                  const shown = Boolean(revealedBlankHints[blank.id]);
                  return (
                    <div
                      key={blank.id}
                      className="border border-[#30363D] bg-[#0D1117] rounded-[3px] p-2 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <code className="font-mono text-[11px] text-[#FFA657]">
                          {`/* __${blank.id}__ */`}
                        </code>
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedBlankHints((prev) => ({
                              ...prev,
                              [blank.id]: !prev[blank.id],
                            }))
                          }
                          className="text-[11px] text-[#38BDF8] hover:underline cursor-pointer"
                        >
                          {shown ? "Ẩn gợi ý" : "Xem gợi ý"}
                        </button>
                      </div>
                      <p className="text-[#8B949E]">{blank.hint}</p>
                      {shown && (
                        <pre className="mt-1 p-1.5 bg-[#161B22] border border-[#30363D] rounded-[2px] font-mono text-[11px] text-[#3FB950] overflow-x-auto">
                          {blank.answer}
                        </pre>
                      )}
                    </div>
                  );
                }
              )}
            </div>
          </>
        )}

        {scaffolding === "level2_checkpoints" && (
          <>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#38BDF8]">
              <ListChecks className="w-3.5 h-3.5" />
              <span>Cấp 2 · Khung hàm & Checkpoint</span>
            </div>
            <ul className="space-y-1.5">
              {activeExercise.scaffolding.level2_checkpoints.checkpoints.map(
                (cp, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs text-[#E6EDF3]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#3FB950] shrink-0 mt-0.5" />
                    <span>
                      <span className="font-mono text-[#8B949E]">
                        [Checkpoint {idx + 1}]
                      </span>{" "}
                      {cp}
                    </span>
                  </li>
                )
              )}
            </ul>
          </>
        )}

        {scaffolding === "level3_progressive_hints" && (
          <>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#38BDF8]">
                <Lightbulb className="w-3.5 h-3.5" />
                <span>
                  Cấp 3 · Gợi ý mở dần ({revealedHintCount}/{totalHints})
                </span>
              </div>
              {revealedHintCount < totalHints && (
                <button
                  type="button"
                  onClick={() =>
                    setRevealedHintCount((c) => Math.min(totalHints, c + 1))
                  }
                  className="h-6 px-2 rounded-[3px] border border-[#30363D] bg-[#0D1117] hover:border-[#38BDF8] text-[11px] text-[#38BDF8] cursor-pointer"
                >
                  Mở gợi ý tiếp theo
                </button>
              )}
            </div>
            {revealedHintCount === 0 ? (
              <p className="text-xs text-[#8B949E]">
                Tự viết toàn bộ lời giải từ template tối thiểu, hoặc bấm nút để
                mở từng gợi ý.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {activeExercise.scaffolding.level3_progressive_hints.hints
                  .slice(0, revealedHintCount)
                  .map((hint, idx) => (
                    <li
                      key={idx}
                      className="border border-[#30363D] bg-[#0D1117] rounded-[3px] p-2 text-xs text-[#E6EDF3]"
                    >
                      {hint}
                    </li>
                  ))}
              </ul>
            )}
          </>
        )}
      </div>

      {/* Ví dụ Public Test Cases */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-[#E6EDF3]">
          Ví dụ kiểm thử (Public Tests: {activeExercise.publicTestCases.length}{" "}
          · Hidden Tests: {activeExercise.hiddenTestCases.length})
        </div>
        <div className="space-y-2">
          {activeExercise.publicTestCases.map((tc, idx) => (
            <div
              key={tc.id}
              className="border border-[#30363D] bg-[#161B22] rounded-[3px] p-2.5 space-y-1.5"
            >
              <div className="text-[11px] font-mono text-[#8B949E]">
                Ví dụ #{idx + 1} ({tc.id})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <div className="text-[10px] uppercase text-[#8B949E] mb-0.5">
                    Input
                  </div>
                  <pre className="p-1.5 bg-[#0D1117] border border-[#30363D] rounded-[2px] font-mono text-[11px] text-[#E6EDF3] whitespace-pre-wrap">
                    {tc.input || "(trống)"}
                  </pre>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-[#8B949E] mb-0.5">
                    Expected Output
                  </div>
                  <pre className="p-1.5 bg-[#0D1117] border border-[#30363D] rounded-[2px] font-mono text-[11px] text-[#3FB950] whitespace-pre-wrap">
                    {tc.expectedOutput}
                  </pre>
                </div>
              </div>
              {tc.explanation && (
                <div className="text-[11px] text-[#8B949E]">
                  Giải thích: {tc.explanation}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

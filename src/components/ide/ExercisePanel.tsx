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
  Lock,
  ShieldCheck,
  Unlock,
} from "lucide-react";
import {
  getRecommendedScaffolding,
  normalizeCheckpoints,
  normalizeProgressiveHints,
  type ExerciseItem,
  type ScaffoldingKey,
} from "@/data/exercises";
import { useProgress } from "@/lib/storage/progressStore";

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

const RECOMMENDED_LABEL: Record<ScaffoldingKey, string> = {
  level1_fill_blank: "Đề xuất: Cấp 1 (Điền khuyết)",
  level2_checkpoints: "Đề xuất: Cấp 2 (Chia chặng)",
  level3_progressive_hints: "Đề xuất: Cấp 3 (Gợi ý mở dần)",
};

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
  const { state: progressState, setExerciseRevealedHints } = useProgress();
  const [revealedBlankHints, setRevealedBlankHints] = useState<
    Record<string, boolean>
  >({});

  const activeChapterNum = (() => {
    const m = activeLessonId.match(/^ch(\d+)-/i);
    return m ? Number(m[1]) : 1;
  })();

  const lessonMatches = exercises.filter((ex) => ex.lessonId === activeLessonId);
  const chapterMatches = exercises.filter((ex) =>
    ex.lessonId.startsWith(`ch${activeChapterNum}-`)
  );

  const [filterMode, setFilterMode] = useState<"lesson" | "chapter" | "all">(() =>
    lessonMatches.length > 0 ? "lesson" : "chapter"
  );

  useEffect(() => {
    setFilterMode(lessonMatches.length > 0 ? "lesson" : "chapter");
  }, [activeLessonId, lessonMatches.length]);

  useEffect(() => {
    setRevealedBlankHints({});
  }, [activeExercise.id, scaffolding]);

  const filteredExercises =
    filterMode === "lesson"
      ? lessonMatches
      : filterMode === "chapter"
        ? chapterMatches
        : exercises;

  const totalPassedCount = exercises.filter(
    (ex) => progressState.exercises[ex.id]?.status === "passed"
  ).length;

  const diffBadge = DIFFICULTY_LABEL[activeExercise.difficulty];
  const recommendedLevel = getRecommendedScaffolding(activeExercise.difficulty);
  const currentStarter = activeExercise.scaffolding[scaffolding].starterCode;
  const activeProgress = progressState.exercises[activeExercise.id];

  const checkpoints = normalizeCheckpoints(
    activeExercise.scaffolding.level2_checkpoints.checkpoints
  );
  const passedCheckpoints = activeProgress?.passedCheckpoints ?? [];
  const unlockedCheckpointIndex = activeProgress?.unlockedCheckpointIndex ?? 0;

  const progressiveHints = normalizeProgressiveHints(
    activeExercise.scaffolding.level3_progressive_hints.hints
  );
  const totalHints = progressiveHints.length;
  const revealedHintCount = activeProgress?.revealedHintCount ?? 0;

  return (
    <div className="space-y-4">
      {/* Bộ lọc & danh sách bài tập ET2100 */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-[11px] uppercase tracking-wider text-[#8B949E] font-medium">
            Ngân hàng bài tập ({exercises.length} bài)
          </div>
          <span className="text-[11px] font-mono px-1.5 py-0.5 rounded-[2px] border border-[#2EA043]/40 bg-[#2EA043]/10 text-[#3FB950]">
            Đã AC: {totalPassedCount}/{exercises.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFilterMode("lesson")}
            className={`h-6 px-2 text-[11px] font-mono rounded-[2px] border transition-colors cursor-pointer ${
              filterMode === "lesson"
                ? "border-[#38BDF8] bg-[#38BDF8]/15 text-[#E6EDF3]"
                : "border-[#30363D] bg-[#161B22] text-[#8B949E] hover:text-[#E6EDF3]"
            }`}
          >
            Bài này ({lessonMatches.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode("chapter")}
            className={`h-6 px-2 text-[11px] font-mono rounded-[2px] border transition-colors cursor-pointer ${
              filterMode === "chapter"
                ? "border-[#38BDF8] bg-[#38BDF8]/15 text-[#E6EDF3]"
                : "border-[#30363D] bg-[#161B22] text-[#8B949E] hover:text-[#E6EDF3]"
            }`}
          >
            Chương {activeChapterNum} ({chapterMatches.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode("all")}
            className={`h-6 px-2 text-[11px] font-mono rounded-[2px] border transition-colors cursor-pointer ${
              filterMode === "all"
                ? "border-[#38BDF8] bg-[#38BDF8]/15 text-[#E6EDF3]"
                : "border-[#30363D] bg-[#161B22] text-[#8B949E] hover:text-[#E6EDF3]"
            }`}
          >
            Tất cả ({exercises.length})
          </button>
        </div>

        {filteredExercises.length === 0 ? (
          <div className="p-2.5 rounded-[3px] border border-[#30363D] bg-[#161B22] text-xs text-[#8B949E]">
            Bài học này chưa có bài tập riêng. Chọn tab{" "}
            <button
              type="button"
              onClick={() => setFilterMode("chapter")}
              className="text-[#38BDF8] hover:underline cursor-pointer"
            >
              Chương {activeChapterNum}
            </button>{" "}
            hoặc{" "}
            <button
              type="button"
              onClick={() => setFilterMode("all")}
              className="text-[#38BDF8] hover:underline cursor-pointer"
            >
              Tất cả
            </button>{" "}
            để luyện tập.
          </div>
        ) : (
          <div className="max-h-56 overflow-y-auto pr-0.5 grid grid-cols-1 gap-1.5">
            {filteredExercises.map((ex, idx) => {
              const isSelected = ex.id === activeExercise.id;
              const matchesLesson = ex.lessonId === activeLessonId;
              const exProg = progressState.exercises[ex.id];
              const isPassed = exProg?.status === "passed";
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
                    {isPassed ? (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-[2px] border border-[#2EA043]/50 bg-[#2EA043]/15 text-[#3FB950] flex items-center gap-1">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        AC
                      </span>
                    ) : exProg && exProg.maxScore > 0 ? (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-[2px] border border-[#30363D] bg-[#0D1117] text-[#8B949E]">
                        {exProg.bestScore}/{exProg.maxScore}
                      </span>
                    ) : null}
                    {matchesLesson && filterMode !== "lesson" && (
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
        )}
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

          <div className="flex flex-col items-end gap-1">
            <span
              className={`text-[11px] font-mono px-2 py-0.5 rounded-[2px] border ${diffBadge.cls}`}
            >
              {diffBadge.text}
            </span>
            <span className="text-[10px] font-mono text-[#8B949E]">
              {RECOMMENDED_LABEL[recommendedLevel]}
            </span>
          </div>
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
              <span>Cấp 2 · Chia chặng ({passedCheckpoints.length}/{checkpoints.length})</span>
            </div>
            <ul className="space-y-1.5">
              {checkpoints.map((cp, idx) => {
                const isPassed = passedCheckpoints.includes(idx);
                const isUnlocked = idx <= unlockedCheckpointIndex || isPassed;
                return (
                  <li
                    key={cp.id}
                    className="flex items-start gap-2 text-xs text-[#E6EDF3] border border-[#30363D] bg-[#0D1117] rounded-[3px] p-2"
                  >
                    {isPassed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#3FB950] shrink-0 mt-0.5" />
                    ) : isUnlocked ? (
                      <Unlock className="w-3.5 h-3.5 text-[#38BDF8] shrink-0 mt-0.5" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-[#6E7681] shrink-0 mt-0.5" />
                    )}
                    <div className={!isUnlocked ? "text-[#8B949E]" : ""}>
                      <span className="font-mono text-[#38BDF8] mr-1">
                        [{cp.title}]
                      </span>
                      <MarkdownBlock content={cp.description} />
                    </div>
                  </li>
                );
              })}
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
                    setExerciseRevealedHints(
                      activeExercise.id,
                      Math.min(totalHints, revealedHintCount + 1)
                    )
                  }
                  className="h-6 px-2 rounded-[3px] border border-[#30363D] bg-[#0D1117] hover:border-[#38BDF8] text-[11px] text-[#38BDF8] cursor-pointer"
                >
                  Mở gợi ý tiếp theo
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {progressiveHints.map((hint, idx) => {
                const isRevealed = idx < revealedHintCount;
                const canReveal = idx <= revealedHintCount;
                return (
                  <button
                    key={hint.tier}
                    type="button"
                    disabled={!canReveal || isRevealed}
                    onClick={() =>
                      setExerciseRevealedHints(activeExercise.id, idx + 1)
                    }
                    className={`h-6 px-2 rounded-[2px] border text-[11px] flex items-center gap-1 ${
                      isRevealed
                        ? "border-[#2EA043]/50 bg-[#2EA043]/15 text-[#3FB950]"
                        : canReveal
                          ? "border-[#30363D] bg-[#0D1117] hover:border-[#38BDF8] text-[#E6EDF3] cursor-pointer"
                          : "border-[#30363D] bg-[#0D1117]/60 text-[#6E7681] cursor-not-allowed"
                    }`}
                  >
                    {!canReveal && <Lock className="w-2.5 h-2.5" />}
                    <span>{hint.label}</span>
                  </button>
                );
              })}
            </div>
            {revealedHintCount === 0 ? (
              <p className="text-xs text-[#8B949E]">
                Tự viết toàn bộ lời giải từ template tối thiểu, hoặc bấm lần lượt từng nấc gợi ý (Ý tưởng → Mã giả → Cú pháp C++).
              </p>
            ) : (
              <ul className="space-y-1.5">
                {progressiveHints
                  .slice(0, revealedHintCount)
                  .map((hint) => (
                    <li
                      key={hint.tier}
                      className="border border-[#30363D] bg-[#0D1117] rounded-[3px] p-2 text-xs text-[#E6EDF3] space-y-1"
                    >
                      <div className="text-[11px] font-mono text-[#38BDF8]">
                        {hint.label}
                      </div>
                      <MarkdownBlock content={hint.content} />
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

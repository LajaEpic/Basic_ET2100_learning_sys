"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import {
  AlertTriangle,
  ArrowUpRight,
  Bot,
  Check,
  Copy,
  Loader2,
  Send,
  Sparkles,
  Square,
  Trash2,
  User,
} from "lucide-react";
import type { CurriculumChapter, CurriculumLesson } from "@/data/curriculum";
import type { ExerciseItem, ScaffoldingKey } from "@/data/exercises";
import type { ExecuteResponse } from "@/lib/compiler/types";

interface TutorMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  isWarning?: boolean;
}

interface AiTutorPaneProps {
  chapter: CurriculumChapter;
  lesson: CurriculumLesson;
  activeExercise: ExerciseItem;
  scaffolding: ScaffoldingKey;
  code: string;
  lastExecution: ExecuteResponse | null;
  onLoadCodeToEditor: (code: string) => void;
}

const QUICK_PROMPTS: { id: string; label: string; prompt: string }[] = [
  {
    id: "explain-error",
    label: "Giải thích lỗi hiện tại",
    prompt:
      "Hãy kiểm tra mã nguồn C++ hiện tại và kết quả biên dịch/chạy gần nhất. Giải thích ngắn gọn nguyên nhân lỗi (nếu có) và gợi ý cách sửa từng bước.",
  },
  {
    id: "hint-no-spoil",
    label: "Gợi ý không lộ đáp án",
    prompt:
      "Hãy gợi ý hướng tư duy và cấu trúc thuật toán cho bài tập hiện tại mà KHÔNG viết ra toàn bộ code lời giải hoàn chỉnh.",
  },
  {
    id: "analyze-bigo",
    label: "Phân tích Big-O code của tôi",
    prompt:
      "Hãy phân tích độ phức tạp thời gian và bộ nhớ phụ (Big-O) của đoạn code C++ tôi đang viết trong Editor, đồng thời chỉ ra điểm có thể tối ưu nếu cần.",
  },
  {
    id: "gen-similar",
    label: "Sinh thêm 1 bài tương tự",
    prompt:
      "Hãy tạo thêm 1 bài tập luyện tập tương tự chủ đề bài học hiện tại (gồm đề bài ngắn, ràng buộc, 2 test ví dụ Input/Output và gợi ý tư duy, chưa đưa lời giải ngay).",
  },
];

function TutorCodeBlock({
  code,
  isCpp,
  onLoadToEditor,
}: {
  code: string;
  isCpp: boolean;
  onLoadToEditor: (code: string) => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="my-2 border border-[#30363D] rounded-[3px] overflow-hidden bg-[#1E1E1E]">
      <div className="h-7 px-2 bg-[#161B22] border-b border-[#30363D] flex items-center justify-between gap-2">
        <span className="text-[10px] font-mono uppercase text-[#38BDF8]">
          {isCpp ? "C/C++" : "CODE"}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="h-5 px-1.5 flex items-center gap-1 rounded-[2px] border border-[#30363D] bg-[#0D1117] text-[10px] text-[#8B949E] hover:text-[#E6EDF3] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-2.5 h-2.5 text-[#3FB950]" />
                <span className="text-[#3FB950]">Đã chép</span>
              </>
            ) : (
              <>
                <Copy className="w-2.5 h-2.5" />
                <span>Copy</span>
              </>
            )}
          </button>
          {isCpp && (
            <button
              type="button"
              onClick={() => onLoadToEditor(code)}
              className="h-5 px-1.5 flex items-center gap-1 rounded-[2px] border border-[#38BDF8]/50 bg-[#38BDF8]/10 text-[10px] text-[#38BDF8] hover:bg-[#38BDF8]/20 cursor-pointer"
            >
              <ArrowUpRight className="w-2.5 h-2.5" />
              <span>Nạp vào Editor</span>
            </button>
          )}
        </div>
      </div>
      <pre className="p-2.5 overflow-x-auto font-mono text-[11.5px] leading-relaxed text-[#E6EDF3]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function TutorMarkdown({
  content,
  onLoadCodeToEditor,
}: {
  content: string;
  onLoadCodeToEditor: (code: string) => void;
}) {
  return (
    <div className="text-xs leading-relaxed text-[#E6EDF3] [&_p]:my-1.5 [&_ul]:my-1.5 [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:my-1.5 [&_ol]:list-decimal [&_ol]:pl-4 [&_h3]:text-xs [&_h3]:font-semibold [&_h3]:text-[#79C0FF] [&_h3]:mt-2.5 [&_h3]:mb-1 [&_blockquote]:border-l-2 [&_blockquote]:border-[#30363D] [&_blockquote]:pl-2.5 [&_blockquote]:text-[#8B949E]">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          pre: ({ children }) => <>{children}</>,
          code: ({ children, className }) => {
            const raw = String(children ?? "").replace(/\n$/, "");
            const isBlock = Boolean(className) || raw.includes("\n");
            if (isBlock) {
              const lang = (className ?? "").replace("language-", "").toLowerCase();
              const isCpp =
                lang === "cpp" || lang === "c++" || lang === "c" || lang === "";
              return (
                <TutorCodeBlock
                  code={raw}
                  isCpp={isCpp}
                  onLoadToEditor={onLoadCodeToEditor}
                />
              );
            }
            return (
              <code className="font-mono text-[11px] px-1 py-0.5 bg-[#161B22] border border-[#30363D] rounded-[2px] text-[#79C0FF]">
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export function AiTutorPane({
  chapter,
  lesson,
  activeExercise,
  scaffolding,
  code,
  lastExecution,
  onLoadCodeToEditor,
}: AiTutorPaneProps) {
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const bottomAnchorRef = useRef<HTMLDivElement | null>(null);

  const codeLineCount = useMemo(() => {
    if (!code) return 0;
    return code.split(/\r?\n/).length;
  }, [code]);

  useEffect(() => {
    bottomAnchorRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const sendPrompt = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isStreaming) return;

      const userMsg: TutorMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        content: trimmed,
      };
      const assistantId = `a-${Date.now() + 1}`;
      const assistantPlaceholder: TutorMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
      };

      const historyPayload = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      setMessages((prev) => [...prev, userMsg, assistantPlaceholder]);
      setInput("");
      setIsStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch("/api/ai-tutor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            messages: historyPayload,
            context: {
              chapterTitle: `Chương ${chapter.chapter}: ${chapter.title}`,
              lessonTitle: lesson.title,
              lessonSummary: lesson.summary,
              exerciseTitle: activeExercise.title,
              exerciseDifficulty: activeExercise.difficulty,
              exerciseStatement: activeExercise.statementMarkdown,
              scaffoldingLevel: scaffolding,
              code,
              lastExecution: lastExecution
                ? {
                    status: lastExecution.status,
                    score: lastExecution.score,
                    maxScore: lastExecution.maxScore,
                    compileError: lastExecution.compileError,
                    stderr: lastExecution.stderr,
                    stdout: lastExecution.results[0]?.actualOutput ?? lastExecution.stdout,
                    errorLine: lastExecution.errorLine,
                  }
                : null,
            },
          }),
        });

        const contentType = res.headers.get("content-type") ?? "";
        if (contentType.includes("application/json")) {
          const data = (await res.json()) as {
            missingKey?: boolean;
            error?: boolean;
            message?: string;
          };
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content:
                      data.message ??
                      "AI Tutor hiện chưa sẵn sàng. Vui lòng kiểm tra cấu hình.",
                    isWarning: Boolean(data.missingKey || data.error),
                  }
                : m
            )
          );
          return;
        }

        const reader = res.body?.getReader();
        if (!reader) {
          throw new Error("Trình duyệt không hỗ trợ đọc stream phản hồi.");
        }

        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            accumulated += decoder.decode(value, { stream: true });
            const snapshot = accumulated;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, content: snapshot } : m
              )
            );
          }
        }

        const finalTail = decoder.decode();
        if (finalTail) {
          accumulated += finalTail;
          const snapshot = accumulated;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: snapshot } : m
            )
          );
        }

        if (!accumulated.trim()) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content: "Không nhận được nội dung phản hồi từ AI Tutor.",
                    isWarning: true,
                  }
                : m
            )
          );
        }
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content:
                      m.content.trim().length > 0
                        ? `${m.content}\n\n*(Đã dừng trả lời)*`
                        : "*(Đã hủy yêu cầu)*",
                  }
                : m
            )
          );
        } else {
          const msg =
            err instanceof Error
              ? err.message
              : "Lỗi kết nối tới /api/ai-tutor.";
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: msg, isWarning: true }
                : m
            )
          );
        }
      } finally {
        abortRef.current = null;
        setIsStreaming(false);
      }
    },
    [
      isStreaming,
      messages,
      chapter.chapter,
      chapter.title,
      lesson.title,
      lesson.summary,
      activeExercise.title,
      activeExercise.difficulty,
      activeExercise.statementMarkdown,
      scaffolding,
      code,
      lastExecution,
    ]
  );

  const handleStop = () => {
    abortRef.current?.abort();
  };

  const handleClear = () => {
    if (isStreaming) {
      abortRef.current?.abort();
    }
    setMessages([]);
  };

  return (
    <div className="h-full flex flex-col bg-[#0D1117] min-h-0">
      {/* Header + Chip ngữ cảnh IDE đang đính kèm */}
      <div className="shrink-0 border-b border-[#30363D] bg-[#161B22] px-3 py-2 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#E6EDF3]">
            <Sparkles className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span>AI Tutor ET2100 (Gemini)</span>
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="h-6 px-2 rounded-[2px] border border-[#30363D] bg-[#0D1117] hover:border-[#484F58] text-[11px] text-[#8B949E] hover:text-[#E6EDF3] flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Xóa hội thoại</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
          <span className="px-1.5 py-0.5 border border-[#30363D] bg-[#0D1117] rounded-[2px] text-[#8B949E] truncate max-w-[180px]">
            Bài: <span className="text-[#E6EDF3]">{lesson.title}</span>
          </span>
          <span className="px-1.5 py-0.5 border border-[#30363D] bg-[#0D1117] rounded-[2px] text-[#8B949E] truncate max-w-[180px]">
            Bài tập: <span className="text-[#38BDF8]">{activeExercise.title}</span>
          </span>
          <span className="px-1.5 py-0.5 border border-[#30363D] bg-[#0D1117] rounded-[2px] text-[#8B949E]">
            Code: <span className="text-[#E6EDF3]">{codeLineCount} dòng</span>
          </span>
          {lastExecution && (
            <span
              className={`px-1.5 py-0.5 border rounded-[2px] ${
                lastExecution.status === "AC"
                  ? "border-[#2EA043]/50 bg-[#2EA043]/15 text-[#3FB950]"
                  : "border-[#FF7B72]/50 bg-[#FF7B72]/15 text-[#FF7B72]"
              }`}
            >
              Kết quả: {lastExecution.status}
              {lastExecution.errorLine ? ` (Dòng ${lastExecution.errorLine})` : ""}
            </span>
          )}
        </div>
      </div>

      {/* Vùng hội thoại phẳng chia ranh giới bằng viền 1px */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#30363D]">
        {messages.length === 0 ? (
          <div className="p-4 space-y-2 text-xs text-[#8B949E]">
            <p className="text-[#E6EDF3] font-medium">
              Gia sư ET2100 luôn đọc tự động bài học, đề bài, code C++ và lỗi biên dịch gần nhất của bạn.
            </p>
            <p>
              Chọn một thao tác nhanh bên dưới hoặc đặt câu hỏi trực tiếp để được hướng dẫn từng bước chuẩn C++14.
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`px-3.5 py-3 space-y-1.5 ${
                msg.role === "user"
                  ? "bg-[#161B22]/60"
                  : msg.isWarning
                    ? "bg-[#D29922]/5"
                    : "bg-[#0D1117]"
              }`}
            >
              <div className="flex items-center gap-1.5 text-[11px] font-mono">
                {msg.role === "user" ? (
                  <>
                    <User className="w-3.5 h-3.5 text-[#8B949E]" />
                    <span className="text-[#8B949E] font-semibold">Bạn</span>
                  </>
                ) : msg.isWarning ? (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5 text-[#D29922]" />
                    <span className="text-[#D29922] font-semibold">
                      Thông báo AI Tutor
                    </span>
                  </>
                ) : (
                  <>
                    <Bot className="w-3.5 h-3.5 text-[#38BDF8]" />
                    <span className="text-[#38BDF8] font-semibold">
                      Gia sư ET2100
                    </span>
                  </>
                )}
              </div>

              {msg.content ? (
                <TutorMarkdown
                  content={msg.content}
                  onLoadCodeToEditor={onLoadCodeToEditor}
                />
              ) : (
                <div className="flex items-center gap-1.5 text-xs text-[#8B949E]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#38BDF8]" />
                  <span>Đang phân tích ngữ cảnh và phản hồi...</span>
                </div>
              )}
            </div>
          ))
        )}
        <div ref={bottomAnchorRef} />
      </div>

      {/* 4 nút thao tác nhanh + Ô nhập câu hỏi */}
      <div className="shrink-0 border-t border-[#30363D] bg-[#161B22] p-2.5 space-y-2">
        <div className="grid grid-cols-2 gap-1.5">
          {QUICK_PROMPTS.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={isStreaming}
              onClick={() => void sendPrompt(item.prompt)}
              className="h-7 px-2 rounded-[2px] border border-[#30363D] bg-[#0D1117] hover:border-[#38BDF8] hover:text-[#38BDF8] disabled:opacity-50 text-[11px] text-[#C9D1D9] text-left truncate transition-colors cursor-pointer"
              title={item.prompt}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void sendPrompt(input);
              }
            }}
            rows={2}
            placeholder="Hỏi gia sư về thuật toán, con trỏ, Big-O hoặc lỗi biên dịch... (Enter để gửi)"
            className="flex-1 resize-none bg-[#0D1117] border border-[#30363D] rounded-[3px] px-2.5 py-1.5 text-xs text-[#E6EDF3] placeholder:text-[#6E7681] focus:outline-none focus:border-[#38BDF8]"
          />

          {isStreaming ? (
            <button
              type="button"
              onClick={handleStop}
              className="h-9 px-3 rounded-[3px] border border-[#F85149]/60 bg-[#F85149]/15 hover:bg-[#F85149]/25 text-xs font-medium text-[#F85149] flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Square className="w-3 h-3" />
              <span>Dừng</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={!input.trim()}
              onClick={() => void sendPrompt(input)}
              className="h-9 px-3 rounded-[3px] border border-[#38BDF8]/60 bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 disabled:opacity-40 text-xs font-medium text-[#38BDF8] flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Gửi</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

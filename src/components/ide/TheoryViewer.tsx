"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import {
  Check,
  Copy,
  Play,
  ArrowUpRight,
  FileText,
  BookOpen,
  Code2,
  ListOrdered,
  Compass,
  Layers,
  Gauge,
  AlertCircle,
  Sparkles,
  FileCode2,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
} from "lucide-react";
import type { CurriculumChapter, CurriculumLesson } from "@/data/curriculum";
import { LessonVisualWorkbench } from "@/components/visualizer/LessonVisualWorkbench";
import { useProgress } from "@/lib/storage/progressStore";

interface TheoryViewerProps {
  chapter: CurriculumChapter;
  lesson: CurriculumLesson;
  onLoadCodeToEditor: (code: string) => void;
  onOpenVisual: () => void;
}

interface MarkdownTextProps {
  content: string;
  inline?: boolean;
  className?: string;
}

function MarkdownText({ content, inline = false, className = "" }: MarkdownTextProps) {
  return (
    <span className={className}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          p: ({ children }) =>
            inline ? (
              <span>{children}</span>
            ) : (
              <p className="text-[13px] leading-relaxed text-[#C9D1D9] [&:not(:last-child)]:mb-2">
                {children}
              </p>
            ),
          strong: ({ children }) => (
            <strong className="font-semibold text-[#E6EDF3]">{children}</strong>
          ),
          em: ({ children }) => (
            <em className="italic text-[#D2A8FF]">{children}</em>
          ),
          code: ({ children, className: codeClass }) => {
            const isBlock = Boolean(codeClass && codeClass.includes("language-"));
            if (isBlock) {
              return (
                <code className="block font-mono text-[12px] leading-relaxed bg-[#1E1E1E] border border-[#30363D] rounded-[2px] p-2.5 overflow-x-auto text-[#E6EDF3] my-2">
                  {children}
                </code>
              );
            }
            return (
              <code className="font-mono text-[12px] px-1 py-0.5 rounded-[2px] bg-[#161B22] border border-[#30363D] text-[#79C0FF]">
                {children}
              </code>
            );
          },
          ul: ({ children }) => (
            <ul className="list-disc pl-4 space-y-1 text-[13px] text-[#C9D1D9]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-4 space-y-1 text-[13px] text-[#C9D1D9]">
              {children}
            </ol>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="text-[#38BDF8] hover:underline"
            >
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </span>
  );
}

interface CppCodeBlockProps {
  title?: string;
  code: string;
  onLoadToEditor: (code: string) => void;
}

function CppCodeBlock({ title, code, onLoadToEditor }: CppCodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback nếu clipboard bị chặn
    }
  };

  const handleLoad = () => {
    onLoadToEditor(code);
    setLoaded(true);
    setTimeout(() => setLoaded(false), 1800);
  };

  return (
    <div className="border border-[#30363D] rounded-[3px] overflow-hidden bg-[#1E1E1E]">
      <div className="h-8 px-2.5 bg-[#161B22] border-b border-[#30363D] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 bg-[#0D1117] border border-[#30363D] rounded-[2px] text-[#38BDF8] shrink-0">
            C/C++
          </span>
          {title && (
            <span className="text-[11px] font-mono text-[#8B949E] truncate">
              {title}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="h-6 px-2 flex items-center gap-1 rounded-[2px] border border-[#30363D] bg-[#0D1117] text-[11px] text-[#8B949E] hover:text-[#E6EDF3] hover:border-[#484F58] transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-[#3FB950]" />
                <span className="text-[#3FB950]">Đã chép</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleLoad}
            className="h-6 px-2 flex items-center gap-1 rounded-[2px] border border-[#38BDF8]/50 bg-[#38BDF8]/10 text-[11px] text-[#38BDF8] hover:bg-[#38BDF8]/20 transition-colors cursor-pointer"
          >
            {loaded ? (
              <>
                <Check className="w-3 h-3 text-[#3FB950]" />
                <span className="text-[#3FB950]">Đã nạp</span>
              </>
            ) : (
              <>
                <ArrowUpRight className="w-3 h-3" />
                <span>Nạp vào Editor</span>
              </>
            )}
          </button>
        </div>
      </div>

      <pre className="p-3 overflow-x-auto font-mono text-[12px] leading-[1.6] text-[#E6EDF3]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

interface SectionHeadingProps {
  index: string;
  title: string;
  icon: typeof BookOpen;
}

function SectionHeading({ index, title, icon: Icon }: SectionHeadingProps) {
  return (
    <div className="flex items-center gap-2 pb-2 border-b border-[#30363D]">
      <span className="text-[11px] font-mono text-[#38BDF8]">{index}</span>
      <Icon className="w-3.5 h-3.5 text-[#8B949E]" />
      <h2 className="text-[13px] font-semibold uppercase tracking-wide text-[#E6EDF3]">
        {title}
      </h2>
    </div>
  );
}

export function TheoryViewer({
  chapter,
  lesson,
  onLoadCodeToEditor,
  onOpenVisual,
}: TheoryViewerProps) {
  const [inlineVizOpen, setInlineVizOpen] = useState(true);
  const { state: progressState, toggleLessonCompleted } = useProgress();
  const isCompleted = progressState.completedLessons.includes(lesson.id);

  return (
    <article className="space-y-6 pb-8">
      {/* Tiêu đề bài học & metadata giáo trình */}
      <header className="border-b border-[#30363D] pb-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px] font-mono text-[#38BDF8]">
            <span>CHƯƠNG {chapter.chapter}</span>
            <span className="text-[#484F58]">·</span>
            <span className="text-[#8B949E]">{lesson.sourceRef}</span>
          </div>
          <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 border border-[#30363D] bg-[#161B22] rounded-[2px] text-[#8B949E]">
            visual: {lesson.visualConfig.structureType}
          </span>
        </div>

        <h1 className="text-lg font-semibold text-[#E6EDF3] leading-snug">
          {lesson.title}
        </h1>

        <div className="text-[13px] text-[#8B949E] leading-relaxed">
          <MarkdownText content={lesson.summary} />
        </div>

        <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-[#8B949E]">
            <FileText className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
            {lesson.sourceFiles.map((file) => (
              <span
                key={file}
                className="px-1.5 py-0.5 bg-[#161B22] border border-[#30363D] rounded-[2px]"
              >
                {file}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleLessonCompleted(lesson.id)}
              className={`h-6 px-2.5 flex items-center gap-1.5 rounded-[2px] border text-[11px] transition-colors cursor-pointer ${
                isCompleted
                  ? "border-[#2EA043]/60 bg-[#2EA043]/15 text-[#3FB950] hover:bg-[#2EA043]/25"
                  : "border-[#30363D] bg-[#161B22] hover:border-[#38BDF8] text-[#8B949E] hover:text-[#E6EDF3]"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isCompleted ? "Đã hoàn thành" : "Đánh dấu hoàn thành"}</span>
            </button>

            <button
              type="button"
              onClick={() => onLoadCodeToEditor(lesson.starterCode)}
              className="h-6 px-2.5 flex items-center gap-1.5 rounded-[2px] border border-[#30363D] bg-[#161B22] hover:border-[#38BDF8] text-[11px] text-[#E6EDF3] transition-colors cursor-pointer"
            >
              <FileCode2 className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>Nạp Starter Code</span>
            </button>
          </div>
        </div>
      </header>

      {/* 01. Khái niệm */}
      <section className="space-y-3">
        <SectionHeading index="01" title="Khái niệm cốt lõi" icon={BookOpen} />
        <div className="divide-y divide-[#30363D]/70 border-b border-[#30363D]/70">
          {lesson.concepts.map((item, idx) => (
            <div key={idx} className="py-2.5 first:pt-1 space-y-1">
              <h3 className="text-[13px] font-semibold text-[#79C0FF]">
                <MarkdownText content={item.term} inline />
              </h3>
              <MarkdownText content={item.definition} />
            </div>
          ))}
        </div>
      </section>

      {/* 02. Ký hiệu */}
      <section className="space-y-3">
        <SectionHeading index="02" title="Ký hiệu & Quy ước" icon={Code2} />
        <div className="border border-[#30363D] rounded-[2px] overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12px]">
            <thead>
              <tr className="bg-[#161B22] border-b border-[#30363D] text-[#8B949E]">
                <th className="py-2 px-3 font-medium w-[34%] border-r border-[#30363D]">
                  Ký hiệu
                </th>
                <th className="py-2 px-3 font-medium">Ý nghĩa học thuật</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#30363D]/80">
              {lesson.notations.map((row, idx) => (
                <tr key={idx} className="hover:bg-[#161B22]/50">
                  <td className="py-2 px-3 align-top border-r border-[#30363D] text-[#E6EDF3]">
                    <MarkdownText content={row.symbol} inline />
                  </td>
                  <td className="py-2 px-3 align-top text-[#C9D1D9]">
                    <MarkdownText content={row.meaning} inline />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 03. Mục đích sử dụng */}
      <section className="space-y-3">
        <SectionHeading index="03" title="Mục đích sử dụng" icon={Compass} />
        <div className="grid grid-cols-1 gap-3 border border-[#30363D] rounded-[2px] bg-[#161B22]/40 p-3">
          <div className="space-y-1.5">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#3FB950]">
              + Khi nên sử dụng
            </div>
            <ul className="space-y-1.5">
              {lesson.usage.whenToUse.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-[13px] text-[#C9D1D9]"
                >
                  <span className="text-[#3FB950] font-mono mt-0.5 shrink-0">
                    •
                  </span>
                  <MarkdownText content={item} inline />
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-[#30363D] pt-2.5 space-y-1.5">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#F85149]">
              ! Lưu ý / Tránh dùng khi
            </div>
            <ul className="space-y-1.5">
              {lesson.usage.avoidWhen.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-[13px] text-[#C9D1D9]"
                >
                  <span className="text-[#F85149] font-mono mt-0.5 shrink-0">
                    •
                  </span>
                  <MarkdownText content={item} inline />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 04. Cơ chế hoạt động từng bước */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#30363D]">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-[#38BDF8]">04</span>
            <ListOrdered className="w-3.5 h-3.5 text-[#8B949E]" />
            <h2 className="text-[13px] font-semibold uppercase tracking-wide text-[#E6EDF3]">
              Cơ chế hoạt động từng bước
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setInlineVizOpen((v) => !v)}
              className="h-6 px-2 flex items-center gap-1 rounded-[2px] border border-[#30363D] bg-[#161B22] hover:border-[#484F58] text-[11px] text-[#8B949E] hover:text-[#E6EDF3] transition-colors cursor-pointer"
            >
              {inlineVizOpen ? (
                <ChevronUp className="w-3 h-3" />
              ) : (
                <ChevronDown className="w-3 h-3" />
              )}
              <span>{inlineVizOpen ? "Thu gọn" : "Hiện mô phỏng"}</span>
            </button>

            <button
              type="button"
              onClick={onOpenVisual}
              title="Mở trình mô phỏng trực quan ở tab Lời giải & Visual"
              className="h-6 px-2.5 flex items-center gap-1.5 rounded-[2px] border border-[#38BDF8]/60 bg-[#38BDF8]/10 hover:bg-[#38BDF8]/20 text-[11px] font-medium text-[#38BDF8] transition-colors cursor-pointer"
            >
              <Play className="w-3 h-3" />
              <span>Mở tab Visual</span>
            </button>
          </div>
        </div>

        <ol className="space-y-2">
          {lesson.mechanismSteps.map((step, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 py-1.5 border-b border-[#30363D]/50 last:border-b-0"
            >
              <span className="text-[11px] font-mono text-[#38BDF8] bg-[#161B22] border border-[#30363D] px-1.5 py-0.5 rounded-[2px] shrink-0 mt-0.5">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <div className="text-[13px] text-[#C9D1D9] leading-relaxed">
                <MarkdownText content={step} inline />
              </div>
            </li>
          ))}
        </ol>

        {inlineVizOpen && (
          <div className="pt-2">
            <LessonVisualWorkbench
              key={`theory-viz-${lesson.id}`}
              lessonId={lesson.id}
              compact
              defaultSidePanelOpen={false}
            />
          </div>
        )}
      </section>

      {/* 05. Vòng đời C/C++ (4 pha) */}
      <section className="space-y-4">
        <SectionHeading
          index="05"
          title="Vòng đời cài đặt C/C++ (Khai báo → Khởi tạo → Thao tác → Kết thúc)"
          icon={Layers}
        />

        {/* Pha 1: Khai báo */}
        <div className="space-y-2 pl-3 border-l-2 border-[#30363D]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#38BDF8]">
            Pha 1 · Khai báo cấu trúc
          </div>
          <h3 className="text-[13px] font-semibold text-[#E6EDF3]">
            {lesson.lifecycle.declaration.title}
          </h3>
          <MarkdownText content={lesson.lifecycle.declaration.description} />
          <CppCodeBlock
            title="declaration.hpp"
            code={lesson.lifecycle.declaration.code}
            onLoadToEditor={onLoadCodeToEditor}
          />
        </div>

        {/* Pha 2: Khởi tạo */}
        <div className="space-y-2 pl-3 border-l-2 border-[#30363D]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#38BDF8]">
            Pha 2 · Khởi tạo
          </div>
          <MarkdownText content={lesson.lifecycle.init} />
          <CppCodeBlock
            title="init.cpp"
            code={lesson.lifecycle.initCode}
            onLoadToEditor={onLoadCodeToEditor}
          />
        </div>

        {/* Pha 3: Thao tác */}
        <div className="space-y-3 pl-3 border-l-2 border-[#30363D]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#38BDF8]">
            Pha 3 · Các thao tác cốt lõi
          </div>
          <ul className="flex flex-wrap gap-1.5">
            {lesson.lifecycle.operations.map((op, idx) => (
              <li
                key={idx}
                className="text-[11px] font-mono px-2 py-0.5 bg-[#161B22] border border-[#30363D] rounded-[2px] text-[#C9D1D9]"
              >
                {op}
              </li>
            ))}
          </ul>

          <div className="space-y-3">
            {lesson.lifecycle.operationDetails.map((detail, idx) => (
              <div key={idx} className="space-y-1.5">
                <h3 className="text-[13px] font-semibold text-[#E6EDF3]">
                  <MarkdownText content={detail.title} inline />
                </h3>
                <MarkdownText content={detail.description} />
                <CppCodeBlock
                  title={`operation_${idx + 1}.cpp`}
                  code={detail.code}
                  onLoadToEditor={onLoadCodeToEditor}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Pha 4: Kết thúc */}
        <div className="space-y-2 pl-3 border-l-2 border-[#30363D]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#38BDF8]">
            Pha 4 · Kết thúc & Giải phóng bộ nhớ
          </div>
          <MarkdownText content={lesson.lifecycle.cleanup} />
          <CppCodeBlock
            title="cleanup.cpp"
            code={lesson.lifecycle.cleanupCode}
            onLoadToEditor={onLoadCodeToEditor}
          />
        </div>
      </section>

      {/* 06. Tính chất */}
      <section className="space-y-3">
        <SectionHeading index="06" title="Tính chất quan trọng" icon={Sparkles} />
        <ul className="space-y-1.5">
          {lesson.properties.map((prop, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 text-[13px] text-[#C9D1D9] leading-relaxed"
            >
              <span className="text-[#38BDF8] font-mono mt-0.5 shrink-0">
                ›
              </span>
              <MarkdownText content={prop} inline />
            </li>
          ))}
        </ul>
      </section>

      {/* 07. Kiến thức nền bổ sung */}
      <section className="space-y-3">
        <SectionHeading
          index="07"
          title="Kiến thức nền bổ sung (C/C++ & Edge Cases)"
          icon={AlertCircle}
        />
        <div className="space-y-2.5">
          {lesson.missingFundamentalsAdded.map((item, idx) => (
            <div
              key={idx}
              className="pl-3 py-1 border-l-2 border-[#38BDF8] bg-[#161B22]/40 space-y-1"
            >
              <h3 className="text-[13px] font-semibold text-[#E6EDF3]">
                <MarkdownText content={item.topic} inline />
              </h3>
              <MarkdownText content={item.explanation} />
            </div>
          ))}
        </div>
      </section>

      {/* 08. Bảng độ phức tạp Big-O */}
      <section className="space-y-3">
        <SectionHeading
          index="08"
          title="Bảng độ phức tạp Big-O"
          icon={Gauge}
        />
        <div className="border border-[#30363D] rounded-[2px] overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12px]">
            <thead>
              <tr className="bg-[#161B22] border-b border-[#30363D] text-[#8B949E]">
                <th className="py-2 px-2.5 font-medium border-r border-[#30363D]">
                  Thao tác / Trường hợp
                </th>
                <th className="py-2 px-2 font-medium text-center border-r border-[#30363D] whitespace-nowrap">
                  Tốt nhất
                </th>
                <th className="py-2 px-2 font-medium text-center border-r border-[#30363D] whitespace-nowrap">
                  Trung bình
                </th>
                <th className="py-2 px-2 font-medium text-center border-r border-[#30363D] whitespace-nowrap">
                  Xấu nhất
                </th>
                <th className="py-2 px-2 font-medium text-center whitespace-nowrap">
                  Bộ nhớ
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#30363D]/80">
              {lesson.complexityTable.map((row, idx) => (
                <tr key={idx} className="hover:bg-[#161B22]/50">
                  <td className="py-2 px-2.5 align-top border-r border-[#30363D] text-[#E6EDF3]">
                    <div>
                      <MarkdownText content={row.operation} inline />
                    </div>
                    {row.note && (
                      <div className="mt-0.5 text-[11px] text-[#8B949E]">
                        <MarkdownText content={row.note} inline />
                      </div>
                    )}
                  </td>
                  <td className="py-2 px-2 align-top text-center border-r border-[#30363D] text-[#3FB950] whitespace-nowrap">
                    <MarkdownText content={row.best} inline />
                  </td>
                  <td className="py-2 px-2 align-top text-center border-r border-[#30363D] text-[#E6EDF3] whitespace-nowrap">
                    <MarkdownText content={row.average} inline />
                  </td>
                  <td className="py-2 px-2 align-top text-center border-r border-[#30363D] text-[#D29922] whitespace-nowrap">
                    <MarkdownText content={row.worst} inline />
                  </td>
                  <td className="py-2 px-2 align-top text-center text-[#79C0FF] whitespace-nowrap">
                    <MarkdownText content={row.space} inline />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 09. Bài tập gốc tham khảo từ giáo trình */}
      {lesson.originalExercises.length > 0 && (
        <section className="space-y-3">
          <SectionHeading
            index="09"
            title="Bài tập gốc trong slide ET2100"
            icon={FileText}
          />
          <div className="divide-y divide-[#30363D]/70 border border-[#30363D] rounded-[2px]">
            {lesson.originalExercises.map((ex) => (
              <div key={ex.id} className="p-2.5 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-[#E6EDF3]">
                    {ex.title}
                  </span>
                  <span className="text-[10px] font-mono text-[#8B949E]">
                    {ex.sourceRef}
                  </span>
                </div>
                <div className="text-[12px] text-[#8B949E]">
                  <MarkdownText content={ex.statement} inline />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

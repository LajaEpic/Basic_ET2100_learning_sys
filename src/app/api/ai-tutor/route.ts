import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ChatMessageInput {
  role: "user" | "assistant";
  content: string;
}

interface IdeTutorContext {
  chapterTitle?: string;
  lessonTitle?: string;
  lessonSummary?: string;
  exerciseTitle?: string;
  exerciseDifficulty?: string;
  exerciseStatement?: string;
  scaffoldingLevel?: string;
  code?: string;
  lastExecution?: {
    status?: string;
    score?: number;
    maxScore?: number;
    compileError?: string;
    stderr?: string;
    stdout?: string;
    errorLine?: number;
  } | null;
}

function truncateText(input: string | undefined, maxLen: number): string {
  if (!input) return "";
  if (input.length <= maxLen) return input;
  return `${input.slice(0, maxLen)}\n... [đã rút gọn]`;
}

function formatCodeWithLineNumbers(code: string | undefined): string {
  if (!code || !code.trim()) return "(Chưa có mã nguồn)";
  const trimmed = truncateText(code, 8000);
  return trimmed
    .split(/\r?\n/)
    .map((line, idx) => `${String(idx + 1).padStart(3, " ")} | ${line}`)
    .join("\n");
}

function buildSystemInstruction(ctx: IdeTutorContext): string {
  const execSummary = ctx.lastExecution
    ? [
        `- Trạng thái: ${ctx.lastExecution.status ?? "N/A"} (Điểm: ${ctx.lastExecution.score ?? 0}/${ctx.lastExecution.maxScore ?? 0})`,
        ctx.lastExecution.errorLine
          ? `- Dòng lỗi chính: ${ctx.lastExecution.errorLine}`
          : "",
        ctx.lastExecution.compileError
          ? `- Lỗi biên dịch:\n${truncateText(ctx.lastExecution.compileError, 1800)}`
          : "",
        ctx.lastExecution.stderr
          ? `- stderr:\n${truncateText(ctx.lastExecution.stderr, 800)}`
          : "",
        ctx.lastExecution.stdout
          ? `- stdout gần nhất:\n${truncateText(ctx.lastExecution.stdout, 800)}`
          : "",
      ]
        .filter(Boolean)
        .join("\n")
    : "- Chưa chạy biên dịch lần nào trong phiên hiện tại.";

  return [
    "Bạn là Trợ giảng AI chuyên môn học phần ET2100 — Cấu trúc dữ liệu & Giải thuật (Đại học Bách khoa Hà Nội - HUST).",
    "Nguyên tắc sư phạm & định dạng:",
    "1. Trả lời bằng tiếng Việt học thuật ngắn gọn, súc tích, đúng trọng tâm.",
    "2. Bám sát ngôn ngữ C/C++ tương thích chuẩn C++14 (tránh dùng tính năng chỉ có từ C++17 trở lên như structured bindings hay if constexpr).",
    "3. Dùng KaTeX `$ ... $` cho công thức toán và độ phức tạp (ví dụ `$O(N \\log N)$`), và dùng code block ` ```cpp ` cho mã nguồn minh họa.",
    "4. Ưu tiên gợi mở tư duy từng bước và chỉ rõ nguyên nhân lỗi logic/biên dịch tại đúng số dòng; KHÔNG đưa ngay toàn bộ code lời giải hoàn chỉnh trừ khi người học yêu cầu rõ ràng hoặc yêu cầu sinh bài tập mới.",
    "",
    "=== NGỮ CẢNH IDE HIỆN TẠI ===",
    `- Chương / Bài học: ${ctx.chapterTitle ?? ""} / ${ctx.lessonTitle ?? "Chưa chọn"}`,
    ctx.lessonSummary ? `- Tóm tắt bài học: ${truncateText(ctx.lessonSummary, 400)}` : "",
    `- Bài tập đang làm: ${ctx.exerciseTitle ?? "Thực hành tự do"} (Độ khó: ${ctx.exerciseDifficulty ?? "N/A"}, Cấp Ôm sát: ${ctx.scaffoldingLevel ?? "N/A"})`,
    ctx.exerciseStatement
      ? `- Đề bài:\n${truncateText(ctx.exerciseStatement, 1500)}`
      : "",
    `- Mã nguồn C++ hiện tại trong Monaco Editor:\n\`\`\`text\n${formatCodeWithLineNumbers(ctx.code)}\n\`\`\``,
    `- Kết quả chạy / biên dịch gần nhất:\n${execSummary}`,
  ]
    .filter(Boolean)
    .join("\n");
}

export async function POST(request: Request) {
  let body: {
    messages?: unknown;
    context?: IdeTutorContext;
  };

  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { error: true, message: "Payload JSON không hợp lệ." },
        { status: 400 }
      );
    }
    body = parsed as { messages?: unknown; context?: IdeTutorContext };
  } catch {
    return NextResponse.json(
      { error: true, message: "Không thể đọc JSON body." },
      { status: 400 }
    );
  }

  const rawMessages = Array.isArray(body.messages) ? body.messages : [];
  const messages: ChatMessageInput[] = rawMessages
    .filter(
      (m): m is ChatMessageInput =>
        Boolean(m) &&
        typeof m === "object" &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim().length > 0
    )
    .slice(-14);

  if (messages.length === 0) {
    return NextResponse.json(
      { error: true, message: "Nội dung câu hỏi không được để trống." },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const modelName = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";

  if (!apiKey) {
    return NextResponse.json(
      {
        missingKey: true,
        model: modelName,
        message:
          "Chưa cấu hình `GEMINI_API_KEY`. Hãy tạo hoặc mở file `.env.local` ở thư mục gốc dự án, thêm dòng `GEMINI_API_KEY=<khóa_API_của_bạn>` (và tùy chọn `GEMINI_MODEL=gemini-3.5-flash-lite`), sau đó khởi động lại server Next.js để kích hoạt AI Tutor.",
      },
      { status: 200 }
    );
  }

  const systemInstruction = buildSystemInstruction(body.context ?? {});
  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: truncateText(m.content, 4000) }],
  }));

  try {
    const ai = new GoogleGenAI({ apiKey });
    const responseStream = await ai.models.generateContentStream({
      model: modelName,
      contents,
      config: {
        systemInstruction,
        temperature: 0.4,
      },
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const chunk of responseStream) {
            const text = chunk.text;
            if (text) {
              controller.enqueue(encoder.encode(text));
            }
          }
        } catch (streamErr) {
          const msg =
            streamErr instanceof Error
              ? streamErr.message
              : "Luồng phản hồi Gemini bị gián đoạn.";
          controller.enqueue(
            encoder.encode(`\n\n[Lỗi stream AI Tutor: ${msg}]`)
          );
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readable, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.message
        : "Không thể kết nối tới Gemini API.";
    return NextResponse.json(
      {
        error: true,
        model: modelName,
        message: `Không thể gọi Gemini API (${modelName}): ${msg}`,
      },
      { status: 200 }
    );
  }
}

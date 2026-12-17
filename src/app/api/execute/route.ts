import { NextResponse } from "next/server";
import { executeCppCode } from "@/lib/compiler/compilerService";
import type { TestCaseInput } from "@/lib/compiler/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_CODE_BYTES = 100 * 1024;
const MAX_TEST_CASES = 30;

function sanitizeTestCases(raw: unknown): TestCaseInput[] | undefined {
  if (raw === undefined) return undefined;
  if (!Array.isArray(raw)) {
    throw new Error("Trường testCases phải là một mảng.");
  }
  if (raw.length > MAX_TEST_CASES) {
    throw new Error(`Số lượng test case tối đa là ${MAX_TEST_CASES}.`);
  }

  return raw.map((item, idx) => {
    if (!item || typeof item !== "object") {
      throw new Error(`Test case thứ ${idx + 1} không hợp lệ.`);
    }
    const obj = item as Record<string, unknown>;
    const id =
      typeof obj.id === "string" && obj.id.trim() ? obj.id.trim() : `tc-${idx + 1}`;
    const input = typeof obj.input === "string" ? obj.input : "";
    const expectedOutput =
      typeof obj.expectedOutput === "string" ? obj.expectedOutput : undefined;
    const isHidden = Boolean(obj.isHidden);
    const explanation =
      typeof obj.explanation === "string" ? obj.explanation : undefined;

    return { id, input, expectedOutput, isHidden, explanation };
  });
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { error: "Payload JSON không hợp lệ." },
        { status: 400 }
      );
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Không thể đọc JSON body." },
      { status: 400 }
    );
  }

  const code = body.code;
  if (typeof code !== "string" || code.trim().length === 0) {
    return NextResponse.json(
      { error: "Mã nguồn C/C++ (code) không được để trống." },
      { status: 400 }
    );
  }
  if (Buffer.byteLength(code, "utf8") > MAX_CODE_BYTES) {
    return NextResponse.json(
      { error: "Mã nguồn vượt quá giới hạn 100KB." },
      { status: 400 }
    );
  }

  let testCases: TestCaseInput[] | undefined;
  try {
    testCases = sanitizeTestCases(body.testCases);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "testCases không hợp lệ." },
      { status: 400 }
    );
  }

  const customInput =
    typeof body.customInput === "string" ? body.customInput : undefined;

  const enableTrace = body.enableTrace === true || body.enableVisual === true;
  const traceTitle =
    typeof body.traceTitle === "string" && body.traceTitle.trim()
      ? body.traceTitle.trim()
      : undefined;

  const rawTimeout =
    typeof body.timeoutMs === "number" && Number.isFinite(body.timeoutMs)
      ? body.timeoutMs
      : 2000;
  const timeoutMs = Math.max(500, Math.min(5000, Math.round(rawTimeout)));

  try {
    const result = await executeCppCode({
      code,
      testCases,
      customInput,
      timeoutMs,
      enableTrace,
      traceTitle,
    });
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Lỗi máy chủ khi biên dịch C/C++.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

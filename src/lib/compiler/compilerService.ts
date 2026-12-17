import { instrumentCpp } from "@/lib/viz/instrumentCpp";
import {
  parseTraceFromStderr,
  stripTraceLinesFromStderr,
} from "@/lib/viz/traceParser";
import { LocalEnvironmentError, runLocalGpp } from "./localEngine";
import { runOnlineCompiler } from "./onlineEngine";
import type {
  CompilerMode,
  ExecuteRequest,
  ExecuteResponse,
  TestCaseInput,
} from "./types";

function resolveCompilerMode(): CompilerMode {
  const raw = (process.env.COMPILER_MODE ?? "auto").trim().toLowerCase();
  if (raw === "local" || raw === "online") {
    return raw;
  }
  return "auto";
}

function buildEffectiveTestCases(req: ExecuteRequest): TestCaseInput[] {
  if (req.testCases && req.testCases.length > 0) {
    return req.testCases;
  }
  return [
    {
      id: "custom-input",
      input: req.customInput ?? "",
      isHidden: false,
    },
  ];
}

async function runWithHybridEngine(
  code: string,
  testCases: TestCaseInput[],
  timeoutMs: number,
  mode: CompilerMode
): Promise<ExecuteResponse> {
  if (mode === "online") {
    return runOnlineCompiler(code, testCases);
  }

  if (mode === "local") {
    return runLocalGpp(code, testCases, timeoutMs);
  }

  // Chế độ auto: ưu tiên g++ local, tự động fallback sang Online Engine nếu g++ không sẵn sàng
  try {
    return await runLocalGpp(code, testCases, timeoutMs);
  } catch (err) {
    if (err instanceof LocalEnvironmentError) {
      const onlineRes = await runOnlineCompiler(code, testCases);
      return {
        ...onlineRes,
        fallbackNotice: `${err.message}. Đã tự động chuyển sang ${onlineRes.engineUsed}.`,
      };
    }
    throw err;
  }
}

export async function executeCppCode(
  req: ExecuteRequest
): Promise<ExecuteResponse> {
  const mode = resolveCompilerMode();
  const timeoutMs = req.timeoutMs ?? 2000;
  const testCases = buildEffectiveTestCases(req);

  if (!req.enableTrace && !req.enableVisual) {
    return runWithHybridEngine(req.code, testCases, timeoutMs, mode);
  }

  // Chế độ Visual Trace: tự động tiền xử lý mã nguồn bằng et2100_viz.h
  const inst = instrumentCpp(req.code);
  const tracedRes = await runWithHybridEngine(inst.code, testCases, timeoutMs, mode);

  // Fallback an toàn: nếu bản instrumented gặp lỗi biên dịch (CE), tự động chạy lại code gốc
  // để bảo đảm người học nhận đúng kết quả chấm bài hoặc đúng số dòng lỗi CE trong Monaco Editor.
  if (tracedRes.status === "CE") {
    const firstLineErr = (tracedRes.compileError ?? "").split(/\r?\n/)[0] ?? "";
    console.warn(
      `[et2100-viz] Bản instrumented lỗi biên dịch, tự động fallback về mã nguồn gốc: ${firstLineErr}`
    );

    const rawRes = await runWithHybridEngine(req.code, testCases, timeoutMs, mode);
    const traceWarning =
      rawRes.status === "CE"
        ? undefined
        : "Không thể tự động ghi vết trực quan cho cú pháp mã nguồn này; hệ thống đã tự động chạy lại mã gốc.";

    return {
      ...rawRes,
      trace: null,
      traceTruncated: false,
      traceFallback: true,
      traceWarning,
    };
  }

  // Trích xuất ExecutionTrace từ stderr của test case đầu tiên và lọc sạch __LAJA_TRACE__: khỏi mọi test case
  const primaryStderr = tracedRes.results[0]?.stderr ?? tracedRes.stderr ?? "";
  const parsed = parseTraceFromStderr(primaryStderr, {
    sourceCode: req.code,
    title: req.traceTitle,
    stdout: tracedRes.results[0]?.actualOutput,
  });

  const cleanedResults = tracedRes.results.map((r, index) => ({
    ...r,
    stderr: index === 0 ? parsed.cleanStderr : stripTraceLinesFromStderr(r.stderr),
  }));

  const cleanedTopStderr =
    cleanedResults.find((r) => r.stderr)?.stderr ?? "";

  const allWarnings = [...inst.warnings, ...parsed.parseWarnings];

  return {
    ...tracedRes,
    results: cleanedResults,
    stderr: cleanedTopStderr,
    trace: parsed.trace,
    traceTruncated: Boolean(parsed.trace?.truncated),
    traceFallback: false,
    traceWarning: allWarnings.length > 0 ? allWarnings.join(" ") : undefined,
  };
}

import type {
  CompilerDiagnostic,
  JudgeStatus,
  TestCaseResult,
} from "./types";

/**
 * Chuẩn hóa output theo quy chuẩn chấm bài đa nền tảng (Windows CRLF -> LF):
 * - Đổi \r\n và \r thành \n
 * - Bỏ khoảng trắng / tab thừa cuối mỗi dòng
 * - Bỏ các dòng trống thừa ở cuối output
 */
export function normalizeOutput(raw: string): string {
  const unified = raw.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const trimmedLines = unified.split("\n").map((line) => line.replace(/[ \t]+$/g, ""));
  while (trimmedLines.length > 0 && trimmedLines[trimmedLines.length - 1] === "") {
    trimmedLines.pop();
  }
  return trimmedLines.join("\n");
}

export function compareOutputs(actual: string, expected: string): boolean {
  return normalizeOutput(actual) === normalizeOutput(expected);
}

/**
 * Phân tích thông báo lỗi từ g++ / Wandbox / OnlineCompiler.io để lấy số dòng lỗi chính xác.
 */
export function parseGccErrors(stderr: string): {
  errorLine?: number;
  diagnostics: CompilerDiagnostic[];
} {
  const diagnostics: CompilerDiagnostic[] = [];
  const seen = new Set<string>();
  const lines = stderr.split(/\r?\n/);

  const diagRegex =
    /(?:^|[/\\])?(?:main\.cpp|prog\.cpp|source\.cpp|stdin|[^:\s]+\.(?:cpp|cc|cxx|c|h|hpp)):(\d+):(?:(\d+):)?\s*(fatal error|error|warning):\s*(.+)$/i;

  for (const rawLine of lines) {
    const match = rawLine.match(diagRegex);
    if (!match) continue;

    const line = Number(match[1]);
    const column = match[2] ? Number(match[2]) : undefined;
    const rawKind = match[3].toLowerCase();
    const message = match[4].trim();
    const severity: "error" | "warning" =
      rawKind === "warning" ? "warning" : "error";

    if (!Number.isFinite(line) || line <= 0) continue;
    const key = `${line}:${column ?? 0}:${severity}:${message}`;
    if (seen.has(key)) continue;
    seen.add(key);

    diagnostics.push({
      line,
      column,
      severity,
      message,
    });
  }

  const firstError = diagnostics.find((d) => d.severity === "error");
  const firstAny = diagnostics[0];

  return {
    errorLine: firstError?.line ?? firstAny?.line,
    diagnostics,
  };
}

export function computeOverallStatus(results: TestCaseResult[]): JudgeStatus {
  if (results.length === 0) return "AC";
  if (results.some((r) => r.status === "CE")) return "CE";
  if (results.some((r) => r.status === "TLE")) return "TLE";
  if (results.some((r) => r.status === "RE")) return "RE";
  if (results.some((r) => r.status === "WA")) return "WA";
  return "AC";
}

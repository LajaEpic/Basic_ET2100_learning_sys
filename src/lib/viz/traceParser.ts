/**
 * Parser chuyển đổi luồng `__LAJA_TRACE__:{...}` từ `stderr` của binary C++14/17
 * thành `ExecutionTrace` chuẩn dùng chung cho `VisualizerPlayer`.
 *
 * Bảo đảm:
 * - Tách sạch mọi dòng `__LAJA_TRACE__:` khỏi `stderr` trả về cho người học.
 * - Giữ lại toàn bộ các bước hợp lệ nếu chương trình bị TLE/crash cắt ngang dòng JSON cuối (`truncated: true`).
 * - Tự động tổng hợp `RecursionTreeSnapshot` nếu chương trình đệ quy không có snapshot Mức 2 riêng.
 */

import { LAJA_TRACE_PREFIX } from "./et2100VizHeader";
import type {
  AlgorithmType,
  CallFrame,
  ExecutionTrace,
  RecursionNode,
  RecursionTreeSnapshot,
  StructureSnapshot,
  TraceStep,
  TraceVariableValue,
} from "./types";

export interface ParseTraceOptions {
  sourceCode: string;
  title?: string;
  stdout?: string;
}

export interface ParsedTraceResult {
  trace: ExecutionTrace | null;
  cleanStderr: string;
  parseWarnings: string[];
}

const VALID_SNAPSHOT_KINDS = new Set<AlgorithmType>([
  "array",
  "linked_list",
  "stack_queue",
  "recursion_tree",
  "tree",
  "graph",
]);

/**
 * Loại bỏ toàn bộ dòng `__LAJA_TRACE__:` khỏi stderr để tab Console của người dùng luôn sạch.
 */
export function stripTraceLinesFromStderr(rawStderr: string): string {
  if (!rawStderr) return "";
  const lines = rawStderr.replace(/\r\n/g, "\n").split("\n");
  const cleanLines: string[] = [];
  for (const line of lines) {
    if (line.startsWith(LAJA_TRACE_PREFIX)) continue;
    cleanLines.push(line);
  }
  while (cleanLines.length > 0 && cleanLines[cleanLines.length - 1] === "") {
    cleanLines.pop();
  }
  return cleanLines.join("\n");
}

function sanitizeVariableValue(val: unknown): TraceVariableValue {
  if (val === null || val === undefined) return null;
  if (typeof val === "boolean" || typeof val === "number" || typeof val === "string") {
    return val;
  }
  return String(val);
}

function sanitizeVariables(raw: unknown): Record<string, TraceVariableValue> {
  const out: Record<string, TraceVariableValue> = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return out;
  }
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    out[k] = sanitizeVariableValue(v);
  }
  return out;
}

function sanitizeCallStack(raw: unknown): CallFrame[] {
  if (!Array.isArray(raw)) return [];
  const frames: CallFrame[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const funcName =
      typeof obj.fn === "string"
        ? obj.fn
        : typeof obj.funcName === "string"
          ? obj.funcName
          : "fn";
    const args = typeof obj.args === "string" ? obj.args : "";
    const returnVal =
      typeof obj.ret === "string"
        ? obj.ret
        : typeof obj.returnVal === "string"
          ? obj.returnVal
          : undefined;
    frames.push(returnVal !== undefined ? { funcName, args, returnVal } : { funcName, args });
  }
  return frames;
}

function sanitizeSnapshot(raw: unknown): StructureSnapshot | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return undefined;
  }
  const obj = raw as Record<string, unknown>;
  if (typeof obj.kind !== "string" || !VALID_SNAPSHOT_KINDS.has(obj.kind as AlgorithmType)) {
    return undefined;
  }
  return obj as unknown as StructureSnapshot;
}

function sanitizeSnapshots(raw: unknown): StructureSnapshot[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const list: StructureSnapshot[] = [];
  for (const item of raw) {
    const snap = sanitizeSnapshot(item);
    if (snap) list.push(snap);
  }
  return list.length > 0 ? list : undefined;
}

/**
 * Khi bài toán đệ quy chưa có snapshot Mức 2 (array/list/tree/graph...),
 * tự động dựng cây đệ quy `RecursionTreeSnapshot` dựa trên tiến trình đẩy/rút Call Stack.
 */
function synthesizeRecursionSnapshots(steps: TraceStep[]): boolean {
  const hasExplicitSnapshot = steps.some((s) => s.snapshot !== undefined);
  if (hasExplicitSnapshot) return false;

  // Kiểm tra xem có lời gọi hàm ngoài `main` đạt độ sâu >= 2 hoặc có ít nhất 2 lần gọi hàm con không
  let nonMainFrameEvents = 0;
  let maxNonMainDepth = 0;
  for (const s of steps) {
    const nonMain = s.callStack.filter((f) => f.funcName !== "main");
    if (nonMain.length > 0) nonMainFrameEvents += 1;
    if (nonMain.length > maxNonMainDepth) maxNonMainDepth = nonMain.length;
  }
  if (maxNonMainDepth < 2 && nonMainFrameEvents < 2) {
    return false;
  }

  let nextId = 1;
  const allNodes: RecursionNode[] = [];
  const activeStack: Array<{ id: string; key: string }> = [];

  for (const step of steps) {
    const nonMain = step.callStack.filter((f) => f.funcName !== "main");

    // Tìm prefix chung giữa activeStack hiện tại và callStack của bước này
    let commonLen = 0;
    while (
      commonLen < activeStack.length &&
      commonLen < nonMain.length &&
      activeStack[commonLen].key === `${nonMain[commonLen].funcName}(${nonMain[commonLen].args})`
    ) {
      commonLen += 1;
    }

    // Các frame bị rút ra khỏi stack -> đánh dấu đã hoàn thành (visited)
    while (activeStack.length > commonLen) {
      const popped = activeStack.pop()!;
      const node = allNodes.find((n) => n.id === popped.id);
      if (node) {
        node.state = "visited";
      }
    }

    // Các frame mới được đẩy vào stack -> tạo node mới trên cây đệ quy
    for (let i = commonLen; i < nonMain.length; i++) {
      const f = nonMain[i];
      const key = `${f.funcName}(${f.args})`;
      const parentId = activeStack.length > 0 ? activeStack[activeStack.length - 1].id : null;
      const id = `rec_${nextId++}`;
      allNodes.push({
        id,
        parentId,
        label: key,
        state: "active",
      });
      activeStack.push({ id, key });
    }

    const activeNodeId =
      activeStack.length > 0 ? activeStack[activeStack.length - 1].id : null;

    // Tạo bản sao snapshot cho bước hiện tại
    const snapshot: RecursionTreeSnapshot = {
      kind: "recursion_tree",
      label: "Cây lời gọi đệ quy",
      activeNodeId,
      nodes: allNodes.map((n) => ({
        ...n,
        state:
          n.id === activeNodeId
            ? "active"
            : activeStack.some((a) => a.id === n.id)
              ? "comparing"
              : "visited",
      })),
    };
    step.snapshot = snapshot;
  }

  return allNodes.length > 0;
}

function inferAlgorithmType(steps: TraceStep[]): AlgorithmType {
  // Đếm loại snapshot xuất hiện nhiều nhất (ưu tiên cấu trúc chuyên biệt nếu có)
  const counts = new Map<AlgorithmType, number>();
  for (const step of steps) {
    if (step.snapshot) {
      counts.set(step.snapshot.kind, (counts.get(step.snapshot.kind) ?? 0) + 1);
    }
  }
  if (counts.size === 0) return "array";

  let bestKind: AlgorithmType = "array";
  let bestCount = -1;
  for (const [kind, count] of counts.entries()) {
    if (count > bestCount) {
      bestKind = kind;
      bestCount = count;
    }
  }
  return bestKind;
}

export function parseTraceFromStderr(
  rawStderr: string,
  options: ParseTraceOptions
): ParsedTraceResult {
  const normalizedSource = options.sourceCode.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const codeLines = normalizedSource.split("\n");
  const maxLine = Math.max(1, codeLines.length);

  const lines = rawStderr ? rawStderr.replace(/\r\n/g, "\n").split("\n") : [];
  const cleanStderrLines: string[] = [];
  const parseWarnings: string[] = [];
  const steps: TraceStep[] = [];
  let truncated = false;

  for (const line of lines) {
    if (!line.startsWith(LAJA_TRACE_PREFIX)) {
      cleanStderrLines.push(line);
      continue;
    }

    const payload = line.slice(LAJA_TRACE_PREFIX.length).trim();
    if (!payload) continue;

    let parsed: Record<string, unknown>;
    try {
      const obj = JSON.parse(payload);
      if (!obj || typeof obj !== "object" || Array.isArray(obj)) {
        continue;
      }
      parsed = obj as Record<string, unknown>;
    } catch {
      truncated = true;
      parseWarnings.push("Một dòng trace JSON bị cắt ngang (có thể do TLE/RE); đã giữ lại các bước hợp lệ.");
      continue;
    }

    if (parsed.truncated === true) {
      truncated = true;
      continue;
    }

    const rawLineNum =
      typeof parsed.line === "number" && Number.isFinite(parsed.line)
        ? Math.round(parsed.line)
        : undefined;
    const lineNumber =
      rawLineNum !== undefined && rawLineNum >= 1
        ? Math.min(rawLineNum, maxLine)
        : undefined;

    const stepIndex = steps.length;
    const iterationLabel =
      typeof parsed.iter === "string" && parsed.iter.trim()
        ? parsed.iter.trim()
        : `Bước ${stepIndex + 1}`;
    const description =
      typeof parsed.desc === "string" && parsed.desc.trim()
        ? parsed.desc.trim()
        : lineNumber
          ? `Thực thi dòng ${lineNumber}`
          : `Bước ${stepIndex + 1}`;

    const primarySnap = sanitizeSnapshot(parsed.snap);
    const multiSnaps = sanitizeSnapshots(parsed.snaps);
    const resolvedSnap = primarySnap ?? multiSnaps?.[0];

    steps.push({
      stepIndex,
      iterationLabel,
      lineNumber,
      variables: sanitizeVariables(parsed.vars),
      callStack: sanitizeCallStack(parsed.stack),
      description,
      snapshot: resolvedSnap,
      snapshots: multiSnaps,
    });
  }

  while (
    cleanStderrLines.length > 0 &&
    cleanStderrLines[cleanStderrLines.length - 1] === ""
  ) {
    cleanStderrLines.pop();
  }
  const cleanStderr = cleanStderrLines.join("\n");

  if (steps.length === 0) {
    return {
      trace: null,
      cleanStderr,
      parseWarnings,
    };
  }

  // Gắn stdout cuối cùng vào bước kết thúc nếu có
  if (options.stdout !== undefined && steps.length > 0) {
    steps[steps.length - 1].stdout = options.stdout;
  }

  synthesizeRecursionSnapshots(steps);
  const algorithmType = inferAlgorithmType(steps);

  const trace: ExecutionTrace = {
    version: "1.0",
    title: options.title?.trim() || "Mô phỏng thực thi mã nguồn C/C++",
    algorithmType,
    codeLines,
    truncated: truncated || undefined,
    steps,
  };

  return {
    trace,
    cleanStderr,
    parseWarnings,
  };
}

import type {
  AlgorithmType,
  ArrayCell,
  CallFrame,
  ExecutionTrace,
  StructureSnapshot,
  TraceStep,
  TraceVariableValue,
  VisualNodeState,
} from "../types";

export const MAX_TRACE_STEPS = 120;

export interface ParsedGraph {
  nodes: string[];
  edges: Array<{ from: string; to: string; weight?: number }>;
}

export function clampNumber(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function parseNumberList(
  raw: string,
  fallback: number[],
  options?: { minLen?: number; maxLen?: number; allowNegative?: boolean }
): number[] {
  const minLen = options?.minLen ?? 1;
  const maxLen = options?.maxLen ?? 14;
  const allowNegative = options?.allowNegative ?? true;

  const tokens = raw
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  const nums: number[] = [];
  for (const token of tokens) {
    const n = Number(token);
    if (!Number.isFinite(n)) continue;
    const rounded = Math.round(n);
    if (!allowNegative && rounded < 0) continue;
    nums.push(rounded);
    if (nums.length >= maxLen) break;
  }

  if (nums.length < minLen) {
    return [...fallback];
  }
  return nums;
}

export function parseIntParam(
  raw: string | undefined,
  fallback: number,
  min = -999,
  max = 999
): number {
  if (!raw || !raw.trim()) return fallback;
  const n = Number(raw.trim());
  if (!Number.isFinite(n)) return fallback;
  return clampNumber(Math.round(n), min, max);
}

export function parseGraphInput(
  raw: string,
  weighted: boolean,
  fallback: { nodes: number[]; edges: number[][] }
): ParsedGraph {
  const text = raw.trim();
  const buildFallback = (): ParsedGraph => ({
    nodes: fallback.nodes.map(String),
    edges: fallback.edges.map((e) => ({
      from: String(e[0]),
      to: String(e[1]),
      weight: weighted ? (e[2] ?? 1) : undefined,
    })),
  });

  if (!text) return buildFallback();

  // Hỗ trợ JSON nếu người dùng dán object { nodes, edges }
  if (text.startsWith("{")) {
    try {
      const parsed = JSON.parse(text) as {
        nodes?: Array<string | number>;
        edges?: Array<Array<string | number>>;
      };
      if (Array.isArray(parsed.edges) && parsed.edges.length > 0) {
        const nodeSet = new Set<string>(
          (parsed.nodes ?? []).map((x) => String(x))
        );
        const edges = parsed.edges
          .filter((e) => Array.isArray(e) && e.length >= 2)
          .slice(0, 16)
          .map((e) => {
            const from = String(e[0]);
            const to = String(e[1]);
            nodeSet.add(from);
            nodeSet.add(to);
            const w = e[2] !== undefined ? Number(e[2]) : undefined;
            return {
              from,
              to,
              weight: weighted ? (Number.isFinite(w) ? w : 1) : undefined,
            };
          });
        if (edges.length > 0) {
          return { nodes: Array.from(nodeSet), edges };
        }
      }
    } catch {
      // Rơi xuống parser dạng text
    }
  }

  // Hỗ trợ cú pháp ngắn: "0-1, 0-2, 1-3" hoặc "0-1:9, 0-2:14"
  const parts = text
    .split(/[,;\n]+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const nodeSet = new Set<string>();
  const edges: ParsedGraph["edges"] = [];

  for (const part of parts) {
    const match = part.match(
      /^([a-zA-Z0-9]+)\s*(?:->|-)\s*([a-zA-Z0-9]+)(?:\s*[:=]\s*(-?\d+))?$/
    );
    if (!match) continue;
    const from = match[1];
    const to = match[2];
    const w = match[3] !== undefined ? Number(match[3]) : undefined;
    nodeSet.add(from);
    nodeSet.add(to);
    edges.push({
      from,
      to,
      weight: weighted ? (w !== undefined && Number.isFinite(w) ? w : 1) : undefined,
    });
    if (edges.length >= 16) break;
  }

  if (edges.length === 0 || nodeSet.size > 10) {
    return buildFallback();
  }

  const sortedNodes = Array.from(nodeSet).sort((a, b) => {
    const na = Number(a);
    const nb = Number(b);
    if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
    return a.localeCompare(b);
  });

  return { nodes: sortedNodes, edges };
}

export function buildArrayCells(
  values: Array<string | number>,
  states?: Record<number, VisualNodeState>,
  labels?: Record<number, string>
): ArrayCell[] {
  return values.map((val, idx) => ({
    id: `cell-${idx}`,
    value: val,
    state: states?.[idx] ?? "default",
    label: labels?.[idx],
  }));
}

export interface StepInput {
  iterationLabel: string;
  lineNumber?: number;
  variables: Record<string, TraceVariableValue>;
  callStack: CallFrame[];
  stdout?: string;
  description: string;
  snapshot?: StructureSnapshot;
}

export function createTraceRecorder(
  title: string,
  algorithmType: AlgorithmType,
  codeLines?: string[],
  maxSteps = MAX_TRACE_STEPS
) {
  const steps: TraceStep[] = [];
  let truncated = false;

  const pushStep = (input: StepInput) => {
    if (steps.length >= maxSteps) {
      truncated = true;
      return false;
    }
    steps.push({
      stepIndex: steps.length,
      iterationLabel: input.iterationLabel,
      lineNumber: input.lineNumber,
      variables: { ...input.variables },
      callStack: input.callStack.map((f) => ({ ...f })),
      stdout: input.stdout,
      description: input.description,
      snapshot: input.snapshot,
    });
    return true;
  };

  const build = (): ExecutionTrace => ({
    version: "1.0",
    title,
    algorithmType,
    codeLines,
    truncated: truncated || undefined,
    steps,
  });

  return {
    pushStep,
    build,
    get count() {
      return steps.length;
    },
    get isTruncated() {
      return truncated;
    },
  };
}

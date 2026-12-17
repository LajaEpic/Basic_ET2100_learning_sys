import type { ExecutionTrace } from "@/lib/viz/types";

export type CompilerMode = "auto" | "local" | "online";

export type CompilerEngine = "local-g++" | "onlinecompiler" | "wandbox";

export type JudgeStatus = "AC" | "WA" | "TLE" | "CE" | "RE";

export interface CompilerDiagnostic {
  line: number;
  column?: number;
  message: string;
  severity: "error" | "warning";
}

export interface TestCaseInput {
  id: string;
  input: string;
  expectedOutput?: string;
  isHidden?: boolean;
  explanation?: string;
}

export interface TestCaseResult {
  id: string;
  status: JudgeStatus;
  passed: boolean;
  input: string;
  expectedOutput?: string;
  actualOutput: string;
  stderr: string;
  runtimeMs: number;
  isHidden: boolean;
  explanation?: string;
}

export interface ExecuteRequest {
  code: string;
  testCases?: TestCaseInput[];
  customInput?: string;
  timeoutMs?: number;
  /** Bật chế độ tự động ghi vết ExecutionTrace qua et2100_viz.h */
  enableTrace?: boolean;
  /** Alias cho enableTrace từ UI Toggle Visual */
  enableVisual?: boolean;
  /** Tiêu đề hiển thị cho ExecutionTrace trả về */
  traceTitle?: string;
}

export interface ExecuteResponse {
  status: JudgeStatus;
  engineUsed: CompilerEngine;
  cppStandard?: "C++14" | "C++17";
  compileError?: string;
  errorLine?: number;
  diagnostics?: CompilerDiagnostic[];
  score: number;
  maxScore: number;
  totalRuntimeMs: number;
  results: TestCaseResult[];
  stdout?: string;
  stderr?: string;
  fallbackNotice?: string;
  /** Dữ liệu trực quan hóa ExecutionTrace thu từ test case đầu tiên khi bật enableTrace */
  trace?: ExecutionTrace | null;
  /** True nếu trace vượt quá giới hạn 250 bước và bị cắt ngắn */
  traceTruncated?: boolean;
  /** True nếu code sau khi instrument lỗi biên dịch và backend đã tự động chạy lại code gốc */
  traceFallback?: boolean;
  /** Cảnh báo chi tiết liên quan đến quá trình tạo/parse trace */
  traceWarning?: string;
}

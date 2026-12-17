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
}

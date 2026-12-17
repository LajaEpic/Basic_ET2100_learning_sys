import type {
  CompilerEngine,
  ExecuteResponse,
  JudgeStatus,
  TestCaseInput,
  TestCaseResult,
} from "./types";
import {
  compareOutputs,
  computeOverallStatus,
  parseGccErrors,
} from "./utils";

const ONLINE_TIMEOUT_MS = 15_000;

interface SingleRemoteRunResult {
  compileError?: string;
  stdout: string;
  stderr: string;
  timedOut: boolean;
  runtimeError: boolean;
  runtimeMs: number;
}

async function callOnlineCompilerIo(
  code: string,
  stdin: string,
  apiKey: string
): Promise<SingleRemoteRunResult> {
  const startedAt = Date.now();
  const res = await fetch("https://api.onlinecompiler.io/api/run-code-sync/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: apiKey,
    },
    body: JSON.stringify({
      compiler: "g++-15",
      code,
      input: stdin,
    }),
    signal: AbortSignal.timeout(ONLINE_TIMEOUT_MS),
  });

  if (!res.ok) {
    throw new Error(`OnlineCompiler.io trả về HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    output?: string;
    error?: string;
    status?: string;
    time?: number | string;
    exit_code?: number;
  };

  const errText = data.error ?? "";
  const outText = data.output ?? "";
  const statusLower = (data.status ?? "").toLowerCase();
  const isCompileErr =
    statusLower.includes("compile") ||
    (/\berror:/i.test(errText) && outText === "" && data.exit_code !== 0);
  const timedOut =
    statusLower.includes("time") || errText.toLowerCase().includes("time limit");
  const runtimeMs =
    typeof data.time === "number"
      ? Math.round(data.time * 1000)
      : Math.max(1, Date.now() - startedAt);

  if (isCompileErr) {
    return {
      compileError: errText || "Lỗi biên dịch từ OnlineCompiler.io",
      stdout: "",
      stderr: errText,
      timedOut: false,
      runtimeError: false,
      runtimeMs: 0,
    };
  }

  return {
    stdout: outText,
    stderr: errText,
    timedOut,
    runtimeError: !timedOut && data.exit_code !== undefined && data.exit_code !== 0,
    runtimeMs,
  };
}

async function callWandbox(
  code: string,
  stdin: string
): Promise<SingleRemoteRunResult> {
  const startedAt = Date.now();
  const res = await fetch("https://wandbox.org/api/compile.json", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      code,
      compiler: "gcc-head",
      options: "warning,gnu++17",
      stdin,
    }),
    signal: AbortSignal.timeout(ONLINE_TIMEOUT_MS),
  });

  if (!res.ok) {
    throw new Error(`Wandbox trả về HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    status?: string;
    signal?: string;
    compiler_output?: string;
    compiler_error?: string;
    compiler_message?: string;
    program_output?: string;
    program_error?: string;
  };

  const compilerErr = (data.compiler_error ?? data.compiler_message ?? "").trim();
  const exitStatus = data.status ?? "0";
  const signalText = data.signal ?? "";
  const hasProgramRun =
    data.program_output !== undefined ||
    data.program_error !== undefined ||
    Boolean(signalText);

  if (compilerErr && !hasProgramRun && exitStatus !== "0") {
    return {
      compileError: compilerErr,
      stdout: "",
      stderr: compilerErr,
      timedOut: false,
      runtimeError: false,
      runtimeMs: 0,
    };
  }

  const timedOut = /kill|xcpu|time/i.test(signalText);
  const runtimeError = !timedOut && (exitStatus !== "0" || Boolean(signalText));

  return {
    stdout: data.program_output ?? "",
    stderr: data.program_error ?? (signalText ? `Signal: ${signalText}` : ""),
    timedOut,
    runtimeError,
    runtimeMs: Math.max(1, Date.now() - startedAt),
  };
}

export async function runOnlineCompiler(
  code: string,
  testCases: TestCaseInput[]
): Promise<ExecuteResponse> {
  const apiKey = process.env.ONLINECOMPILER_API_KEY?.trim();
  let engineUsed: CompilerEngine = apiKey ? "onlinecompiler" : "wandbox";
  let fallbackNotice: string | undefined;

  const runOne = async (stdin: string): Promise<SingleRemoteRunResult> => {
    if (engineUsed === "onlinecompiler" && apiKey) {
      try {
        return await callOnlineCompilerIo(code, stdin, apiKey);
      } catch (err) {
        engineUsed = "wandbox";
        fallbackNotice = `OnlineCompiler.io lỗi (${err instanceof Error ? err.message : "unknown"}), tự động chuyển sang Wandbox.`;
      }
    }
    return callWandbox(code, stdin);
  };

  const results: TestCaseResult[] = [];

  for (const tc of testCases) {
    const remote = await runOne(tc.input);

    if (remote.compileError) {
      const parsed = parseGccErrors(remote.compileError);
      return {
        status: "CE",
        engineUsed,
        cppStandard: "C++17",
        compileError: remote.compileError,
        errorLine: parsed.errorLine,
        diagnostics: parsed.diagnostics,
        score: 0,
        maxScore: testCases.length,
        totalRuntimeMs: 0,
        results: [],
        stderr: remote.compileError,
        fallbackNotice,
      };
    }

    let status: JudgeStatus;
    let passed = false;

    if (remote.timedOut) {
      status = "TLE";
    } else if (remote.runtimeError) {
      status = "RE";
    } else if (tc.expectedOutput !== undefined) {
      passed = compareOutputs(remote.stdout, tc.expectedOutput);
      status = passed ? "AC" : "WA";
    } else {
      passed = true;
      status = "AC";
    }

    results.push({
      id: tc.id,
      status,
      passed,
      input: tc.input,
      expectedOutput: tc.expectedOutput,
      actualOutput: remote.stdout,
      stderr: remote.stderr,
      runtimeMs: remote.runtimeMs,
      isHidden: Boolean(tc.isHidden),
      explanation: tc.explanation,
    });
  }

  const score = results.filter((r) => r.passed).length;
  const totalRuntimeMs = results.reduce((sum, r) => sum + r.runtimeMs, 0);

  return {
    status: computeOverallStatus(results),
    engineUsed,
    cppStandard: "C++17",
    score,
    maxScore: testCases.length,
    totalRuntimeMs,
    results,
    stdout: results[0]?.actualOutput ?? "",
    stderr: results.find((r) => r.stderr)?.stderr ?? "",
    fallbackNotice,
  };
}

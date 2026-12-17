import { execFile, spawn } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import type {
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

const MAX_OUTPUT_BYTES = 512 * 1024;
const MAX_STDERR_BYTES = 2 * 1024 * 1024;
const COMPILE_TIMEOUT_MS = 10_000;

export class LocalEnvironmentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LocalEnvironmentError";
  }
}

interface GppProbeInfo {
  majorVersion: number;
  stdFlag: "-std=c++14" | "-std=c++17";
  cppStandard: "C++14" | "C++17";
  versionBanner: string;
}

let cachedGppProbe: GppProbeInfo | null = null;

function isEnvFailureText(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    lower.includes("illegal system dll relocation") ||
    lower.includes("0xc0000142") ||
    lower.includes("status_dll_init_failed") ||
    lower.includes("not recognized as an internal") ||
    lower.includes("enoent")
  );
}

function execFileAsync(
  file: string,
  args: string[],
  options: { cwd?: string; timeout?: number }
): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    execFile(
      file,
      args,
      {
        cwd: options.cwd,
        timeout: options.timeout,
        maxBuffer: MAX_OUTPUT_BYTES,
        windowsHide: true,
      },
      (err, stdout, stderr) => {
        if (err) {
          const enriched = err as NodeJS.ErrnoException & {
            stdout?: string;
            stderr?: string;
          };
          enriched.stdout = stdout?.toString() ?? "";
          enriched.stderr = stderr?.toString() ?? "";
          reject(enriched);
          return;
        }
        resolve({
          stdout: stdout?.toString() ?? "",
          stderr: stderr?.toString() ?? "",
        });
      }
    );
  });
}

export async function detectLocalGpp(): Promise<GppProbeInfo> {
  if (cachedGppProbe) {
    return cachedGppProbe;
  }

  try {
    const { stdout, stderr } = await execFileAsync("g++", ["--version"], {
      timeout: 3000,
    });
    const banner = (stdout || stderr).split(/\r?\n/)[0]?.trim() ?? "";
    const versionMatch =
      banner.match(/\)\s*(\d+)\.(\d+)(?:\.(\d+))?/) ??
      banner.match(/\b(\d+)\.(\d+)\.(\d+)\b/) ??
      banner.match(/\b(\d+)\.(\d+)\b/);

    const majorVersion = versionMatch ? Number(versionMatch[1]) : 6;
    const useCpp14 = !Number.isFinite(majorVersion) || majorVersion < 7;

    cachedGppProbe = {
      majorVersion,
      stdFlag: useCpp14 ? "-std=c++14" : "-std=c++17",
      cppStandard: useCpp14 ? "C++14" : "C++17",
      versionBanner: banner,
    };
    return cachedGppProbe;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new LocalEnvironmentError(
      `Không tìm thấy hoặc không thể chạy g++ local: ${message}`
    );
  }
}

function killProcessTreeWindows(pid: number): Promise<void> {
  return new Promise((resolve) => {
    execFile(
      "taskkill",
      ["/pid", String(pid), "/T", "/F"],
      { windowsHide: true, timeout: 3000 },
      () => resolve()
    );
  });
}

async function runBinaryOnTestCase(
  binPath: string,
  cwd: string,
  tc: TestCaseInput,
  timeoutMs: number
): Promise<TestCaseResult> {
  return new Promise((resolve) => {
    const startedAt = performance.now();
    const child = spawn(binPath, [], {
      cwd,
      stdio: ["pipe", "pipe", "pipe"],
      windowsHide: true,
    });

    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let stdoutBytes = 0;
    let stderrBytes = 0;
    let timedOut = false;
    let settled = false;

    const finish = (exitCode: number | null, signal: NodeJS.Signals | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);

      const runtimeMs = Math.max(1, Math.round(performance.now() - startedAt));
      const actualOutput = Buffer.concat(stdoutChunks).toString("utf8");
      const stderrText = Buffer.concat(stderrChunks).toString("utf8");

      let status: JudgeStatus;
      let passed = false;

      if (timedOut) {
        status = "TLE";
      } else if (exitCode !== 0 || signal !== null) {
        status = "RE";
      } else if (tc.expectedOutput !== undefined) {
        passed = compareOutputs(actualOutput, tc.expectedOutput);
        status = passed ? "AC" : "WA";
      } else {
        passed = true;
        status = "AC";
      }

      resolve({
        id: tc.id,
        status,
        passed,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput,
        stderr: timedOut
          ? stderrText || `Quá giới hạn thời gian (${timeoutMs}ms)`
          : stderrText,
        runtimeMs,
        isHidden: Boolean(tc.isHidden),
        explanation: tc.explanation,
      });
    };

    const timer = setTimeout(async () => {
      timedOut = true;
      const pid = child.pid;
      if (process.platform === "win32" && pid) {
        await killProcessTreeWindows(pid);
      }
      try {
        child.kill("SIGKILL");
      } catch {
        // Tiến trình đã kết thúc
      }
      setTimeout(() => {
        finish(-1, "SIGKILL");
      }, 150);
    }, timeoutMs);

    child.stdout.on("data", (chunk: Buffer) => {
      if (stdoutBytes < MAX_OUTPUT_BYTES) {
        const remaining = MAX_OUTPUT_BYTES - stdoutBytes;
        stdoutChunks.push(chunk.subarray(0, remaining));
        stdoutBytes += chunk.length;
      }
    });

    child.stderr.on("data", (chunk: Buffer) => {
      if (stderrBytes < MAX_STDERR_BYTES) {
        const remaining = MAX_STDERR_BYTES - stderrBytes;
        stderrChunks.push(chunk.subarray(0, remaining));
        stderrBytes += chunk.length;
      }
    });

    child.on("error", (err) => {
      stderrChunks.push(Buffer.from(err.message, "utf8"));
      finish(-1, null);
    });

    child.on("close", (code, signal) => {
      finish(code, signal);
    });

    child.stdin.on("error", () => {
      // Tránh EPIPE khi chương trình kết thúc trước lúc đọc hết stdin
    });

    try {
      if (tc.input) {
        child.stdin.write(tc.input);
      }
      child.stdin.end();
    } catch {
      // Bỏ qua nếu pipe đã đóng
    }
  });
}

export async function runLocalGpp(
  code: string,
  testCases: TestCaseInput[],
  timeoutMs = 2000
): Promise<ExecuteResponse> {
  const probe = await detectLocalGpp();
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "et2100-"));
  const sourcePath = path.join(tempDir, "main.cpp");
  const binName = process.platform === "win32" ? "main.exe" : "main.out";
  const binPath = path.join(tempDir, binName);

  try {
    await fs.writeFile(sourcePath, code, "utf8");

    try {
      await execFileAsync(
        "g++",
        [probe.stdFlag, "-O2", "-Wall", "main.cpp", "-o", binName],
        { cwd: tempDir, timeout: COMPILE_TIMEOUT_MS }
      );
    } catch (err) {
      const e = err as NodeJS.ErrnoException & {
        stdout?: string;
        stderr?: string;
      };
      const rawErr = [e.stderr, e.stdout, e.message].filter(Boolean).join("\n").trim();

      if (e.code === "ENOENT" || isEnvFailureText(rawErr)) {
        throw new LocalEnvironmentError(
          `Lỗi môi trường g++ local: ${rawErr || e.message}`
        );
      }

      const parsed = parseGccErrors(rawErr);
      return {
        status: "CE",
        engineUsed: "local-g++",
        cppStandard: probe.cppStandard,
        compileError: rawErr || "Lỗi biên dịch C++",
        errorLine: parsed.errorLine,
        diagnostics: parsed.diagnostics,
        score: 0,
        maxScore: testCases.length,
        totalRuntimeMs: 0,
        results: [],
        stderr: rawErr,
      };
    }

    const results: TestCaseResult[] = [];
    for (const tc of testCases) {
      const res = await runBinaryOnTestCase(binPath, tempDir, tc, timeoutMs);
      results.push(res);
    }

    const score = results.filter((r) => r.passed).length;
    const totalRuntimeMs = results.reduce((sum, r) => sum + r.runtimeMs, 0);
    const status = computeOverallStatus(results);

    return {
      status,
      engineUsed: "local-g++",
      cppStandard: probe.cppStandard,
      score,
      maxScore: testCases.length,
      totalRuntimeMs,
      results,
      stdout: results[0]?.actualOutput ?? "",
      stderr: results.find((r) => r.stderr)?.stderr ?? "",
    };
  } finally {
    await fs
      .rm(tempDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 120 })
      .catch(() => {});
  }
}

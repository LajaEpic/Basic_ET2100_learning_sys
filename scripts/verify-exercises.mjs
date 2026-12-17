#!/usr/bin/env node
import { execFile, spawn } from "node:child_process";
import fs from "node:fs";
import fsp from "node:fs/promises";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import vm from "node:vm";
import ts from "typescript";

const ROOT = process.cwd();
const TIMEOUT_MS = 2000;
const COMPILE_TIMEOUT_MS = 12000;
const MAX_OUTPUT_BYTES = 512 * 1024;

// Custom TypeScript/JSON loader hỗ trợ alias @/* trong src/
const moduleCache = new Map();

function resolveLocalModule(specifier, parentFile) {
  let basePath;
  if (specifier.startsWith("@/")) {
    basePath = path.join(ROOT, "src", specifier.slice(2));
  } else if (specifier.startsWith("./") || specifier.startsWith("../")) {
    basePath = path.resolve(path.dirname(parentFile), specifier);
  } else {
    return null;
  }

  const candidates = [
    basePath,
    `${basePath}.ts`,
    `${basePath}.tsx`,
    `${basePath}.js`,
    `${basePath}.json`,
    path.join(basePath, "index.ts"),
    path.join(basePath, "index.tsx"),
    path.join(basePath, "index.js"),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }

  throw new Error(`Không thể resolve module "${specifier}" từ "${parentFile}"`);
}

function loadTsModule(filePath) {
  const absPath = path.resolve(filePath);
  if (moduleCache.has(absPath)) {
    return moduleCache.get(absPath).exports;
  }

  if (absPath.endsWith(".json")) {
    const parsed = JSON.parse(fs.readFileSync(absPath, "utf8"));
    const mod = { exports: parsed };
    moduleCache.set(absPath, mod);
    return parsed;
  }

  const source = fs.readFileSync(absPath, "utf8");
  const transpiled = ts.transpileModule(source, {
    fileName: absPath,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
      resolveJsonModule: true,
      jsx: ts.JsxEmit.ReactJSX,
    },
  });

  const mod = { exports: {} };
  moduleCache.set(absPath, mod);

  const nodeRequire = createRequire(absPath);
  const localRequire = (specifier) => {
    const resolved = resolveLocalModule(specifier, absPath);
    if (resolved) {
      return loadTsModule(resolved);
    }
    return nodeRequire(specifier);
  };

  const wrapped = `(function(exports, require, module, __filename, __dirname) {\n${transpiled.outputText}\n})`;
  const compiledFn = vm.runInThisContext(wrapped, { filename: absPath });
  compiledFn(mod.exports, localRequire, mod, absPath, path.dirname(absPath));
  return mod.exports;
}

function normalizeOutput(raw) {
  const unified = raw.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const trimmedLines = unified
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/g, ""));
  while (trimmedLines.length > 0 && trimmedLines[trimmedLines.length - 1] === "") {
    trimmedLines.pop();
  }
  return trimmedLines.join("\n");
}

function stripCppComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/\/\/.*$/gm, " ");
}

function execFileAsync(file, args, options) {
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
          err.stdout = stdout?.toString() ?? "";
          err.stderr = stderr?.toString() ?? "";
          reject(err);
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

async function detectGpp() {
  const { stdout, stderr } = await execFileAsync("g++", ["--version"], {
    timeout: 3000,
  });
  const banner = (stdout || stderr).split(/\r?\n/)[0]?.trim() ?? "";
  const match =
    banner.match(/\)\s*(\d+)\.(\d+)(?:\.(\d+))?/) ??
    banner.match(/\b(\d+)\.(\d+)\.(\d+)\b/) ??
    banner.match(/\b(\d+)\.(\d+)\b/);
  const majorVersion = match ? Number(match[1]) : 6;
  const stdFlag = !Number.isFinite(majorVersion) || majorVersion < 7 ? "-std=c++14" : "-std=c++17";
  return { banner, majorVersion, stdFlag };
}

function killProcessTreeWindows(pid) {
  return new Promise((resolve) => {
    execFile(
      "taskkill",
      ["/pid", String(pid), "/T", "/F"],
      { windowsHide: true, timeout: 3000 },
      () => resolve()
    );
  });
}

function runBinary(binPath, cwd, input, expectedOutput, timeoutMs) {
  return new Promise((resolve) => {
    const startedAt = performance.now();
    const child = spawn(binPath, [], {
      cwd,
      stdio: ["pipe", "pipe", "pipe"],
      windowsHide: true,
    });

    const stdoutChunks = [];
    const stderrChunks = [];
    let stdoutBytes = 0;
    let timedOut = false;
    let settled = false;

    const finish = (exitCode, signal) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);

      const runtimeMs = Math.max(1, Math.round(performance.now() - startedAt));
      const actualOutput = Buffer.concat(stdoutChunks).toString("utf8");
      const stderrText = Buffer.concat(stderrChunks).toString("utf8");

      if (timedOut) {
        resolve({ status: "TLE", runtimeMs, actualOutput, stderrText });
      } else if (exitCode !== 0 || signal !== null) {
        resolve({ status: "RE", runtimeMs, actualOutput, stderrText, exitCode, signal });
      } else if (normalizeOutput(actualOutput) === normalizeOutput(expectedOutput)) {
        resolve({ status: "AC", runtimeMs, actualOutput, stderrText });
      } else {
        resolve({ status: "WA", runtimeMs, actualOutput, stderrText });
      }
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
        // ignore
      }
      setTimeout(() => finish(-1, "SIGKILL"), 120);
    }, timeoutMs);

    child.stdout.on("data", (chunk) => {
      if (stdoutBytes < MAX_OUTPUT_BYTES) {
        stdoutChunks.push(chunk.subarray(0, MAX_OUTPUT_BYTES - stdoutBytes));
        stdoutBytes += chunk.length;
      }
    });

    child.stderr.on("data", (chunk) => {
      stderrChunks.push(chunk);
    });

    child.on("error", (err) => {
      stderrChunks.push(Buffer.from(err.message, "utf8"));
      finish(-1, null);
    });

    child.on("close", (code, signal) => {
      finish(code, signal);
    });

    child.stdin.on("error", () => {});

    try {
      if (input) child.stdin.write(input);
      child.stdin.end();
    } catch {
      // ignore
    }
  });
}

async function compileAndRunTests(gpp, code, testCases, tempPrefix) {
  const tempDir = await fsp.mkdtemp(path.join(os.tmpdir(), tempPrefix));
  const sourcePath = path.join(tempDir, "main.cpp");
  const binName = process.platform === "win32" ? "main.exe" : "main.out";
  const binPath = path.join(tempDir, binName);

  try {
    await fsp.writeFile(sourcePath, code, "utf8");
    try {
      await execFileAsync(
        "g++",
        [gpp.stdFlag, "-O2", "-Wall", "main.cpp", "-o", binName],
        { cwd: tempDir, timeout: COMPILE_TIMEOUT_MS }
      );
    } catch (err) {
      const detail = [err.stderr, err.stdout, err.message].filter(Boolean).join("\n").trim();
      return {
        compiled: false,
        compileError: detail,
        results: [],
      };
    }

    const results = [];
    for (const tc of testCases) {
      const res = await runBinary(binPath, tempDir, tc.input, tc.expectedOutput, TIMEOUT_MS);
      results.push({
        id: tc.id,
        expectedOutput: tc.expectedOutput,
        ...res,
      });
    }

    return { compiled: true, results };
  } finally {
    await fsp
      .rm(tempDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 120 })
      .catch(() => {});
  }
}

function buildFilledLevel1Code(ex) {
  const l1 = ex.scaffolding?.level1_fill_blank;
  if (!l1 || typeof l1.starterCode !== "string") return null;
  let filled = l1.starterCode;
  for (const blank of l1.blanks ?? []) {
    const tokenRegex = new RegExp(`/\\*\\s*__${blank.id}__\\s*\\*/`, "g");
    filled = filled.replace(tokenRegex, blank.answer);
  }
  return filled;
}

function validateExerciseStructure(ex, seenIds, validLessonIds) {
  const issues = [];

  if (!ex.id || typeof ex.id !== "string") {
    issues.push("Thiếu id hợp lệ.");
  } else if (seenIds.has(ex.id)) {
    issues.push(`Trùng id "${ex.id}".`);
  } else {
    seenIds.add(ex.id);
  }

  if (!ex.lessonId || !validLessonIds.has(ex.lessonId)) {
    issues.push(`lessonId "${ex.lessonId}" không tồn tại trong src/data/curriculum/.`);
  }

  if (!ex.title?.trim()) issues.push("Thiếu title.");
  if (!["basic", "medium", "advanced"].includes(ex.difficulty)) {
    issues.push(`difficulty không hợp lệ: "${ex.difficulty}".`);
  }
  if (!ex.statementMarkdown?.trim()) issues.push("Thiếu statementMarkdown.");
  if (!Array.isArray(ex.constraints) || ex.constraints.length === 0) {
    issues.push("Thiếu constraints.");
  }
  if (!Array.isArray(ex.publicTestCases) || ex.publicTestCases.length < 2) {
    issues.push(`Cần tối thiểu 2 publicTestCases (hiện có ${ex.publicTestCases?.length ?? 0}).`);
  }
  if (!Array.isArray(ex.hiddenTestCases) || ex.hiddenTestCases.length < 3) {
    issues.push(`Cần tối thiểu 3 hiddenTestCases (hiện có ${ex.hiddenTestCases?.length ?? 0}).`);
  }
  if (!ex.solutionCode?.trim()) issues.push("Thiếu solutionCode.");
  if (!ex.solutionExplanation?.trim()) issues.push("Thiếu solutionExplanation.");

  // Kiểm tra 3 cấp Ôm sát
  const l1 = ex.scaffolding?.level1_fill_blank;
  if (!l1?.starterCode) {
    issues.push("Thiếu scaffolding.level1_fill_blank.starterCode.");
  } else {
    const startIdx = l1.starterCode.indexOf("// [EDIT_START]");
    const endIdx = l1.starterCode.indexOf("// [EDIT_END]");
    if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
      issues.push("Cấp 1 thiếu cặp marker // [EDIT_START] ... // [EDIT_END] đúng thứ tự.");
    } else if (!Array.isArray(l1.blanks) || l1.blanks.length === 0) {
      issues.push("Cấp 1 phải có tối thiểu 1 blank.");
    } else {
      const editableSlice = l1.starterCode.slice(startIdx, endIdx);
      for (const blank of l1.blanks) {
        const pattern = new RegExp(`/\\*\\s*__${blank.id}__\\s*\\*/`);
        if (!pattern.test(editableSlice)) {
          issues.push(`Cấp 1 thiếu placeholder /* __${blank.id}__ */ bên trong vùng [EDIT_START..EDIT_END].`);
        }
        if (!blank.answer?.trim()) {
          issues.push(`Blank "${blank.id}" thiếu answer.`);
        }
      }
    }
  }

  const l2 = ex.scaffolding?.level2_checkpoints;
  if (!l2?.starterCode) {
    issues.push("Thiếu scaffolding.level2_checkpoints.starterCode.");
  } else if (!Array.isArray(l2.checkpoints) || l2.checkpoints.length < 2) {
    issues.push("Cấp 2 phải có tối thiểu 2 chặng.");
  } else {
    const strippedSolution = stripCppComments(ex.solutionCode ?? "");
    for (const cp of l2.checkpoints) {
      if (typeof cp === "object" && Array.isArray(cp.requiredPatterns)) {
        for (const pat of cp.requiredPatterns) {
          try {
            const rx = new RegExp(pat, "m");
            if (!rx.test(strippedSolution)) {
              issues.push(
                `Checkpoint "${cp.id}" có requiredPattern "${pat}" không khớp với solutionCode.`
              );
            }
          } catch (err) {
            issues.push(`Checkpoint "${cp.id}" có RegExp lỗi "${pat}": ${err.message}`);
          }
        }
      }
    }
  }

  const l3 = ex.scaffolding?.level3_progressive_hints;
  if (!l3?.starterCode) {
    issues.push("Thiếu scaffolding.level3_progressive_hints.starterCode.");
  } else if (!Array.isArray(l3.hints) || l3.hints.length < 3) {
    issues.push("Cấp 3 phải có đủ 3 nấc gợi ý.");
  } else {
    const tiers = new Set(
      l3.hints.map((h, i) => (typeof h === "object" ? h.tier : i + 1))
    );
    if (!tiers.has(1) || !tiers.has(2) || !tiers.has(3)) {
      issues.push("Cấp 3 thiếu đầy đủ tier 1, 2, 3.");
    }
  }

  // Kiểm tra solutionVisual
  if (!ex.solutionVisual || typeof ex.solutionVisual.buildTrace !== "function") {
    issues.push("Thiếu solutionVisual.buildTrace().");
  } else {
    if (!ex.solutionVisual.label?.trim()) {
      issues.push("Thiếu solutionVisual.label.");
    }
    try {
      const trace = ex.solutionVisual.buildTrace();
      if (!trace || !Array.isArray(trace.steps) || trace.steps.length < 2) {
        issues.push(
          `solutionVisual.buildTrace() trả về ít hơn 2 bước (${trace?.steps?.length ?? 0}).`
        );
      }
    } catch (err) {
      issues.push(`solutionVisual.buildTrace() ném lỗi: ${err.message}`);
    }
  }

  return issues;
}

async function main() {
  console.log("=== ET2100 · Kiểm thử tự động 100% Ngân hàng bài tập ===");

  const gpp = await detectGpp();
  console.log(`Trình biên dịch: ${gpp.banner} -> dùng cờ ${gpp.stdFlag}\n`);

  const curriculumMod = loadTsModule(
    path.join(ROOT, "src", "data", "curriculum", "index.ts")
  );
  const exercisesMod = loadTsModule(
    path.join(ROOT, "src", "data", "exercises", "index.ts")
  );

  const allLessons = curriculumMod.ALL_LESSONS ?? [];
  const validLessonIds = new Set(allLessons.map((l) => l.id));
  const exercises = exercisesMod.EXERCISES ?? [];

  if (exercises.length === 0) {
    console.error("Không tìm thấy bài tập nào trong src/data/exercises/.");
    process.exit(1);
  }

  const seenIds = new Set();
  let passedExercises = 0;
  let totalTestCount = 0;
  let passedTestCount = 0;
  const failures = [];

  for (let i = 0; i < exercises.length; i += 1) {
    const ex = exercises[i];
    const indexLabel = `[${String(i + 1).padStart(2, "0")}/${exercises.length}]`;
    const issues = validateExerciseStructure(ex, seenIds, validLessonIds);

    // Tập hợp toàn bộ test cases (public + hidden + checkpoint testCase nếu có)
    const checkpointTests = [];
    for (const cp of ex.scaffolding?.level2_checkpoints?.checkpoints ?? []) {
      if (typeof cp === "object" && cp.testCase) {
        checkpointTests.push({
          id: `cp:${cp.id}`,
          input: cp.testCase.input,
          expectedOutput: cp.testCase.expectedOutput,
        });
      }
    }

    const allTests = [
      ...(ex.publicTestCases ?? []).map((t) => ({ ...t, group: "public" })),
      ...(ex.hiddenTestCases ?? []).map((t) => ({ ...t, group: "hidden" })),
      ...checkpointTests.map((t) => ({ ...t, group: "checkpoint" })),
    ];

    const solRun = await compileAndRunTests(
      gpp,
      ex.solutionCode,
      allTests,
      "et2100-verify-sol-"
    );

    if (!solRun.compiled) {
      issues.push(`solutionCode bị lỗi biên dịch (CE):\n${solRun.compileError}`);
    } else {
      for (const r of solRun.results) {
        totalTestCount += 1;
        if (r.status === "AC") {
          passedTestCount += 1;
        } else {
          issues.push(
            `solutionCode test "${r.id}" bị ${r.status} (${r.runtimeMs}ms). Expected="${normalizeOutput(
              r.expectedOutput
            )}", Actual="${normalizeOutput(r.actualOutput)}"`
          );
        }
      }
    }

    // Kiểm tra code Cấp 1 sau khi điền đáp án mẫu
    const filledL1 = buildFilledLevel1Code(ex);
    if (filledL1) {
      const mainTests = [
        ...(ex.publicTestCases ?? []),
        ...(ex.hiddenTestCases ?? []),
      ];
      const l1Run = await compileAndRunTests(
        gpp,
        filledL1,
        mainTests,
        "et2100-verify-l1-"
      );
      if (!l1Run.compiled) {
        issues.push(`Level 1 (điền đủ blanks) bị CE:\n${l1Run.compileError}`);
      } else {
        for (const r of l1Run.results) {
          if (r.status !== "AC") {
            issues.push(
              `Level 1 (điền đủ blanks) test "${r.id}" bị ${r.status}. Expected="${normalizeOutput(
                r.expectedOutput
              )}", Actual="${normalizeOutput(r.actualOutput)}"`
            );
          }
        }
      }
    }

    const totalRuntimeMs = solRun.results.reduce((sum, r) => sum + r.runtimeMs, 0);
    const traceSteps = ex.solutionVisual?.buildTrace?.()?.steps?.length ?? 0;

    if (issues.length === 0) {
      passedExercises += 1;
      console.log(
        `PASS ${indexLabel} ${ex.id} (${ex.difficulty}) — ${solRun.results.length}/${solRun.results.length} tests AC (${totalRuntimeMs}ms), Visual ${traceSteps} bước, L1+L2+L3 OK`
      );
    } else {
      console.log(`FAIL ${indexLabel} ${ex.id} (${ex.difficulty})`);
      for (const issue of issues) {
        console.log(`   - ${issue}`);
      }
      failures.push({ id: ex.id, issues });
    }
  }

  console.log("\n=== TỔNG KẾT KIỂM THỬ ===");
  console.log(`Bài tập đạt chuẩn 100% AC: ${passedExercises}/${exercises.length}`);
  console.log(`Tổng test cases solutionCode AC: ${passedTestCount}/${totalTestCount}`);

  if (failures.length > 0) {
    console.error(`\nCó ${failures.length} bài tập chưa đạt. Vui lòng kiểm tra chi tiết bên trên.`);
    process.exit(1);
  }

  console.log("\n100% Ngân hàng bài tập ET2100 đạt AC và hợp lệ cấu trúc!");
}

main().catch((err) => {
  console.error("Lỗi khi chạy verify-exercises:", err);
  process.exit(1);
});

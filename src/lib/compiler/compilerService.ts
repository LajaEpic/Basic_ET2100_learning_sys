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

export async function executeCppCode(
  req: ExecuteRequest
): Promise<ExecuteResponse> {
  const mode = resolveCompilerMode();
  const timeoutMs = req.timeoutMs ?? 2000;
  const testCases = buildEffectiveTestCases(req);

  if (mode === "online") {
    return runOnlineCompiler(req.code, testCases);
  }

  if (mode === "local") {
    return runLocalGpp(req.code, testCases, timeoutMs);
  }

  // Chế độ auto: ưu tiên g++ local, tự động fallback sang Online Engine nếu g++ không sẵn sàng
  try {
    return await runLocalGpp(req.code, testCases, timeoutMs);
  } catch (err) {
    if (err instanceof LocalEnvironmentError) {
      const onlineRes = await runOnlineCompiler(req.code, testCases);
      return {
        ...onlineRes,
        fallbackNotice: `${err.message}. Đã tự động chuyển sang ${onlineRes.engineUsed}.`,
      };
    }
    throw err;
  }
}

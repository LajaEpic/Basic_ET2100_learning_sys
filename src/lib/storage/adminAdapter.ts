import fs from "node:fs/promises";
import path from "node:path";
import {
  createDefaultProgressState,
  sanitizeProgressState,
  type LearningProgressState,
} from "./progressState";

const GIST_FILENAME = "et2100-admin-state.json";
const LOCAL_ADMIN_FILE = path.join(process.cwd(), "data", "admin-state.json");

export type AdminStorageMode = "local" | "gist";

function getGistCredentials(): { gistId: string; token: string } | null {
  const gistId = process.env.ADMIN_GIST_ID?.trim();
  const token = process.env.ADMIN_GITHUB_TOKEN?.trim();
  if (gistId && token) {
    return { gistId, token };
  }
  return null;
}

export function getAdminStorageMode(): AdminStorageMode {
  return getGistCredentials() ? "gist" : "local";
}

export async function readAdminState(): Promise<{
  storageMode: AdminStorageMode;
  state: LearningProgressState;
}> {
  const gist = getGistCredentials();
  if (gist) {
    const res = await fetch(`https://api.github.com/gists/${gist.gistId}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${gist.token}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "et2100-learning-ide",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`GitHub Gist GET thất bại (HTTP ${res.status}).`);
    }

    const data = (await res.json()) as {
      files?: Record<string, { content?: string }>;
    };
    const rawContent = data.files?.[GIST_FILENAME]?.content;
    if (!rawContent) {
      return {
        storageMode: "gist",
        state: createDefaultProgressState(),
      };
    }

    try {
      const parsed = JSON.parse(rawContent) as unknown;
      return {
        storageMode: "gist",
        state: sanitizeProgressState(parsed),
      };
    } catch {
      return {
        storageMode: "gist",
        state: createDefaultProgressState(),
      };
    }
  }

  // Chế độ Local mặc định: đọc data/admin-state.json
  try {
    const raw = await fs.readFile(LOCAL_ADMIN_FILE, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    return {
      storageMode: "local",
      state: sanitizeProgressState(parsed),
    };
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") {
      return {
        storageMode: "local",
        state: createDefaultProgressState(),
      };
    }
    return {
      storageMode: "local",
      state: createDefaultProgressState(),
    };
  }
}

export async function writeAdminState(
  nextState: LearningProgressState
): Promise<{
  storageMode: AdminStorageMode;
  state: LearningProgressState;
}> {
  const cleanState = sanitizeProgressState({
    ...nextState,
    version: 1,
    updatedAt: new Date().toISOString(),
  });

  const gist = getGistCredentials();
  if (gist) {
    const res = await fetch(`https://api.github.com/gists/${gist.gistId}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${gist.token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
        "User-Agent": "et2100-learning-ide",
      },
      body: JSON.stringify({
        files: {
          [GIST_FILENAME]: {
            content: JSON.stringify(cleanState, null, 2),
          },
        },
      }),
    });

    if (!res.ok) {
      throw new Error(`GitHub Gist PATCH thất bại (HTTP ${res.status}).`);
    }

    return {
      storageMode: "gist",
      state: cleanState,
    };
  }

  await fs.mkdir(path.dirname(LOCAL_ADMIN_FILE), { recursive: true });
  await fs.writeFile(
    LOCAL_ADMIN_FILE,
    JSON.stringify(cleanState, null, 2),
    "utf8"
  );

  return {
    storageMode: "local",
    state: cleanState,
  };
}

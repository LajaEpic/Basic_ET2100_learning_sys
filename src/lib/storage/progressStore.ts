"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ScaffoldingKey } from "@/data/exercises";
import type { ExecuteResponse } from "@/lib/compiler/types";
import {
  createDefaultProgressState,
  sanitizeProgressState,
  type ExerciseProgressRecord,
  type LearningProgressState,
} from "./progressState";

export {
  createDefaultProgressState,
  sanitizeProgressState,
  type ExerciseCompletionStatus,
  type ExerciseProgressRecord,
  type LearningProgressState,
} from "./progressState";

export type AdminSyncStatus = "idle" | "loading" | "saving" | "synced" | "error";
export type AdminStorageBackend = "local" | "gist" | null;

export const USER_PROGRESS_STORAGE_KEY = "et2100_user_progress_v1";
export const ADMIN_SESSION_STORAGE_KEY = "et2100_admin_session_v1";
const LEGACY_ADMIN_STORAGE_KEY = "et2100_admin_mode";
const ADMIN_SYNC_DEBOUNCE_MS = 1500;

interface ProgressContextValue {
  state: LearningProgressState;
  isHydrated: boolean;
  isAdmin: boolean;
  adminCode: string | null;
  syncStatus: AdminSyncStatus;
  syncError: string | null;
  storageBackend: AdminStorageBackend;
  lastSyncedAt: string | null;
  setActiveLocation: (lessonId: string, exerciseId?: string) => void;
  toggleLessonCompleted: (lessonId: string) => void;
  saveExerciseDraft: (exerciseId: string, level: ScaffoldingKey, code: string) => void;
  resetExerciseDraft: (exerciseId: string, level: ScaffoldingKey) => void;
  saveLessonDraft: (lessonId: string, code: string) => void;
  setExerciseScaffolding: (exerciseId: string, level: ScaffoldingKey) => void;
  recordExerciseExecution: (
    exerciseId: string,
    result: ExecuteResponse,
    isSubmit: boolean
  ) => void;
  updateExerciseCheckpoints: (
    exerciseId: string,
    unlockedIndex: number,
    passedIndices: number[]
  ) => void;
  setExerciseRevealedHints: (exerciseId: string, count: number) => void;
  exportProgressJson: () => string;
  importProgressJson: (rawJson: string) => { ok: boolean; error?: string };
  loginAdmin: (passcode: string) => Promise<{ ok: boolean; error?: string }>;
  logoutAdmin: () => Promise<void>;
  forceSyncAdmin: () => Promise<void>;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

function readUserProgressFromStorage(): LearningProgressState {
  if (typeof window === "undefined") {
    return createDefaultProgressState();
  }
  try {
    const raw = window.localStorage.getItem(USER_PROGRESS_STORAGE_KEY);
    if (!raw) return createDefaultProgressState();
    return sanitizeProgressState(JSON.parse(raw));
  } catch {
    return createDefaultProgressState();
  }
}

function writeUserProgressToStorage(nextState: LearningProgressState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      USER_PROGRESS_STORAGE_KEY,
      JSON.stringify(nextState)
    );
  } catch {
    // Bỏ qua nếu localStorage đầy hoặc bị chặn
  }
}

function readAdminSessionCode(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { passcode?: unknown };
    if (typeof parsed.passcode === "string" && parsed.passcode.trim()) {
      return parsed.passcode.trim();
    }
  } catch {
    // ignore
  }
  return null;
}

function writeAdminSessionCode(passcode: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (passcode) {
      window.localStorage.setItem(
        ADMIN_SESSION_STORAGE_KEY,
        JSON.stringify({ passcode })
      );
      window.localStorage.setItem(LEGACY_ADMIN_STORAGE_KEY, "true");
    } else {
      window.localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
      window.localStorage.removeItem(LEGACY_ADMIN_STORAGE_KEY);
    }
  } catch {
    // ignore
  }
}

export function ProgressProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = useState<LearningProgressState>(() =>
    createDefaultProgressState()
  );
  const [isHydrated, setIsHydrated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCode, setAdminCode] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<AdminSyncStatus>("idle");
  const [syncError, setSyncError] = useState<string | null>(null);
  const [storageBackend, setStorageBackend] =
    useState<AdminStorageBackend>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const stateRef = useRef<LearningProgressState>(state);
  const isAdminRef = useRef<boolean>(isAdmin);
  const adminCodeRef = useRef<string | null>(adminCode);
  const adminDirtyRef = useRef<boolean>(false);
  const adminTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    isAdminRef.current = isAdmin;
    adminCodeRef.current = adminCode;
  }, [isAdmin, adminCode]);

  const pushAdminStateToServer = useCallback(
    async (
      passcode: string,
      payloadState: LearningProgressState
    ): Promise<boolean> => {
      setSyncStatus("saving");
      setSyncError(null);
      try {
        const res = await fetch("/api/admin-sync", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "x-admin-code": passcode,
          },
          body: JSON.stringify({ state: payloadState }),
        });

        const data = (await res.json()) as {
          ok?: boolean;
          error?: string;
          storageMode?: "local" | "gist";
          state?: unknown;
        };

        if (!res.ok || !data.ok) {
          setSyncStatus("error");
          setSyncError(data.error ?? `Lỗi đồng bộ (HTTP ${res.status})`);
          return false;
        }

        adminDirtyRef.current = false;
        setSyncStatus("synced");
        setStorageBackend(data.storageMode ?? null);
        setLastSyncedAt(new Date().toISOString());
        return true;
      } catch (err) {
        setSyncStatus("error");
        setSyncError(
          err instanceof Error ? err.message : "Không thể đồng bộ dữ liệu Admin."
        );
        return false;
      }
    },
    []
  );

  // Hydrate dữ liệu ban đầu sau khi mount để tránh mismatch SSR
  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      const savedPasscode = readAdminSessionCode();
      if (savedPasscode) {
        setSyncStatus("loading");
        try {
          const res = await fetch("/api/admin-sync", {
            method: "GET",
            headers: { "x-admin-code": savedPasscode },
            cache: "no-store",
          });
          if (res.ok) {
            const data = (await res.json()) as {
              ok?: boolean;
              storageMode?: "local" | "gist";
              state?: unknown;
            };
            if (!cancelled && data.ok) {
              const adminState = sanitizeProgressState(data.state);
              adminDirtyRef.current = false;
              setIsAdmin(true);
              setAdminCode(savedPasscode);
              setState(adminState);
              setStorageBackend(data.storageMode ?? null);
              setSyncStatus("synced");
              setSyncError(null);
              setLastSyncedAt(new Date().toISOString());
              setIsHydrated(true);
              return;
            }
          }
        } catch {
          // Rơi xuống chế độ người dùng thường nếu server không phản hồi
        }
        writeAdminSessionCode(null);
      }

      if (!cancelled) {
        const userState = readUserProgressFromStorage();
        adminDirtyRef.current = false;
        setIsAdmin(false);
        setAdminCode(null);
        setStorageBackend(null);
        setSyncStatus("idle");
        setSyncError(null);
        setState(userState);
        setIsHydrated(true);
      }
    }

    void hydrate();

    return () => {
      cancelled = true;
    };
  }, []);

  // Tự động lưu: Người dùng thường -> localStorage; Admin -> debounce PUT /api/admin-sync
  useEffect(() => {
    if (!isHydrated) return;

    if (!isAdmin) {
      writeUserProgressToStorage(state);
      return;
    }

    if (!adminDirtyRef.current || !adminCode) return;

    if (adminTimerRef.current) {
      clearTimeout(adminTimerRef.current);
    }

    setSyncStatus("saving");
    const activeCode = adminCode;
    adminTimerRef.current = setTimeout(() => {
      adminTimerRef.current = null;
      void pushAdminStateToServer(activeCode, stateRef.current);
    }, ADMIN_SYNC_DEBOUNCE_MS);

    return () => {
      if (adminTimerRef.current) {
        clearTimeout(adminTimerRef.current);
      }
    };
  }, [state, isHydrated, isAdmin, adminCode, pushAdminStateToServer]);

  const updateProgressState = useCallback(
    (updater: (prev: LearningProgressState) => LearningProgressState) => {
      if (isAdminRef.current) {
        adminDirtyRef.current = true;
      }
      setState((prev) => {
        const next = updater(prev);
        if (next === prev) return prev;
        return {
          ...next,
          version: 1,
          updatedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const setActiveLocation = useCallback(
    (lessonId: string, exerciseId?: string) => {
      updateProgressState((prev) => {
        const nextExId = exerciseId ?? prev.lastExerciseId;
        if (prev.lastLessonId === lessonId && prev.lastExerciseId === nextExId) {
          return prev;
        }
        return {
          ...prev,
          lastLessonId: lessonId,
          lastExerciseId: nextExId,
        };
      });
    },
    [updateProgressState]
  );

  const toggleLessonCompleted = useCallback(
    (lessonId: string) => {
      updateProgressState((prev) => {
        const exists = prev.completedLessons.includes(lessonId);
        const completedLessons = exists
          ? prev.completedLessons.filter((id) => id !== lessonId)
          : [...prev.completedLessons, lessonId];
        return {
          ...prev,
          completedLessons,
        };
      });
    },
    [updateProgressState]
  );

  const saveExerciseDraft = useCallback(
    (exerciseId: string, level: ScaffoldingKey, code: string) => {
      updateProgressState((prev) => {
        const existingMap = prev.codeDrafts[exerciseId] ?? {};
        if (existingMap[level] === code) return prev;
        return {
          ...prev,
          codeDrafts: {
            ...prev.codeDrafts,
            [exerciseId]: {
              ...existingMap,
              [level]: code,
            },
          },
        };
      });
    },
    [updateProgressState]
  );

  const resetExerciseDraft = useCallback(
    (exerciseId: string, level: ScaffoldingKey) => {
      updateProgressState((prev) => {
        const existingMap = prev.codeDrafts[exerciseId];
        if (!existingMap || !(level in existingMap)) return prev;
        const nextMap = { ...existingMap };
        delete nextMap[level];
        const nextDrafts = { ...prev.codeDrafts };
        if (Object.keys(nextMap).length === 0) {
          delete nextDrafts[exerciseId];
        } else {
          nextDrafts[exerciseId] = nextMap;
        }
        return {
          ...prev,
          codeDrafts: nextDrafts,
        };
      });
    },
    [updateProgressState]
  );

  const saveLessonDraft = useCallback(
    (lessonId: string, code: string) => {
      updateProgressState((prev) => {
        if (prev.lessonDrafts[lessonId] === code) return prev;
        return {
          ...prev,
          lessonDrafts: {
            ...prev.lessonDrafts,
            [lessonId]: code,
          },
        };
      });
    },
    [updateProgressState]
  );

  const setExerciseScaffolding = useCallback(
    (exerciseId: string, level: ScaffoldingKey) => {
      updateProgressState((prev) => {
        const current: ExerciseProgressRecord = prev.exercises[exerciseId] ?? {
          status: "not_started",
          bestScore: 0,
          maxScore: 0,
          updatedAt: new Date().toISOString(),
        };
        if (current.lastScaffolding === level) return prev;
        return {
          ...prev,
          exercises: {
            ...prev.exercises,
            [exerciseId]: {
              ...current,
              lastScaffolding: level,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [updateProgressState]
  );

  const recordExerciseExecution = useCallback(
    (exerciseId: string, result: ExecuteResponse, isSubmit: boolean) => {
      updateProgressState((prev) => {
        const current: ExerciseProgressRecord = prev.exercises[exerciseId] ?? {
          status: "not_started",
          bestScore: 0,
          maxScore: 0,
          updatedAt: new Date().toISOString(),
        };

        const isFullPass =
          isSubmit &&
          result.status === "AC" &&
          result.maxScore > 0 &&
          result.score >= result.maxScore;

        const nextStatus =
          current.status === "passed" || isFullPass ? "passed" : "in_progress";

        const nextBestScore = isSubmit
          ? Math.max(current.bestScore, result.score)
          : current.bestScore;
        const nextMaxScore = isSubmit
          ? Math.max(current.maxScore, result.maxScore)
          : Math.max(current.maxScore, result.maxScore);

        return {
          ...prev,
          exercises: {
            ...prev.exercises,
            [exerciseId]: {
              ...current,
              status: nextStatus,
              bestScore: nextBestScore,
              maxScore: nextMaxScore,
              lastVerdict: result.status,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [updateProgressState]
  );

  const updateExerciseCheckpoints = useCallback(
    (exerciseId: string, unlockedIndex: number, passedIndices: number[]) => {
      updateProgressState((prev) => {
        const current: ExerciseProgressRecord = prev.exercises[exerciseId] ?? {
          status: "not_started",
          bestScore: 0,
          maxScore: 0,
          updatedAt: new Date().toISOString(),
        };
        const sortedPassed = Array.from(new Set(passedIndices)).sort(
          (a, b) => a - b
        );
        return {
          ...prev,
          exercises: {
            ...prev.exercises,
            [exerciseId]: {
              ...current,
              status:
                current.status === "not_started" ? "in_progress" : current.status,
              unlockedCheckpointIndex: Math.max(
                current.unlockedCheckpointIndex ?? 0,
                unlockedIndex
              ),
              passedCheckpoints: sortedPassed,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [updateProgressState]
  );

  const setExerciseRevealedHints = useCallback(
    (exerciseId: string, count: number) => {
      updateProgressState((prev) => {
        const current: ExerciseProgressRecord = prev.exercises[exerciseId] ?? {
          status: "not_started",
          bestScore: 0,
          maxScore: 0,
          updatedAt: new Date().toISOString(),
        };
        const nextCount = Math.max(0, count);
        if (current.revealedHintCount === nextCount) return prev;
        return {
          ...prev,
          exercises: {
            ...prev.exercises,
            [exerciseId]: {
              ...current,
              revealedHintCount: nextCount,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [updateProgressState]
  );

  const exportProgressJson = useCallback(() => {
    return JSON.stringify(stateRef.current, null, 2);
  }, []);

  const importProgressJson = useCallback(
    (rawJson: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(rawJson) as unknown;
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          return { ok: false, error: "File JSON không đúng cấu trúc đối tượng." };
        }
        const cleaned = sanitizeProgressState(parsed);
        if (isAdminRef.current) {
          adminDirtyRef.current = true;
        }
        setState(cleaned);
        return { ok: true };
      } catch {
        return { ok: false, error: "Không thể phân tích cú pháp JSON." };
      }
    },
    []
  );

  const loginAdmin = useCallback(
    async (passcode: string): Promise<{ ok: boolean; error?: string }> => {
      const trimmed = passcode.trim();
      if (!trimmed) {
        return { ok: false, error: "Vui lòng nhập mã Admin." };
      }

      setSyncStatus("loading");
      setSyncError(null);

      try {
        const res = await fetch("/api/admin-sync", {
          method: "GET",
          headers: { "x-admin-code": trimmed },
          cache: "no-store",
        });

        const data = (await res.json()) as {
          ok?: boolean;
          error?: string;
          storageMode?: "local" | "gist";
          state?: unknown;
        };

        if (!res.ok || !data.ok) {
          setSyncStatus("idle");
          return {
            ok: false,
            error: data.error ?? "Mã Admin không chính xác.",
          };
        }

        // Lưu chắc chắn trạng thái người dùng thường hiện tại vào localStorage trước khi chuyển sang Admin
        if (!isAdminRef.current) {
          writeUserProgressToStorage(stateRef.current);
        }

        const adminState = sanitizeProgressState(data.state);
        adminDirtyRef.current = false;
        writeAdminSessionCode(trimmed);
        setIsAdmin(true);
        setAdminCode(trimmed);
        setStorageBackend(data.storageMode ?? null);
        setSyncStatus("synced");
        setSyncError(null);
        setLastSyncedAt(new Date().toISOString());
        setState(adminState);
        return { ok: true };
      } catch (err) {
        setSyncStatus("error");
        const msg =
          err instanceof Error
            ? err.message
            : "Không thể kết nối /api/admin-sync.";
        setSyncError(msg);
        return { ok: false, error: msg };
      }
    },
    []
  );

  const forceSyncAdmin = useCallback(async () => {
    if (!isAdminRef.current || !adminCodeRef.current) return;
    if (adminTimerRef.current) {
      clearTimeout(adminTimerRef.current);
      adminTimerRef.current = null;
    }
    await pushAdminStateToServer(adminCodeRef.current, stateRef.current);
  }, [pushAdminStateToServer]);

  const logoutAdmin = useCallback(async () => {
    if (adminTimerRef.current) {
      clearTimeout(adminTimerRef.current);
      adminTimerRef.current = null;
    }
    if (isAdminRef.current && adminDirtyRef.current && adminCodeRef.current) {
      await pushAdminStateToServer(adminCodeRef.current, stateRef.current);
    }

    adminDirtyRef.current = false;
    writeAdminSessionCode(null);
    setIsAdmin(false);
    setAdminCode(null);
    setStorageBackend(null);
    setSyncStatus("idle");
    setSyncError(null);
    setLastSyncedAt(null);
    setState(readUserProgressFromStorage());
  }, [pushAdminStateToServer]);

  const value = useMemo<ProgressContextValue>(
    () => ({
      state,
      isHydrated,
      isAdmin,
      adminCode,
      syncStatus,
      syncError,
      storageBackend,
      lastSyncedAt,
      setActiveLocation,
      toggleLessonCompleted,
      saveExerciseDraft,
      resetExerciseDraft,
      saveLessonDraft,
      setExerciseScaffolding,
      recordExerciseExecution,
      updateExerciseCheckpoints,
      setExerciseRevealedHints,
      exportProgressJson,
      importProgressJson,
      loginAdmin,
      logoutAdmin,
      forceSyncAdmin,
    }),
    [
      state,
      isHydrated,
      isAdmin,
      adminCode,
      syncStatus,
      syncError,
      storageBackend,
      lastSyncedAt,
      setActiveLocation,
      toggleLessonCompleted,
      saveExerciseDraft,
      resetExerciseDraft,
      saveLessonDraft,
      setExerciseScaffolding,
      recordExerciseExecution,
      updateExerciseCheckpoints,
      setExerciseRevealedHints,
      exportProgressJson,
      importProgressJson,
      loginAdmin,
      logoutAdmin,
      forceSyncAdmin,
    ]
  );

  return React.createElement(ProgressContext.Provider, { value }, children);
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error("useProgress phải được sử dụng bên trong ProgressProvider.");
  }
  return ctx;
}

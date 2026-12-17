"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PanelGroup, Panel, PanelResizeHandle } from "react-resizable-panels";
import {
  CURRICULUM_CHAPTERS,
  getChapterByLessonId,
  getLessonById,
} from "@/data/curriculum";
import {
  EXERCISES,
  getExerciseById,
  getExercisesByLessonId,
  getRecommendedScaffolding,
} from "@/data/exercises";
import type { ExecuteResponse } from "@/lib/compiler/types";
import { ProgressProvider, useProgress } from "@/lib/storage/progressStore";
import { TopBar } from "./TopBar";
import { Sidebar } from "./Sidebar";
import { LeftPane } from "./LeftPane";
import { RightPane, type ScaffoldingLevel } from "./RightPane";
import { AdminModal } from "./AdminModal";

function IdeShellContent() {
  const {
    state,
    isHydrated,
    isAdmin,
    syncStatus,
    setActiveLocation,
    saveExerciseDraft,
    resetExerciseDraft,
    saveLessonDraft,
    setExerciseScaffolding,
    recordExerciseExecution,
    logoutAdmin,
  } = useProgress();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeLessonId, setActiveLessonId] = useState(
    CURRICULUM_CHAPTERS[0].lessons[0].id
  );
  const [activeExerciseId, setActiveExerciseId] = useState<string>(
    EXERCISES[0].id
  );
  const [scaffolding, setScaffolding] = useState<ScaffoldingLevel>(() =>
    getRecommendedScaffolding(EXERCISES[0].difficulty)
  );
  const [code, setCode] = useState(
    EXERCISES[0].scaffolding[getRecommendedScaffolding(EXERCISES[0].difficulty)]
      .starterCode
  );
  const [lastExecution, setLastExecution] = useState<ExecuteResponse | null>(
    null
  );
  const [adminModalOpen, setAdminModalOpen] = useState(false);

  const syncedModeKeyRef = useRef<string | null>(null);

  // Phím tắt Alt+B để bật/tắt nhanh Sidebar danh mục bài học
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key.toLowerCase() !== "b") return;
      if (document.querySelector('[role="dialog"]')) return;
      e.preventDefault();
      setSidebarOpen((v) => !v);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Đồng bộ dữ liệu vào Editor khi hydrate xong lần đầu hoặc khi chuyển chế độ User <-> Admin
  useEffect(() => {
    if (!isHydrated) return;
    const modeKey = `${isHydrated}:${isAdmin}`;
    if (syncedModeKeyRef.current === modeKey) return;
    syncedModeKeyRef.current = modeKey;

    const targetLesson =
      getLessonById(state.lastLessonId) ?? CURRICULUM_CHAPTERS[0].lessons[0];
    const targetExercise =
      getExerciseById(state.lastExerciseId) ?? EXERCISES[0];
    const targetLevel =
      state.exercises[targetExercise.id]?.lastScaffolding ??
      getRecommendedScaffolding(targetExercise.difficulty);
    const targetDraft =
      state.codeDrafts[targetExercise.id]?.[targetLevel] ??
      targetExercise.scaffolding[targetLevel].starterCode;

    setActiveLessonId(targetLesson.id);
    setActiveExerciseId(targetExercise.id);
    setScaffolding(targetLevel);
    setCode(targetDraft);
    setLastExecution(null);
  }, [isHydrated, isAdmin, state]);

  const { chapter, lesson } = useMemo(() => {
    const foundLesson =
      getLessonById(activeLessonId) ?? CURRICULUM_CHAPTERS[0].lessons[0];
    const foundChapter =
      getChapterByLessonId(foundLesson.id) ?? CURRICULUM_CHAPTERS[0];
    return { chapter: foundChapter, lesson: foundLesson };
  }, [activeLessonId]);

  const activeExercise = useMemo(() => {
    return getExerciseById(activeExerciseId) ?? EXERCISES[0];
  }, [activeExerciseId]);

  const handleSelectLesson = useCallback(
    (lessonId: string) => {
      setActiveLessonId(lessonId);
      setLastExecution(null);

      const matchedExercise = getExercisesByLessonId(lessonId)[0];
      if (matchedExercise) {
        const nextLevel =
          state.exercises[matchedExercise.id]?.lastScaffolding ??
          getRecommendedScaffolding(matchedExercise.difficulty);
        const nextDraft =
          state.codeDrafts[matchedExercise.id]?.[nextLevel] ??
          matchedExercise.scaffolding[nextLevel].starterCode;

        setActiveExerciseId(matchedExercise.id);
        setScaffolding(nextLevel);
        setCode(nextDraft);
        setActiveLocation(lessonId, matchedExercise.id);
        return;
      }

      setActiveLocation(lessonId);
      const found = getLessonById(lessonId);
      if (found) {
        setCode(state.lessonDrafts[lessonId] ?? found.starterCode);
      }
    },
    [state.exercises, state.codeDrafts, state.lessonDrafts, setActiveLocation]
  );

  const handleSelectExercise = useCallback(
    (exerciseId: string) => {
      const ex = getExerciseById(exerciseId);
      if (!ex) return;
      const nextLevel =
        state.exercises[ex.id]?.lastScaffolding ??
        getRecommendedScaffolding(ex.difficulty);
      const nextDraft =
        state.codeDrafts[ex.id]?.[nextLevel] ??
        ex.scaffolding[nextLevel].starterCode;

      setActiveExerciseId(ex.id);
      setScaffolding(nextLevel);
      setCode(nextDraft);
      setLastExecution(null);
      setActiveLocation(activeLessonId, ex.id);
    },
    [state.exercises, state.codeDrafts, activeLessonId, setActiveLocation]
  );

  const handleChangeScaffolding = useCallback(
    (nextLevel: ScaffoldingLevel) => {
      if (nextLevel === scaffolding) return;
      const nextDraft =
        state.codeDrafts[activeExercise.id]?.[nextLevel] ??
        activeExercise.scaffolding[nextLevel].starterCode;

      setScaffolding(nextLevel);
      setCode(nextDraft);
      setExerciseScaffolding(activeExercise.id, nextLevel);
    },
    [scaffolding, state.codeDrafts, activeExercise, setExerciseScaffolding]
  );

  const handleCodeChange = useCallback(
    (nextCode: string) => {
      setCode(nextCode);
      const lessonHasExercise = getExercisesByLessonId(lesson.id).length > 0;
      if (lessonHasExercise || activeExercise.lessonId === lesson.id) {
        saveExerciseDraft(activeExercise.id, scaffolding, nextCode);
      } else {
        saveExerciseDraft(activeExercise.id, scaffolding, nextCode);
        saveLessonDraft(lesson.id, nextCode);
      }
    },
    [
      lesson.id,
      activeExercise.id,
      activeExercise.lessonId,
      scaffolding,
      saveExerciseDraft,
      saveLessonDraft,
    ]
  );

  const handleLoadCodeToEditor = useCallback(
    (nextCode: string) => {
      setCode(nextCode);
      saveExerciseDraft(activeExercise.id, scaffolding, nextCode);
    },
    [activeExercise.id, scaffolding, saveExerciseDraft]
  );

  const handleRestoreTemplate = useCallback(() => {
    const starter = activeExercise.scaffolding[scaffolding].starterCode;
    setCode(starter);
    resetExerciseDraft(activeExercise.id, scaffolding);
  }, [activeExercise, scaffolding, resetExerciseDraft]);

  const handleExecutionComplete = useCallback(
    (result: ExecuteResponse, mode: "run" | "submit") => {
      setLastExecution(result);
      recordExerciseExecution(activeExercise.id, result, mode === "submit");
    },
    [activeExercise.id, recordExerciseExecution]
  );

  return (
    <div className="h-screen w-screen flex flex-col bg-[#0D1117] text-[#E6EDF3] overflow-hidden">
      <TopBar
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        chapterTitle={`Chương ${chapter.chapter}: ${chapter.title}`}
        lessonTitle={lesson.title}
        isAdmin={isAdmin}
        syncStatus={syncStatus}
        onOpenAdminModal={() => setAdminModalOpen(true)}
        onLogoutAdmin={() => void logoutAdmin()}
      />

      <div className="flex-1 min-h-0 flex">
        {sidebarOpen && (
          <Sidebar
            chapters={CURRICULUM_CHAPTERS}
            activeLessonId={lesson.id}
            completedLessonIds={state.completedLessons}
            onSelectLesson={handleSelectLesson}
            isAdmin={isAdmin}
          />
        )}

        <main className="flex-1 min-w-0 h-full">
          <PanelGroup direction="horizontal" className="h-full w-full">
            <Panel defaultSize={44} minSize={24} className="min-w-0">
              <LeftPane
                chapter={chapter}
                lesson={lesson}
                exercises={EXERCISES}
                activeExercise={activeExercise}
                scaffolding={scaffolding}
                code={code}
                lastExecution={lastExecution}
                isAdmin={isAdmin}
                onSelectExercise={handleSelectExercise}
                onLoadCodeToEditor={handleLoadCodeToEditor}
              />
            </Panel>

            <PanelResizeHandle className="w-[3px] bg-[#30363D] hover:bg-[#38BDF8] transition-colors cursor-col-resize" />

            <Panel defaultSize={56} minSize={30} className="min-w-0">
              <RightPane
                lesson={lesson}
                activeExercise={activeExercise}
                scaffolding={scaffolding}
                onChangeScaffolding={handleChangeScaffolding}
                code={code}
                onChangeCode={handleCodeChange}
                onRestoreTemplate={handleRestoreTemplate}
                onExecutionComplete={handleExecutionComplete}
                isAdmin={isAdmin}
              />
            </Panel>
          </PanelGroup>
        </main>
      </div>

      <AdminModal
        open={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
      />
    </div>
  );
}

export function IdeShell() {
  return (
    <ProgressProvider>
      <IdeShellContent />
    </ProgressProvider>
  );
}

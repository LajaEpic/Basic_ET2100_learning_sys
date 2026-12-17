"use client";

import { useEffect, useMemo, useState } from "react";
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
} from "@/data/exercises";
import { TopBar } from "./TopBar";
import { Sidebar } from "./Sidebar";
import { LeftPane } from "./LeftPane";
import { RightPane, type ScaffoldingLevel } from "./RightPane";
import { AdminModal } from "./AdminModal";

const ADMIN_STORAGE_KEY = "et2100_admin_mode";

export function IdeShell() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeLessonId, setActiveLessonId] = useState(
    CURRICULUM_CHAPTERS[0].lessons[0].id
  );
  const [scaffolding, setScaffolding] =
    useState<ScaffoldingLevel>("level1_fill_blank");
  const [activeExerciseId, setActiveExerciseId] = useState<string>(
    EXERCISES[0].id
  );
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);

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

  const [code, setCode] = useState(
    EXERCISES[0].scaffolding.level1_fill_blank.starterCode
  );

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(ADMIN_STORAGE_KEY);
      if (saved === "true") setIsAdmin(true);
    } catch {
      // Bỏ qua nếu localStorage bị chặn
    }
  }, []);

  const handleSelectLesson = (lessonId: string) => {
    setActiveLessonId(lessonId);
    const matchedExercise = getExercisesByLessonId(lessonId)[0];
    if (matchedExercise) {
      setActiveExerciseId(matchedExercise.id);
      setCode(matchedExercise.scaffolding[scaffolding].starterCode);
      return;
    }
    const found = getLessonById(lessonId);
    if (found) {
      setCode(found.starterCode);
    }
  };

  const handleSelectExercise = (exerciseId: string) => {
    const ex = getExerciseById(exerciseId);
    if (!ex) return;
    setActiveExerciseId(ex.id);
    setCode(ex.scaffolding[scaffolding].starterCode);
  };

  const handleChangeScaffolding = (nextLevel: ScaffoldingLevel) => {
    const prevStarter = activeExercise.scaffolding[scaffolding].starterCode;
    const nextStarter = activeExercise.scaffolding[nextLevel].starterCode;
    setScaffolding(nextLevel);
    if (code === prevStarter) {
      setCode(nextStarter);
    }
  };

  const handleUnlockAdmin = () => {
    setIsAdmin(true);
    try {
      window.localStorage.setItem(ADMIN_STORAGE_KEY, "true");
    } catch {
      // ignore
    }
  };

  const handleLockAdmin = () => {
    setIsAdmin(false);
    try {
      window.localStorage.removeItem(ADMIN_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-[#0D1117] text-[#E6EDF3] overflow-hidden">
      <TopBar
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        chapterTitle={`Chương ${chapter.chapter}: ${chapter.title}`}
        lessonTitle={lesson.title}
        isAdmin={isAdmin}
        onOpenAdminModal={() => setAdminModalOpen(true)}
      />

      <div className="flex-1 min-h-0 flex">
        {sidebarOpen && (
          <Sidebar
            chapters={CURRICULUM_CHAPTERS}
            activeLessonId={lesson.id}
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
                isAdmin={isAdmin}
                onSelectExercise={handleSelectExercise}
                onLoadCodeToEditor={setCode}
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
                onChangeCode={setCode}
                isAdmin={isAdmin}
              />
            </Panel>
          </PanelGroup>
        </main>
      </div>

      <AdminModal
        open={adminModalOpen}
        isAdmin={isAdmin}
        onClose={() => setAdminModalOpen(false)}
        onUnlock={handleUnlockAdmin}
        onLock={handleLockAdmin}
      />
    </div>
  );
}

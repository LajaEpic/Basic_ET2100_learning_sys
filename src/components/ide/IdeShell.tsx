"use client";

import { useEffect, useMemo, useState } from "react";
import { PanelGroup, Panel, PanelResizeHandle } from "react-resizable-panels";
import { ET2100_CHAPTERS, type ScaffoldingLevel } from "@/data/et2100-outline";
import { TopBar } from "./TopBar";
import { Sidebar } from "./Sidebar";
import { LeftPane } from "./LeftPane";
import { RightPane } from "./RightPane";
import { AdminModal } from "./AdminModal";

const ADMIN_STORAGE_KEY = "et2100_admin_mode";

export function IdeShell() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeLessonId, setActiveLessonId] = useState(
    ET2100_CHAPTERS[0].lessons[0].id
  );
  const [scaffolding, setScaffolding] =
    useState<ScaffoldingLevel>("level1_fill_blank");
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);

  const { chapter, lesson } = useMemo(() => {
    for (const ch of ET2100_CHAPTERS) {
      const found = ch.lessons.find((l) => l.id === activeLessonId);
      if (found) return { chapter: ch, lesson: found };
    }
    return {
      chapter: ET2100_CHAPTERS[0],
      lesson: ET2100_CHAPTERS[0].lessons[0],
    };
  }, [activeLessonId]);

  const [code, setCode] = useState(lesson.starterSnippets[scaffolding]);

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
    for (const ch of ET2100_CHAPTERS) {
      const found = ch.lessons.find((l) => l.id === lessonId);
      if (found) {
        setCode(found.starterSnippets[scaffolding]);
        break;
      }
    }
  };

  const handleChangeScaffolding = (nextLevel: ScaffoldingLevel) => {
    setScaffolding(nextLevel);
    setCode(lesson.starterSnippets[nextLevel]);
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
            chapters={ET2100_CHAPTERS}
            activeLessonId={lesson.id}
            onSelectLesson={handleSelectLesson}
            isAdmin={isAdmin}
          />
        )}

        <main className="flex-1 min-w-0 h-full">
          <PanelGroup direction="horizontal" className="h-full w-full">
            <Panel defaultSize={44} minSize={24} className="min-w-0">
              <LeftPane chapter={chapter} lesson={lesson} isAdmin={isAdmin} />
            </Panel>

            <PanelResizeHandle className="w-[3px] bg-[#30363D] hover:bg-[#38BDF8] transition-colors cursor-col-resize" />

            <Panel defaultSize={56} minSize={30} className="min-w-0">
              <RightPane
                lesson={lesson}
                scaffolding={scaffolding}
                onChangeScaffolding={handleChangeScaffolding}
                code={code}
                onChangeCode={setCode}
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

"use client";

import { PanelLeftClose, PanelLeftOpen, ShieldCheck, Lock } from "lucide-react";

interface TopBarProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  chapterTitle: string;
  lessonTitle: string;
  isAdmin: boolean;
  onOpenAdminModal: () => void;
}

export function TopBar({
  sidebarOpen,
  onToggleSidebar,
  chapterTitle,
  lessonTitle,
  isAdmin,
  onOpenAdminModal,
}: TopBarProps) {
  return (
    <header className="h-11 shrink-0 bg-[#161B22] border-b border-[#30363D] px-3 flex items-center justify-between gap-3 select-none">
      {/* Trái: Nút thu gọn Sidebar + Breadcrumb */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          title={sidebarOpen ? "Thu gọn danh mục bài học" : "Mở danh mục bài học"}
          className="h-7 w-7 flex items-center justify-center rounded-[3px] border border-[#30363D] bg-[#0D1117] text-[#8B949E] hover:text-[#E6EDF3] hover:border-[#484F58] transition-colors cursor-pointer shrink-0"
        >
          {sidebarOpen ? (
            <PanelLeftClose className="w-4 h-4" />
          ) : (
            <PanelLeftOpen className="w-4 h-4" />
          )}
        </button>

        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs min-w-0 truncate"
        >
          <span className="font-mono font-semibold text-[#38BDF8] shrink-0">
            ET2100
          </span>
          <span className="text-[#484F58] shrink-0">/</span>
          <span
            title={chapterTitle}
            className="text-[#8B949E] truncate hidden sm:inline max-w-[260px]"
          >
            {chapterTitle}
          </span>
          <span className="text-[#484F58] hidden sm:inline shrink-0">/</span>
          <span
            title={lessonTitle}
            className="text-[#E6EDF3] font-medium truncate"
          >
            {lessonTitle}
          </span>
        </nav>
      </div>

      {/* Phải: Branding LajaOS + Nút Admin */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="flex items-center gap-2 pr-2 border-r border-[#30363D]">
          <img
            src="/lajaos-logo.webp"
            alt="LajaOS Logo"
            className="h-7 w-auto object-contain brightness-125 contrast-110 drop-shadow-[0_0_6px_rgba(56,189,248,0.35)]"
          />
          <span className="text-[11px] font-medium tracking-wide text-[#8B949E] hidden md:inline">
            powered by{" "}
            <span className="text-[#E6EDF3] font-semibold">LajaOS</span>
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenAdminModal}
          className={`h-7 px-2.5 flex items-center gap-1.5 rounded-[3px] border text-xs font-medium transition-colors cursor-pointer ${
            isAdmin
              ? "border-[#2EA043]/60 bg-[#2EA043]/15 text-[#3FB950] hover:bg-[#2EA043]/25"
              : "border-[#30363D] bg-[#0D1117] text-[#8B949E] hover:text-[#E6EDF3] hover:border-[#484F58]"
          }`}
        >
          {isAdmin ? (
            <>
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin</span>
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5" />
              <span>Admin</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}

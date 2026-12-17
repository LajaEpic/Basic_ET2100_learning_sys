"use client";

import {
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  Database,
  LogOut,
  Loader2,
  Check,
  AlertTriangle,
} from "lucide-react";
import type { AdminSyncStatus } from "@/lib/storage/progressStore";

interface TopBarProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  chapterTitle: string;
  lessonTitle: string;
  isAdmin: boolean;
  syncStatus: AdminSyncStatus;
  onOpenAdminModal: () => void;
  onLogoutAdmin: () => void;
}

export function TopBar({
  sidebarOpen,
  onToggleSidebar,
  chapterTitle,
  lessonTitle,
  isAdmin,
  syncStatus,
  onOpenAdminModal,
  onLogoutAdmin,
}: TopBarProps) {
  return (
    <header className="h-11 shrink-0 bg-[#161B22] border-b border-[#30363D] px-3 flex items-center justify-between gap-3 select-none">
      {/* Trái: Nút thu gọn Sidebar + Breadcrumb */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          title={
            sidebarOpen
              ? "Thu gọn danh mục bài học (Alt+B)"
              : "Mở danh mục bài học (Alt+B)"
          }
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

      {/* Phải: Branding LajaOS + Trạng thái Admin / Lưu trữ */}
      <div className="flex items-center gap-2 shrink-0">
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

        {isAdmin ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenAdminModal}
              title="Mở bảng quản lý đồng bộ Admin & Export/Import JSON"
              className="h-7 px-2 flex items-center gap-1.5 rounded-[3px] border border-[#2EA043]/60 bg-[#2EA043]/15 text-xs font-medium text-[#3FB950] hover:bg-[#2EA043]/25 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span className="font-mono">Admin: Laja</span>
              <span className="text-[#30363D]">|</span>
              {syncStatus === "saving" || syncStatus === "loading" ? (
                <span className="text-[11px] text-[#38BDF8] flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span className="hidden sm:inline">Đang lưu...</span>
                </span>
              ) : syncStatus === "error" ? (
                <span className="text-[11px] text-[#F85149] flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  <span className="hidden sm:inline">Lỗi lưu</span>
                </span>
              ) : (
                <span className="text-[11px] text-[#3FB950] flex items-center gap-1">
                  <Check className="w-3 h-3" />
                  <span className="hidden sm:inline">Đã đồng bộ</span>
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onLogoutAdmin}
              title="Thoát chế độ Admin và quay về dữ liệu máy cá nhân"
              className="h-7 px-2 flex items-center gap-1 rounded-[3px] border border-[#30363D] bg-[#0D1117] hover:border-[#F85149]/60 text-[11px] text-[#8B949E] hover:text-[#F85149] transition-colors cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              <span className="hidden sm:inline">Thoát Admin</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenAdminModal}
            title="Export/Import JSON hoặc đăng nhập Admin"
            className="h-7 px-2.5 flex items-center gap-1.5 rounded-[3px] border border-[#30363D] bg-[#0D1117] text-xs font-medium text-[#8B949E] hover:text-[#E6EDF3] hover:border-[#484F58] transition-colors cursor-pointer"
          >
            <Database className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span>Lưu trữ / Admin</span>
          </button>
        )}
      </div>
    </header>
  );
}

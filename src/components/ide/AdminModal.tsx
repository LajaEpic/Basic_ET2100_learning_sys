"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  X,
  ShieldCheck,
  KeyRound,
  Download,
  Upload,
  RefreshCw,
  Loader2,
  Database,
  LogOut,
} from "lucide-react";
import { useProgress } from "@/lib/storage/progressStore";

interface AdminModalProps {
  open: boolean;
  onClose: () => void;
}

export function AdminModal({ open, onClose }: AdminModalProps) {
  const {
    state,
    isAdmin,
    syncStatus,
    syncError,
    storageBackend,
    lastSyncedAt,
    exportProgressJson,
    importProgressJson,
    loginAdmin,
    logoutAdmin,
    forceSyncAdmin,
  } = useProgress();

  const [passcode, setPasscode] = useState("");
  const [authError, setAuthError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [ioNotice, setIoNotice] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isLoggingIn) return;
    setIsLoggingIn(true);
    setAuthError("");
    const res = await loginAdmin(passcode);
    setIsLoggingIn(false);
    if (res.ok) {
      setPasscode("");
      setIoNotice(null);
      onClose();
    } else {
      setAuthError(res.error ?? "Mã Admin không chính xác.");
    }
  };

  const handleExport = () => {
    const jsonText = exportProgressJson();
    const blob = new Blob([jsonText], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `et2100-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setIoNotice({
      ok: true,
      message: "Đã xuất file JSON tiến độ & code nháp.",
    });
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const result = importProgressJson(text);
      if (result.ok) {
        setIoNotice({
          ok: true,
          message: `Đã khôi phục dữ liệu từ ${file.name}.`,
        });
      } else {
        setIoNotice({
          ok: false,
          message: result.error ?? "Không thể nhập file JSON.",
        });
      }
    } catch {
      setIoNotice({ ok: false, message: "Không thể đọc tệp đã chọn." });
    }
  };

  const completedCount = state.completedLessons.length;
  const passedExCount = Object.values(state.exercises).filter(
    (ex) => ex.status === "passed"
  ).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Quản lý lưu trữ và Quyền Admin"
    >
      <div className="w-full max-w-md bg-[#161B22] border border-[#30363D] rounded-[4px] overflow-hidden">
        <div className="h-10 px-3.5 border-b border-[#30363D] flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#E6EDF3]">
            <Database className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span>Lưu trữ Tiến độ &amp; Quyền Admin</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#8B949E] hover:text-[#E6EDF3] cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Phần 1: Sao lưu & Khôi phục độc lập (localStorage / JSON) */}
          <div className="border border-[#30363D] bg-[#0D1117] rounded-[3px] p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#E6EDF3]">
                Sao lưu &amp; Khôi phục dữ liệu (JSON)
              </span>
              <span className="text-[10px] font-mono text-[#8B949E]">
                {completedCount} bài · {passedExCount} AC
              </span>
            </div>
            <p className="text-[11px] text-[#8B949E] leading-relaxed">
              {isAdmin
                ? "Đang ở chế độ Admin: tiến độ đồng bộ riêng, không ghi đè dữ liệu localStorage của người dùng thường."
                : "Chế độ mặc định lưu độc lập hoàn toàn trên trình duyệt (localStorage) của máy này."}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="h-7 px-2.5 rounded-[3px] border border-[#30363D] bg-[#161B22] hover:border-[#38BDF8] text-xs text-[#E6EDF3] flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>Export JSON</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-7 px-2.5 rounded-[3px] border border-[#30363D] bg-[#161B22] hover:border-[#38BDF8] text-xs text-[#E6EDF3] flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-[#3FB950]" />
                <span>Import JSON</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={(e) => void handleImportFile(e)}
                className="hidden"
              />
            </div>

            {ioNotice && (
              <p
                className={`text-[11px] ${
                  ioNotice.ok ? "text-[#3FB950]" : "text-[#F85149]"
                }`}
              >
                {ioNotice.message}
              </p>
            )}
          </div>

          {/* Phần 2: Chế độ Admin (Laja) */}
          <div className="border border-[#30363D] bg-[#0D1117] rounded-[3px] p-3 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#E6EDF3]">
              <KeyRound className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>Đồng bộ Admin</span>
            </div>

            {isAdmin ? (
              <div className="space-y-2.5">
                <div className="flex items-start gap-2 text-xs text-[#3FB950] border border-[#2EA043]/40 bg-[#2EA043]/10 rounded-[3px] p-2.5">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="space-y-0.5 min-w-0">
                    <div className="font-medium">
                      Đang đăng nhập Admin: Laja
                    </div>
                    <div className="text-[11px] text-[#8B949E] font-mono">
                      Kho lưu:{" "}
                      {storageBackend === "gist"
                        ? "GitHub Gist API"
                        : "data/admin-state.json (Local)"}
                    </div>
                    <div className="text-[11px] text-[#8B949E]">
                      Trạng thái:{" "}
                      {syncStatus === "saving"
                        ? "Đang lưu..."
                        : syncStatus === "synced"
                          ? `Đã đồng bộ${lastSyncedAt ? ` (${new Date(lastSyncedAt).toLocaleTimeString("vi-VN")})` : ""}`
                          : syncStatus === "error"
                            ? syncError ?? "Lỗi đồng bộ"
                            : "Sẵn sàng"}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    disabled={syncStatus === "saving"}
                    onClick={() => void forceSyncAdmin()}
                    className="h-7 px-2.5 rounded-[3px] border border-[#30363D] bg-[#161B22] hover:border-[#38BDF8] text-xs text-[#E6EDF3] flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 text-[#38BDF8] ${
                        syncStatus === "saving" ? "animate-spin" : ""
                      }`}
                    />
                    <span>Đồng bộ ngay</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      void logoutAdmin();
                      onClose();
                    }}
                    className="h-7 px-2.5 rounded-[3px] border border-[#F85149]/50 bg-[#F85149]/10 text-xs font-medium text-[#F85149] hover:bg-[#F85149]/20 flex items-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Thoát Admin</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={(e) => void handleSubmit(e)} className="space-y-2.5">
                <p className="text-[11px] text-[#8B949E]">
                  Nhập mã Admin để mở khóa hidden test cases, lời giải và đồng bộ tiến độ riêng lên file cục bộ hoặc GitHub Gist.
                </p>
                <div>
                  <input
                    type="password"
                    value={passcode}
                    onChange={(e) => {
                      setPasscode(e.target.value);
                      if (authError) setAuthError("");
                    }}
                    placeholder="Nhập mã Admin..."
                    autoFocus
                    className="w-full h-8 px-2.5 bg-[#161B22] border border-[#30363D] rounded-[3px] text-xs text-[#E6EDF3] placeholder:text-[#484F58] focus:outline-none focus:border-[#38BDF8]"
                  />
                  {authError && (
                    <p className="mt-1.5 text-[11px] text-[#F85149]">
                      {authError}
                    </p>
                  )}
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="h-7 px-3 rounded-[3px] border border-[#30363D] bg-[#161B22] text-xs text-[#8B949E] hover:text-[#E6EDF3] cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={isLoggingIn}
                    className="h-7 px-3 rounded-[3px] border border-[#38BDF8]/60 bg-[#38BDF8]/15 text-xs font-medium text-[#38BDF8] hover:bg-[#38BDF8]/25 disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                  >
                    {isLoggingIn && <Loader2 className="w-3 h-3 animate-spin" />}
                    <span>Xác nhận</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

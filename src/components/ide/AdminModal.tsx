"use client";

import { useState, type FormEvent } from "react";
import { X, ShieldCheck, KeyRound } from "lucide-react";

interface AdminModalProps {
  open: boolean;
  isAdmin: boolean;
  onClose: () => void;
  onUnlock: () => void;
  onLock: () => void;
}

export function AdminModal({
  open,
  isAdmin,
  onClose,
  onUnlock,
  onLock,
}: AdminModalProps) {
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (passcode.trim() === "Laja") {
      setError("");
      setPasscode("");
      onUnlock();
      onClose();
    } else {
      setError("Mã Admin không chính xác.");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Xác thực quyền Admin"
    >
      <div className="w-full max-w-sm bg-[#161B22] border border-[#30363D] rounded-[4px] overflow-hidden">
        <div className="h-10 px-3.5 border-b border-[#30363D] flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#E6EDF3]">
            <KeyRound className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span>Chế độ Quản trị (Admin)</span>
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

        <div className="p-4 space-y-3">
          {isAdmin ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-[#3FB950] border border-[#2EA043]/40 bg-[#2EA043]/10 rounded-[3px] p-2.5">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  Quyền Admin đang được kích hoạt (lưu trong{" "}
                  <code>localStorage</code>).
                </span>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onLock();
                    onClose();
                  }}
                  className="h-8 px-3 rounded-[3px] border border-[#F85149]/50 bg-[#F85149]/10 text-xs font-medium text-[#F85149] hover:bg-[#F85149]/20 cursor-pointer"
                >
                  Đăng xuất Admin
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="h-8 px-3 rounded-[3px] border border-[#30363D] bg-[#21262D] text-xs font-medium text-[#E6EDF3] hover:bg-[#30363D] cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <p className="text-xs text-[#8B949E]">
                Nhập mã Admin để mở khóa toàn bộ bài học, đáp án chi tiết và
                hidden test cases.
              </p>
              <div>
                <input
                  type="password"
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="Nhập mã Admin..."
                  autoFocus
                  className="w-full h-8 px-2.5 bg-[#0D1117] border border-[#30363D] rounded-[3px] text-xs text-[#E6EDF3] placeholder:text-[#484F58] focus:outline-none focus:border-[#38BDF8]"
                />
                {error && (
                  <p className="mt-1.5 text-[11px] text-[#F85149]">{error}</p>
                )}
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-8 px-3 rounded-[3px] border border-[#30363D] bg-[#0D1117] text-xs text-[#8B949E] hover:text-[#E6EDF3] cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="h-8 px-3 rounded-[3px] border border-[#38BDF8]/60 bg-[#38BDF8]/15 text-xs font-medium text-[#38BDF8] hover:bg-[#38BDF8]/25 cursor-pointer"
                >
                  Xác nhận
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

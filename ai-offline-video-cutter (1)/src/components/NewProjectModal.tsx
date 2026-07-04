"use client";

import { useState } from "react";
import { RESOLUTION_CONFIGS } from "@/lib/utils";
import type { ResolutionOption } from "@/lib/types";

interface Props {
  onClose: () => void;
  onCreate: (name: string, resolution: ResolutionOption) => Promise<boolean>;
  creating: boolean;
  error?: string | null;
}

const RES_ORDER: ResolutionOption[] = ["original", "1080p", "720p", "480p", "360p"];

export default function NewProjectModal({ onClose, onCreate, creating, error }: Props) {
  const [name, setName] = useState("");
  const [resolution, setResolution] = useState<ResolutionOption>("original");

  const canSubmit = name.trim().length > 0 && !creating;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    const success = await onCreate(name.trim(), resolution);
    if (!success) {
      // Jika gagal, biarkan modal tetap terbuka
      return;
    }
    // Jika sukses, modal akan ditutup oleh parent
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-[#0f0f16] shadow-2xl animate-scale-in overflow-hidden">
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-80 h-40 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative p-7">
          <div className="flex items-start justify-between mb-6">
            <div>
              <p className="text-[11px] tracking-[0.2em] uppercase text-indigo-400/80 font-display mb-1">
                Langkah 1
              </p>
              <h2 className="font-display text-2xl font-bold">Buat Proyek Baru</h2>
              <p className="text-sm text-gray-400 mt-1">Atur nama dan resolusi ekspor.</p>
            </div>
            <button
              onClick={onClose}
              disabled={creating}
              className="w-8 h-8 rounded-lg text-gray-500 hover:text-white hover:bg-white/5 flex items-center justify-center transition-colors disabled:opacity-50"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
              <p className="text-sm text-red-400">⚠️ {error}</p>
            </div>
          )}

          {/* Name */}
          <label className="block text-sm font-medium text-gray-300 mb-1.5">Nama Proyek</label>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            placeholder="mis. Vlog Liburan Bali"
            className="w-full px-4 py-3 bg-white/[0.03] border border-white/10 rounded-xl text-sm text-gray-100 placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all mb-5"
          />

          {/* Resolution */}
          <label className="block text-sm font-medium text-gray-300 mb-2">Resolusi Ekspor</label>
          <div className="grid grid-cols-5 gap-2 mb-7">
            {RES_ORDER.map((r) => {
              const cfg = RESOLUTION_CONFIGS[r];
              const active = resolution === r;
              return (
                <button
                  key={r}
                  onClick={() => setResolution(r)}
                  disabled={creating}
                  className={`relative flex flex-col items-center gap-1 py-3 rounded-xl border text-xs transition-all ${
                    active
                      ? "border-indigo-500 bg-indigo-500/10 text-white"
                      : "border-white/8 bg-white/[0.02] text-gray-400 hover:border-white/20"
                  }`}
                >
                  <span className="font-display font-bold text-sm">{cfg.badge}</span>
                  <span className="text-[9px] text-gray-500">{cfg.label}</span>
                  {active && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-indigo-500 flex items-center justify-center">
                      <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={creating}
              className="flex-1 py-3 rounded-xl border border-white/10 text-sm font-medium text-gray-300 hover:bg-white/5 transition-colors disabled:opacity-50"
            >
              Batal
            </button>
            <button
              onClick={handleSubmit}
              disabled={!canSubmit}
              className="flex-[1.6] py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 shadow-lg shadow-indigo-600/25 hover:shadow-indigo-600/40 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              {creating ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Membuat...
                </>
              ) : (
                <>Lanjut ke Editor →</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

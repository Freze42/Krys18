"use client";

import { useState } from "react";
import type { Subtitle } from "@/lib/types";

interface Props {
  subtitles: Subtitle[];
  isGenerating: boolean;
  onGenerate: (language: string) => void;
  onUpdate: (id: string, text: string) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  burnIn: boolean;
  onToggleBurnIn: (v: boolean) => void;
}

export default function SubtitlePanel({
  subtitles,
  isGenerating,
  onGenerate,
  onUpdate,
  onRemove,
  onClear,
  burnIn,
  onToggleBurnIn,
}: Props) {
  const [lang, setLang] = useState("id");
  const [editing, setEditing] = useState<string | null>(null);

  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-violet-500/15 flex items-center justify-center text-violet-300 text-xs font-bold">
            CC
          </span>
          Auto Subtitle
        </h3>
        {subtitles.length > 0 && (
          <span className="text-[11px] text-gray-500">{subtitles.length} baris</span>
        )}
      </div>

      {/* Language selector + generate */}
      <div className="flex gap-2 mb-3">
        <select
          value={lang}
          onChange={(e) => setLang(e.target.value)}
          disabled={isGenerating}
          className="bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-violet-500"
        >
          <option value="id">🇮🇩 Indonesia</option>
          <option value="en">🇬🇧 English</option>
        </select>
        <button
          onClick={() => onGenerate(lang)}
          disabled={isGenerating}
          className={`flex-1 px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-2 ${
            isGenerating
              ? "bg-violet-500/20 text-violet-300 cursor-wait"
              : "bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:shadow-lg hover:shadow-violet-600/30 text-white"
          }`}
        >
          {isGenerating ? (
            <>
              <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Mendengarkan audio...
            </>
          ) : (
            <>✨ Generate Subtitle</>
          )}
        </button>
      </div>

      {subtitles.length === 0 && !isGenerating ? (
        <div className="text-center py-6 text-gray-500">
          <div className="text-3xl mb-2">💬</div>
          <p className="text-xs">AI akan membuat teks caption otomatis dari audio.</p>
        </div>
      ) : isGenerating ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-10 rounded-lg bg-white/[0.03] animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* Burn-in toggle */}
          <div className="flex items-center justify-between mb-3 p-2.5 rounded-xl bg-white/[0.02] border border-white/6">
            <div>
              <p className="text-xs font-medium text-gray-200">Tempel ke Video</p>
              <p className="text-[10px] text-gray-500">Burn-in subtitle saat ekspor</p>
            </div>
            <button
              onClick={() => onToggleBurnIn(!burnIn)}
              className={`relative w-11 h-6 rounded-full transition-colors ${burnIn ? "bg-violet-600" : "bg-gray-700"}`}
            >
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${burnIn ? "translate-x-5" : ""}`} />
            </button>
          </div>

          {/* Subtitle list */}
          <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1 mb-3">
            {subtitles.map((s) => (
              <div key={s.id} className="group flex items-start gap-2 p-2 rounded-lg bg-white/[0.02] border border-white/5 hover:border-violet-500/25 transition-colors">
                <span className="text-[10px] font-mono text-gray-500 pt-0.5 flex-shrink-0 w-20">
                  {s.start.toFixed(1)}s
                </span>
                {editing === s.id ? (
                  <input
                    autoFocus
                    defaultValue={s.text}
                    onBlur={(e) => {
                      onUpdate(s.id, e.target.value);
                      setEditing(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        onUpdate(s.id, (e.target as HTMLInputElement).value);
                        setEditing(null);
                      }
                    }}
                    className="flex-1 bg-transparent text-xs text-gray-100 border-b border-violet-500 focus:outline-none"
                  />
                ) : (
                  <p
                    onClick={() => setEditing(s.id)}
                    className="flex-1 text-xs text-gray-300 cursor-text hover:text-white"
                  >
                    {s.text}
                  </p>
                )}
                <button
                  onClick={() => onRemove(s.id)}
                  className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all flex-shrink-0"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1 px-3 py-2 rounded-lg bg-violet-500/10 border border-violet-500/20">
              <p className="text-[11px] text-violet-300">
                Subtitle tersimpan di sesi proyek dan akan otomatis ikut export jika toggle aktif.
              </p>
            </div>
            <button
              onClick={onClear}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-white/10 text-gray-400 hover:text-red-400 hover:border-red-500/30 transition-colors"
            >
              Hapus
            </button>
          </div>
        </>
      )}
    </div>
  );
}

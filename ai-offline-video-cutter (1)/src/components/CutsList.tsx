"use client";

import { formatTime } from "@/lib/utils";
import type { CutSegment } from "@/lib/types";

interface CutsListProps {
  cuts: CutSegment[];
  onRemoveCut: (id: string) => void;
  onAddCut: () => void;
  trimStart: number;
  trimEnd: number;
}

export default function CutsList({ cuts, onRemoveCut, onAddCut, trimStart, trimEnd }: CutsListProps) {
  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-500/15 flex items-center justify-center text-emerald-300 text-xs">✂️</span>
          Daftar Potongan ({cuts.length})
        </h3>
        <button
          onClick={onAddCut}
          className="px-3 py-1.5 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors flex items-center gap-1"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Tambah
        </button>
      </div>

      {/* Current selection info */}
      <div className="mb-3 p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-lg">
        <p className="text-xs text-indigo-300">
          Seleksi: {formatTime(trimStart)} → {formatTime(trimEnd)} ({formatTime(trimEnd - trimStart)})
        </p>
      </div>

      {cuts.length === 0 ? (
        <div className="text-center py-6 text-gray-500">
          <p className="text-sm">Belum ada potongan</p>
          <p className="text-xs mt-1">Atur trim lalu klik &quot;Tambah&quot;</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {cuts.map((cut, index) => (
            <div
              key={cut.id}
              className="flex items-center gap-3 p-2.5 bg-white/[0.02] rounded-lg border border-white/5 group"
            >
              <span className="w-6 h-6 flex items-center justify-center bg-emerald-500/15 text-emerald-400 text-xs font-bold rounded-full flex-shrink-0">
                {index + 1}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{cut.label}</p>
                <p className="text-[10px] text-gray-500 font-mono">
                  {formatTime(cut.start).split(".")[0]} → {formatTime(cut.end).split(".")[0]}
                </p>
              </div>
              <button
                onClick={() => onRemoveCut(cut.id)}
                className="p-1.5 text-gray-600 hover:text-red-400 hover:bg-red-500/10 rounded transition-all opacity-0 group-hover:opacity-100"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

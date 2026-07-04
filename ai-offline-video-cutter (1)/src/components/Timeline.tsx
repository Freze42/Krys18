"use client";

import { useCallback, useRef, useState } from "react";
import { formatTime } from "@/lib/utils";
import type { CutSegment } from "@/lib/types";

interface TimelineProps {
  duration: number;
  trimStart: number;
  trimEnd: number;
  onTrimStartChange: (v: number) => void;
  onTrimEndChange: (v: number) => void;
  currentTime: number;
  cuts: CutSegment[];
}

export default function Timeline({
  duration,
  trimStart,
  trimEnd,
  onTrimStartChange,
  onTrimEndChange,
  currentTime,
  cuts,
}: TimelineProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<"start" | "end" | null>(null);

  const getTimeFromX = useCallback(
    (clientX: number) => {
      if (!trackRef.current) return 0;
      const rect = trackRef.current.getBoundingClientRect();
      const x = clientX - rect.left;
      const pct = Math.max(0, Math.min(1, x / rect.width));
      return pct * duration;
    },
    [duration]
  );

  const handleMouseDown = useCallback(
    (type: "start" | "end") => (e: React.MouseEvent) => {
      e.preventDefault();
      setDragging(type);

      const handleMouseMove = (ev: MouseEvent) => {
        const time = getTimeFromX(ev.clientX);
        if (type === "start") {
          onTrimStartChange(Math.min(time, trimEnd - 0.1));
        } else {
          onTrimEndChange(Math.max(time, trimStart + 0.1));
        }
      };

      const handleMouseUp = () => {
        setDragging(null);
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };

      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    },
    [getTimeFromX, onTrimStartChange, onTrimEndChange, trimStart, trimEnd]
  );

  const trimStartPct = duration > 0 ? (trimStart / duration) * 100 : 0;
  const trimEndPct = duration > 0 ? (trimEnd / duration) * 100 : 100;
  const playheadPct = duration > 0 ? (currentTime / duration) * 100 : 0;

  // Generate time markers
  const markerCount = Math.min(10, Math.max(2, Math.floor(duration / 10)));
  const markers = Array.from({ length: markerCount + 1 }, (_, i) => {
    const time = (i / markerCount) * duration;
    return { time, pct: (i / markerCount) * 100 };
  });

  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-indigo-500/15 flex items-center justify-center text-indigo-300 text-xs">⏱️</span>
          Timeline
        </h3>
        <div className="flex gap-3 text-[11px] font-mono">
          <span className="text-green-400">Mulai: {formatTime(trimStart).split(".")[0]}</span>
          <span className="text-red-400">Akhir: {formatTime(trimEnd).split(".")[0]}</span>
          <span className="text-indigo-400">Durasi: {formatTime(trimEnd - trimStart).split(".")[0]}</span>
        </div>
      </div>

      {/* Time markers */}
      <div className="relative h-5 mb-1">
        {markers.map((m, i) => (
          <div key={i} className="absolute text-[10px] text-gray-500 -translate-x-1/2" style={{ left: `${m.pct}%` }}>
            {formatTime(m.time)}
          </div>
        ))}
      </div>

      {/* Track */}
      <div ref={trackRef} className="relative h-12 bg-black/30 rounded-lg overflow-hidden select-none">
        {/* Dimmed regions */}
        <div className="absolute top-0 left-0 h-full bg-black/50" style={{ width: `${trimStartPct}%` }} />
        <div className="absolute top-0 right-0 h-full bg-black/50" style={{ width: `${100 - trimEndPct}%` }} />

        {/* Selected region */}
        <div
          className="absolute top-0 h-full bg-indigo-500/20 border-y-2 border-indigo-500/40"
          style={{
            left: `${trimStartPct}%`,
            width: `${trimEndPct - trimStartPct}%`,
          }}
        />

        {/* Cut segments */}
        {cuts.map((cut) => {
          const startPct = (cut.start / duration) * 100;
          const widthPct = ((cut.end - cut.start) / duration) * 100;
          return (
            <div
              key={cut.id}
              className="absolute top-1 bottom-1 bg-emerald-500/20 border border-emerald-500/40 rounded"
              style={{ left: `${startPct}%`, width: `${widthPct}%` }}
              title={cut.label}
            />
          );
        })}

        {/* Start handle */}
        <div
          className={`absolute top-0 h-full w-3 cursor-col-resize z-10 group ${dragging === "start" ? "bg-green-500" : "bg-green-500/80 hover:bg-green-400"}`}
          style={{ left: `calc(${trimStartPct}% - 6px)` }}
          onMouseDown={handleMouseDown("start")}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-6 bg-white/60 rounded-full" />
        </div>

        {/* End handle */}
        <div
          className={`absolute top-0 h-full w-3 cursor-col-resize z-10 group ${dragging === "end" ? "bg-red-500" : "bg-red-500/80 hover:bg-red-400"}`}
          style={{ left: `calc(${trimEndPct}% - 6px)` }}
          onMouseDown={handleMouseDown("end")}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-6 bg-white/60 rounded-full" />
        </div>

        {/* Playhead */}
        <div
          className="absolute top-0 h-full w-0.5 bg-white z-20 pointer-events-none"
          style={{ left: `${playheadPct}%` }}
        >
          <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-white rounded-full shadow-lg" />
        </div>
      </div>

      {/* Manual input */}
      <div className="flex gap-4 mt-3">
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-400">Mulai:</label>
          <input
            type="number"
            min={0}
            max={trimEnd - 0.1}
            step={0.1}
            value={parseFloat(trimStart.toFixed(1))}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              if (!isNaN(v) && v >= 0 && v < trimEnd) onTrimStartChange(v);
            }}
            className="w-24 bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs text-gray-200 font-mono focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-400">Akhir:</label>
          <input
            type="number"
            min={trimStart + 0.1}
            max={duration}
            step={0.1}
            value={parseFloat(trimEnd.toFixed(1))}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              if (!isNaN(v) && v > trimStart && v <= duration) onTrimEndChange(v);
            }}
            className="w-24 bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs text-gray-200 font-mono focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>
    </div>
  );
}

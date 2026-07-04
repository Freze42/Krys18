"use client";

import { useCallback, useState } from "react";
import { formatFileSize } from "@/lib/utils";

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
}

export default function UploadZone({ onFileSelect, isLoading }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith("video/")) {
        onFileSelect(file);
      }
    },
    [onFileSelect]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        onFileSelect(file);
      }
    },
    [onFileSelect]
  );

  return (
    <div className="animate-slide-up">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-2xl p-12 sm:p-16 text-center cursor-pointer
          transition-all duration-300 group
          ${isDragging
            ? "border-indigo-400 bg-indigo-500/10 scale-[1.01]"
            : "border-white/10 hover:border-indigo-500/50 hover:bg-white/[0.02]"
          }
          ${isLoading ? "pointer-events-none opacity-60" : ""}
        `}
        onClick={() => {
          if (!isLoading) {
            document.getElementById("file-input")?.click();
          }
        }}
      >
        <input
          id="file-input"
          type="file"
          accept="video/*"
          onChange={handleFileInput}
          className="hidden"
        />

        <div className="flex flex-col items-center gap-6">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300 ${isDragging ? "bg-indigo-500/20" : "bg-white/5 group-hover:bg-indigo-500/10"}`}>
            {isLoading ? (
              <svg className="w-10 h-10 text-indigo-400 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <svg className="w-10 h-10 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            )}
          </div>

          <div>
            <h3 className="text-xl font-semibold text-gray-200 mb-2">
              {isLoading ? "Memuat video..." : "Seret & Lepas Video"}
            </h3>
            <p className="text-gray-400 text-sm">
              {isLoading
                ? "Mohon tunggu sebentar"
                : "atau klik untuk memilih file • MP4, WebM, MOV, AVI"
              }
            </p>
          </div>

          <div className="flex gap-3 text-xs text-gray-500">
            <span className="px-3 py-1 bg-gray-800 rounded-full">MP4</span>
            <span className="px-3 py-1 bg-gray-800 rounded-full">WebM</span>
            <span className="px-3 py-1 bg-gray-800 rounded-full">MOV</span>
            <span className="px-3 py-1 bg-gray-800 rounded-full">AVI</span>
          </div>
        </div>
      </div>
    </div>
  );
}

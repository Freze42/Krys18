export function formatTime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 100);

  if (hrs > 0) {
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}.${ms.toString().padStart(2, "0")}`;
  }
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}.${ms.toString().padStart(2, "0")}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function formatFileSizeSafe(bytes: number | null | undefined): string {
  return formatFileSize(bytes ?? 0);
}

import type { ResolutionOption, ResolutionConfig } from "./types";

export const RESOLUTION_CONFIGS: Record<ResolutionOption, ResolutionConfig> = {
  original: { label: "Original", height: null, bitrate: 8_000_000, badge: "Terbaik" },
  "1080p": { label: "Full HD", height: 1080, bitrate: 6_000_000, badge: "1080p" },
  "720p": { label: "HD", height: 720, bitrate: 3_500_000, badge: "720p" },
  "480p": { label: "SD", height: 480, bitrate: 1_800_000, badge: "480p" },
  "360p": { label: "Ringan", height: 360, bitrate: 900_000, badge: "360p" },
};

export function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "baru saja";
  if (mins < 60) return `${mins} menit lalu`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} jam lalu`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days} hari lalu`;
  return new Date(dateStr).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

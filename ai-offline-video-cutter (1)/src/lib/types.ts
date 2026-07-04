export interface CutSegment {
  id: string;
  start: number;
  end: number;
  label: string;
}

export interface AISuggestion {
  start: number;
  end: number;
  reason: string;
  confidence: number;
}

export interface Moment {
  id: string;
  start: number;
  end: number;
  title: string;
  description: string;
  type: "intro" | "highlight" | "action" | "dialogue" | "transition" | "outro" | "content";
  confidence: number;
  selected?: boolean;
  exported?: boolean;
  exporting?: boolean;
}

export interface Subtitle {
  id: string;
  start: number;
  end: number;
  text: string;
}

export interface VideoInfo {
  name: string;
  size: number;
  type: string;
  duration: number;
  url: string;
}

export type ResolutionOption = "original" | "1080p" | "720p" | "480p" | "360p";

export interface ResolutionConfig {
  label: string;
  height: number | null;
  bitrate: number;
  badge: string;
}

export interface ProjectData {
  id: number;
  name: string;
  description: string | null;
  originalFileName: string | null;
  originalFileSize: number | null;
  duration: number | null;
  resolution: string | null;
  cuts: { start: number; end: number; label: string }[] | null;
  aiSuggestions: { start: number; end: number; reason: string }[] | null;
  subtitles: { start: number; end: number; text: string }[] | null;
  momentCount: number | null;
  exportCount: number | null;
  hasSubtitles: boolean | null;
  thumbnail: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export type ExportFormat = "mp4" | "webm";
export type ProcessingStatus = "idle" | "loading" | "analyzing" | "cutting" | "exporting" | "batch-exporting" | "subtitling" | "done" | "error";

export interface BatchExportProgress {
  total: number;
  completed: number;
  current: number;
  currentMomentId: string | null;
  exportedFiles: { name: string; url: string; momentId: string }[];
}

export interface AuthUser {
  userId: number;
  email: string;
  name: string;
}

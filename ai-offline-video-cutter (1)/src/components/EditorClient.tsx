"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { v4 as uuidv4 } from "uuid";
import UploadZone from "./UploadZone";
import VideoPlayer from "./VideoPlayer";
import Timeline from "./Timeline";
import AutoMoments from "./AutoMoments";
import CutsList from "./CutsList";
import SubtitlePanel from "./SubtitlePanel";
import NewProjectModal from "./NewProjectModal";
import { formatFileSize, formatTime, RESOLUTION_CONFIGS } from "@/lib/utils";
import type {
  AuthUser, CutSegment, Moment, VideoInfo, Subtitle,
  ProcessingStatus, BatchExportProgress, ProjectData, ResolutionOption,
} from "@/lib/types";

interface Props {
  user: AuthUser;
}

interface ProjectSession {
  projectId: number;
  projectName: string;
  resolution: ResolutionOption;
  videoMeta?: { name: string; size: number; type: string; duration: number };
  trimStart: number;
  trimEnd: number;
  duration: number;
  cuts: CutSegment[];
  moments: Moment[];
  subtitles: Subtitle[];
  burnIn: boolean;
  tab: "auto" | "subtitle" | "manual";
  updatedAt: string;
}

const sessionKey = (userId: number, projectId: number) => `cutai:session:${userId}:${projectId}`;

export default function EditorClient({ user }: Props) {
  const router = useRouter();

  // UI
  const [showMenu, setShowMenu] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Project
  const [currentProjectId, setCurrentProjectId] = useState<number | null>(null);
  const [projectName, setProjectName] = useState<string>("");
  const [resolution, setResolution] = useState<ResolutionOption>("original");
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);

  // Video
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);
  const [isLoadingFile, setIsLoadingFile] = useState(false);

  // Cuts & Moments
  const [cuts, setCuts] = useState<CutSegment[]>([]);
  const [moments, setMoments] = useState<Moment[]>([]);
  const [isAnalyzingMoments, setIsAnalyzingMoments] = useState(false);

  // Subtitles
  const [subtitles, setSubtitles] = useState<Subtitle[]>([]);
  const [isSubtitling, setIsSubtitling] = useState(false);
  const [burnIn, setBurnIn] = useState(true);

  // Export
  const [status, setStatus] = useState<ProcessingStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [exportedUrl, setExportedUrl] = useState<string | null>(null);
  const [exportedName, setExportedName] = useState<string | null>(null);
  const [batch, setBatch] = useState<BatchExportProgress | null>(null);
  const [isBatchExporting, setIsBatchExporting] = useState(false);

  // Tab
  const [tab, setTab] = useState<"auto" | "subtitle" | "manual">("auto");

  const fileRef = useRef<File | null>(null);
  const initials = user.name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

  const resetEditorState = useCallback(() => {
    setVideoInfo(null);
    setDuration(0);
    setCurrentTime(0);
    setTrimStart(0);
    setTrimEnd(0);
    setCuts([]);
    setMoments([]);
    setSubtitles([]);
    setBurnIn(true);
    setTab("auto");
    setStatus("idle");
    setProgress(0);
    setExportedUrl(null);
    setExportedName(null);
    setBatch(null);
    fileRef.current = null;
  }, []);

  const saveCurrentSession = useCallback(() => {
    if (!currentProjectId) return;
    const session: ProjectSession = {
      projectId: currentProjectId,
      projectName,
      resolution,
      videoMeta: videoInfo
        ? { name: videoInfo.name, size: videoInfo.size, type: videoInfo.type, duration }
        : undefined,
      trimStart,
      trimEnd,
      duration,
      cuts,
      moments,
      subtitles,
      burnIn,
      tab,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(sessionKey(user.userId, currentProjectId), JSON.stringify(session));
  }, [currentProjectId, projectName, resolution, videoInfo, duration, trimStart, trimEnd, cuts, moments, subtitles, burnIn, tab, user.userId]);

  const patchProject = useCallback(async (data: Record<string, unknown>) => {
    if (!currentProjectId) return;
    try {
      await fetch(`/api/projects/${currentProjectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    } catch {
      // Local-only sessions still work even if DB update fails.
    }
  }, [currentProjectId]);

  const loadProjectSession = useCallback((project: ProjectData) => {
    resetEditorState();
    setCurrentProjectId(project.id);
    setProjectName(project.name);
    const projectResolution = ((project.resolution as ResolutionOption) || "original");
    setResolution(RESOLUTION_CONFIGS[projectResolution] ? projectResolution : "original");

    const raw = localStorage.getItem(sessionKey(user.userId, project.id));
    if (raw) {
      try {
        const saved = JSON.parse(raw) as ProjectSession;
        setTrimStart(saved.trimStart ?? 0);
        setTrimEnd(saved.trimEnd ?? 0);
        setDuration(saved.duration ?? 0);
        setCuts(saved.cuts ?? []);
        setMoments(saved.moments ?? []);
        setSubtitles(saved.subtitles ?? []);
        setBurnIn(saved.burnIn ?? true);
        setTab(saved.tab ?? "auto");
      } catch {
        // ignore corrupt session
      }
    } else {
      setCuts((project.cuts ?? []).map((c) => ({ ...c, id: uuidv4() })));
      setSubtitles((project.subtitles ?? []).map((s) => ({ ...s, id: uuidv4() })));
      setDuration(project.duration ?? 0);
      setTrimEnd(project.duration ?? 0);
    }
  }, [resetEditorState, user.userId]);

  /* ─── Auth ─── */
  const handleLogout = useCallback(async () => {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }, [router]);

  /* ─── Projects ─── */
  const fetchProjects = useCallback(async () => {
    try {
      const res = await fetch("/api/projects");
      if (res.ok) {
        const data = await res.json();
        setProjects(data.slice(0, 6)); // Max 6 highlight
      }
    } catch (err) {
      console.error("Failed to fetch projects:", err);
    } finally {
      setLoadingProjects(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    saveCurrentSession();
  }, [saveCurrentSession]);

  const handleCreateProject = useCallback(async (name: string, res: ResolutionOption): Promise<boolean> => {
    setCreating(true);
    setError(null);
    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, resolution: res }),
      });
      
      if (!response.ok) {
        // Fallback: create a local-only project session so UI never gets stuck.
        const localId = Date.now();
        const localProject: ProjectData = {
          id: localId,
          name,
          description: "Local session",
          originalFileName: "",
          originalFileSize: 0,
          duration: null,
          resolution: res,
          cuts: [],
          aiSuggestions: [],
          subtitles: [],
          momentCount: 0,
          exportCount: 0,
          hasSubtitles: false,
          thumbnail: null,
          status: "draft",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setProjects((prev) => [localProject, ...prev].slice(0, 6));
        setCurrentProjectId(localId);
        setProjectName(name);
        setResolution(res);
        setShowNewProjectModal(false);
        setError(null);
        return true;
      }
      
      const project = await response.json();
      setCurrentProjectId(project.id);
      setProjectName(project.name);
      setResolution(project.resolution as ResolutionOption);
      setShowNewProjectModal(false);
      fetchProjects();
      return true;
    } catch (err) {
      console.warn("API project create failed, using local session:", err);
      const localId = Date.now();
      const localProject: ProjectData = {
        id: localId,
        name,
        description: "Local session",
        originalFileName: "",
        originalFileSize: 0,
        duration: null,
        resolution: res,
        cuts: [],
        aiSuggestions: [],
        subtitles: [],
        momentCount: 0,
        exportCount: 0,
        hasSubtitles: false,
        thumbnail: null,
        status: "draft",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setProjects((prev) => [localProject, ...prev].slice(0, 6));
      setCurrentProjectId(localId);
      setProjectName(name);
      setResolution(res);
      setShowNewProjectModal(false);
      setError(null);
      return true;
    } finally {
      setCreating(false);
    }
  }, [fetchProjects]);

  /* ─── File ─── */
  const handleFileSelect = useCallback((file: File) => {
    setIsLoadingFile(true);
    setExportedUrl(null); setExportedName(null);
    setCuts([]); setMoments([]); setSubtitles([]);
    setStatus("idle"); setProgress(0); setBatch(null);
    const url = URL.createObjectURL(file);
    fileRef.current = file;
    setVideoInfo({ name: file.name, size: file.size, type: file.type, duration: 0, url });
    setIsLoadingFile(false);
  }, []);

  const handleDurationChange = useCallback((dur: number) => {
    setDuration(dur);
    setTrimEnd(dur);
    setVideoInfo((p) => (p ? { ...p, duration: dur } : null));
    if (fileRef.current) {
      patchProject({
        originalFileName: fileRef.current.name,
        originalFileSize: fileRef.current.size,
        duration: dur,
        resolution,
        status: "editing",
      });
    }
  }, [patchProject, resolution]);

  /* ─── AI Moments ─── */
  const handleAnalyzeMoments = useCallback(async (count: number) => {
    if (!videoInfo || duration <= 0) return;
    setIsAnalyzingMoments(true);
    try {
      const res = await fetch("/api/ai-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ duration, fileName: videoInfo.name, fileSize: videoInfo.size, autoMoments: true, momentCount: count }),
      });
      if (res.ok) {
        const d = await res.json();
        const generated = d.moments.map((m: Moment) => ({ ...m, selected: true, exported: false, exporting: false }));
        setMoments(generated);
        patchProject({ momentCount: generated.length, status: "editing" });
      }
    } finally { setIsAnalyzingMoments(false); }
  }, [videoInfo, duration, patchProject]);

  const handleSelectMoment = useCallback((id: string) => {
    const m = moments.find((x) => x.id === id);
    if (m) { setTrimStart(m.start); setTrimEnd(m.end); }
  }, [moments]);
  const handleToggleSelect = useCallback((id: string) => setMoments((p) => p.map((m) => m.id === id ? { ...m, selected: !m.selected } : m)), []);
  const handleSelectAll = useCallback(() => setMoments((p) => p.map((m) => ({ ...m, selected: true }))), []);
  const handleDeselectAll = useCallback(() => setMoments((p) => p.map((m) => ({ ...m, selected: false }))), []);

  /* ─── Subtitles ─── */
  const handleGenerateSubtitle = useCallback(async (language: string) => {
    if (!videoInfo || duration <= 0) return;
    setIsSubtitling(true);
    try {
      const res = await fetch("/api/subtitle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ duration, fileName: videoInfo.name, language }),
      });
      if (res.ok) {
        const data = await res.json();
        const subs: Subtitle[] = data.subtitles.map((s: { start: number; end: number; text: string }) => ({
          id: uuidv4(),
          ...s,
        }));
        setSubtitles(subs);
        patchProject({
          hasSubtitles: true,
          subtitles: subs.map((s) => ({ start: s.start, end: s.end, text: s.text })),
          status: "editing",
        });
      }
    } finally {
      setIsSubtitling(false);
    }
  }, [videoInfo, duration, patchProject]);

  const handleUpdateSubtitle = useCallback((id: string, text: string) => {
    setSubtitles((p) => p.map((s) => (s.id === id ? { ...s, text } : s)));
  }, []);

  const handleRemoveSubtitle = useCallback((id: string) => {
    setSubtitles((p) => p.filter((s) => s.id !== id));
  }, []);

  const handleClearSubtitles = useCallback(() => {
    setSubtitles([]);
    patchProject({ hasSubtitles: false, subtitles: [] });
  }, [patchProject]);

  /* ─── Manual Cuts ─── */
  const handleAddCut = useCallback(() => {
    setCuts((p) => [...p, { id: uuidv4(), start: trimStart, end: trimEnd, label: `Potongan ${p.length + 1}` }]);
  }, [trimStart, trimEnd]);
  const handleRemoveCut = useCallback((id: string) => setCuts((p) => p.filter((c) => c.id !== id)), []);

  /* ─── Export single segment ─── */
  const doExport = useCallback(
    (start: number, end: number, fileName: string): Promise<{ url: string; name: string } | null> => {
      if (!videoInfo) return Promise.resolve(null);
      
      const resCfg = RESOLUTION_CONFIGS[resolution];
      const activeSubs = burnIn && subtitles.length > 0 ? subtitles : null;
      
      return new Promise((resolve) => {
        const video = document.createElement("video");
        video.muted = true;
        video.playsInline = true;

        video.onloadeddata = async () => {
          const srcWidth = video.videoWidth || 1280;
          const srcHeight = video.videoHeight || 720;
          
          // Apply resolution scaling
          let width = srcWidth;
          let height = srcHeight;
          if (resCfg.height && resCfg.height < srcHeight) {
            const scale = resCfg.height / srcHeight;
            height = resCfg.height;
            width = Math.round(srcWidth * scale);
            if (width % 2 !== 0) width += 1;
          }

          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d")!;
          const stream = canvas.captureStream(30);
          const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9") ? "video/webm;codecs=vp9" : "video/webm";
          const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: resCfg.bitrate });
          const chunks: Blob[] = [];
          rec.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
          const done = new Promise<Blob>((r) => { rec.onstop = () => r(new Blob(chunks, { type: mime })); });

          video.currentTime = start;
          await new Promise<void>((r) => { video.onseeked = () => r(); });

          rec.start(100);
          video.play();

          const total = end - start;
          const draw = () => {
            if (video.currentTime >= end || video.paused || video.ended) {
              video.pause();
              setTimeout(() => rec.stop(), 150);
              return;
            }
            ctx.drawImage(video, 0, 0, width, height);
            
            // Burn-in subtitle if active
            if (activeSubs) {
              const active = activeSubs.find(
                (s) => video.currentTime >= s.start && video.currentTime <= s.end
              );
              if (active) {
                const fontSize = Math.max(18, Math.round(height * 0.045));
                ctx.font = `600 ${fontSize}px sans-serif`;
                ctx.textAlign = "center";
                ctx.textBaseline = "bottom";
                const y = height - Math.round(height * 0.08);
                ctx.lineWidth = fontSize * 0.18;
                ctx.strokeStyle = "rgba(0,0,0,0.85)";
                ctx.strokeText(active.text, width / 2, y);
                ctx.fillStyle = "#ffffff";
                ctx.fillText(active.text, width / 2, y);
              }
            }
            
            setProgress(Math.min(100, ((video.currentTime - start) / total) * 100));
            requestAnimationFrame(draw);
          };
          requestAnimationFrame(draw);

          const blob = await done;
          const url = URL.createObjectURL(blob);
          setProgress(100);
          resolve({ url, name: fileName });
        };

        video.onerror = () => resolve(null);
        video.src = videoInfo.url;
        video.load();
      });
    },
    [videoInfo, resolution, subtitles, burnIn]
  );

  const handleExport = useCallback(async () => {
    if (!videoInfo) return;
    setStatus("exporting"); setProgress(0);
    const base = videoInfo.name.replace(/\.[^/.]+$/, "");
    const result = await doExport(trimStart, trimEnd, `${base}_trimmed.webm`);
    if (result) {
      setExportedUrl(result.url);
      setExportedName(result.name);
      setStatus("done");
      patchProject({
        status: "completed",
        exportCount: 1,
        cuts: cuts.map((c) => ({ start: c.start, end: c.end, label: c.label })),
        hasSubtitles: subtitles.length > 0,
        subtitles: subtitles.map((s) => ({ start: s.start, end: s.end, text: s.text })),
      });
    }
    else setStatus("error");
  }, [videoInfo, trimStart, trimEnd, doExport, patchProject, cuts, subtitles]);

  const handleBatchExport = useCallback(async () => {
    const sel = moments.filter((m) => m.selected && !m.exported);
    if (!sel.length || !videoInfo) return;
    setIsBatchExporting(true); setStatus("batch-exporting");
    setBatch({ total: sel.length, completed: 0, current: 0, currentMomentId: null, exportedFiles: [] });
    const base = videoInfo.name.replace(/\.[^/.]+$/, "");

    for (let i = 0; i < sel.length; i++) {
      const m = sel[i];
      setMoments((p) => p.map((x) => x.id === m.id ? { ...x, exporting: true } : x));
      setBatch((p) => p ? { ...p, current: i + 1, currentMomentId: m.id } : null);
      const result = await doExport(m.start, m.end, `${base}_moment${String(i + 1).padStart(2, "0")}.webm`);
      if (result) {
        setMoments((p) => p.map((x) => x.id === m.id ? { ...x, exporting: false, exported: true } : x));
        setBatch((p) => p ? { ...p, completed: i + 1, exportedFiles: [...p.exportedFiles, { name: result.name, url: result.url, momentId: m.id }] } : null);
      } else {
        setMoments((p) => p.map((x) => x.id === m.id ? { ...x, exporting: false } : x));
      }
      await new Promise((r) => setTimeout(r, 300));
    }
    setIsBatchExporting(false); setStatus("done");
    patchProject({
      status: "completed",
      exportCount: sel.length,
      momentCount: moments.length,
      hasSubtitles: subtitles.length > 0,
      subtitles: subtitles.map((s) => ({ start: s.start, end: s.end, text: s.text })),
    });
  }, [moments, videoInfo, doExport, patchProject, subtitles]);

  /* ─── New video ─── */
  const handleNewVideo = useCallback(() => {
    if (videoInfo?.url) URL.revokeObjectURL(videoInfo.url);
    if (exportedUrl) URL.revokeObjectURL(exportedUrl);
    if (batch) batch.exportedFiles.forEach((f) => URL.revokeObjectURL(f.url));
    setVideoInfo(null); setDuration(0); setCurrentTime(0);
    setTrimStart(0); setTrimEnd(0);
    setCuts([]); setMoments([]); setSubtitles([]);
    setStatus("idle"); setProgress(0);
    setExportedUrl(null); setExportedName(null); setBatch(null);
    fileRef.current = null;
  }, [videoInfo, exportedUrl, batch]);

  /* ─── Render ─── */
  const isExporting = status === "exporting" || status === "batch-exporting";

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      {/* ── Header ── */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-[#0a0a0f]/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          {/* Left */}
          <div className="flex items-center gap-3">
            <Link href="/editor" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-md shadow-indigo-500/25">
                <span className="text-sm">✂️</span>
              </div>
              <span className="font-display text-base font-bold bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
                CutAI
              </span>
            </Link>

            <Link
              href="/"
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 text-xs text-gray-500 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg transition-all"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
              Beranda
            </Link>

            {currentProjectId && (
              <button
                onClick={() => {
                  saveCurrentSession();
                  handleNewVideo();
                  setCurrentProjectId(null);
                  setProjectName("");
                  setResolution("original");
                  setShowNewProjectModal(true);
                }}
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 text-xs text-indigo-300 hover:text-white bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 rounded-lg transition-all"
              >
                + Proyek Baru
              </button>
            )}
          </div>

          {/* Right */}
          <div className="relative">
            <button onClick={() => setShowMenu(!showMenu)} className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-white/5 transition-colors">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white">
                {initials}
              </div>
              <span className="hidden sm:block text-sm text-gray-200">{user.name}</span>
              <svg className={`w-3 h-3 text-gray-500 transition-transform ${showMenu ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
            </button>
            {showMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-white/10 bg-[#12121a] shadow-2xl z-50 overflow-hidden">
                  <div className="p-3 border-b border-white/5">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
                  </div>
                  <div className="p-1">
                    <button
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                      {loggingOut ? "Keluar..." : "Keluar"}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {!videoInfo ? (
          /* ── Project selection screen ── */
          <div className="max-w-5xl mx-auto">
            {/* Header */}
            <div className="text-center py-8 mb-6">
              <h1 className="font-display text-4xl font-bold mb-2">
                Halo, {user.name.split(" ")[0]}! 👋
              </h1>
              <p className="text-gray-400">
                {currentProjectId ? "Upload video untuk mulai memotong." : "Mulai dengan membuat proyek baru."}
              </p>
            </div>

            {/* Tombol Buat Proyek Baru */}
            {!currentProjectId && (
              <div className="max-w-2xl mx-auto mb-8">
                <button
                  onClick={() => setShowNewProjectModal(true)}
                  className="w-full p-8 rounded-2xl border-2 border-dashed border-indigo-500/30 bg-gradient-to-br from-indigo-500/5 to-violet-500/5 hover:border-indigo-500/50 hover:from-indigo-500/10 hover:to-violet-500/10 transition-all group"
                >
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-xl shadow-indigo-500/20 group-hover:scale-110 transition-transform">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </div>
                  <h2 className="font-display text-2xl font-bold mb-2 text-white group-hover:text-indigo-300 transition-colors">
                    Buat Proyek Baru
                  </h2>
                  <p className="text-sm text-gray-400">
                    Pilih nama dan resolusi untuk memulai
                  </p>
                </button>
              </div>
            )}

            {/* Upload zone (jika sudah ada project) */}
            {currentProjectId && (
              <div className="max-w-2xl mx-auto mb-8">
                <div className="mb-4 p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-300">
                    📁
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-indigo-200 truncate">{projectName}</p>
                    <p className="text-xs text-indigo-400/70">Resolusi: {RESOLUTION_CONFIGS[resolution].badge}</p>
                  </div>
                  <button
                    onClick={() => {
                      setCurrentProjectId(null);
                      setProjectName("");
                      setResolution("original");
                    }}
                    className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                  >
                    Ganti
                  </button>
                </div>
                <UploadZone onFileSelect={handleFileSelect} isLoading={isLoadingFile} />
              </div>
            )}

            {/* Highlight Projects */}
            {!currentProjectId && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-lg font-bold">Proyek Terbaru</h2>
                  {projects.length > 0 && (
                    <span className="text-xs text-gray-500">{projects.length} proyek</span>
                  )}
                </div>

                {loadingProjects ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="h-32 rounded-xl bg-white/[0.03] animate-pulse" />
                    ))}
                  </div>
                ) : projects.length === 0 ? (
                  <div className="text-center py-12 text-gray-600">
                    <div className="text-4xl mb-3">📭</div>
                    <p className="text-sm">Belum ada proyek. Buat proyek pertama Anda!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {projects.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => loadProjectSession(p)}
                        className="group p-4 rounded-xl border border-white/5 bg-white/[0.02] hover:border-indigo-500/30 hover:bg-white/[0.04] transition-all cursor-pointer"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-12 h-12 rounded-lg bg-indigo-500/10 flex items-center justify-center flex-shrink-0 text-2xl">
                            🎬
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate group-hover:text-indigo-300 transition-colors">
                              {p.name}
                            </p>
                            <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                              <span>{RESOLUTION_CONFIGS[(p.resolution as ResolutionOption) || "original"].badge}</span>
                              {p.duration && (
                                <>
                                  <span>·</span>
                                  <span>{formatTime(p.duration).split(".")[0]}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Features */}
            <div className="grid grid-cols-3 gap-3 mt-8">
              {[
                { icon: "⚡", text: "Auto 10-15 Klip" },
                { icon: "💬", text: "Auto Subtitle" },
                { icon: "🎚️", text: "Multi Resolusi" },
              ].map((f, i) => (
                <div key={i} className="p-3 rounded-xl border border-white/5 bg-white/[0.02] text-center">
                  <div className="text-xl mb-1">{f.icon}</div>
                  <p className="text-[11px] text-gray-400">{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* ── Editor ── */
          <div>
            {/* Video info bar */}
            <div className="flex items-center justify-between mb-4 p-3 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{videoInfo.name}</p>
                  <p className="text-xs text-gray-500">{formatFileSize(videoInfo.size)} · {duration > 0 ? formatTime(duration).split(".")[0] : "Memuat..."}</p>
                </div>
              </div>
              <button onClick={handleNewVideo} className="px-3 py-1.5 text-xs font-medium bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 rounded-lg transition-colors">
                Ganti Video
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Left */}
              <div className="lg:col-span-2 space-y-4">
                <VideoPlayer
                  videoUrl={videoInfo.url} currentTime={currentTime}
                  onTimeUpdate={setCurrentTime} onDurationChange={handleDurationChange}
                  trimStart={trimStart} trimEnd={trimEnd} duration={duration}
                />
                {duration > 0 && (
                  <Timeline
                    duration={duration} trimStart={trimStart} trimEnd={trimEnd}
                    onTrimStartChange={setTrimStart} onTrimEndChange={setTrimEnd}
                    currentTime={currentTime} cuts={cuts}
                  />
                )}
                {duration > 0 && (
                  <div className="flex gap-1 bg-white/[0.02] p-1 rounded-xl border border-white/5">
                    <button onClick={() => setTab("auto")} className={`flex-1 py-2 px-3 text-xs sm:text-sm font-medium rounded-lg transition-all ${tab === "auto" ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white" : "text-gray-400 hover:text-white hover:bg-white/5"}`}>
                      ⚡ Moments
                    </button>
                    <button onClick={() => setTab("subtitle")} className={`flex-1 py-2 px-3 text-xs sm:text-sm font-medium rounded-lg transition-all ${tab === "subtitle" ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white" : "text-gray-400 hover:text-white hover:bg-white/5"}`}>
                      💬 Subtitle
                    </button>
                    <button onClick={() => setTab("manual")} className={`flex-1 py-2 px-3 text-xs sm:text-sm font-medium rounded-lg transition-all ${tab === "manual" ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white" : "text-gray-400 hover:text-white hover:bg-white/5"}`}>
                      ✂️ Manual
                    </button>
                  </div>
                )}
                {duration > 0 && tab === "subtitle" && (
                  <SubtitlePanel
                    subtitles={subtitles}
                    isGenerating={isSubtitling}
                    onGenerate={handleGenerateSubtitle}
                    onUpdate={handleUpdateSubtitle}
                    onRemove={handleRemoveSubtitle}
                    onClear={handleClearSubtitles}
                    burnIn={burnIn}
                    onToggleBurnIn={setBurnIn}
                  />
                )}
                {duration > 0 && tab === "manual" && (
                  <CutsList cuts={cuts} onRemoveCut={handleRemoveCut} onAddCut={handleAddCut} trimStart={trimStart} trimEnd={trimEnd} />
                )}
              </div>

              {/* Right */}
              <div className="space-y-4">
                {duration > 0 && tab === "auto" && (
                  <AutoMoments
                    moments={moments} isAnalyzing={isAnalyzingMoments}
                    onAnalyze={handleAnalyzeMoments} onSelectMoment={handleSelectMoment}
                    onToggleSelect={handleToggleSelect} onSelectAll={handleSelectAll}
                    onDeselectAll={handleDeselectAll} onBatchExport={handleBatchExport}
                    batchProgress={batch} isExporting={isBatchExporting}
                  />
                )}

                {/* Export Panel */}
                {duration > 0 && (
                  <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                    <h3 className="text-sm font-semibold flex items-center gap-2 mb-4">
                      <span className="w-6 h-6 rounded-lg bg-amber-500/15 flex items-center justify-center text-amber-300 text-xs">📦</span>
                      Ekspor Satu Klip
                    </h3>

                    {/* Resolution & Subtitle badges */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-500/25">
                        🎚️ {RESOLUTION_CONFIGS[resolution].badge}
                      </span>
                      {burnIn && subtitles.length > 0 && (
                        <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-300 ring-1 ring-violet-500/25">
                          💬 {subtitles.length} subtitle
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs mb-4">
                      <div className="bg-white/[0.03] rounded-lg p-2.5 text-center">
                        <p className="text-gray-500 mb-0.5">Mulai</p>
                        <p className="font-mono text-green-400">{formatTime(trimStart).split(".")[0]}</p>
                      </div>
                      <div className="bg-white/[0.03] rounded-lg p-2.5 text-center">
                        <p className="text-gray-500 mb-0.5">Akhir</p>
                        <p className="font-mono text-red-400">{formatTime(trimEnd).split(".")[0]}</p>
                      </div>
                      <div className="bg-white/[0.03] rounded-lg p-2.5 text-center">
                        <p className="text-gray-500 mb-0.5">Durasi</p>
                        <p className="font-mono text-indigo-400">{formatTime(trimEnd - trimStart).split(".")[0]}</p>
                      </div>
                    </div>

                    {status === "exporting" && (
                      <div className="mb-3">
                        <div className="flex justify-between text-[11px] text-gray-400 mb-1">
                          <span>Mengekspor...</span>
                          <span>{Math.round(progress)}%</span>
                        </div>
                        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
                        </div>
                      </div>
                    )}

                    <button
                      onClick={handleExport}
                      disabled={isExporting}
                      className="w-full py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-600/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                    >
                      {status === "exporting" ? "⏳ Memproses..." : "✂️ Potong & Ekspor"}
                    </button>

                    <p className="text-[10px] text-gray-600 text-center mt-2">
                      100% offline — diproses di browser Anda
                    </p>

                    {exportedUrl && status === "done" && (
                      <div className="mt-3 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-emerald-500/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400">✓</div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-emerald-300 font-medium">Berhasil!</p>
                            <p className="text-[11px] text-gray-500 truncate">{exportedName}</p>
                          </div>
                          <a href={exportedUrl} download={exportedName || "video.webm"} className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium rounded-lg transition-colors flex-shrink-0">
                            ⬇️ Download
                          </a>
                        </div>
                      </div>
                    )}

                    {status === "error" && (
                      <div className="mt-3 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-center">
                        <p className="text-sm text-red-400">Gagal mengekspor. Coba lagi.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* New Project Modal */}
        {showNewProjectModal && (
          <NewProjectModal
            onClose={() => { setShowNewProjectModal(false); setError(null); }}
            onCreate={handleCreateProject}
            creating={creating}
            error={error}
          />
        )}
      </main>
    </div>
  );
}

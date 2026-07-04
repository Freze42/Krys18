import Link from "next/link";
import { getSession } from "@/lib/auth";

const features = [
  {
    icon: "🤖",
    title: "AI Auto-Moments",
    desc: "Secara otomatis membagi video Anda menjadi 10-15 moment terpisah dengan deteksi scene cerdas.",
  },
  {
    icon: "⚡",
    title: "Batch Export",
    desc: "Ekspor semua klip sekaligus dalam satu klik. Hemat waktu dengan pemrosesan paralel.",
  },
  {
    icon: "🔒",
    title: "100% Offline & Privat",
    desc: "Semua pemrosesan dilakukan langsung di browser Anda. Tidak ada data yang di-upload ke server.",
  },
  {
    icon: "💬",
    title: "Subtitle Otomatis",
    desc: "AI membuat teks caption otomatis dari audio, bisa diedit, tersimpan di sesi proyek, lalu ditempel langsung ke video saat export.",
  },
  {
    icon: "🎚️",
    title: "Multi Resolusi",
    desc: "Pilih resolusi ekspor dari Original hingga 360p sesuai kebutuhan platform Anda.",
  },
  {
    icon: "💾",
    title: "Studio Terpusat",
    desc: "Setiap proyek tersimpan rapi dengan highlight, statistik, dan riwayat di dashboard pribadi.",
  },
];

const steps = [
  { num: "01", title: "Buat Akun", desc: "Daftar gratis dalam hitungan detik" },
  { num: "02", title: "Upload Video", desc: "Seret & lepas video ke editor" },
  { num: "03", title: "AI Bekerja", desc: "Auto-moments & deteksi scene otomatis" },
  { num: "04", title: "Ekspor Semua", desc: "Unduh semua klip sekaligus" },
];

export default async function LandingPage() {
  const session = await getSession();
  const isLoggedIn = !!session;

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-[#0a0a0f]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <span className="text-base">✂️</span>
            </div>
            <span className="font-display text-lg font-bold tracking-tight bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
              CutAI
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm text-gray-400">
            <a href="#features" className="hover:text-white transition-colors">Fitur</a>
            <a href="#how" className="hover:text-white transition-colors">Cara Kerja</a>
            <a href="#stats" className="hover:text-white transition-colors">Statistik</a>
          </div>

          <div className="flex items-center gap-3">
            {isLoggedIn ? (
              <Link
                href="/editor"
                className="px-5 py-2 text-sm font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl transition-all shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40"
              >
                🚀 Ke Studio
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2 text-sm text-gray-300 hover:text-white transition-colors"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className="px-5 py-2 text-sm font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl transition-all shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40"
                >
                  Daftar Gratis
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 sm:pt-40 sm:pb-28 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl" />
          <div className="absolute top-40 right-1/4 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent" />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-xs text-indigo-300 mb-8">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Tersedia gratis — 100% di browser Anda
          </div>

          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.05] tracking-tight mb-6">
            Potong Video{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              Otomatis
            </span>
            <br />
            dengan AI
          </h1>

          <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10">
            Bagi video Anda menjadi <strong className="text-white">10-15 moment</strong> terpisah
            secara otomatis. Didukung AI cerdas, berjalan sepenuhnya offline.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href={isLoggedIn ? "/editor" : "/register"}
              className="w-full sm:w-auto px-8 py-4 text-base font-bold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-2xl transition-all shadow-xl shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5"
            >
              {isLoggedIn ? "🚀 Buka Studio" : "🚀 Mulai Sekarang — Gratis"}
            </Link>
            <a
              href="#how"
              className="w-full sm:w-auto px-8 py-4 text-base font-semibold text-gray-300 border border-white/10 hover:border-white/20 rounded-2xl transition-all hover:bg-white/5"
            >
              Lihat Cara Kerja →
            </a>
          </div>

          {/* Preview */}
          <div className="relative mt-16 mx-auto max-w-3xl">
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/20 via-violet-500/20 to-fuchsia-500/20 rounded-2xl blur-xl" />
            <div className="relative bg-[#0d0d14] border border-white/10 rounded-2xl p-4 shadow-2xl">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                <div className="w-3 h-3 rounded-full bg-green-500/60" />
                <span className="text-[10px] text-gray-600 ml-2">CutAI — Video Editor</span>
              </div>
              <div className="bg-black rounded-lg aspect-video flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/30 via-gray-900 to-violet-900/30" />
                <div className="relative text-center">
                  <div className="text-5xl mb-3">🎬</div>
                  <p className="text-sm text-gray-400">Preview Video Editor</p>
                </div>
              </div>
              <div className="mt-3 h-10 bg-white/5 rounded-lg flex items-center px-2 gap-1 overflow-hidden">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex-1 h-6 rounded"
                    style={{
                      backgroundColor: `hsl(${240 + i * 10}, 60%, ${30 + (i % 3) * 10}%)`,
                      opacity: 0.6 + (i % 3) * 0.15,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section id="stats" className="py-16 border-y border-white/5 bg-white/[0.01]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
            {[
              { val: "100%", label: "Offline & Privat" },
              { val: "10-15", label: "Auto Moments" },
              { val: "< 1 min", label: "Waktu Proses" },
              { val: "Gratis", label: "Selamanya" },
            ].map((s, i) => (
              <div key={i}>
                <div className="text-2xl sm:text-3xl font-extrabold font-display bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
                  {s.val}
                </div>
                <div className="text-xs sm:text-sm text-gray-500 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 sm:py-28">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <p className="text-xs font-semibold text-indigo-400 uppercase tracking-widest mb-3">Fitur Unggulan</p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">Semua yang Anda Butuhkan</h2>
            <p className="text-gray-400 mt-3 max-w-lg mx-auto">Tool pemotong video terlengkap yang berjalan 100% di browser Anda.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div
                key={i}
                className="group p-6 bg-white/[0.02] border border-white/5 rounded-2xl hover:border-indigo-500/30 transition-all hover:-translate-y-1"
              >
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
                  {f.icon}
                </div>
                <h3 className="text-base font-bold mb-2">{f.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-20 sm:py-28 bg-white/[0.01]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <p className="text-xs font-semibold text-violet-400 uppercase tracking-widest mb-3">Cara Kerja</p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">4 Langkah Mudah</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div key={i} className="relative p-6 bg-white/[0.02] border border-white/5 rounded-2xl text-center">
                <div className="text-4xl font-black text-indigo-500/20 mb-2 font-display">{s.num}</div>
                <h3 className="text-base font-bold mb-1">{s.title}</h3>
                <p className="text-sm text-gray-400">{s.desc}</p>
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-3 text-gray-700">→</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-28">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <div className="relative p-10 sm:p-14 rounded-3xl overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/15 via-violet-600/10 to-fuchsia-600/15 rounded-3xl" />
            <div className="absolute inset-0 border border-indigo-500/20 rounded-3xl" />
            <div className="relative">
              <div className="text-5xl mb-5">✂️</div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">Siap Memotong Video?</h2>
              <p className="text-gray-400 mb-8 max-w-md mx-auto">
                {isLoggedIn
                  ? "Studio Anda sudah siap. Langsung mulai potong video."
                  : "Daftar gratis sekarang dan mulai potong video Anda dengan kekuatan AI."}
              </p>
              <Link
                href={isLoggedIn ? "/editor" : "/register"}
                className="inline-block px-10 py-4 text-base font-bold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-2xl transition-all shadow-xl shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5"
              >
                {isLoggedIn ? "🚀 Buka Studio" : "Daftar Gratis Sekarang →"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-xs">✂️</div>
            <span className="text-sm font-bold text-gray-400">CutAI</span>
          </div>
          <p className="text-xs text-gray-600">© 2025 CutAI. 100% offline — privasi Anda terjamin.</p>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Semua sistem berjalan
          </div>
        </div>
      </footer>
    </div>
  );
}

import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Sora, Outfit } from "next/font/google";
import "./globals.css";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "600", "700", "800"],
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  title: "CutAI — Studio Pemotong Video Bertenaga AI",
  description: "Studio video cerdas: auto-moments, subtitle otomatis, dan ekspor multi-resolusi. 100% offline di browser Anda.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`${sora.variable} ${outfit.variable}`}>
      <body className="bg-[#0a0a0f] text-gray-100 antialiased min-h-screen font-body">
        {children}
      </body>
    </html>
  );
}

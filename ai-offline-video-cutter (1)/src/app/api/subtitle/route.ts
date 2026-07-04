import { NextRequest, NextResponse } from "next/server";

interface SubtitleRequest {
  duration: number;
  fileName: string;
  language?: string;
}

// Simulated auto-subtitle generation (speech-to-text style timing)
const PHRASE_BANK: Record<string, string[]> = {
  id: [
    "Halo semuanya, selamat datang kembali",
    "Di video kali ini kita akan membahas hal menarik",
    "Jangan lupa untuk menyimak sampai akhir",
    "Bagian ini adalah momen yang paling penting",
    "Perhatikan detail berikut dengan saksama",
    "Ini adalah tips yang sangat berguna",
    "Mari kita lanjut ke bagian selanjutnya",
    "Hasilnya benar-benar luar biasa",
    "Kalian bisa mencobanya sendiri di rumah",
    "Terima kasih sudah menonton video ini",
    "Sampai jumpa di video berikutnya",
    "Semoga bermanfaat untuk kalian semua",
    "Ada satu hal lagi yang perlu diketahui",
    "Ini adalah momen highlight terbaik",
    "Simak baik-baik penjelasan berikut",
  ],
  en: [
    "Hey everyone, welcome back to the channel",
    "In this video we'll cover something exciting",
    "Make sure to watch until the very end",
    "This part is the most important moment",
    "Pay close attention to the following detail",
    "Here's a tip that's really useful",
    "Let's move on to the next section",
    "The result is absolutely amazing",
    "You can try this yourself at home",
    "Thanks so much for watching this video",
    "See you in the next one",
    "Hope this was helpful for all of you",
    "There's one more thing you should know",
    "This is the best highlight moment",
    "Listen carefully to this explanation",
  ],
};

export async function POST(request: NextRequest) {
  try {
    const body: SubtitleRequest = await request.json();
    const { duration, language = "id" } = body;

    if (!duration || duration <= 0) {
      return NextResponse.json({ error: "Duration required" }, { status: 400 });
    }

    // Simulate processing
    await new Promise((r) => setTimeout(r, 1200));

    const phrases = PHRASE_BANK[language] ?? PHRASE_BANK.id;
    const subtitles: { start: number; end: number; text: string }[] = [];

    // Generate a caption roughly every 3.5s with natural variance
    let t = 0.5;
    let idx = 0;
    while (t < duration - 1) {
      const segLen = 2.5 + Math.random() * 2; // 2.5 - 4.5s
      const end = Math.min(duration, t + segLen);
      subtitles.push({
        start: parseFloat(t.toFixed(2)),
        end: parseFloat(end.toFixed(2)),
        text: phrases[idx % phrases.length],
      });
      t = end + 0.3 + Math.random() * 0.7; // small gap
      idx++;
    }

    return NextResponse.json({
      subtitles,
      language,
      count: subtitles.length,
    });
  } catch (error) {
    console.error("Subtitle generation failed:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

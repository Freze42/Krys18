import { NextRequest, NextResponse } from "next/server";

interface AnalysisRequest {
  duration: number;
  fileName: string;
  fileSize: number;
  autoMoments?: boolean;
  momentCount?: number;
}

interface Suggestion {
  start: number;
  end: number;
  reason: string;
  confidence: number;
}

interface Moment {
  id: string;
  start: number;
  end: number;
  title: string;
  description: string;
  type: "intro" | "highlight" | "action" | "dialogue" | "transition" | "outro" | "content";
  confidence: number;
}

function generateAISuggestions(duration: number, fileName: string, fileSize: number): Suggestion[] {
  const suggestions: Suggestion[] = [];
  const lowerName = fileName.toLowerCase();

  if (duration > 10) {
    suggestions.push({
      start: 0,
      end: Math.min(3, duration * 0.05),
      reason: "🎬 Kemungkinan intro/bumper - biasanya berisi logo atau countdown",
      confidence: 0.85,
    });
  }

  if (duration > 30) {
    suggestions.push({
      start: Math.max(0, duration - Math.min(5, duration * 0.05)),
      end: duration,
      reason: "🔚 Kemungkinan outro/credits - biasanya berisi end screen",
      confidence: 0.80,
    });
  }

  if (duration > 20) {
    const contentStart = Math.min(5, duration * 0.1);
    const contentEnd = Math.max(duration - 5, duration * 0.9);
    suggestions.push({
      start: contentStart,
      end: contentEnd,
      reason: "✅ Konten utama - bagian inti video yang disarankan untuk dipertahankan",
      confidence: 0.90,
    });
  }

  if (duration > 15) {
    suggestions.push({
      start: parseFloat((duration * 0.25).toFixed(2)),
      end: parseFloat((duration * 0.75).toFixed(2)),
      reason: "🎯 Highlight reel - 50% konten tengah, cocok untuk preview/trailer",
      confidence: 0.75,
    });
  }

  if (lowerName.includes("tutorial") || lowerName.includes("how")) {
    suggestions.push({
      start: parseFloat((duration * 0.05).toFixed(2)),
      end: parseFloat((duration * 0.95).toFixed(2)),
      reason: "📚 Tutorial terdeteksi - potong intro & outro untuk langsung ke konten",
      confidence: 0.82,
    });
  }

  if (lowerName.includes("vlog") || lowerName.includes("daily")) {
    if (duration > 120) {
      suggestions.push({
        start: parseFloat((duration * 0.1).toFixed(2)),
        end: parseFloat((duration * 0.5).toFixed(2)),
        reason: "📹 Vlog terdeteksi - bagian pertama biasanya paling menarik",
        confidence: 0.72,
      });
    }
  }

  return suggestions.sort((a, b) => b.confidence - a.confidence);
}

function generateAutoMoments(duration: number, fileName: string, targetCount: number): Moment[] {
  const moments: Moment[] = [];
  const lowerName = fileName.toLowerCase();
  
  // Determine content type for smarter segmentation
  const isVlog = lowerName.includes("vlog") || lowerName.includes("daily") || lowerName.includes("day");
  const isTutorial = lowerName.includes("tutorial") || lowerName.includes("how") || lowerName.includes("guide");
  const isGaming = lowerName.includes("game") || lowerName.includes("play") || lowerName.includes("stream");
  const isMusic = lowerName.includes("music") || lowerName.includes("song") || lowerName.includes("mv");
  
  // Clamp target count between 10-15
  const count = Math.max(10, Math.min(15, targetCount));
  
  // Calculate base segment duration with variation
  const baseDuration = duration / count;
  const minSegmentDuration = Math.max(3, baseDuration * 0.6);
  const maxSegmentDuration = Math.min(duration / 5, baseDuration * 1.4);
  
  // Moment types based on content
  const momentTypes: Array<{ type: Moment["type"]; title: string; description: string }> = [
    { type: "intro", title: "Opening", description: "Pembukaan video" },
    { type: "highlight", title: "Highlight", description: "Momen penting" },
    { type: "action", title: "Action Scene", description: "Adegan aksi/aktivitas" },
    { type: "dialogue", title: "Key Moment", description: "Momen kunci" },
    { type: "content", title: "Main Content", description: "Konten utama" },
    { type: "transition", title: "Transition", description: "Transisi scene" },
    { type: "outro", title: "Closing", description: "Penutup video" },
  ];
  
  // Generate smart moments with varying durations
  let currentTime = 0;
  const segments: { start: number; end: number }[] = [];
  
  // Use golden ratio-like distribution for more natural cuts
  const ratios: number[] = [];
  let remaining = 1;
  
  for (let i = 0; i < count; i++) {
    if (i === count - 1) {
      ratios.push(remaining);
    } else {
      // Add variation: some segments longer, some shorter
      const variation = 0.7 + Math.random() * 0.6; // 0.7 to 1.3
      const ratio = (1 / count) * variation;
      ratios.push(Math.min(ratio, remaining * 0.9));
      remaining -= ratios[i];
    }
  }
  
  // Normalize ratios
  const totalRatio = ratios.reduce((a, b) => a + b, 0);
  const normalizedRatios = ratios.map(r => r / totalRatio);
  
  // Create segments
  for (let i = 0; i < count; i++) {
    const segmentDuration = duration * normalizedRatios[i];
    const clampedDuration = Math.max(minSegmentDuration, Math.min(maxSegmentDuration, segmentDuration));
    
    const start = currentTime;
    const end = Math.min(duration, currentTime + clampedDuration);
    
    if (end > start + 1) { // Minimum 1 second
      segments.push({ start, end });
    }
    
    currentTime = end;
  }
  
  // Ensure we cover the full duration
  if (segments.length > 0 && segments[segments.length - 1].end < duration - 0.5) {
    segments[segments.length - 1].end = duration;
  }
  
  // Generate moment metadata
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    const position = i / (segments.length - 1); // 0 to 1
    
    // Determine moment type based on position
    let momentType: Moment["type"];
    let title: string;
    let description: string;
    let confidence: number;
    
    if (i === 0) {
      momentType = "intro";
      title = "🎬 Opening";
      description = "Pembukaan & intro video";
      confidence = 0.95;
    } else if (i === segments.length - 1) {
      momentType = "outro";
      title = "🔚 Closing";
      description = "Penutup & outro video";
      confidence = 0.92;
    } else if (position > 0.3 && position < 0.7) {
      // Middle sections are likely main content
      const types = ["highlight", "action", "content", "dialogue"] as const;
      momentType = types[i % types.length];
      
      if (isGaming) {
        title = `🎮 Gaming Moment ${i}`;
        description = `Gameplay highlight #${i}`;
      } else if (isTutorial) {
        title = `📚 Step ${i}`;
        description = `Tutorial langkah ke-${i}`;
      } else if (isVlog) {
        title = `📹 Scene ${i}`;
        description = `Momen vlog #${i}`;
      } else if (isMusic) {
        title = `🎵 Part ${i}`;
        description = `Bagian musik #${i}`;
      } else {
        const icons = ["⭐", "🔥", "💡", "🎯", "✨", "🚀", "💫", "🌟"];
        title = `${icons[i % icons.length]} Moment ${i}`;
        description = `Highlight moment #${i}`;
      }
      confidence = 0.75 + Math.random() * 0.15;
    } else {
      momentType = "transition";
      title = `🔄 Segment ${i}`;
      description = `Transisi/segment #${i}`;
      confidence = 0.70 + Math.random() * 0.1;
    }
    
    moments.push({
      id: `moment-${i + 1}`,
      start: parseFloat(seg.start.toFixed(2)),
      end: parseFloat(seg.end.toFixed(2)),
      title,
      description,
      type: momentType,
      confidence: parseFloat(confidence.toFixed(2)),
    });
  }
  
  // Ensure we have exactly the target count by padding if needed
  while (moments.length < count && moments.length > 0) {
    // Split the longest moment
    const longestIdx = moments.reduce((maxIdx, m, idx, arr) => 
      (m.end - m.start) > (arr[maxIdx].end - arr[maxIdx].start) ? idx : maxIdx, 0);
    
    const longest = moments[longestIdx];
    const midPoint = (longest.start + longest.end) / 2;
    
    const newMoment: Moment = {
      id: `moment-${moments.length + 1}`,
      start: parseFloat(midPoint.toFixed(2)),
      end: longest.end,
      title: `✨ Bonus Clip ${moments.length + 1}`,
      description: `Extra moment #${moments.length + 1}`,
      type: "highlight",
      confidence: 0.70,
    };
    
    longest.end = parseFloat(midPoint.toFixed(2));
    moments.splice(longestIdx + 1, 0, newMoment);
  }
  
  // Trim if we have too many
  while (moments.length > count) {
    // Merge shortest adjacent moments
    let shortestIdx = 0;
    let shortestDuration = Infinity;
    
    for (let i = 0; i < moments.length - 1; i++) {
      const combinedDuration = (moments[i].end - moments[i].start) + (moments[i + 1].end - moments[i + 1].start);
      if (combinedDuration < shortestDuration) {
        shortestDuration = combinedDuration;
        shortestIdx = i;
      }
    }
    
    moments[shortestIdx].end = moments[shortestIdx + 1].end;
    moments.splice(shortestIdx + 1, 1);
  }
  
  // Re-number moments
  moments.forEach((m, i) => {
    m.id = `moment-${i + 1}`;
  });
  
  return moments;
}

export async function POST(request: NextRequest) {
  try {
    const body: AnalysisRequest = await request.json();
    const { duration, fileName, fileSize, autoMoments, momentCount = 12 } = body;

    if (!duration || !fileName) {
      return NextResponse.json(
        { error: "Duration and fileName are required" },
        { status: 400 }
      );
    }

    // Simulate AI processing time
    await new Promise((resolve) => setTimeout(resolve, 800));

    const suggestions = generateAISuggestions(duration, fileName, fileSize || 0);
    
    // Generate auto moments if requested
    let moments: Moment[] = [];
    if (autoMoments) {
      const targetCount = Math.max(10, Math.min(15, momentCount));
      moments = generateAutoMoments(duration, fileName, targetCount);
    }

    return NextResponse.json({
      suggestions,
      moments,
      metadata: {
        analyzedAt: new Date().toISOString(),
        totalSuggestions: suggestions.length,
        totalMoments: moments.length,
        videoDuration: duration,
      },
    });
  } catch (error) {
    console.error("AI analysis failed:", error);
    return NextResponse.json(
      { error: "Analysis failed" },
      { status: 500 }
    );
  }
}

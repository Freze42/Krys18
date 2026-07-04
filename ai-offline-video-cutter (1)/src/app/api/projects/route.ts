import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { videoProjects } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const projects = await db
      .select()
      .from(videoProjects)
      .where(eq(videoProjects.userId, session.userId))
      .orderBy(desc(videoProjects.createdAt));
    return NextResponse.json(projects);
  } catch (error) {
    console.error("Failed to fetch projects:", error);
    return NextResponse.json({ error: "Failed to fetch projects" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, description, originalFileName, originalFileSize, duration, resolution } = body;

    const [project] = await db
      .insert(videoProjects)
      .values({
        userId: session.userId,
        name: name || originalFileName || "Proyek Tanpa Judul",
        description: description ?? "",
        originalFileName: originalFileName ?? "",
        originalFileSize: originalFileSize ?? 0,
        duration: duration ?? null,
        resolution: resolution ?? "original",
        status: "draft",
      })
      .returning();

    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    console.error("Failed to create project:", error);
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}

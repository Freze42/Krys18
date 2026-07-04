import { pgTable, text, timestamp, integer, real, serial, jsonb, boolean } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const videoProjects = pgTable("video_projects", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  description: text("description").default(""),
  originalFileName: text("original_file_name").default(""),
  originalFileSize: integer("original_file_size").default(0),
  duration: real("duration"),
  resolution: text("resolution").default("original"),
  cuts: jsonb("cuts").$type<{ start: number; end: number; label: string }[]>().default([]),
  aiSuggestions: jsonb("ai_suggestions").$type<{ start: number; end: number; reason: string }[]>().default([]),
  subtitles: jsonb("subtitles").$type<{ start: number; end: number; text: string }[]>().default([]),
  momentCount: integer("moment_count").default(0),
  exportCount: integer("export_count").default(0),
  hasSubtitles: boolean("has_subtitles").default(false),
  thumbnail: text("thumbnail"),
  status: text("status").notNull().default("draft"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type VideoProject = typeof videoProjects.$inferSelect;
export type NewVideoProject = typeof videoProjects.$inferInsert;

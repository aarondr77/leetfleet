import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(),
  problemSlug: text("problem_slug").notNull(),
  startedAt: integer("started_at", { mode: "timestamp" }).notNull(),
  status: text("status").notNull().default("active"),
});

export const snapshots = sqliteTable("snapshots", {
  id: text("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  sequence: integer("sequence").notNull(),
  code: text("code").notNull(),
  note: text("note"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const feedbackRuns = sqliteTable("feedback_runs", {
  id: text("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  problemSlug: text("problem_slug").notNull(),
  model: text("model").notNull(),
  prompt: text("prompt").notNull(),
  response: text("response").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const handbookEntries = sqliteTable("handbook_entries", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  categories: text("categories").notNull(),
  sourceProblemSlug: text("source_problem_slug"),
  sourceFeedbackId: text("source_feedback_id"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

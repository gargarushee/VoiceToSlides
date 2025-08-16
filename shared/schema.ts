import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const presentations = pgTable("presentations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  subtitle: text("subtitle"),
  theme: text("theme").notNull().default("simple"),
  transcript: text("transcript").notNull(),
  slideData: jsonb("slide_data").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Slide schema for validation
export const slideSchema = z.object({
  title: z.string().max(50),
  bullets: z.array(z.string().max(60)).min(1).max(6),
  notes: z.string().min(10).max(500),
});

export const presentationSchema = z.object({
  title: z.string().min(1).max(100),
  subtitle: z.string().optional(),
  theme: z.enum(["simple", "black", "white", "league", "beige", "serif", "night", "solarized"]),
  slides: z.array(slideSchema).min(5).max(20),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertPresentationSchema = createInsertSchema(presentations).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Presentation = typeof presentations.$inferSelect;
export type InsertPresentation = z.infer<typeof insertPresentationSchema>;
export type Slide = z.infer<typeof slideSchema>;
export type PresentationData = z.infer<typeof presentationSchema>;

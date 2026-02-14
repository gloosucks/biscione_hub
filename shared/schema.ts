import { pgTable, text, serial, integer, boolean, timestamp, jsonb, primaryKey } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Export Auth tables
export * from "./models/auth";
import { users } from "./models/auth";

// === TABLE DEFINITIONS ===

// User's watchlist (My List)
export const watchlist = pgTable("watchlist", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  type: text("type").notNull(), // 'movie' or 'series'
  tmdbId: text("tmdb_id"),
  imdbId: text("imdb_id").notNull(),
  title: text("title").notNull(),
  poster: text("poster"),
  year: text("year"),
  addedAt: timestamp("added_at").defaultNow(),
});

// Continue Watching / Progress
export const mediaProgress = pgTable("media_progress", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  type: text("type").notNull(), // 'movie' or 'series'
  imdbId: text("imdb_id").notNull(),
  title: text("title"),
  poster: text("poster"),
  season: integer("season"),
  episode: integer("episode"),
  progress: integer("progress").default(0), // in seconds
  duration: integer("duration").default(0), // in seconds
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User Settings (Addons, etc.)
export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().unique().references(() => users.id),
  installedAddons: jsonb("installed_addons").$type<string[]>().default([
    "https://thepiratebay-plus.strem.fun/manifest.json"
  ]),
  language: text("language").default("en"),
});

// === RELATIONS ===
export const watchlistRelations = relations(watchlist, ({ one }) => ({
  user: one(users, {
    fields: [watchlist.userId],
    references: [users.id],
  }),
}));

export const mediaProgressRelations = relations(mediaProgress, ({ one }) => ({
  user: one(users, {
    fields: [mediaProgress.userId],
    references: [users.id],
  }),
}));

export const settingsRelations = relations(settings, ({ one }) => ({
  user: one(users, {
    fields: [settings.userId],
    references: [users.id],
  }),
}));

// === ZOD SCHEMAS ===
export const insertWatchlistSchema = createInsertSchema(watchlist).omit({ id: true, addedAt: true });
export const insertMediaProgressSchema = createInsertSchema(mediaProgress).omit({ id: true, updatedAt: true });
export const insertSettingsSchema = createInsertSchema(settings).omit({ id: true });

// === TYPES ===
export type WatchlistItem = typeof watchlist.$inferSelect;
export type InsertWatchlistItem = z.infer<typeof insertWatchlistSchema>;

export type MediaProgress = typeof mediaProgress.$inferSelect;
export type InsertMediaProgress = z.infer<typeof insertMediaProgressSchema>;

export type Settings = typeof settings.$inferSelect;
export type InsertSettings = z.infer<typeof insertSettingsSchema>;

// Stremio Types
export interface StremioStream {
  url?: string;
  title?: string;
  infoHash?: string;
  fileIdx?: number;
  name?: string;
}

export interface StremioMeta {
  id: string;
  type: string;
  name: string;
  poster?: string;
  background?: string;
  logo?: string;
  description?: string;
  releaseInfo?: string;
  imdbRating?: string;
  videos?: {
    id: string;
    title: string;
    season: number;
    episode: number;
    released: string;
  }[];
}

export interface StremioCatalogItem {
  id: string;
  type: string;
  name: string;
  poster: string;
  description?: string;
}

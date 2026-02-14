import {
  users, watchlist, mediaProgress, settings,
  type User, type InsertUser,
  type WatchlistItem, type InsertWatchlistItem,
  type MediaProgress, type InsertMediaProgress,
  type Settings, type InsertSettings
} from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // User (kept for compatibility, though auth module handles it mostly)
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Watchlist
  getWatchlist(userId: string): Promise<WatchlistItem[]>;
  addToWatchlist(item: InsertWatchlistItem): Promise<WatchlistItem>;
  removeFromWatchlist(userId: string, id: number): Promise<void>;

  // Progress
  getMediaProgress(userId: string, imdbId?: string): Promise<MediaProgress[]>;
  updateMediaProgress(progress: InsertMediaProgress): Promise<MediaProgress>;

  // Settings
  getSettings(userId: string): Promise<Settings | undefined>;
  updateSettings(userId: string, settings: Partial<InsertSettings>): Promise<Settings>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getWatchlist(userId: string): Promise<WatchlistItem[]> {
    return db.select().from(watchlist).where(eq(watchlist.userId, userId));
  }

  async addToWatchlist(item: InsertWatchlistItem): Promise<WatchlistItem> {
    const [entry] = await db.insert(watchlist).values(item).returning();
    return entry;
  }

  async removeFromWatchlist(userId: string, id: number): Promise<void> {
    await db.delete(watchlist).where(and(eq(watchlist.id, id), eq(watchlist.userId, userId)));
  }

  async getMediaProgress(userId: string, imdbId?: string): Promise<MediaProgress[]> {
    if (imdbId) {
      return db.select().from(mediaProgress).where(and(eq(mediaProgress.userId, userId), eq(mediaProgress.imdbId, imdbId)));
    }
    return db.select().from(mediaProgress).where(eq(mediaProgress.userId, userId));
  }

  async updateMediaProgress(progress: InsertMediaProgress): Promise<MediaProgress> {
    // Check if exists
    const existing = await db.select().from(mediaProgress).where(
      and(
        eq(mediaProgress.userId, progress.userId),
        eq(mediaProgress.imdbId, progress.imdbId)
      )
    );

    if (existing.length > 0) {
      const [updated] = await db.update(mediaProgress)
        .set({ ...progress, updatedAt: new Date() })
        .where(eq(mediaProgress.id, existing[0].id))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(mediaProgress).values(progress).returning();
      return created;
    }
  }

  async getSettings(userId: string): Promise<Settings | undefined> {
    const [userSettings] = await db.select().from(settings).where(eq(settings.userId, userId));
    return userSettings;
  }

  async updateSettings(userId: string, newSettings: Partial<InsertSettings>): Promise<Settings> {
    const existing = await this.getSettings(userId);
    if (existing) {
      const [updated] = await db.update(settings)
        .set(newSettings)
        .where(eq(settings.userId, userId))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(settings)
        .values({ userId, ...newSettings } as InsertSettings)
        .returning();
      return created;
    }
  }
}

export const storage = new DatabaseStorage();

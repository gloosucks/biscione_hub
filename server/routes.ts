import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { api } from "@shared/routes";
import { z } from "zod";
import { fetchFromAddon, DEFAULT_ADDON } from "./lib/stremio";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // === Stremio Proxy Routes ===
  app.get(api.stremio.catalog.path, async (req, res) => {
    try {
      const { type, id } = req.params;
      const { addonUrl = DEFAULT_ADDON, search, skip } = req.query as any;

      // Handling search/skip if provided in query, Stremio passes them as part of ID or extra args
      // For simple catalog: /catalog/movie/top.json
      // With search: /catalog/movie/top/search=Batman.json
      
      let extra = "";
      if (search) extra += `search=${encodeURIComponent(search)}`;
      if (skip) extra += `${extra ? '&' : ''}skip=${skip}`;

      const data = await fetchFromAddon(addonUrl, "catalog", type, id, extra);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get(api.stremio.meta.path, async (req, res) => {
    try {
      const { type, id } = req.params;
      const { addonUrl = DEFAULT_ADDON } = req.query as any;
      const data = await fetchFromAddon(addonUrl, "meta", type, id);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get(api.stremio.streams.path, async (req, res) => {
    try {
      const { type, id } = req.params;
      const { addonUrl = DEFAULT_ADDON } = req.query as any;
      const data = await fetchFromAddon(addonUrl, "stream", type, id);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });


  // === Watchlist Routes ===
  app.get(api.watchlist.list.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    const list = await storage.getWatchlist((req.user as any).claims.sub);
    res.json(list);
  });

  app.post(api.watchlist.add.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    try {
      const input = api.watchlist.add.input.parse(req.body);
      // Force userId from session
      const userId = (req.user as any).claims.sub;
      const item = await storage.addToWatchlist({ ...input, userId });
      res.status(201).json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete(api.watchlist.remove.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    const userId = (req.user as any).claims.sub;
    await storage.removeFromWatchlist(userId, Number(req.params.id));
    res.status(204).send();
  });


  // === Progress Routes ===
  app.get(api.progress.get.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    const userId = (req.user as any).claims.sub;
    const { imdbId } = req.query as any;
    const progress = await storage.getMediaProgress(userId, imdbId);
    res.json(progress);
  });

  app.post(api.progress.update.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    try {
      const input = api.progress.update.input.parse(req.body);
      const userId = (req.user as any).claims.sub;
      // Ensure userId matches
      if (input.userId !== userId) return res.status(403).json({ message: "Forbidden" });
      
      const updated = await storage.updateMediaProgress(input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // === Settings Routes ===
  app.get(api.settings.get.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    const userId = (req.user as any).claims.sub;
    let settings = await storage.getSettings(userId);
    if (!settings) {
       // Create default settings if not exists
       settings = await storage.updateSettings(userId, {});
    }
    res.json(settings);
  });

  app.patch(api.settings.update.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    try {
      const input = api.settings.update.input.parse(req.body);
      const userId = (req.user as any).claims.sub;
      const updated = await storage.updateSettings(userId, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  return httpServer;
}

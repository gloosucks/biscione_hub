import { z } from 'zod';
import { insertWatchlistSchema, insertMediaProgressSchema, insertSettingsSchema, watchlist, mediaProgress, settings } from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  // Stremio Proxy Routes
  stremio: {
    catalog: {
      method: 'GET' as const,
      path: '/api/stremio/:type/:id' as const, // :type = movie/series, :id = catalog id (or 'top' etc)
      input: z.object({
        addonUrl: z.string().url().optional(),
        search: z.string().optional(),
        skip: z.number().optional()
      }).optional(),
      responses: {
        200: z.object({
          metas: z.array(z.custom<any>()) // Stremio catalog items
        }),
      },
    },
    meta: {
      method: 'GET' as const,
      path: '/api/stremio/meta/:type/:id' as const,
      input: z.object({
        addonUrl: z.string().url().optional(),
      }).optional(),
      responses: {
        200: z.object({
          meta: z.custom<any>() // Stremio meta item
        }),
      },
    },
    streams: {
      method: 'GET' as const,
      path: '/api/stremio/stream/:type/:id' as const,
      input: z.object({
        addonUrl: z.string().url().optional(),
      }).optional(),
      responses: {
        200: z.object({
          streams: z.array(z.custom<any>()) // Stremio streams
        }),
      },
    },
  },

  // Watchlist Routes
  watchlist: {
    list: {
      method: 'GET' as const,
      path: '/api/watchlist' as const,
      responses: {
        200: z.array(z.custom<typeof watchlist.$inferSelect>()),
      },
    },
    add: {
      method: 'POST' as const,
      path: '/api/watchlist' as const,
      input: insertWatchlistSchema,
      responses: {
        201: z.custom<typeof watchlist.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    remove: {
      method: 'DELETE' as const,
      path: '/api/watchlist/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },

  // Progress Routes
  progress: {
    get: {
      method: 'GET' as const,
      path: '/api/progress' as const, // Returns all progress or filter by query?
      input: z.object({
        imdbId: z.string().optional()
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof mediaProgress.$inferSelect>()),
      },
    },
    update: {
      method: 'POST' as const,
      path: '/api/progress' as const,
      input: insertMediaProgressSchema,
      responses: {
        200: z.custom<typeof mediaProgress.$inferSelect>(),
      },
    },
  },

  // Settings Routes
  settings: {
    get: {
      method: 'GET' as const,
      path: '/api/settings' as const,
      responses: {
        200: z.custom<typeof settings.$inferSelect>(),
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/settings' as const,
      input: insertSettingsSchema.partial(),
      responses: {
        200: z.custom<typeof settings.$inferSelect>(),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

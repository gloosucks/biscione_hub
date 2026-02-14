import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

// == CATALOGS ==
export function useStremioCatalog(type: string, id: string = "top", search?: string) {
  return useQuery({
    queryKey: [api.stremio.catalog.path, type, id, search],
    queryFn: async () => {
      const url = buildUrl(api.stremio.catalog.path, { type, id });
      // Append query params manually since buildUrl only does path params
      const queryParams = new URLSearchParams();
      if (search) queryParams.append("search", search);
      
      const res = await fetch(`${url}?${queryParams.toString()}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch catalog");
      return api.stremio.catalog.responses[200].parse(await res.json());
    },
    staleTime: 1000 * 60 * 60, // 1 hour
  });
}

// == META ==
export function useStremioMeta(type: string, id: string) {
  return useQuery({
    queryKey: [api.stremio.meta.path, type, id],
    queryFn: async () => {
      const url = buildUrl(api.stremio.meta.path, { type, id });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch meta");
      return api.stremio.meta.responses[200].parse(await res.json());
    },
    staleTime: 1000 * 60 * 60 * 24, // 24 hours
  });
}

// == STREAMS ==
export function useStremioStreams(type: string, id: string) {
  return useQuery({
    queryKey: [api.stremio.streams.path, type, id],
    queryFn: async () => {
      const url = buildUrl(api.stremio.streams.path, { type, id });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch streams");
      return api.stremio.streams.responses[200].parse(await res.json());
    },
    // Don't cache streams too long as availability changes
    staleTime: 1000 * 60 * 15, 
    retry: false,
  });
}

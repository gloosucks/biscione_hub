import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertMediaProgress } from "@shared/routes";

export function useMediaProgress(imdbId?: string) {
  return useQuery({
    queryKey: [api.progress.get.path, imdbId],
    queryFn: async () => {
      let url = api.progress.get.path;
      if (imdbId) url += `?imdbId=${imdbId}`;
      
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch progress");
      return api.progress.get.responses[200].parse(await res.json());
    },
  });
}

export function useUpdateProgress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (progress: InsertMediaProgress) => {
      const res = await fetch(api.progress.update.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(progress),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update progress");
      return api.progress.update.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      // Invalidate specific item progress and general list
      queryClient.invalidateQueries({ queryKey: [api.progress.get.path] });
      if (variables.imdbId) {
        queryClient.invalidateQueries({ queryKey: [api.progress.get.path, variables.imdbId] });
      }
    },
  });
}

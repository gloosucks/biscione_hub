import { Navbar } from "@/components/Navbar";
import { Input } from "@/components/ui/input";
import { Search as SearchIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { useStremioCatalog } from "@/hooks/use-stremio";
import { MediaCard } from "@/components/MediaCard";
import { useDebounce } from "@/hooks/use-debounce"; // We'll implement this hook inline to save file count or just use simple timeout

// Simple debounce hook implementation inside the file for efficiency
function useDebounceValue<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounceValue(query, 500);
  
  // Search both catalogs
  const { data: movies, isLoading: loadingMovies } = useStremioCatalog("movie", "top", debouncedQuery || undefined);
  const { data: series, isLoading: loadingSeries } = useStremioCatalog("series", "top", debouncedQuery || undefined);

  return (
    <div className="min-h-screen bg-[#141414] text-white">
      <Navbar />

      <div className="pt-24 px-4 md:px-12">
        <div className="relative max-w-2xl mx-auto mb-12">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-6 h-6" />
          <Input 
            className="w-full h-14 pl-14 bg-zinc-900/80 border-transparent focus:border-white/20 text-lg rounded-none" 
            placeholder="Titles, people, genres"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </div>

        {!debouncedQuery ? (
          <div className="text-center text-gray-500 mt-20">
            <p>Start typing to search for movies and TV shows.</p>
          </div>
        ) : (
          <div className="space-y-12 pb-20">
            {/* Movies Results */}
            {movies?.metas && movies.metas.length > 0 && (
              <div>
                <h2 className="text-xl font-bold mb-6">Movies</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                  {movies.metas.map((item: any) => (
                    <MediaCard key={item.id} item={item} />
                  ))}
                </div>
              </div>
            )}

            {/* Series Results */}
            {series?.metas && series.metas.length > 0 && (
              <div>
                <h2 className="text-xl font-bold mb-6">TV Shows</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                  {series.metas.map((item: any) => (
                    <MediaCard key={item.id} item={item} />
                  ))}
                </div>
              </div>
            )}

            {(!loadingMovies && !loadingSeries && (!movies?.metas?.length && !series?.metas?.length)) && (
              <div className="text-center text-gray-500 mt-10">
                <p>No results found for "{debouncedQuery}".</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

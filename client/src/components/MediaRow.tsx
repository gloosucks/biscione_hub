import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MediaCard } from "./MediaCard";
import { Button } from "@/components/ui/button";

interface MediaRowProps {
  title: string;
  items?: any[];
  isLoading?: boolean;
}

export function MediaRow({ title, items = [], isLoading }: MediaRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo = direction === "left" 
        ? scrollLeft - clientWidth * 0.75 
        : scrollLeft + clientWidth * 0.75;
      
      rowRef.current.scrollTo({ left: scrollTo, behavior: "smooth" });
    }
  };

  if (!isLoading && items.length === 0) return null;

  return (
    <div className="mb-12 relative group/row">
      <h2 className="text-xl md:text-2xl font-bold text-white mb-4 px-4 md:px-12 flex items-center gap-2 group cursor-pointer">
        {title}
        <span className="text-sm text-cyan-500 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
          Explore All &gt;
        </span>
      </h2>

      <div className="relative">
        <Button
          variant="ghost"
          size="icon"
          className="absolute left-0 top-0 bottom-0 z-20 h-full w-12 bg-black/50 hover:bg-black/70 rounded-none text-white opacity-0 group-hover/row:opacity-100 transition-opacity hidden md:flex items-center justify-center"
          onClick={() => scroll("left")}
        >
          <ChevronLeft className="w-8 h-8" />
        </Button>

        <div 
          ref={rowRef}
          className="flex gap-4 overflow-x-auto hide-scrollbar px-4 md:px-12 pb-8 pt-4 scroll-smooth"
        >
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex-none w-[140px] md:w-[180px] aspect-[2/3] rounded-md bg-zinc-900 animate-pulse" />
            ))
          ) : (
            items.map((item) => (
              <div key={item.id || item.imdb_id} className="flex-none w-[140px] md:w-[180px]">
                <MediaCard 
                  item={{
                    id: item.id || item.imdb_id || item.imdbId, // Handle both stremio and DB shapes
                    type: item.type,
                    name: item.name || item.title,
                    poster: item.poster
                  }} 
                />
              </div>
            ))
          )}
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="absolute right-0 top-0 bottom-0 z-20 h-full w-12 bg-black/50 hover:bg-black/70 rounded-none text-white opacity-0 group-hover/row:opacity-100 transition-opacity hidden md:flex items-center justify-center"
          onClick={() => scroll("right")}
        >
          <ChevronRight className="w-8 h-8" />
        </Button>
      </div>
    </div>
  );
}

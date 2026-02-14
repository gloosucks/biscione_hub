import { Navbar } from "@/components/Navbar";
import { MediaRow } from "@/components/MediaRow";
import { Button } from "@/components/ui/button";
import { Play, Info } from "lucide-react";
import { useStremioCatalog } from "@/hooks/use-stremio";
import { useWatchlist } from "@/hooks/use-watchlist";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function Home() {
  const { data: trendingMovies, isLoading: loadingMovies } = useStremioCatalog("movie", "top");
  const { data: trendingSeries, isLoading: loadingSeries } = useStremioCatalog("series", "top");
  const { data: watchlist, isLoading: loadingWatchlist } = useWatchlist();

  // Featured Content (using the first trending movie for now)
  const featured = trendingMovies?.metas[0];

  return (
    <div className="min-h-screen bg-[#141414] text-white pb-20">
      <Navbar />

      {/* Hero Section */}
      <div className="relative h-[85vh] w-full mb-8">
        {featured && (
          <>
            <div className="absolute inset-0">
              <img 
                src={featured.background || featured.poster} 
                alt={featured.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-transparent" />
            </div>

            <div className="absolute bottom-[20%] left-0 w-full px-4 md:px-12 z-10">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.8 }}
                className="max-w-2xl"
              >
                {/* Logo or Title */}
                <h1 className="text-4xl md:text-7xl font-bold font-display text-shadow-lg mb-4 leading-tight">
                  {featured.name}
                </h1>
                
                <p className="text-lg md:text-xl text-gray-200 drop-shadow-md mb-8 line-clamp-3">
                  {featured.description || "The newest hit sensation is here. Experience the drama, action, and suspense that everyone is talking about."}
                </p>

                <div className="flex gap-4">
                  <Link href={`/watch/movie/${featured.id}`}>
                    <Button size="lg" className="bg-white text-black hover:bg-white/90 font-bold px-8 h-12 text-lg rounded-md flex items-center gap-2">
                      <Play className="w-6 h-6 fill-black" /> Play
                    </Button>
                  </Link>
                  <Link href={`/title/movie/${featured.id}`}>
                    <Button size="lg" variant="secondary" className="bg-gray-500/40 hover:bg-gray-500/50 text-white font-bold px-8 h-12 text-lg rounded-md flex items-center gap-2 backdrop-blur-sm">
                      <Info className="w-6 h-6" /> More Info
                    </Button>
                  </Link>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </div>

      {/* Content Rows - Negative margin to pull up over hero fade */}
      <div className="relative z-10 -mt-32 space-y-8">
        <MediaRow 
          title="My List" 
          items={watchlist} 
          isLoading={loadingWatchlist} 
        />
        
        <MediaRow 
          title="Trending Movies" 
          items={trendingMovies?.metas} 
          isLoading={loadingMovies} 
        />
        
        <MediaRow 
          title="Popular Series" 
          items={trendingSeries?.metas} 
          isLoading={loadingSeries} 
        />
      </div>
    </div>
  );
}

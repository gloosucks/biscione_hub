import { useRoute, Link } from "wouter";
import { useStremioMeta } from "@/hooks/use-stremio";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Play, Plus, Check, Star, Calendar, Clock } from "lucide-react";
import { useAddToWatchlist, useRemoveFromWatchlist, useWatchlist } from "@/hooks/use-watchlist";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";

export default function Details() {
  const [, params] = useRoute("/title/:type/:id");
  const type = params?.type || "movie";
  const id = params?.id || "";

  const { data, isLoading } = useStremioMeta(type, id);
  const { data: watchlist } = useWatchlist();
  const { user } = useAuth();
  
  const addToWatchlist = useAddToWatchlist();
  const removeFromWatchlist = useRemoveFromWatchlist();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const meta = data?.meta;
  if (!meta) return <div>Not Found</div>;

  const inWatchlist = watchlist?.find(w => w.imdbId === id);

  const handleWatchlist = () => {
    if (!user) return;
    if (inWatchlist) {
      removeFromWatchlist.mutate(inWatchlist.id);
    } else {
      addToWatchlist.mutate({
        userId: user.id,
        type,
        imdbId: id,
        title: meta.name,
        poster: meta.poster,
        tmdbId: null,
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#141414] text-white">
      <Navbar />

      {/* Backdrop */}
      <div className="relative h-[60vh] md:h-[80vh] w-full">
        <div className="absolute inset-0">
          <img 
            src={meta.background || meta.poster} 
            alt={meta.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/20 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent" />
        </div>

        <div className="absolute bottom-0 left-0 w-full px-4 md:px-12 py-12">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl"
          >
            <div className="flex items-center gap-4 text-sm font-semibold text-gray-300 mb-4">
               {meta.releaseInfo && <span>{meta.releaseInfo.substring(0, 4)}</span>}
               {meta.imdbRating && (
                 <span className="flex items-center gap-1 text-green-500">
                   <Star className="w-4 h-4 fill-current" /> {meta.imdbRating}
                 </span>
               )}
               <span className="border border-gray-500 px-2 rounded text-xs">HD</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold font-display mb-6">{meta.name}</h1>
            
            <div className="flex gap-4 mb-8">
              <Link href={`/watch/${type}/${id}`}>
                <Button size="lg" className="bg-white text-black hover:bg-white/90 font-bold px-8 h-12 text-lg rounded-md flex items-center gap-2">
                  <Play className="w-6 h-6 fill-black" /> Play
                </Button>
              </Link>
              
              <Button 
                size="lg" 
                variant="secondary" 
                className="bg-zinc-800 hover:bg-zinc-700 text-white font-bold h-12 w-12 rounded-full p-0 flex items-center justify-center border-2 border-gray-600 hover:border-white transition-colors"
                onClick={handleWatchlist}
              >
                {inWatchlist ? <Check className="w-6 h-6" /> : <Plus className="w-6 h-6" />}
              </Button>
            </div>

            <div className="grid md:grid-cols-[2fr_1fr] gap-12">
              <div>
                <p className="text-lg text-gray-300 leading-relaxed mb-6">{meta.description}</p>
              </div>
              <div className="text-sm text-gray-400 space-y-2">
                <div>
                  <span className="text-gray-500">Cast:</span> {meta.cast?.join(", ") || "N/A"}
                </div>
                <div>
                  <span className="text-gray-500">Director:</span> {meta.director?.join(", ") || "N/A"}
                </div>
                <div>
                  <span className="text-gray-500">Genres:</span> {meta.genres?.join(", ") || "N/A"}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Episodes for Series */}
      {type === "series" && meta.videos && (
        <div className="px-4 md:px-12 py-8 max-w-7xl">
          <h2 className="text-2xl font-bold mb-6">Episodes</h2>
          <div className="space-y-4">
            {meta.videos.map((video: any) => (
              <div key={video.id} className="group flex items-center gap-4 p-4 rounded-lg hover:bg-zinc-900 transition-colors border-b border-zinc-800 last:border-0 cursor-pointer">
                <div className="text-2xl font-bold text-gray-500 w-8">{video.episode}</div>
                <div className="relative w-40 aspect-video bg-zinc-800 rounded overflow-hidden flex-shrink-0">
                   {video.thumbnail ? (
                     <img src={video.thumbnail} className="w-full h-full object-cover" />
                   ) : (
                     <div className="w-full h-full flex items-center justify-center text-zinc-600">No Image</div>
                   )}
                   <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                     <Play className="w-8 h-8 text-white fill-white" />
                   </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-1">
                    <h3 className="text-lg font-bold truncate pr-4 text-gray-200 group-hover:text-white transition-colors">
                      {video.title || `Episode ${video.episode}`}
                    </h3>
                    <span className="text-sm text-gray-500">{new Date(video.released).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-gray-400 line-clamp-2">{video.overview || "No description available."}</p>
                </div>
                <Link href={`/watch/series/${id}?video=${video.id}`}>
                  <Button variant="ghost" className="opacity-0 group-hover:opacity-100 transition-opacity">
                    Play
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

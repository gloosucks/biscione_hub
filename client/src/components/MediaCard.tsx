import { useState } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Plus, Check, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWatchlist, useAddToWatchlist, useRemoveFromWatchlist } from "@/hooks/use-watchlist";
import { useAuth } from "@/hooks/use-auth";
import type { StremioMeta } from "@shared/schema";

interface MediaCardProps {
  item: {
    id: string;
    type: string;
    name: string;
    poster: string;
  };
  featured?: boolean;
}

export function MediaCard({ item, featured }: MediaCardProps) {
  const { user } = useAuth();
  const { data: watchlist } = useWatchlist();
  const addToWatchlist = useAddToWatchlist();
  const removeFromWatchlist = useRemoveFromWatchlist();

  const inWatchlist = watchlist?.find((w) => w.imdbId === item.id);

  const handleToggleWatchlist = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) return;
    
    if (inWatchlist) {
      removeFromWatchlist.mutate(inWatchlist.id);
    } else {
      addToWatchlist.mutate({
        userId: user.id,
        type: item.type,
        imdbId: item.id,
        title: item.name,
        poster: item.poster,
        tmdbId: null,
      });
    }
  };

  return (
    <Link href={`/title/${item.type}/${item.id}`}>
      <motion.div 
        className="relative group cursor-pointer"
        whileHover={{ scale: 1.05, zIndex: 10 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <div className="aspect-[2/3] rounded-md overflow-hidden bg-zinc-900 relative shadow-lg shadow-black/50">
          <img 
            src={item.poster} 
            alt={item.name} 
            loading="lazy"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "https://placehold.co/300x450/1a1a1a/666666?text=No+Poster";
            }}
          />
          
          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
            <h3 className="text-white font-bold text-sm mb-3 line-clamp-2">{item.name}</h3>
            
            <div className="flex items-center gap-2">
              <Link href={`/watch/${item.type}/${item.id}`}>
                <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center hover:bg-gray-200 transition-colors">
                  <Play className="w-4 h-4 text-black fill-black ml-0.5" />
                </div>
              </Link>
              
              <button 
                onClick={handleToggleWatchlist}
                className="w-8 h-8 rounded-full border-2 border-gray-400 flex items-center justify-center hover:border-white hover:bg-white/10 transition-colors"
              >
                {inWatchlist ? <Check className="w-4 h-4 text-white" /> : <Plus className="w-4 h-4 text-white" />}
              </button>
              
              <div className="w-8 h-8 rounded-full border-2 border-gray-400 flex items-center justify-center hover:border-white hover:bg-white/10 transition-colors ml-auto">
                <Info className="w-4 h-4 text-white" />
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

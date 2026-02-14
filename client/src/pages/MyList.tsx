import { Navbar } from "@/components/Navbar";
import { useWatchlist } from "@/hooks/use-watchlist";
import { MediaCard } from "@/components/MediaCard";

export default function MyList() {
  const { data: watchlist, isLoading } = useWatchlist();

  return (
    <div className="min-h-screen bg-[#141414] text-white">
      <Navbar />
      
      <div className="pt-32 px-4 md:px-12 pb-20">
        <h1 className="text-3xl font-bold mb-8">My List</h1>

        {isLoading ? (
           <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
             {Array.from({ length: 12 }).map((_, i) => (
               <div key={i} className="aspect-[2/3] bg-zinc-900 rounded-md animate-pulse" />
             ))}
           </div>
        ) : !watchlist || watchlist.length === 0 ? (
           <div className="text-center py-20 text-gray-500">
             <p className="text-xl">Your list is empty.</p>
             <p className="mt-2 text-sm">Add movies and shows to keep track of what you want to watch.</p>
           </div>
        ) : (
           <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
             {watchlist.map((item) => (
               <MediaCard 
                 key={item.id}
                 item={{
                   id: item.imdbId,
                   type: item.type,
                   name: item.title,
                   poster: item.poster || ""
                 }}
               />
             ))}
           </div>
        )}
      </div>
    </div>
  );
}

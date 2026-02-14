import { useRoute, useLocation } from "wouter";
import { useStremioStreams, useStremioMeta } from "@/hooks/use-stremio";
import { ArrowLeft, Play, Wifi, Download, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import ReactPlayer from "react-player";
import { useState } from "react";
import { cn } from "@/lib/utils";

export default function Watch() {
  const [, params] = useRoute("/watch/:type/:id");
  const [, setLocation] = useLocation();
  const type = params?.type || "movie";
  const id = params?.id || "";
  
  // For series, we might have query param for video id, but let's simplify for MVP
  // Ideally parse search params here
  
  const { data: streamsData, isLoading: loadingStreams } = useStremioStreams(type, id);
  const { data: metaData } = useStremioMeta(type, id);
  
  const [activeStream, setActiveStream] = useState<any>(null);

  const meta = metaData?.meta;
  const streams = streamsData?.streams || [];

  const handleStreamSelect = (stream: any) => {
    setActiveStream(stream);
  };

  const goBack = () => {
    if (activeStream) {
      setActiveStream(null);
    } else {
      setLocation(`/title/${type}/${id}`);
    }
  };

  return (
    <div className="h-screen w-full bg-black flex flex-col overflow-hidden">
      {/* Header */}
      <div className="h-16 flex items-center px-6 bg-black/80 z-20 border-b border-white/10 shrink-0">
        <Button variant="ghost" className="text-white hover:text-primary gap-2" onClick={goBack}>
          <ArrowLeft className="w-5 h-5" /> Back
        </Button>
        <span className="ml-4 font-bold text-lg text-gray-300">
          {meta?.name ? `Watching: ${meta.name}` : "Loading..."}
        </span>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 relative flex">
        {activeStream ? (
          // PLAYER VIEW
          <div className="w-full h-full bg-black flex items-center justify-center relative group">
            {activeStream.url ? (
               <ReactPlayer 
                 url={activeStream.url} 
                 controls 
                 width="100%" 
                 height="100%" 
                 playing
                 config={{
                   file: {
                     attributes: {
                       crossOrigin: "anonymous" // Often needed for subtitles
                     }
                   }
                 }}
               />
            ) : (
              // Non-HTTP stream (e.g. Torrent InfoHash)
              <div className="text-center p-8 max-w-2xl border border-white/10 rounded-xl bg-zinc-900/50 backdrop-blur-md">
                <AlertTriangle className="w-16 h-16 text-yellow-500 mx-auto mb-6" />
                <h2 className="text-2xl font-bold mb-4">Browser Playback Not Supported</h2>
                <p className="text-gray-400 mb-6">
                  This stream is a magnet/torrent link (`{activeStream.infoHash?.substring(0,8)}...`). 
                  Browsers cannot play these directly without a backend bridge or WebRTC support.
                </p>
                <div className="flex flex-col gap-3">
                  <Button className="w-full bg-primary hover:bg-primary/90">
                    <Download className="w-4 h-4 mr-2" /> Open Magnet Link
                  </Button>
                  <p className="text-xs text-gray-500 mt-2">
                    Tip: Try selecting a stream marked as [HTTP] or [HTTPS] if available.
                  </p>
                </div>
              </div>
            )}
          </div>
        ) : (
          // STREAM SELECTION VIEW
          <div className="w-full h-full flex flex-col md:flex-row">
            {/* Poster / Info Side */}
            <div className="hidden md:flex w-1/3 h-full relative">
               <div className="absolute inset-0">
                 <img src={meta?.poster} className="w-full h-full object-cover opacity-40 blur-sm" />
                 <div className="absolute inset-0 bg-black/60" />
               </div>
               <div className="relative z-10 p-12 flex flex-col justify-center">
                 <img src={meta?.poster} className="w-64 rounded-lg shadow-2xl mb-6 mx-auto" />
                 <h2 className="text-3xl font-bold text-center mb-2">{meta?.name}</h2>
                 <p className="text-gray-400 text-center line-clamp-4">{meta?.description}</p>
               </div>
            </div>

            {/* Stream List Side */}
            <div className="flex-1 h-full bg-[#141414] p-6 md:p-12 flex flex-col">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                Select Source <span className="text-sm font-normal text-gray-500 bg-zinc-900 px-2 py-1 rounded">
                  {streams.length} available
                </span>
              </h2>

              {loadingStreams ? (
                <div className="space-y-4">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="h-16 w-full bg-zinc-900 rounded animate-pulse" />
                  ))}
                </div>
              ) : (
                <ScrollArea className="flex-1 pr-4">
                  <div className="space-y-3 pb-8">
                    {streams.map((stream: any, i: number) => (
                      <div 
                        key={i}
                        onClick={() => handleStreamSelect(stream)}
                        className="group flex items-center justify-between p-4 bg-zinc-900/50 border border-white/5 hover:bg-zinc-800 hover:border-primary/50 transition-all rounded-lg cursor-pointer"
                      >
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs",
                            stream.url ? "bg-green-500/20 text-green-500" : "bg-blue-500/20 text-blue-500"
                          )}>
                             {stream.url ? "HTTP" : "P2P"}
                          </div>
                          <div>
                            <div className="font-medium text-white group-hover:text-primary transition-colors">
                              {stream.title || stream.name || `Stream ${i + 1}`}
                            </div>
                            <div className="text-xs text-gray-500 flex gap-2 mt-1">
                              {stream.fileIdx !== undefined && <span>File Idx: {stream.fileIdx}</span>}
                              {stream.behaviorHints?.bingeGroup && <span>{stream.behaviorHints.bingeGroup}</span>}
                            </div>
                          </div>
                        </div>
                        <Play className="w-5 h-5 text-gray-600 group-hover:text-white transition-colors" />
                      </div>
                    ))}
                    
                    {streams.length === 0 && (
                      <div className="text-center py-20 text-gray-500">
                        <Wifi className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        No streams found. Try installing more addons.
                      </div>
                    )}
                  </div>
                </ScrollArea>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

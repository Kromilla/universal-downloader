"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Download, Loader2, PlayCircle, Music, AlertCircle, Sparkles } from "lucide-react";
import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4001";

interface Format {
  format_id: string;
  ext: string;
  resolution: string;
  filesize: number;
  has_video: boolean;
  has_audio: boolean;
  vcodec: string;
}

interface MediaInfo {
  title: string;
  thumbnail: string;
  duration: number;
  extractor: string;
  formats: Format[];
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mediaInfo, setMediaInfo] = useState<MediaInfo | null>(null);

  const fetchInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError("");
    setMediaInfo(null);

    try {
      const res = await axios.get(`${API_URL}/api/info`, {
        params: { url }
      });
      setMediaInfo(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || "Error fetching video info. Check the URL and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (format_id?: string) => {
    let downloadUrl = `${API_URL}/api/download?url=${encodeURIComponent(url)}`;
    if (format_id) {
      downloadUrl += `&format=${format_id}`;
    }
    // Abrir en nueva pestaña o redireccionar
    window.location.href = downloadUrl;
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-fuchsia-500/30 flex flex-col items-center pt-16 md:pt-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden font-sans">
      {/* Background Gradients Mágicos */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-cyan-600/20 blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-fuchsia-600/20 blur-[140px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-4xl z-10 flex flex-col items-center"
      >
        <div className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md text-sm font-semibold text-fuchsia-300 shadow-[0_0_15px_rgba(217,70,239,0.2)]">
          <Sparkles className="w-4 h-4 text-fuchsia-400" />
          Kromibot Edition Downloader
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter text-center bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500 mb-6 drop-shadow-sm">
          Download Any Media <br className="hidden md:block" /> Without Limits.
        </h1>
        <p className="text-lg md:text-xl text-neutral-400 text-center mb-12 max-w-2xl leading-relaxed">
          The ultimate premium tool to fetch videos, audio, and reels from YouTube, TikTok, Instagram, Twitter, and more in seconds.
        </p>

        {/* Formulario de Búsqueda Estilo Premium */}
        <form onSubmit={fetchInfo} className="w-full relative group max-w-3xl">
          <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-fuchsia-500 rounded-2xl blur-lg opacity-30 group-hover:opacity-60 transition duration-500" />
          <div className="relative flex items-center bg-[#111] border border-white/10 backdrop-blur-2xl rounded-2xl overflow-hidden p-2 shadow-2xl">
            <div className="pl-4 pr-2 text-neutral-500">
              <Search className="w-6 h-6" />
            </div>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste your video link right here..."
              className="w-full bg-transparent border-none outline-none text-white px-2 py-4 text-lg md:text-xl placeholder:text-neutral-600 focus:ring-0"
              required
            />
            <button
              type="submit"
              disabled={loading || !url}
              className="bg-white text-black px-6 py-4 rounded-xl font-bold hover:bg-neutral-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:shadow-[0_0_25px_rgba(255,255,255,0.5)] hover:scale-[1.02] active:scale-95"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Fetch Media"}
            </button>
          </div>
        </form>

        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="mt-8 w-full max-w-3xl p-5 bg-red-500/10 border border-red-500/20 backdrop-blur-md rounded-2xl flex items-start gap-4 text-red-400 shadow-[0_0_30px_rgba(239,68,68,0.15)]"
            >
              <AlertCircle className="w-6 h-6 shrink-0 mt-0.5 text-red-500" />
              <div className="flex flex-col">
                <h3 className="font-bold text-red-300 text-lg">Error processing link</h3>
                <p className="text-red-400/80 mt-1">{error}</p>
              </div>
            </motion.div>
          )}

          {loading && !error && (
             <motion.div 
               key="loader"
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               className="mt-16 flex flex-col items-center justify-center gap-4 text-neutral-400"
             >
                <div className="relative flex items-center justify-center w-16 h-16">
                   <div className="absolute inset-0 rounded-full border-t-2 border-cyan-400 animate-spin"></div>
                   <div className="absolute inset-2 rounded-full border-r-2 border-fuchsia-400 animate-[spin_1.5s_reverse_infinite]"></div>
                   <Sparkles className="w-4 h-4 text-white animate-pulse" />
                </div>
                <p className="animate-pulse font-medium">Bypassing firewalls & fetching magic...</p>
             </motion.div>
          )}

          {mediaInfo && !loading && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-12 w-full max-w-4xl bg-white/[0.02] border border-white/10 backdrop-blur-xl rounded-[2rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] group relative"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-fuchsia-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
              
              <div className="flex flex-col md:flex-row">
                {/* Image Section */}
                <div className="w-full md:w-[45%] relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent z-10" />
                  <motion.img
                    initial={{ scale: 1.1 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 1.5 }}
                    src={mediaInfo.thumbnail}
                    alt={mediaInfo.title}
                    className="w-full h-full object-cover aspect-video md:aspect-auto group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute top-4 left-4 z-20">
                    <span className="px-3 py-1.5 bg-black/60 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-widest border border-white/10 text-cyan-300">
                      {mediaInfo.extractor}
                    </span>
                  </div>
                </div>

                {/* Content Section */}
                <div className="w-full md:w-[55%] p-8 flex flex-col relative z-20">
                  <h3 className="text-2xl font-bold line-clamp-2 mb-3 text-white/90 leading-tight" title={mediaInfo.title}>
                    {mediaInfo.title}
                  </h3>
                  
                  <div className="inline-flex items-center gap-2 text-sm font-medium text-neutral-400 mb-8 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5 w-fit">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    {Math.floor(mediaInfo.duration / 60)}:{String(mediaInfo.duration % 60).padStart(2, '0')} duration
                  </div>

                  <div className="mt-auto space-y-5">
                    <div className="flex items-center gap-2">
                      <div className="h-[1px] flex-1 bg-white/10" />
                      <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-[0.2em]">Select Format</h4>
                      <div className="h-[1px] flex-1 bg-white/10" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <button
                        onClick={() => handleDownload()}
                        className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-b from-white/10 to-white/5 hover:from-cyan-500/20 hover:to-cyan-600/10 border border-white/10 hover:border-cyan-500/50 transition-all duration-300 group/btn shadow-lg"
                      >
                        <div className="flex items-center gap-4">
                          <div className="p-2 rounded-full bg-cyan-500/20 text-cyan-400 group-hover/btn:bg-cyan-500 group-hover/btn:text-white transition-colors">
                            <PlayCircle className="w-5 h-5" />
                          </div>
                          <div className="flex flex-col items-start">
                            <span className="font-bold text-sm text-white/90">Best Video</span>
                            <span className="text-xs text-neutral-500 group-hover/btn:text-cyan-200/70 transition-colors">MP4 (HD)</span>
                          </div>
                        </div>
                        <Download className="w-5 h-5 text-neutral-500 group-hover/btn:text-cyan-400 transition-colors" />
                      </button>

                      <button
                        onClick={() => handleDownload('bestaudio')}
                        className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-b from-white/10 to-white/5 hover:from-fuchsia-500/20 hover:to-fuchsia-600/10 border border-white/10 hover:border-fuchsia-500/50 transition-all duration-300 group/btn shadow-lg"
                      >
                        <div className="flex items-center gap-4">
                          <div className="p-2 rounded-full bg-fuchsia-500/20 text-fuchsia-400 group-hover/btn:bg-fuchsia-500 group-hover/btn:text-white transition-colors">
                            <Music className="w-5 h-5" />
                          </div>
                          <div className="flex flex-col items-start">
                            <span className="font-bold text-sm text-white/90">Audio Only</span>
                            <span className="text-xs text-neutral-500 group-hover/btn:text-fuchsia-200/70 transition-colors">HQ MP3</span>
                          </div>
                        </div>
                        <Download className="w-5 h-5 text-neutral-500 group-hover/btn:text-fuchsia-400 transition-colors" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

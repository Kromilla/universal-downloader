"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import { Search, Download, Loader2, Music, AlertCircle, Sparkles, ChevronDown, MonitorPlay } from "lucide-react";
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

// Componente para Efecto 3D Hover
function TiltCard({ children }: { children: React.ReactNode }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useTransform(y, [-100, 100], [5, -5]);
  const rotateY = useTransform(x, [-100, 100], [-5, 5]);

  function handleMouse(event: React.MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    x.set(event.clientX - rect.left - rect.width / 2);
    y.set(event.clientY - rect.top - rect.height / 2);
  }

  return (
    <motion.div
      style={{ rotateX, rotateY, perspective: 1000 }}
      onMouseMove={handleMouse}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      className="w-full max-w-4xl"
    >
      {children}
    </motion.div>
  );
}

// Componente de Partículas Flotantes
interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  baseOpacity: number;
  driftX: number;
}

function FloatingParticles() {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const newParticles = Array.from({ length: 20 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 1,
      duration: Math.random() * 10 + 10,
      baseOpacity: 0.1 + Math.random() * 0.3,
      driftX: Math.random() * 10 - 5,
    }));
    // Generado solo en el cliente (tras montar) para evitar un mismatch de
    // hidratación entre el render de servidor y el del navegador.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setParticles(newParticles);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-white"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            opacity: p.baseOpacity,
            boxShadow: `0 0 ${p.size * 2}px rgba(255,255,255,0.5)`,
          }}
          animate={{
            y: [`${p.y}%`, `${p.y - 20}%`, `${p.y}%`],
            x: [`${p.x}%`, `${p.x + p.driftX}%`, `${p.x}%`],
            opacity: [0.1, 0.4, 0.1],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mediaInfo, setMediaInfo] = useState<MediaInfo | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const fetchInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError("");
    setMediaInfo(null);
    setShowAdvanced(false);

    try {
      const res = await axios.get(`${API_URL}/api/info`, {
        params: { url }
      });
      setMediaInfo(res.data);
    } catch (err) {
      const message = axios.isAxiosError(err) ? err.response?.data?.error : undefined;
      setError(message || "Error fetching video info. Check the URL and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (format_id?: string) => {
    let downloadUrl = `${API_URL}/api/download?url=${encodeURIComponent(url)}`;
    if (format_id) {
      downloadUrl += `&format=${format_id}`;
    }
    window.location.href = downloadUrl;
  };

  // Filtrar algunos formatos premium
  const videoFormats = mediaInfo?.formats.filter(f => f.has_video).slice(0, 4) || [];

  return (
    <div className="min-h-screen bg-[#030303] text-white selection:bg-fuchsia-500/30 flex flex-col items-center pt-16 md:pt-24 px-4 sm:px-6 lg:px-8 relative font-sans overflow-y-auto">
      <FloatingParticles />
      
      {/* Dynamic Ambient Background Gradients */}
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          rotate: [0, 90, 0] 
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="fixed top-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full bg-cyan-600/10 blur-[120px] pointer-events-none z-0" 
      />
      <motion.div 
        animate={{ 
          scale: [1, 1.3, 1],
          rotate: [0, -90, 0] 
        }}
        transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
        className="fixed bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] rounded-full bg-fuchsia-600/10 blur-[120px] pointer-events-none z-0" 
      />

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-4xl z-10 flex flex-col items-center"
      >
        <motion.div 
          whileHover={{ scale: 1.05 }}
          className="mb-8 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111] border border-white/10 backdrop-blur-xl text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-400 shadow-[0_0_30px_rgba(217,70,239,0.15)] cursor-default"
        >
          <Sparkles className="w-4 h-4 text-fuchsia-400" />
          KROMIBOT STUDIO EDITION
        </motion.div>

        <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-center mb-6 leading-[1.1] relative">
          <span className="absolute -inset-2 bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500 blur-2xl opacity-20" />
          <span className="relative bg-clip-text text-transparent bg-gradient-to-br from-white via-white to-neutral-500 drop-shadow-sm">
            Fetch Media.<br />No Limits.
          </span>
        </h1>
        <p className="text-lg md:text-xl text-neutral-400 text-center mb-14 max-w-2xl font-medium leading-relaxed">
          The ultimate engine to extract flawless video and audio from YouTube, TikTok, Instagram, Twitter, and the entire web.
        </p>

        {/* Búsqueda Animada con Borde Rotativo */}
        <form onSubmit={fetchInfo} className="w-full relative group max-w-3xl z-20">
          {/* Animated Neon Border */}
          <div className="absolute -inset-[2px] bg-gradient-to-r from-cyan-500 via-fuchsia-500 to-cyan-500 rounded-[1.3rem] opacity-40 group-hover:opacity-100 transition duration-500 animate-[spin_4s_linear_infinite]" style={{ backgroundSize: '200% auto' }} />
          
          <div className="relative flex items-center bg-[#0a0a0a] rounded-2xl overflow-hidden p-2">
            <div className="pl-5 pr-3 text-cyan-400">
              <Search className="w-6 h-6" />
            </div>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste any link right here..."
              className="w-full bg-transparent border-none outline-none text-white px-2 py-4 text-lg md:text-xl placeholder:text-neutral-600 focus:ring-0"
              required
            />
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              type="submit"
              disabled={loading || !url}
              className="bg-white text-black px-8 py-4 rounded-[12px] font-black tracking-wide uppercase text-sm hover:bg-neutral-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Extract"}
            </motion.button>
          </div>
        </form>

        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              className="mt-10 w-full max-w-3xl p-5 bg-red-950/40 border border-red-500/30 backdrop-blur-xl rounded-2xl flex items-start gap-4 shadow-[0_10px_40px_rgba(239,68,68,0.2)]"
            >
              <div className="p-2 bg-red-500/10 rounded-full">
                <AlertCircle className="w-6 h-6 text-red-500" />
              </div>
              <div className="flex flex-col pt-1">
                <h3 className="font-bold text-red-200 text-lg">Extraction Failed</h3>
                <p className="text-red-300/80 mt-1">{error}</p>
              </div>
            </motion.div>
          )}

          {loading && !error && (
             <motion.div 
               key="loader"
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -20 }}
               className="mt-20 flex flex-col items-center justify-center gap-6"
             >
                <div className="relative flex items-center justify-center w-24 h-24">
                   <div className="absolute inset-0 rounded-full border-t-2 border-l-2 border-cyan-400/80 animate-[spin_2s_linear_infinite]" />
                   <div className="absolute inset-2 rounded-full border-b-2 border-r-2 border-fuchsia-400/80 animate-[spin_1.5s_reverse_infinite]" />
                   <div className="absolute inset-4 rounded-full bg-gradient-to-br from-cyan-500/20 to-fuchsia-500/20 blur-md animate-pulse" />
                   <Sparkles className="w-6 h-6 text-white animate-pulse relative z-10" />
                </div>
                <div className="flex flex-col items-center gap-1">
                  <p className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-fuchsia-300 font-bold text-lg animate-pulse tracking-wide">
                    ANALYZING MEDIA SOURCE
                  </p>
                  <p className="text-neutral-500 text-sm font-medium">Bypassing restrictions and locating raw streams...</p>
                </div>
             </motion.div>
          )}

          {mediaInfo && !loading && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 100, damping: 20 }}
              className="mt-16 w-full"
            >
              <TiltCard>
                <div className="w-full bg-[#0a0a0a]/80 border border-white/10 backdrop-blur-2xl rounded-[2.5rem] overflow-hidden shadow-[0_30px_80px_rgba(0,0,0,0.6)] group relative z-20">
                  {/* Inner Glow */}
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-fuchsia-500/5 opacity-50 pointer-events-none" />
                  
                  <div className="flex flex-col md:flex-row p-3 gap-3">
                    {/* Image Section */}
                    <div className="w-full md:w-[45%] relative overflow-hidden rounded-[2rem]">
                      <div className="absolute inset-0 bg-gradient-to-t from-[#000] via-transparent to-transparent z-10 opacity-80" />
                      <motion.img
                        initial={{ scale: 1.2 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        src={mediaInfo.thumbnail}
                        alt={mediaInfo.title}
                        className="w-full h-full object-cover aspect-video md:aspect-square group-hover:scale-105 transition-transform duration-1000 ease-out"
                      />
                      <div className="absolute top-5 left-5 z-20 flex gap-2">
                        <span className="px-4 py-1.5 bg-black/60 backdrop-blur-md rounded-xl text-[10px] font-black uppercase tracking-[0.2em] border border-white/10 text-white shadow-xl flex items-center gap-1.5">
                          <MonitorPlay className="w-3.5 h-3.5 text-cyan-400" />
                          {mediaInfo.extractor}
                        </span>
                      </div>
                      <div className="absolute bottom-5 left-5 z-20">
                        <div className="inline-flex items-center gap-2 text-xs font-bold text-white bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10">
                          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                          {Math.floor(mediaInfo.duration / 60)}:{String(mediaInfo.duration % 60).padStart(2, '0')}
                        </div>
                      </div>
                    </div>

                    {/* Content Section */}
                    <div className="w-full md:w-[55%] p-6 md:p-8 flex flex-col relative z-20 bg-white/[0.02] rounded-[2rem] border border-white/[0.02]">
                      <h3 className="text-3xl font-black line-clamp-2 mb-2 text-white leading-tight" title={mediaInfo.title}>
                        {mediaInfo.title}
                      </h3>
                      <p className="text-neutral-500 text-sm font-medium mb-8">Ready to download in high quality without watermarks.</p>
                      
                      <div className="mt-auto space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <motion.button
                            whileHover={{ y: -4 }}
                            whileTap={{ scale: 0.96 }}
                            onClick={() => handleDownload()}
                            className="relative flex flex-col items-center justify-center p-6 rounded-[1.5rem] bg-gradient-to-br from-cyan-500/10 to-transparent border border-cyan-500/30 hover:border-cyan-400 transition-all duration-300 group/btn shadow-[0_10px_30px_rgba(6,182,212,0.1)] hover:shadow-[0_10px_40px_rgba(6,182,212,0.2)] overflow-hidden"
                          >
                            <div className="absolute inset-0 bg-gradient-to-t from-cyan-500/20 to-transparent opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                            <div className="p-3 rounded-full bg-cyan-500/20 text-cyan-400 mb-3 group-hover/btn:scale-110 transition-transform">
                              <Download className="w-6 h-6" />
                            </div>
                            <span className="font-black text-white">Video HD</span>
                            <span className="text-xs text-cyan-200 mt-1 font-medium">Best Quality MP4</span>
                          </motion.button>

                          <motion.button
                            whileHover={{ y: -4 }}
                            whileTap={{ scale: 0.96 }}
                            onClick={() => handleDownload('bestaudio')}
                            className="relative flex flex-col items-center justify-center p-6 rounded-[1.5rem] bg-gradient-to-br from-fuchsia-500/10 to-transparent border border-fuchsia-500/30 hover:border-fuchsia-400 transition-all duration-300 group/btn shadow-[0_10px_30px_rgba(217,70,239,0.1)] hover:shadow-[0_10px_40px_rgba(217,70,239,0.2)] overflow-hidden"
                          >
                            <div className="absolute inset-0 bg-gradient-to-t from-fuchsia-500/20 to-transparent opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                            <div className="p-3 rounded-full bg-fuchsia-500/20 text-fuchsia-400 mb-3 group-hover/btn:scale-110 transition-transform">
                              <Music className="w-6 h-6" />
                            </div>
                            <span className="font-black text-white">Audio HQ</span>
                            <span className="text-xs text-fuchsia-200 mt-1 font-medium">Original MP3</span>
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Advanced Options Accordion */}
                  <div className="border-t border-white/5 bg-[#050505]">
                    <button 
                      onClick={() => setShowAdvanced(!showAdvanced)}
                      className="w-full flex items-center justify-center gap-2 py-4 text-xs font-bold uppercase tracking-widest text-neutral-500 hover:text-white transition-colors"
                    >
                      Advanced Formats
                      <motion.div animate={{ rotate: showAdvanced ? 180 : 0 }}>
                        <ChevronDown className="w-4 h-4" />
                      </motion.div>
                    </button>
                    
                    <AnimatePresence>
                      {showAdvanced && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="p-6 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white/[0.02]">
                            {videoFormats.map((format, idx) => (
                              <button
                                key={idx}
                                onClick={() => handleDownload(format.format_id)}
                                className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 flex flex-col items-center justify-center gap-1 transition-colors"
                              >
                                <span className="font-bold text-sm text-white/90">{format.resolution}</span>
                                <span className="text-[10px] text-neutral-500 uppercase">{format.ext}</span>
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </TiltCard>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      <p className="mt-16 max-w-2xl text-center text-xs text-neutral-600 px-4 z-10">
        Esta herramienta es para uso personal. Respeta los derechos de autor y los términos de servicio
        de cada plataforma; descarga únicamente contenido que tengas permitido descargar.
      </p>
      <div className="h-24 w-full" />
    </div>
  );
}

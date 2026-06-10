"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Download, Loader2, PlayCircle, Music, AlertCircle } from "lucide-react";
import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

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
    window.location.href = downloadUrl;
  };

  const formatBytes = (bytes: number) => {
    if (!bytes) return "Unknown size";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white selection:bg-indigo-500/30 flex flex-col items-center pt-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-600/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-violet-600/20 blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-3xl z-10 flex flex-col items-center"
      >
        <div className="mb-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-indigo-300">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
          </span>
          Universal Downloader
        </div>

        <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-center bg-clip-text text-transparent bg-gradient-to-br from-white to-white/50 mb-6">
          Download Any Media <br className="hidden md:block" /> From Anywhere.
        </h1>
        <p className="text-lg text-neutral-400 text-center mb-10 max-w-xl">
          Paste a link from YouTube, TikTok, Instagram, Twitter or Facebook to download video or audio instantly.
        </p>

        <form onSubmit={fetchInfo} className="w-full relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-violet-500 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-500" />
          <div className="relative flex items-center bg-neutral-900/80 border border-white/10 backdrop-blur-xl rounded-2xl overflow-hidden p-2 shadow-2xl transition-all focus-within:border-indigo-500/50">
            <div className="pl-4 text-neutral-400">
              <Search className="w-6 h-6" />
            </div>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste your link here..."
              className="w-full bg-transparent border-none outline-none text-white px-4 py-4 text-lg placeholder:text-neutral-600"
              required
            />
            <button
              type="submit"
              disabled={loading || !url}
              className="bg-white text-black px-6 py-3 rounded-xl font-semibold hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Fetch"}
            </button>
          </div>
        </form>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-6 w-full p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-400"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <p>{error}</p>
            </motion.div>
          )}

          {mediaInfo && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-10 w-full bg-neutral-900/50 border border-white/10 backdrop-blur-md rounded-3xl overflow-hidden"
            >
              <div className="flex flex-col md:flex-row">
                <div className="w-full md:w-2/5 relative">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={mediaInfo.thumbnail}
                    alt={mediaInfo.title}
                    className="w-full h-full object-cover aspect-video md:aspect-auto"
                  />
                  <div className="absolute bottom-4 left-4 z-20">
                    <span className="px-2 py-1 bg-black/60 backdrop-blur-md rounded-md text-xs font-mono border border-white/10">
                      {mediaInfo.extractor}
                    </span>
                  </div>
                </div>

                <div className="w-full md:w-3/5 p-6 flex flex-col">
                  <h3 className="text-xl font-bold line-clamp-2 mb-2" title={mediaInfo.title}>
                    {mediaInfo.title}
                  </h3>
                  <div className="text-sm text-neutral-400 mb-6">
                    Duration: {Math.floor(mediaInfo.duration / 60)}:{String(mediaInfo.duration % 60).padStart(2, '0')}
                  </div>

                  <div className="mt-auto space-y-4">
                    <h4 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider">Download Options</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        onClick={() => handleDownload()}
                        className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-indigo-500/30 transition-all group"
                      >
                        <div className="flex items-center gap-3">
                          <PlayCircle className="w-5 h-5 text-indigo-400" />
                          <div className="flex flex-col items-start">
                            <span className="font-medium text-sm">Best Video</span>
                            <span className="text-xs text-neutral-500">Auto (MP4)</span>
                          </div>
                        </div>
                        <Download className="w-4 h-4 text-neutral-500 group-hover:text-white transition-colors" />
                      </button>

                      <button
                        onClick={() => handleDownload('bestaudio')}
                        className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-violet-500/30 transition-all group"
                      >
                        <div className="flex items-center gap-3">
                          <Music className="w-5 h-5 text-violet-400" />
                          <div className="flex flex-col items-start">
                            <span className="font-medium text-sm">Audio Only</span>
                            <span className="text-xs text-neutral-500">Best Quality</span>
                          </div>
                        </div>
                        <Download className="w-4 h-4 text-neutral-500 group-hover:text-white transition-colors" />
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

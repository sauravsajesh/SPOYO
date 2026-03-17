"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Music, Youtube, Loader2, PlayCircle, CheckCircle2, AlertCircle } from "lucide-react";
import { convertPlaylist } from "../utils/api";
import { ConvertResponse } from "../../shared/types";

export default function Home() {
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ConvertResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleConvert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await convertPlaylist(url);
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 relative z-10">
      
      {/* Header section */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col items-center mb-12"
      >
        <div className="relative w-32 h-32 mb-6">
          <Image 
            src="/logo.png" 
            alt="SPOYO Logo" 
            fill
            className="object-contain drop-shadow-[0_0_15px_rgba(29,185,84,0.3)]"
            priority
          />
        </div>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-4 text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-gray-400">
          SPOYO
        </h1>
        <p className="text-lg md:text-xl text-gray-400 font-medium tracking-wide text-center">
          Playlist Converter: Spotify <span className="mx-2">↔</span> YouTube
        </p>
      </motion.div>

      {/* Main card */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="w-full max-w-xl bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#1DB954] via-emerald-500 to-[#E11D48] opacity-50" />
        
        {/* Platform Selector */}
        <div className="flex items-center justify-center mb-10 space-x-4">
          <div className="flex items-center space-x-2 px-4 py-2 bg-white/5 rounded-full border border-white/10 text-spotify-green font-medium">
            <Music size={18} />
            <span>Spotify</span>
          </div>
          <ArrowRight className="text-gray-500" />
          <div className="flex items-center space-x-2 px-4 py-2 bg-white/5 rounded-full border border-white/10 text-brand-red font-medium">
            <Youtube size={18} />
            <span>YouTube</span>
          </div>
        </div>

        {/* Input Form */}
        <form onSubmit={handleConvert} className="w-full space-y-6">
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-[#1DB954] to-[#E11D48] rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200" />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste Spotify playlist link here..."
              className="relative w-full bg-black/80 border border-white/10 px-6 py-4 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-spotify-green transition-colors text-lg"
              autoComplete="off"
            />
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={isLoading || !url}
            className="w-full relative py-4 rounded-xl font-bold text-lg overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            <div className="absolute inset-0 bg-spotify-green transition-transform group-hover:scale-105" />
            <span className="relative z-10 text-black flex items-center justify-center space-x-2">
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" />
                  <span>Converting...</span>
                </>
              ) : (
                <span>Convert to YouTube</span>
              )}
            </span>
          </motion.button>
        </form>

        {/* Error State */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 p-4 bg-brand-red/10 border border-brand-red/20 rounded-xl text-brand-red flex items-start space-x-3 overflow-hidden"
            >
              <AlertCircle className="mt-0.5 shrink-0" size={18} />
              <p className="text-sm">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Success State */}
        <AnimatePresence>
          {result && !error && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 pt-8 border-t border-white/10 flex flex-col items-center"
            >
              <div className="flex items-center space-x-2 text-spotify-green mb-6">
                <CheckCircle2 />
                <span className="font-semibold text-lg">Playlist Converted!</span>
              </div>
              
              <p className="text-gray-400 mb-6 text-sm">
                Successfully matched {result.matches.filter(m => m.youtubeVideo).length} out of {result.matches.length} songs.
              </p>

              <motion.a
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                href={result.youtubePlaylistUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-3 bg-brand-red text-white px-8 py-4 rounded-full font-bold shadow-[0_0_30px_rgba(225,29,72,0.4)] hover:shadow-[0_0_40px_rgba(225,29,72,0.6)] transition-shadow"
              >
                <PlayCircle size={24} />
                <span>Play on YouTube</span>
              </motion.a>
              
              {/* Failed matches section */}
              {result.errors.length > 0 && (
                <div className="mt-6 w-full text-xs text-gray-500 bg-black/50 p-3 rounded-lg border border-white/5">
                  <p className="font-semibold mb-1 text-gray-400">Some songs couldn't be found:</p>
                  <ul className="list-disc list-inside space-y-1">
                    {result.errors.slice(0, 3).map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                    {result.errors.length > 3 && (
                      <li>...and {result.errors.length - 3} more.</li>
                    )}
                  </ul>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

      </motion.div>
      
      {/* Footer */}
      <div className="mt-16 text-gray-500 text-sm">
        <p>100% Free & Open Source • No Login Required</p>
      </div>
    </main>
  );
}

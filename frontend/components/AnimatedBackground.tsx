"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export function AnimatedBackground() {
  const [mounted, setMounted] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    setMounted(true);
    setMousePosition({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    });
    
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: e.clientX,
        y: e.clientY,
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none">
      {/* Base gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/40 via-black to-black animate-gradient" />
      
      {/* Light waves / Particles matching mouse position */}
      {mounted && (
        <>
          <motion.div
            className="absolute top-0 right-0 w-[800px] h-[800px] rounded-full bg-spotify-green/20 blur-[120px]"
            animate={{
              x: (mousePosition.x - window.innerWidth / 2) * 0.3,
              y: (mousePosition.y - window.innerHeight / 2) * 0.3,
            }}
            transition={{ type: "tween", ease: "easeOut", duration: 0.8 }}
          />

          <motion.div
            className="absolute bottom-0 left-0 w-[600px] h-[600px] rounded-full bg-emerald-700/30 blur-[100px]"
            animate={{
              x: (mousePosition.x - window.innerWidth / 2) * -0.2,
              y: (mousePosition.y - window.innerHeight / 2) * -0.2,
            }}
            transition={{ type: "tween", ease: "easeOut", duration: 0.8 }}
          />
        </>
      )}
      
      {/* Grid overlay for texture */}
      <div 
        className="absolute inset-0 opacity-[0.03]" 
        style={{
          backgroundImage: "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "60px 60px"
        }}
      />
    </div>
  );
}

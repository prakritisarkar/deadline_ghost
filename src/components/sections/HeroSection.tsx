"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { ChevronRight, Play } from "lucide-react";
import Link from "next/link";

const SUBTITLE_WORDS = ["Predict.", "Recalibrate.", "Survive."];

const HeroSection = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // ── ALL hooks declared unconditionally at top level ────────────────────
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const rawScale = useTransform(scrollYProgress, [0, 0.6], [1, 1.18]);
  const scale = useSpring(rawScale, { stiffness: 80, damping: 20 });
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const yOffset = useTransform(scrollYProgress, [0, 0.6], ["0%", "-8%"]);

  // Scroll indicator opacity — must be a motion value, not called inside JSX
  const scrollIndicatorOpacity = useTransform(
    scrollYProgress,
    [0, 0.15],
    [1, 0]
  );

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden"
    >
      {/* ── Layered background blurs ─────────────────────────────────── */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(255,0,0,0.05) 0%, transparent 65%)",
          filter: "blur(60px)",
          animation: "ambient-pulse 6s ease-in-out infinite",
        }}
      />
      <div
        className="absolute top-1/3 left-1/4 w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(0,242,255,0.03) 0%, transparent 70%)",
          filter: "blur(80px)",
          animation: "ambient-pulse 9s ease-in-out infinite reverse",
        }}
      />

      {/* ── Scanlines ──────────────────────────────────────────────────── */}
      <div
        className="absolute inset-0 pointer-events-none z-[1]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.06) 2px, rgba(0,0,0,0.06) 4px)",
        }}
      />

      {/* ── Main content (scroll-compressed) ──────────────────────────── */}
      <motion.div
        style={{ scale, opacity, y: yOffset }}
        className="relative z-10 max-w-5xl mx-auto px-6 text-center"
      >
        {/* Boot badge */}
        {mounted && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="mb-10"
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-blood-red/30 text-blood-red text-[10px] font-black tracking-[0.25em] uppercase glass-dark">
              <span
                className="w-1.5 h-1.5 rounded-full bg-blood-red"
                style={{ animation: "ambient-pulse 1.4s ease-in-out infinite" }}
              />
              Prediction Engine v1.0 — ONLINE
            </span>
          </motion.div>
        )}

        {/* Massive headline */}
        {mounted && (
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
            className="font-black tracking-tight leading-[0.88] mb-8 select-none"
            style={{ fontSize: "clamp(3.5rem, 12vw, 9rem)" }}
          >
            <span className="block text-white">DEADLINE</span>
            <span
              className="block text-glow-red"
              style={{ color: "#FF0000", WebkitTextStroke: "0px" }}
            >
              GHOST
            </span>
          </motion.h1>
        )}

        {/* Staggered subtitle words */}
        {mounted && (
          <div className="flex items-center justify-center gap-3 mb-10 flex-wrap">
            {SUBTITLE_WORDS.map((word, i) => (
              <motion.span
                key={word}
                initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{
                  duration: 0.6,
                  ease: "easeOut",
                  delay: 0.35 + i * 0.12,
                }}
                className="text-xl md:text-2xl font-black tracking-widest uppercase"
                style={{
                  color:
                    i === 0 ? "#00F2FF" : i === 1 ? "#FFB800" : "#FF0000",
                  textShadow:
                    i === 0
                      ? "0 0 20px rgba(0,242,255,0.5)"
                      : i === 1
                      ? "0 0 20px rgba(255,184,0,0.5)"
                      : "0 0 20px rgba(255,0,0,0.6)",
                }}
              >
                {word}
              </motion.span>
            ))}
          </div>
        )}

        {/* Sub-copy */}
        {mounted && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="text-lg md:text-xl text-white/45 max-w-xl mx-auto mb-14 font-medium leading-relaxed font-mono"
          >
            AI-powered failure prediction for high-stakes deadlines.
            <br />
            Know before it&apos;s too late.
          </motion.p>
        )}

        {/* CTA row */}
        {mounted && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.85 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-5"
          >
            <Link
              href="/dashboard"
              className="group relative px-8 py-4 font-black text-sm uppercase tracking-[0.18em] rounded-2xl transition-all duration-200 hover:scale-105 active:scale-95 overflow-hidden"
              style={{
                background: "rgba(255,0,0,1)",
                boxShadow:
                  "0 0 24px rgba(255,0,0,0.45), 0 0 60px rgba(255,0,0,0.15)",
              }}
            >
              <span
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{
                  background:
                    "linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.18) 50%, transparent 70%)",
                }}
              />
              <span className="relative flex items-center gap-2 text-white">
                Start Predicting
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>

            <a
              href="#how-it-works"
              className="group flex items-center gap-2 px-8 py-4 rounded-2xl text-white/60 font-bold text-sm hover:text-white transition-all duration-200 glass-dark"
            >
              <Play className="w-4 h-4 fill-white/20 group-hover:fill-white/50 transition-all" />
              See How It Works
            </a>
          </motion.div>
        )}

        {/* Stats strip */}
        {mounted && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.1 }}
            className="mt-20 flex items-center justify-center gap-12 flex-wrap"
          >
            {[
              { value: "94%", label: "Prediction Accuracy" },
              { value: "<2s", label: "Analysis Time" },
              { value: "∞", label: "Recovery Plans" },
            ].map(({ value, label }) => (
              <div key={label} className="text-center">
                <div
                  className="text-3xl font-black font-mono text-glow-red mb-1"
                  style={{ color: "#FF0000" }}
                >
                  {value}
                </div>
                <div className="text-[10px] text-white/30 uppercase tracking-widest font-mono">
                  {label}
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </motion.div>

      {/* Bottom separator */}
      <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blood-red/25 to-transparent" />

      {/* Scroll indicator — uses pre-computed motion value, no hook in JSX */}
      {mounted && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 0.8 }}
          style={{ opacity: scrollIndicatorOpacity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-[9px] text-white/20 font-mono uppercase tracking-widest">
            Scroll
          </span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
            className="w-[1px] h-8 bg-gradient-to-b from-white/20 to-transparent"
          />
        </motion.div>
      )}
    </section>
  );
};

export default HeroSection;
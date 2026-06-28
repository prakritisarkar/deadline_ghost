"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface RiskMeterProps {
  percentage: number; // 0 to 100
  label: string; // "Failure Probability" or "Success Probability"
  riskLevel: "safe" | "warning" | "haunted" | "dangerous" | "critical";
}

const RiskMeter: React.FC<RiskMeterProps> = ({ percentage, label, riskLevel }) => {
  const [animatedValue, setAnimatedValue] = useState(0);

  useEffect(() => {
    // Animate display number on mount/update
    const duration = 1000; // 1s
    const start = animatedValue;
    const end = percentage;
    if (start === end) return;

    let startTime: number | null = null;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const current = start + progress * (end - start);
      setAnimatedValue(Math.round(current * 10) / 10);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [percentage]);

  const radius = 60;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  // Determine colors based on risk level
  const getColorScheme = () => {
    switch (riskLevel) {
      case "critical":
        return {
          stroke: "#FF0000", // blood-red
          glowClass: "drop-shadow-[0_0_12px_rgba(255,0,0,0.6)]",
          textClass: "text-blood-red text-glow-red animate-pulse",
          trail: "stroke-red-950",
        };
      case "dangerous":
        return {
          stroke: "#FFB800", // amber-warning
          glowClass: "drop-shadow-[0_0_12px_rgba(255,184,0,0.5)]",
          textClass: "text-amber-warning text-glow-amber",
          trail: "stroke-yellow-950",
        };
      case "warning":
      case "safe":
      default:
        return {
          stroke: "#00F2FF", // ghost-blue
          glowClass: "drop-shadow-[0_0_12px_rgba(0,242,255,0.5)]",
          textClass: "text-ghost-blue text-glow-blue",
          trail: "stroke-cyan-950",
        };
    }
  };

  const scheme = getColorScheme();

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="relative w-36 h-36 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 140 140">
          {/* Background Track */}
          <circle
            cx="70"
            cy="70"
            r={radius}
            className={`${scheme.trail} fill-none`}
            strokeWidth={strokeWidth}
          />
          {/* Animated Risk Arc */}
          <motion.circle
            cx="70"
            cy="70"
            r={radius}
            className={`fill-none ${scheme.glowClass}`}
            stroke={scheme.stroke}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            strokeLinecap="round"
          />
        </svg>

        {/* Center Text displaying anim value */}
        <div className="absolute text-center flex flex-col items-center">
          <motion.span
            key={riskLevel}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`text-3xl font-black font-mono tracking-tighter ${scheme.textClass}`}
          >
            {animatedValue}%
          </motion.span>
          <span className="text-[9px] uppercase tracking-widest text-white/40 font-mono mt-0.5">
            {label}
          </span>
        </div>
      </div>
    </div>
  );
};

export default RiskMeter;

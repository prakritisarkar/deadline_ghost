"use client";

import React from "react";
import { RecoveryDay, RecoveryType } from "@/types/recovery";
import { motion } from "framer-motion";
import { Zap, Shield, Skull, AlertTriangle } from "lucide-react";

interface RecoveryTimelineProps {
  timeline: RecoveryDay[];
  recoveryType: RecoveryType;
}

function getTypeAccent(type: RecoveryType): string {
  switch (type) {
    case "Impossible": return "#FF0000";
    case "Sacrifice":  return "#FF0000";
    case "Compress":   return "#FFB800";
    case "Stabilize":  return "#00F2FF";
  }
}

function getDayIcon(type: RecoveryType, index: number) {
  if (type === "Impossible") return <Skull       className="w-3 h-3" />;
  if (type === "Sacrifice" && index === 0) return <Zap className="w-3 h-3" />;
  if (type === "Compress")   return <AlertTriangle className="w-3 h-3" />;
  return <Shield className="w-3 h-3" />;
}

const RecoveryTimeline: React.FC<RecoveryTimelineProps> = ({
  timeline,
  recoveryType,
}) => {
  const accent = getTypeAccent(recoveryType);

  return (
    <div className="relative pl-9">
      {/* ── Animated vertical spine ───────────────────────────── */}
      <div
        className="absolute left-[14px] top-2 bottom-2 w-[2px] overflow-hidden rounded-full"
        style={{ background: `${accent}15` }}
      >
        <motion.div
          className="w-full"
          style={{ background: `linear-gradient(to bottom, ${accent}, ${accent}40)` }}
          initial={{ height: "0%" }}
          animate={{ height: "100%" }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        />
      </div>

      <div className="space-y-4">
        {timeline.map((day, index) => (
          <motion.div
            key={day.day}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1,  x: 0   }}
            transition={{
              delay:    0.15 + index * 0.1,
              duration: 0.4,
              ease:     [0.16, 1, 0.3, 1],
            }}
            className="relative"
          >
            {/* ── Pulsing node ──────────────────────────────────── */}
            <div className="absolute -left-9 top-4">
              {/* Outer pulse ring */}
              <motion.div
                className="absolute inset-0 rounded-full"
                style={{ backgroundColor: `${accent}30` }}
                animate={{ scale: [1, 1.8, 1], opacity: [0.6, 0, 0.6] }}
                transition={{
                  duration: 2.4,
                  repeat: Infinity,
                  delay: index * 0.3,
                  ease: "easeInOut",
                }}
              />
              {/* Core node */}
              <div
                className="relative w-[22px] h-[22px] rounded-full border flex items-center justify-center"
                style={{
                  borderColor:     accent,
                  backgroundColor: `${accent}18`,
                  color:           accent,
                  boxShadow:       `0 0 10px ${accent}50`,
                }}
              >
                {getDayIcon(recoveryType, index)}
              </div>
            </div>

            {/* ── Day card ──────────────────────────────────────── */}
            <motion.div
              className="rounded-2xl p-4 border bg-black/40 transition-all duration-200"
              style={{ borderColor: `${accent}22` }}
              whileHover={{
                borderColor: `${accent}45`,
                boxShadow:   `0 0 18px ${accent}18`,
                backgroundColor: "rgba(0,0,0,0.60)",
              }}
            >
              <div className="flex items-start justify-between gap-3 mb-1.5">
                <div className="flex items-center gap-2">
                  {/* Day badge */}
                  <span
                    className="text-[9px] font-black uppercase tracking-widest font-mono px-2 py-0.5 rounded-full"
                    style={{
                      color:           accent,
                      backgroundColor: `${accent}15`,
                      border:          `1px solid ${accent}30`,
                    }}
                  >
                    Day {day.day}
                  </span>
                  <span className="text-[10px] text-white/30 font-mono">{day.date}</span>
                </div>

                {/* Hours required */}
                <div
                  className="text-sm font-black font-mono shrink-0 tabular-nums"
                  style={{ color: accent }}
                >
                  {day.hoursRequired}h
                </div>
              </div>

              <p className="text-sm text-white/85 font-medium leading-snug mb-1">
                {day.action}
              </p>

              {day.note && (
                <p className="text-[10px] text-white/40 font-mono leading-relaxed border-t border-white/5 pt-2 mt-2">
                  ↳ {day.note}
                </p>
              )}

              {/* Hour bar */}
              <div className="mt-3 h-[3px] rounded-full bg-white/5 overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: accent }}
                  initial={{ width: "0%" }}
                  animate={{ width: `${Math.min(100, (day.hoursRequired / 12) * 100)}%` }}
                  transition={{ duration: 0.7, delay: 0.2 + index * 0.1, ease: "easeOut" }}
                />
              </div>
            </motion.div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default RecoveryTimeline;
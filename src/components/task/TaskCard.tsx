"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Task } from "@/types/task";
import { predictTaskRisk } from "@/lib/predictor";
import {
  Trash2,
  AlertTriangle,
  Skull,
  ShieldCheck,
  Clock,
  Zap,
} from "lucide-react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

interface TaskCardProps {
  task: Task;
  onDelete: (id: string) => void;
  onSelect?: (id: string) => void;
  onSummonRecovery?: (task: Task) => void;
  isActive?: boolean;
  now?: Date;
}

/* ── Scramble hook ───────────────────────────────────────────────── */
const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%";

function useScramble(original: string, isHovered: boolean) {
  const [display, setDisplay] = useState(original);
  const frameRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const iterRef  = useRef(0);

  useEffect(() => {
    if (!isHovered) {
      if (frameRef.current) clearTimeout(frameRef.current);
      setDisplay(original);
      iterRef.current = 0;
      return;
    }

    const total = original.length;
    let iter = 0;

    const tick = () => {
      iter++;
      iterRef.current = iter;
      setDisplay(
        original
          .split("")
          .map((ch, i) => {
            if (ch === " ") return " ";
            if (i < iter / 2) return ch;
            return CHARS[Math.floor(Math.random() * CHARS.length)];
          })
          .join("")
      );
      if (iter < total * 2) {
        frameRef.current = setTimeout(tick, 28);
      } else {
        setDisplay(original);
      }
    };

    tick();
    return () => { if (frameRef.current) clearTimeout(frameRef.current); };
  }, [isHovered, original]);

  return display;
}

/* ── Tilt parallax card ──────────────────────────────────────────── */
function TiltCard({
  children,
  className,
  style,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const springConfig = { stiffness: 200, damping: 25 };
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [4, -4]), springConfig);
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-4, 4]), springConfig);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top)  / rect.height - 0.5);
  }, [mx, my]);

  const handleMouseLeave = useCallback(() => {
    mx.set(0);
    my.set(0);
  }, [mx, my]);

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d", ...style }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onDelete,
  onSelect,
  onSummonRecovery,
  isActive = false,
  now = new Date(),
}) => {
  const prediction = predictTaskRisk(task, now);

  const diffMs   = new Date(task.deadline).getTime() - now.getTime();
  const daysLeft = diffMs / (1000 * 60 * 60 * 24);

  const showRecoveryButton = prediction.failureProbability > 70;

  const [quoteHovered,    setQuoteHovered]    = useState(false);
  const [recoveryHovered, setRecoveryHovered] = useState(false);

  const scrambledQuote    = useScramble(prediction.ominousWarning, quoteHovered);
  const scrambledRecovery = useScramble("SUMMON RECOVERY PLAN", recoveryHovered);

  const getRiskStyles = () => {
    const isCritical = prediction.riskLevel === "critical";
    switch (prediction.riskLevel) {
      case "critical":
        return {
          border:  isActive ? "border-blood-red ring-1 ring-blood-red" : "border-blood-red/35 hover:border-blood-red/70",
          text:    "text-blood-red text-glow-red animate-pulse",
          bg:      "bg-blood-red/10",
          badge:   "bg-blood-red text-white",
          progressColor: "bg-blood-red",
          icon:    <Skull className="w-8 h-8 text-blood-red animate-pulse" />,
          pulseClass: "pulse-border-red",
          glowStyle: { boxShadow: "0 0 20px rgba(255,0,0,0.25)" },
        };
      case "dangerous":
        return {
          border:  isActive ? "border-amber-warning ring-1 ring-amber-warning" : "border-amber-warning/30 hover:border-amber-warning/55",
          text:    "text-amber-warning text-glow-amber",
          bg:      "bg-amber-warning/10",
          badge:   "bg-amber-warning text-black",
          progressColor: "bg-amber-warning",
          icon:    <AlertTriangle className="w-8 h-8 text-amber-warning" />,
          pulseClass: "",
          glowStyle: { boxShadow: "0 0 16px rgba(255,184,0,0.15)" },
        };
      case "haunted":
        return {
          border:  isActive ? "border-ghost-blue ring-1 ring-ghost-blue" : "border-ghost-blue/25 hover:border-ghost-blue/50",
          text:    "text-ghost-blue text-glow-blue",
          bg:      "bg-ghost-blue/10",
          badge:   "bg-ghost-blue/80 text-black",
          progressColor: "bg-ghost-blue",
          icon:    <AlertTriangle className="w-8 h-8 text-ghost-blue" />,
          pulseClass: "pulse-border-cyan",
          glowStyle: { boxShadow: "0 0 14px rgba(0,242,255,0.12)" },
        };
      case "warning":
        return {
          border:  isActive ? "border-ghost-blue ring-1 ring-ghost-blue" : "border-ghost-blue/20 hover:border-ghost-blue/40",
          text:    "text-ghost-blue text-glow-blue",
          bg:      "bg-ghost-blue/10",
          badge:   "bg-ghost-blue text-black",
          progressColor: "bg-ghost-blue",
          icon:    <AlertTriangle className="w-8 h-8 text-ghost-blue" />,
          pulseClass: "",
          glowStyle: {},
        };
      default:
        return {
          border:  isActive ? "border-white/40 ring-1 ring-white/20" : "border-white/10 hover:border-white/20",
          text:    "text-white/80",
          bg:      "bg-white/5",
          badge:   "bg-white/15 text-white/90",
          progressColor: "bg-white/40",
          icon:    <ShieldCheck className="w-8 h-8 text-white/40" />,
          pulseClass: "",
          glowStyle: {},
        };
    }
  };

  const styles = getRiskStyles();

  const formatDaysLeft = (days: number) => {
    if (days <= 0) return "DEADLINE EXPIRED";
    if (days < 1) {
      const hours = Math.round(days * 24);
      return `${hours} hour${hours !== 1 ? "s" : ""} remaining`;
    }
    return `${days.toFixed(1)} day${days.toFixed(1) !== "1.0" ? "s" : ""} remaining`;
  };

  const getPriorityLabel = (p: Task["priority"]) => {
    switch (p) {
      case "low":      return "Low Threat";
      case "medium":   return "Medium Threat";
      case "high":     return "High Threat";
      case "critical": return "Critical Threat";
    }
  };

  const formattedDeadline = new Date(task.deadline).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const isOverdue =
    prediction.failureProbability === 100 && prediction.successProbability === 0;

  const workloadPercentage = Math.min(100, prediction.overloadScore);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.93 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="h-full"
    >
      <TiltCard
        onClick={() => onSelect?.(task.id)}
        className={`glass-dark rounded-3xl p-6 border transition-all duration-300 ${styles.border} ${styles.pulseClass} flex flex-col justify-between cursor-pointer relative overflow-hidden h-full`}
        style={styles.glowStyle}
      >
        {/* Active accent bar */}
        {isActive && (
          <div
            className={`absolute left-0 top-0 bottom-0 w-[3px] ${
              prediction.riskLevel === "critical"
                ? "bg-blood-red"
                : prediction.riskLevel === "dangerous"
                ? "bg-amber-warning"
                : "bg-ghost-blue"
            }`}
          />
        )}

        {/* Ambient inner glow for critical */}
        {prediction.riskLevel === "critical" && (
          <div
            className="absolute inset-0 rounded-3xl pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(255,0,0,0.07) 0%, transparent 70%)",
            }}
          />
        )}

        <div className="relative">
          {/* Header */}
          <div className="flex justify-between items-start gap-4 mb-5">
            <div>
              <span
                className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${styles.badge} mb-2`}
              >
                {getPriorityLabel(task.priority)}
              </span>
              <h3 className="text-xl font-bold uppercase tracking-tight text-white line-clamp-2 leading-tight">
                {task.title}
              </h3>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(task.id);
              }}
              className="p-2 rounded-lg bg-white/5 border border-white/10 text-white/40 hover:text-blood-red hover:bg-blood-red/10 hover:border-blood-red/20 transition-all cursor-pointer shrink-0"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {/* Deadline */}
          <div className="flex items-center gap-2 text-xs text-white/40 mb-5 font-mono">
            <Clock className="w-3.5 h-3.5" />
            <span>Due: {formattedDeadline}</span>
          </div>

          {/* Timeline */}
          <div className="mb-5">
            <div className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-2">
              Timeline
            </div>
            <div className="flex items-center gap-2">
              {isOverdue ? (
                <Skull className="w-5 h-5 text-blood-red animate-pulse" />
              ) : (
                <div className="w-2 h-2 rounded-full bg-ghost-blue animate-ping" />
              )}
              <span
                className={`text-base font-bold font-mono ${
                  isOverdue ? "text-blood-red" : "text-white"
                }`}
              >
                {formatDaysLeft(daysLeft)}
              </span>
            </div>
          </div>

          {/* Risk Box */}
          <div className="mb-5 p-4 rounded-2xl bg-black/40 border border-white/5 flex items-center justify-between">
            <div className="space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-widest text-white/40 font-mono">
                Predictive Risk
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className={`text-2xl font-black font-mono tracking-tight ${styles.text}`}>
                  {prediction.failureProbability}%
                </span>
                <span className="text-[10px] uppercase font-bold text-white/50 font-mono">
                  Failure
                </span>
              </div>
            </div>
            <div>{styles.icon}</div>
          </div>

          {/* Ominous Warning — scramble on hover */}
          <div
            className={`p-4 rounded-2xl bg-white/[0.02] border ${styles.border} text-[10px] font-mono leading-relaxed text-white/60 mb-5 cursor-default transition-all duration-200`}
            onMouseEnter={() => setQuoteHovered(true)}
            onMouseLeave={() => setQuoteHovered(false)}
            style={quoteHovered ? { color: "rgba(255,255,255,0.85)" } : {}}
          >
            &ldquo;{scrambledQuote}&rdquo;
          </div>

          {/* Recovery Button */}
          {showRecoveryButton && (
            <motion.button
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              onClick={(e) => {
                e.stopPropagation();
                onSummonRecovery?.(task);
              }}
              onMouseEnter={() => setRecoveryHovered(true)}
              onMouseLeave={() => setRecoveryHovered(false)}
              className="w-full py-3 px-4 rounded-2xl font-black uppercase tracking-widest text-xs font-mono transition-all duration-200 cursor-pointer flex items-center justify-center gap-2"
              style={{
                backgroundColor: recoveryHovered
                  ? "rgba(255,0,0,0.18)"
                  : "rgba(255,0,0,0.10)",
                border: "1px solid rgba(255,0,0,0.35)",
                color: "#FF0000",
                boxShadow: recoveryHovered
                  ? "0 0 28px rgba(255,0,0,0.35)"
                  : "0 0 12px rgba(255,0,0,0.15)",
              }}
            >
              <Zap className={`w-4 h-4 ${recoveryHovered ? "animate-pulse" : ""}`} />
              {scrambledRecovery}
            </motion.button>
          )}
        </div>

        {/* Footer */}
        <div className="mt-5 pt-4 border-t border-white/5">
          <div className="flex justify-between items-center text-xs mb-1.5">
            <span className="font-bold uppercase tracking-widest text-white/40 text-[10px]">
              Capacity Overload
            </span>
            <span
              className={`font-mono font-bold text-xs ${
                prediction.overloadScore > 100
                  ? "text-blood-red"
                  : prediction.overloadScore > 50
                  ? "text-amber-warning"
                  : "text-ghost-blue"
              }`}
            >
              {prediction.overloadScore}%
            </span>
          </div>

          <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden mb-2">
            <motion.div
              className={`h-full rounded-full ${styles.progressColor}`}
              initial={{ width: 0 }}
              animate={{ width: `${workloadPercentage}%` }}
              transition={{ duration: 0.7, ease: "easeOut", delay: 0.2 }}
            />
          </div>

          <div className="flex justify-between text-[10px] text-white/30 font-mono">
            <span>Limit: {task.dailyAvailableHours}h/day</span>
            {isOverdue ? (
              <span className="text-blood-red font-bold uppercase animate-pulse">
                Overdue!
              </span>
            ) : (
              <span>Required: {prediction.realisticCompletionPace}h/day</span>
            )}
          </div>
        </div>
      </TiltCard>
    </motion.div>
  );
};

export default TaskCard;
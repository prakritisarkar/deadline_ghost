"use client";

import React, { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { RecoveryPlan, RecoveryType } from "@/types/recovery";
import { CheckIn } from "@/types/checkin";
import { RecalibrationResult, recalibrateTask } from "@/lib/recalibration-engine";
import { Task } from "@/types/task";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Skull,
  Zap,
  Shield,
  AlertTriangle,
  BrainCircuit,
  Clock,
  CalendarPlus,
} from "lucide-react";
import RecoveryTimeline from "./RecoveryTimeline";
import RecoverySteps from "./RecoverySteps";
import CheckInPanel from "@/components/checkin/CheckInPanel";
import { generateCheckIns } from "@/lib/checkin-engine";
import { Toast, useToast } from "@/components/ui/Toast";

interface RecoveryPanelProps {
  plan: RecoveryPlan | null;
  isLoading: boolean;
  onClose: () => void;
  onTaskRecalibrated?: (updatedTask: Task) => void;
}

const TYPE_CONFIG: Record<
  RecoveryType,
  {
    label: string;
    color: string;
    bgGlow: string;
    borderColor: string;
    icon: React.ReactNode;
    tagline: string;
    ambientGlow: string;
    isPulse?: boolean;
  }
> = {
  Stabilize: {
    label:       "STABILIZE",
    color:       "#00F2FF",
    bgGlow:      "rgba(0,242,255,0.06)",
    borderColor: "rgba(0,242,255,0.25)",
    ambientGlow: "0 0 80px rgba(0,242,255,0.08), 0 0 160px rgba(0,242,255,0.04)",
    icon:        <Shield      className="w-5 h-5" />,
    tagline:     "Controlled recovery — sustainable pacing will close the gap.",
  },
  Compress: {
    label:       "COMPRESS",
    color:       "#FFB800",
    bgGlow:      "rgba(255,184,0,0.06)",
    borderColor: "rgba(255,184,0,0.25)",
    ambientGlow: "0 0 80px rgba(255,184,0,0.08), 0 0 160px rgba(255,184,0,0.04)",
    icon:        <AlertTriangle className="w-5 h-5" />,
    tagline:     "Timeline is compressible — but requires immediate scope freeze.",
  },
  Sacrifice: {
    label:       "SACRIFICE",
    color:       "#FF0000",
    bgGlow:      "rgba(255,0,0,0.08)",
    borderColor: "rgba(255,0,0,0.30)",
    ambientGlow: "0 0 80px rgba(255,0,0,0.10), 0 0 160px rgba(255,0,0,0.05)",
    icon:        <Zap  className="w-5 h-5" />,
    tagline:     "Survival mode — everything non-essential must be sacrificed now.",
  },
  Impossible: {
    label:       "IMPOSSIBLE",
    color:       "#FF0000",
    bgGlow:      "rgba(255,0,0,0.12)",
    borderColor: "rgba(255,0,0,0.40)",
    ambientGlow: "0 0 100px rgba(255,0,0,0.14), 0 0 200px rgba(255,0,0,0.07)",
    icon:        <Skull className="w-5 h-5" />,
    tagline:     "The math does not lie. Renegotiate or accept failure.",
    isPulse:     true,
  },
};

/* ── Line-by-line text reveal ───────────────────────────────────── */
function RevealText({ text, color }: { text: string; color: string }) {
  const words = text.split(" ");
  return (
    <span>
      {words.map((word, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 * i, duration: 0.25, ease: "easeOut" }}
          className="inline-block mr-[0.25em]"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
}

const RecoveryPanel: React.FC<RecoveryPanelProps> = ({
  plan,
  isLoading,
  onClose,
  onTaskRecalibrated,
}) => {
  const { data: session } = useSession();
  const accessToken = (session as typeof session & { accessToken?: string })
    ?.accessToken;

  const scrollRef  = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<"timeline" | "tradeoffs">("timeline");

  const [checkIns,      setCheckIns]      = useState<CheckIn[]>([]);
  const [recalibrations, setRecalibrations] = useState<Record<string, RecalibrationResult>>({});
  const [workingTask,   setWorkingTask]   = useState<Task | null>(plan?.originalTask ?? null);

  type SyncStatus = "idle" | "syncing" | "success" | "error";
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("idle");

  const { toasts, addToast, dismiss } = useToast();

  // Reset on new plan
  useEffect(() => {
    if (plan) {
      scrollRef.current?.scrollTo(0, 0);
      setActiveTab("timeline");
      setCheckIns(generateCheckIns(plan.originalTask));
      setRecalibrations({});
      setWorkingTask(plan.originalTask);
      setSyncStatus("idle");
    }
  }, [plan]);

  // Escape key
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const handleAnswer = (checkInId: string, answer: string) => {
    setCheckIns((prev) =>
      prev.map((c) =>
        c.id === checkInId
          ? { ...c, response: answer, status: "completed", answeredAt: new Date().toISOString() }
          : c
      )
    );
    if (workingTask) {
      const result = recalibrateTask(workingTask, answer);
      setRecalibrations((prev) => ({ ...prev, [checkInId]: result }));
      setWorkingTask(result.updatedTask);
      onTaskRecalibrated?.(result.updatedTask);
    }
  };

  const handleCalendarSync = async () => {
    if (!plan || syncStatus === "syncing") return;
    setSyncStatus("syncing");
    try {
      const now = new Date();
      const requests = plan.timeline.map((step) => {
        const start = new Date(now);
        start.setDate(start.getDate() + (step.day - 1));
        const end = new Date(start);
        end.setTime(end.getTime() + step.hoursRequired * 60 * 60 * 1000);
        return fetch("/api/calendar/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title:       `${plan.taskTitle} — ${step.action}`,
            start:       start.toISOString(),
            end:         end.toISOString(),
            accessToken,
          }),
        });
      });

      const responses = await Promise.all(requests);
      const allOk     = responses.every((r) => r.ok);

      if (allOk) {
        setSyncStatus("success");
        addToast("Ghost has booked your survival windows.", "success");
      } else {
        setSyncStatus("error");
        addToast("Timeline sync failed.", "error");
      }
    } catch {
      setSyncStatus("error");
      addToast("Timeline sync failed.", "error");
    }
  };

  const config = plan ? TYPE_CONFIG[plan.recoveryType] : null;

  const syncLabel =
    syncStatus === "syncing"
      ? "SYNCING..."
      : syncStatus === "success"
      ? "SYNCED ✓"
      : "SYNC TO CALENDAR";

  const syncDisabled = syncStatus === "syncing" || syncStatus === "success";

  return (
    <>
      {/* Toast layer */}
      <Toast toasts={toasts} onDismiss={dismiss} />

      <AnimatePresence>
        {(isLoading || plan) && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md"
              onClick={onClose}
            />

            {/* Panel */}
            <motion.div
              key="panel"
              initial={{ opacity: 0, scale: 0.94, y: 32 }}
              animate={{ opacity: 1, scale: 1,    y: 0  }}
              exit={{    opacity: 0, scale: 0.94, y: 32 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
            >
              <div
                className="pointer-events-auto w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl overflow-hidden border relative"
                style={{
                  backgroundColor: "#080808",
                  borderColor: config?.borderColor ?? "rgba(255,255,255,0.08)",
                  boxShadow: config
                    ? `${config.ambientGlow}, 0 0 0 1px ${config.borderColor}`
                    : "0 0 60px rgba(255,0,0,0.12)",
                }}
              >
                {/* Ambient inner glow for Impossible */}
                {config?.isPulse && (
                  <motion.div
                    className="absolute inset-0 rounded-3xl pointer-events-none z-0"
                    style={{
                      background:
                        "radial-gradient(ellipse 70% 40% at 50% 0%, rgba(255,0,0,0.10) 0%, transparent 70%)",
                    }}
                    animate={{ opacity: [0.6, 1, 0.6] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                  />
                )}

                {/* ── Header ────────────────────────────────────────── */}
                <div
                  className="p-6 border-b shrink-0 relative z-10"
                  style={{ borderColor: config?.borderColor ?? "rgba(255,255,255,0.06)" }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      {/* Icon chip */}
                      {config ? (
                        <motion.div
                          className="p-3 rounded-2xl shrink-0"
                          style={{
                            color:           config.color,
                            backgroundColor: config.bgGlow,
                            border:          `1px solid ${config.borderColor}`,
                            boxShadow:       `0 0 20px ${config.bgGlow}`,
                          }}
                          animate={config.isPulse ? { boxShadow: [`0 0 20px ${config.bgGlow}`, `0 0 40px ${config.bgGlow}`, `0 0 20px ${config.bgGlow}`] } : {}}
                          transition={config.isPulse ? { repeat: Infinity, duration: 2, ease: "easeInOut" } : {}}
                        >
                          {config.icon}
                        </motion.div>
                      ) : (
                        <div className="p-3 rounded-2xl bg-blood-red/10 border border-blood-red/30">
                          <BrainCircuit className="w-5 h-5 text-blood-red animate-pulse" />
                        </div>
                      )}

                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[9px] font-bold uppercase tracking-widest text-white/30 font-mono">
                            Emergency Recovery Mode
                          </span>
                          {config && (
                            <span
                              className="text-[9px] font-black uppercase tracking-widest font-mono px-2 py-0.5 rounded-full"
                              style={{
                                color:           config.color,
                                backgroundColor: `${config.color}15`,
                                border:          `1px solid ${config.color}30`,
                              }}
                            >
                              {config.label}
                            </span>
                          )}
                        </div>

                        {isLoading && !plan ? (
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 border-2 border-blood-red border-t-transparent rounded-full animate-spin" />
                            <span className="text-sm font-bold text-white/60 font-mono">
                              Generating survival plan...
                            </span>
                          </div>
                        ) : plan ? (
                          <>
                            <h2 className="text-xl font-black uppercase tracking-tight text-white leading-tight mb-1">
                              {plan.taskTitle}
                            </h2>
                            <p className="text-xs text-white/40 font-mono">{config?.tagline}</p>
                          </>
                        ) : null}
                      </div>
                    </div>

                    <button
                      onClick={onClose}
                      className="p-2 rounded-xl bg-white/5 border border-white/10 text-white/40 hover:text-white hover:bg-white/10 transition-all cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* AI Diagnosis — line-by-line word reveal */}
                  {plan && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15, duration: 0.4 }}
                      className="mt-4 p-4 rounded-2xl border bg-white/[0.015]"
                      style={{ borderColor: config?.borderColor ?? "rgba(255,255,255,0.06)" }}
                    >
                      <p className="text-xs font-mono text-white/70 leading-relaxed">
                        <span
                          className="font-black mr-1"
                          style={{ color: config?.color ?? "#FF0000" }}
                        >
                          AI DIAGNOSIS —
                        </span>
                        <RevealText text={plan.survivalSummary} color={config?.color ?? "#FF0000"} />
                      </p>
                    </motion.div>
                  )}

                  {/* Tabs */}
                  {plan && (
                    <div className="flex gap-2 mt-4">
                      {(["timeline", "tradeoffs"] as const).map((tab) => (
                        <motion.button
                          key={tab}
                          onClick={() => setActiveTab(tab)}
                          whileTap={{ scale: 0.95 }}
                          className="px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest font-mono transition-all duration-200 cursor-pointer relative overflow-hidden"
                          style={
                            activeTab === tab
                              ? {
                                  color:           config?.color ?? "#00F2FF",
                                  backgroundColor: `${config?.color ?? "#00F2FF"}15`,
                                  border:          `1px solid ${config?.color ?? "#00F2FF"}35`,
                                  boxShadow:       `0 0 14px ${config?.color ?? "#00F2FF"}20`,
                                }
                              : {
                                  color:           "rgba(255,255,255,0.28)",
                                  backgroundColor: "rgba(255,255,255,0.02)",
                                  border:          "1px solid rgba(255,255,255,0.07)",
                                }
                          }
                        >
                          {tab === "timeline" ? (
                            <span className="flex items-center gap-1.5">
                              <Clock className="w-3 h-3" /> Timeline
                            </span>
                          ) : (
                            <span className="flex items-center gap-1.5">
                              <Shield className="w-3 h-3" /> Tradeoffs & Rules
                            </span>
                          )}
                        </motion.button>
                      ))}
                    </div>
                  )}
                </div>

                {/* ── Body (scrollable) ──────────────────────────── */}
                <div
                  ref={scrollRef}
                  className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar relative z-10"
                >
                  {isLoading && !plan && (
                    <div className="space-y-4">
                      {[1, 2, 3].map((n) => (
                        <motion.div
                          key={n}
                          className="h-20 rounded-2xl bg-white/[0.025] border border-white/5"
                          animate={{ opacity: [0.4, 0.7, 0.4] }}
                          transition={{ repeat: Infinity, duration: 1.6, delay: n * 0.2 }}
                        />
                      ))}
                    </div>
                  )}

                  {plan && (
                    <AnimatePresence mode="wait">
                      {activeTab === "timeline" && (
                        <motion.div
                          key="timeline"
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1,  y: 0  }}
                          exit={{    opacity: 0,  y: -8  }}
                          transition={{ duration: 0.3 }}
                          className="space-y-6"
                        >
                          <RecoveryTimeline
                            timeline={plan.timeline}
                            recoveryType={plan.recoveryType}
                          />
                          <CheckInPanel
                            checkIns={checkIns}
                            onAnswer={handleAnswer}
                            recalibrations={recalibrations}
                          />
                        </motion.div>
                      )}

                      {activeTab === "tradeoffs" && (
                        <motion.div
                          key="tradeoffs"
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1,  y: 0  }}
                          exit={{    opacity: 0,  y: -8  }}
                          transition={{ duration: 0.3 }}
                        >
                          <RecoverySteps
                            tradeoffs={plan.tradeoffs}
                            slipPrevention={plan.slipPrevention}
                            recoveryType={plan.recoveryType}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  )}
                </div>

                {/* ── Footer ────────────────────────────────────────── */}
                {plan && (
                  <div
                    className="px-6 py-3 border-t shrink-0 flex items-center justify-between gap-4 relative z-10"
                    style={{ borderColor: config?.borderColor ?? "rgba(255,255,255,0.06)" }}
                  >
                    <span className="text-[9px] text-white/20 font-mono uppercase tracking-widest shrink-0">
                      Generated {new Date(plan.generatedAt).toLocaleTimeString()}
                    </span>

                    <div className="flex items-center gap-3">
                      {/* Calendar Sync */}
                      <motion.button
                        onClick={handleCalendarSync}
                        disabled={syncDisabled}
                        whileTap={!syncDisabled ? { scale: 0.95 } : {}}
                        className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest font-mono transition-all cursor-pointer px-3 py-1.5 rounded-xl"
                        style={
                          syncStatus === "success"
                            ? { color: "#00F2FF", backgroundColor: "rgba(0,242,255,0.08)", border: "1px solid rgba(0,242,255,0.22)", cursor: "default" }
                            : syncStatus === "syncing"
                            ? { color: "rgba(255,255,255,0.28)", backgroundColor: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", cursor: "not-allowed" }
                            : syncStatus === "error"
                            ? { color: "#FF0000", backgroundColor: "rgba(255,0,0,0.08)", border: "1px solid rgba(255,0,0,0.22)" }
                            : { color: "rgba(255,255,255,0.40)", backgroundColor: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }
                        }
                      >
                        {syncStatus === "syncing" ? (
                          <div className="w-3 h-3 border border-white/30 border-t-white/70 rounded-full animate-spin" />
                        ) : (
                          <CalendarPlus className="w-3 h-3" />
                        )}
                        {syncLabel}
                      </motion.button>

                      {/* Close */}
                      <button
                        onClick={onClose}
                        className="text-[10px] font-bold uppercase tracking-widest text-white/35 hover:text-white transition-colors font-mono cursor-pointer"
                      >
                        Close Protocol ×
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default RecoveryPanel;
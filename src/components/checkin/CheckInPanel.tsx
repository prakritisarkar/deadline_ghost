"use client";

import React, { useState } from "react";
import { CheckIn } from "@/types/checkin";
import { RecalibrationResult } from "@/lib/recalibration-engine";
import {
  Clock,
  MessageSquare,
  Ghost,
  CheckCheck,
  Send,
  TrendingDown,
  TrendingUp,
  Minus,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface CheckInPanelProps {
  checkIns: CheckIn[];
  onAnswer: (checkInId: string, answer: string) => void;
  recalibrations?: Record<string, RecalibrationResult>;
}

interface CardState {
  draft: string;
  acknowledged: boolean;
}

const RISK_CONFIG: Record<
  string,
  { label: string; color: string; bg: string; border: string }
> = {
  safe: {
    label: "STABLE",
    color: "rgba(255,255,255,0.7)",
    bg:    "rgba(255,255,255,0.04)",
    border:"rgba(255,255,255,0.12)",
  },
  warning: {
    label: "WARNING",
    color: "#FFB800",
    bg:    "rgba(255,184,0,0.06)",
    border:"rgba(255,184,0,0.20)",
  },
  haunted: {
    label: "HAUNTED",
    color: "#00F2FF",
    bg:    "rgba(0,242,255,0.06)",
    border:"rgba(0,242,255,0.18)",
  },
  dangerous: {
    label: "DANGEROUS",
    color: "#FF6B00",
    bg:    "rgba(255,107,0,0.06)",
    border:"rgba(255,107,0,0.20)",
  },
  critical: {
    label: "CRITICAL",
    color: "#FF0000",
    bg:    "rgba(255,0,0,0.08)",
    border:"rgba(255,0,0,0.25)",
  },
};

function RiskBadge({ level }: { level: string }) {
  const cfg = RISK_CONFIG[level] ?? RISK_CONFIG.safe;
  return (
    <span
      className="px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest font-mono"
      style={{ color: cfg.color, backgroundColor: cfg.bg, border: `1px solid ${cfg.border}` }}
    >
      {cfg.label}
    </span>
  );
}

function RecalibrationCard({ result }: { result: RecalibrationResult }) {
  const oldFail = result.oldPrediction.failureProbability;
  const newFail = result.newPrediction.failureProbability;
  const delta   = newFail - oldFail;
  const improved  = delta < 0;
  const unchanged = delta === 0;
  const oldLevel  = result.oldPrediction.riskLevel;
  const newLevel  = result.newPrediction.riskLevel;
  const threatShifted = oldLevel !== newLevel;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1     }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="mt-3 rounded-xl overflow-hidden border"
      style={{
        backgroundColor: improved ? "rgba(0,242,255,0.03)" : "rgba(255,0,0,0.03)",
        borderColor:     improved ? "rgba(0,242,255,0.18)" : "rgba(255,0,0,0.18)",
        boxShadow:       improved ? "0 0 20px rgba(0,242,255,0.06)" : "0 0 20px rgba(255,0,0,0.06)",
      }}
    >
      {/* Header */}
      <div
        className="px-3 py-2 border-b flex items-center gap-2"
        style={{ borderColor: improved ? "rgba(0,242,255,0.08)" : "rgba(255,0,0,0.08)" }}
      >
        {unchanged ? (
          <Minus className="w-3 h-3" style={{ color: "rgba(255,255,255,0.4)" }} />
        ) : improved ? (
          <TrendingDown className="w-3 h-3" style={{ color: "#00F2FF" }} />
        ) : (
          <TrendingUp className="w-3 h-3" style={{ color: "#FF0000" }} />
        )}
        <span
          className="text-[9px] font-black uppercase tracking-widest font-mono"
          style={{ color: unchanged ? "rgba(255,255,255,0.35)" : improved ? "#00F2FF" : "#FF0000" }}
        >
          Survival Odds Updated
        </span>
      </div>

      {/* Odds */}
      <div className="px-3 py-3 flex items-center gap-3">
        <div className="text-center">
          <div className="text-[9px] font-mono text-white/30 uppercase mb-1">Before</div>
          <div
            className="text-xl font-black font-mono"
            style={{ color: RISK_CONFIG[oldLevel]?.color ?? "rgba(255,255,255,0.6)" }}
          >
            {oldFail}%
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center gap-1">
          <div className="w-full h-px" style={{ backgroundColor: "rgba(255,255,255,0.08)" }} />
          <span
            className="text-base font-black"
            style={{ color: unchanged ? "rgba(255,255,255,0.2)" : improved ? "#00F2FF" : "#FF0000" }}
          >
            →
          </span>
          {!unchanged && (
            <span
              className="text-[9px] font-black font-mono"
              style={{ color: improved ? "#00F2FF" : "#FF0000" }}
            >
              {improved
                ? `${Math.abs(delta).toFixed(1)}% better`
                : `+${delta.toFixed(1)}% worse`}
            </span>
          )}
        </div>

        <div className="text-center">
          <div className="text-[9px] font-mono text-white/30 uppercase mb-1">After</div>
          <div
            className="text-xl font-black font-mono"
            style={{ color: RISK_CONFIG[newLevel]?.color ?? "rgba(255,255,255,0.6)" }}
          >
            {newFail}%
          </div>
        </div>
      </div>

      {threatShifted && (
        <div
          className="px-3 py-2 border-t flex items-center gap-2"
          style={{ borderColor: "rgba(255,255,255,0.04)" }}
        >
          <span className="text-[9px] font-mono text-white/30 uppercase tracking-widest">
            Threat Shift:
          </span>
          <RiskBadge level={oldLevel} />
          <span className="text-[9px] text-white/20 font-mono">→</span>
          <RiskBadge level={newLevel} />
        </div>
      )}

      <div
        className="px-3 pb-3 pt-2 space-y-1.5 border-t"
        style={{ borderColor: "rgba(255,255,255,0.04)" }}
      >
        {result.progressDetected !== null && result.workloadReduction > 0 && (
          <div className="flex justify-between text-[9px] font-mono">
            <span style={{ color: "rgba(255,255,255,0.30)" }}>Workload removed</span>
            <span style={{ color: "#00F2FF" }}>−{result.workloadReduction}h</span>
          </div>
        )}
        {result.blockerDetected && result.confidenceReduction > 0 && (
          <div className="flex justify-between text-[9px] font-mono">
            <span style={{ color: "rgba(255,255,255,0.30)" }}>Confidence penalty</span>
            <span style={{ color: "#FF0000" }}>−{result.confidenceReduction} pts</span>
          </div>
        )}
        {result.progressDetected === null && !result.blockerDetected && (
          <div className="text-[9px] font-mono" style={{ color: "rgba(255,255,255,0.25)" }}>
            No measurable progress detected — odds unchanged.
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────

const CheckInPanel: React.FC<CheckInPanelProps> = ({
  checkIns,
  onAnswer,
  recalibrations = {},
}) => {
  const [cardStates, setCardStates] = useState<Record<string, CardState>>(() =>
    Object.fromEntries(checkIns.map((c) => [c.id, { draft: "", acknowledged: false }]))
  );

  const setDraft = (id: string, value: string) => {
    setCardStates((prev) => ({ ...prev, [id]: { ...prev[id], draft: value } }));
  };

  const handleSubmit = (checkIn: CheckIn) => {
    const draft = cardStates[checkIn.id]?.draft?.trim();
    if (!draft) return;

    onAnswer(checkIn.id, draft);

    setCardStates((prev) => ({
      ...prev,
      [checkIn.id]: { draft: "", acknowledged: true },
    }));

    setTimeout(() => {
      setCardStates((prev) => ({
        ...prev,
        [checkIn.id]: { ...prev[checkIn.id], acknowledged: false },
      }));
    }, 3000);
  };

  const completedCount = checkIns.filter((c) => c.status === "completed").length;
  const totalCount     = checkIns.length;
  const allDone        = completedCount === totalCount;

  return (
    <motion.div
      className="mt-8"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1,  y: 0  }}
      transition={{ duration: 0.45, delay: 0.2 }}
    >
      <div
        className="rounded-3xl border overflow-hidden"
        style={{
          backgroundColor: "rgba(0,0,0,0.55)",
          borderColor:     "rgba(0,242,255,0.14)",
          boxShadow:       "0 0 40px rgba(0,242,255,0.05)",
        }}
      >
        {/* Title bar */}
        <div
          className="px-6 py-4 border-b flex items-center justify-between"
          style={{ borderColor: "rgba(0,242,255,0.08)" }}
        >
          <div className="flex items-center gap-3">
            <div
              className="p-2 rounded-xl"
              style={{
                backgroundColor: "rgba(0,242,255,0.08)",
                border:          "1px solid rgba(0,242,255,0.22)",
              }}
            >
              <Ghost className="w-4 h-4" style={{ color: "#00F2FF" }} />
            </div>
            <div>
              <h3 className="text-sm font-black uppercase tracking-widest text-white">
                Ghost Check-ins
              </h3>
              <p className="text-[10px] font-mono mt-0.5" style={{ color: "rgba(0,242,255,0.5)" }}>
                The ghost will return. Stay accountable.
              </p>
            </div>
          </div>

          {/* Progress pill */}
          <motion.div
            className="px-3 py-1.5 rounded-full font-mono text-[10px] font-black"
            animate={{
              backgroundColor: allDone ? "rgba(0,242,255,0.12)" : "rgba(255,0,0,0.08)",
              borderColor:     allDone ? "rgba(0,242,255,0.28)" : "rgba(255,0,0,0.22)",
              color:           allDone ? "#00F2FF"              : "rgba(255,255,255,0.40)",
            }}
            transition={{ duration: 0.4 }}
            style={{ border: "1px solid" }}
          >
            {completedCount}/{totalCount} answered
          </motion.div>
        </div>

        {/* Completion banner */}
        <AnimatePresence>
          {allDone && totalCount > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{    opacity: 0, height: 0     }}
              className="overflow-hidden"
            >
              <div
                className="px-6 py-4 flex items-center gap-3 border-b"
                style={{
                  background:   "rgba(0,242,255,0.05)",
                  borderColor:  "rgba(0,242,255,0.10)",
                }}
              >
                <CheckCheck className="w-4 h-4 shrink-0" style={{ color: "#00F2FF" }} />
                <span className="text-xs font-black uppercase tracking-widest text-white/80 font-mono">
                  All check-ins complete. Ghost has processed your status.
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Check-in cards */}
        <div className="divide-y" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
          {checkIns.map((checkIn, index) => {
            const state          = cardStates[checkIn.id] ?? { draft: "", acknowledged: false };
            const isCompleted    = checkIn.status === "completed";
            const recalibration  = recalibrations[checkIn.id];

            return (
              <motion.div
                key={checkIn.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1,  x: 0   }}
                transition={{ delay: index * 0.08, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="transition-all duration-300"
                style={{
                  backgroundColor: isCompleted ? "rgba(0,242,255,0.015)" : "transparent",
                }}
              >
                {/* Top row */}
                <div className="px-5 pt-4 pb-3">
                  <div className="flex items-center justify-between mb-3">
                    <div
                      className="flex items-center gap-1.5 text-[10px] font-mono"
                      style={{ color: "rgba(255,255,255,0.28)" }}
                    >
                      <Clock className="w-3 h-3" />
                      {new Date(checkIn.scheduledFor).toLocaleString("en-US", {
                        month:  "short",
                        day:    "numeric",
                        hour:   "2-digit",
                        minute: "2-digit",
                      })}
                    </div>

                    <span
                      className="px-2 py-0.5 rounded-lg text-[9px] uppercase font-black tracking-widest font-mono"
                      style={
                        isCompleted
                          ? { backgroundColor: "rgba(0,242,255,0.10)", border: "1px solid rgba(0,242,255,0.25)", color: "#00F2FF" }
                          : { backgroundColor: "rgba(255,0,0,0.08)",  border: "1px solid rgba(255,0,0,0.20)",  color: "rgba(255,80,80,0.9)" }
                      }
                    >
                      {isCompleted ? "✓ completed" : checkIn.status}
                    </span>
                  </div>

                  <div className="flex items-start gap-2">
                    <MessageSquare
                      className="w-4 h-4 mt-0.5 shrink-0"
                      style={{ color: isCompleted ? "#00F2FF" : "rgba(255,255,255,0.4)" }}
                    />
                    <p
                      className="text-sm font-bold leading-snug"
                      style={{ color: isCompleted ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.90)" }}
                    >
                      {checkIn.question}
                    </p>
                  </div>
                </div>

                {/* Completed: response + recalibration */}
                {isCompleted && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="px-5 pb-5 overflow-hidden"
                  >
                    <div
                      className="rounded-xl p-3 border"
                      style={{
                        backgroundColor: "rgba(0,242,255,0.04)",
                        borderColor:     "rgba(0,242,255,0.12)",
                      }}
                    >
                      <div className="flex items-center gap-1.5 mb-2">
                        <CheckCheck className="w-3 h-3" style={{ color: "#00F2FF" }} />
                        <span className="text-[9px] font-black uppercase tracking-widest font-mono" style={{ color: "#00F2FF" }}>
                          Response logged
                        </span>
                        {checkIn.answeredAt && (
                          <span className="text-[9px] font-mono ml-auto" style={{ color: "rgba(255,255,255,0.20)" }}>
                            {new Date(checkIn.answeredAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-mono leading-relaxed" style={{ color: "rgba(255,255,255,0.65)" }}>
                        &ldquo;{checkIn.response}&rdquo;
                      </p>
                    </div>

                    {recalibration && <RecalibrationCard result={recalibration} />}
                  </motion.div>
                )}

                {/* Pending: input */}
                {!isCompleted && (
                  <div
                    className="px-5 pb-5 pt-2 border-t"
                    style={{ borderColor: "rgba(255,255,255,0.04)" }}
                  >
                    <AnimatePresence>
                      {state.acknowledged && (
                        <motion.div
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1,  y: 0  }}
                          exit={{    opacity: 0,  y: -6  }}
                          transition={{ duration: 0.25 }}
                          className="flex items-center gap-2 mb-3 px-3 py-2 rounded-xl"
                          style={{
                            backgroundColor: "rgba(0,242,255,0.07)",
                            border:          "1px solid rgba(0,242,255,0.18)",
                          }}
                        >
                          <Ghost className="w-3 h-3 shrink-0" style={{ color: "#00F2FF" }} />
                          <span className="text-[10px] font-mono font-bold" style={{ color: "#00F2FF" }}>
                            Ghost acknowledges your response.
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Premium textarea-style input */}
                    <div className="relative mt-2">
                      <textarea
                        rows={2}
                        value={state.draft}
                        onChange={(e) => setDraft(checkIn.id, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleSubmit(checkIn);
                          }
                        }}
                        placeholder="Answer the ghost... (Enter to send)"
                        className="w-full resize-none bg-transparent text-xs font-mono text-white placeholder-white/20 outline-none rounded-xl px-3 py-2.5 transition-all duration-200 leading-relaxed"
                        style={{
                          border:          state.draft ? "1px solid rgba(255,0,0,0.40)" : "1px solid rgba(255,255,255,0.08)",
                          backgroundColor: "rgba(255,255,255,0.02)",
                          boxShadow:       state.draft ? "0 0 12px rgba(255,0,0,0.08)" : "none",
                        }}
                      />

                      <motion.button
                        onClick={() => handleSubmit(checkIn)}
                        disabled={!state.draft.trim()}
                        whileTap={state.draft.trim() ? { scale: 0.93 } : {}}
                        className="absolute bottom-2 right-2 px-3 py-1.5 rounded-lg font-black text-[10px] uppercase tracking-widest font-mono transition-all cursor-pointer flex items-center gap-1.5"
                        style={
                          state.draft.trim()
                            ? {
                                backgroundColor: "rgba(255,0,0,0.12)",
                                border:          "1px solid rgba(255,0,0,0.35)",
                                color:           "#FF0000",
                                boxShadow:       "0 0 14px rgba(255,0,0,0.18)",
                              }
                            : {
                                backgroundColor: "rgba(255,255,255,0.03)",
                                border:          "1px solid rgba(255,255,255,0.06)",
                                color:           "rgba(255,255,255,0.20)",
                                cursor:          "not-allowed",
                              }
                        }
                      >
                        <Send className="w-3 h-3" />
                        Send
                      </motion.button>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};

export default CheckInPanel;
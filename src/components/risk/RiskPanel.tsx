"use client";

import React from "react";
import { Task } from "@/types/task";
import { PredictionResult } from "@/types/prediction";
import RiskMeter from "./RiskMeter";
import FailureFactors from "./FailureFactors";
import { Skull, AlertTriangle, ShieldCheck, Activity, BarChart2, ShieldAlert } from "lucide-react";
import { motion } from "framer-motion";

interface RiskPanelProps {
  task: Task;
  prediction: PredictionResult;
}

const RiskPanel: React.FC<RiskPanelProps> = ({ task, prediction }) => {
  const isOverdue = prediction.failureProbability === 100 && prediction.successProbability === 0;

  // Visual classes corresponding to risk level
  const getPanelColors = () => {
    switch (prediction.riskLevel) {
      case "critical":
        return {
          border: "border-blood-red/40 border-glow-red",
          glowBg: "bg-blood-red/5",
          titleText: "text-blood-red text-glow-red animate-pulse",
          icon: <Skull className="w-5 h-5 text-blood-red" />,
          progressColor: "bg-blood-red",
        };
      case "dangerous":
        return {
          border: "border-amber-warning/40 border-glow-amber",
          glowBg: "bg-amber-warning/5",
          titleText: "text-amber-warning text-glow-amber",
          icon: <AlertTriangle className="w-5 h-5 text-amber-warning" />,
          progressColor: "bg-amber-warning",
        };
      case "warning":
        return {
          border: "border-ghost-blue/30 border-glow-blue",
          glowBg: "bg-ghost-blue/5",
          titleText: "text-ghost-blue text-glow-blue",
          icon: <ShieldAlert className="w-5 h-5 text-ghost-blue" />,
          progressColor: "bg-ghost-blue",
        };
      case "safe":
      default:
        return {
          border: "border-white/10",
          glowBg: "bg-white/[0.01]",
          titleText: "text-white/80",
          icon: <ShieldCheck className="w-5 h-5 text-white/50" />,
          progressColor: "bg-white/40",
        };
    }
  };

  const colors = getPanelColors();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`glass-dark rounded-3xl p-8 border ${colors.border} ${colors.glowBg} space-y-8`}
    >
      {/* Header outcome status */}
      <div className="flex items-center gap-3 pb-6 border-b border-white/5">
        {colors.icon}
        <div>
          <span className="text-[9px] uppercase tracking-widest text-white/40 block font-mono">
            AI Future projection
          </span>
          <h3 className={`text-lg font-black uppercase tracking-wider ${colors.titleText}`}>
            {isOverdue ? "CRITICAL OUTCOME: EXPIRED" : `${prediction.riskLevel.toUpperCase()} RISK STATE`}
          </h3>
        </div>
      </div>

      {/* Main predictions meter and slip estimate */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center justify-center">
        <RiskMeter
          percentage={prediction.failureProbability}
          label="Failure Projection"
          riskLevel={prediction.riskLevel}
        />

        <div className="space-y-4">
          <div>
            <span className="text-[9px] uppercase tracking-widest text-white/40 block font-mono">
              Slip Probability Index
            </span>
            <span className="text-sm font-bold text-white leading-relaxed">
              {prediction.successProbability}% Success Probability
            </span>
          </div>

          <div>
            <span className="text-[9px] uppercase tracking-widest text-white/40 block font-mono">
              Estimated Overrun Slip
            </span>
            <span className={`text-xl font-bold font-mono ${prediction.slipTimeDays > 0 ? "text-blood-red" : "text-ghost-blue"}`}>
              {prediction.slipTimeDays > 0 ? `+${prediction.slipTimeDays} days overdue` : "0.0 days (on schedule)"}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-black/40 border border-white/5 text-[10px] text-white/50 font-mono leading-relaxed">
            "{prediction.ominousWarning}"
          </div>
        </div>
      </div>

      {/* Grid of derived pacing details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-b border-white/5 py-6">
        {/* Pacing Speed */}
        <div className="p-4 rounded-2xl bg-white/[0.01] border border-white/5">
          <div className="text-[9px] font-bold uppercase tracking-widest text-white/40 mb-1 flex items-center gap-1.5 font-mono">
            <Activity className="w-3.5 h-3.5 text-ghost-blue" /> Realistic Pacing
          </div>
          <div className="text-xl font-bold font-mono text-white mb-0.5">
            {isOverdue ? "Infinity" : `${prediction.realisticCompletionPace}h`}
            <span className="text-xs font-normal text-white/40">/day</span>
          </div>
          <span className="text-[9.5px] text-white/30 block font-mono">
            Requires {prediction.requiredDailyHours}h/day without underestimation adjustments
          </span>
        </div>

        {/* Workload Overload */}
        <div className="p-4 rounded-2xl bg-white/[0.01] border border-white/5">
          <div className="text-[9px] font-bold uppercase tracking-widest text-white/40 mb-1.5 flex items-center gap-1.5 font-mono">
            <BarChart2 className="w-3.5 h-3.5 text-ghost-blue" /> Overload index
          </div>
          <div className="flex justify-between items-baseline mb-1">
            <span className={`text-xl font-bold font-mono ${prediction.overloadScore > 100 ? "text-blood-red" : "text-white"}`}>
              {prediction.overloadScore}%
            </span>
            <span className="text-[9.5px] text-white/40 uppercase font-mono">
              Limit: {task.dailyAvailableHours}h/day
            </span>
          </div>
          <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${colors.progressColor}`}
              style={{ width: `${Math.min(100, prediction.overloadScore)}%` }}
            />
          </div>
        </div>

        {/* Hidden Bottlenecks */}
        <div className="p-4 rounded-2xl bg-white/[0.01] border border-white/5 sm:col-span-2">
          <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-widest text-white/40 mb-1.5 font-mono">
            <span>Cognitive Bottleneck Risk</span>
            <span className="text-white/60">{prediction.bottleneckScore}%</span>
          </div>
          <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full bg-ghost-blue`}
              style={{ width: `${prediction.bottleneckScore}%` }}
            />
          </div>
          <span className="text-[9.5px] text-white/30 block mt-2 font-mono leading-relaxed">
            Compiles prioritization weights, user confidence level ({task.confidence}/10), and workload concentration factors.
          </span>
        </div>
      </div>

      {/* Failure reasons */}
      <FailureFactors factors={prediction.failureFactors} riskLevel={prediction.riskLevel} />
    </motion.div>
  );
};

export default RiskPanel;

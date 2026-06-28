"use client";

import React from "react";
import { TradeoffAnalysis, SlipPrevention, RecoveryType } from "@/types/recovery";
import { motion } from "framer-motion";
import { Scissors, Clock, Flame, ShieldAlert } from "lucide-react";

interface RecoveryStepsProps {
  tradeoffs: TradeoffAnalysis;
  slipPrevention: SlipPrevention[];
  recoveryType: RecoveryType;
}

function SectionTitle({ icon, label, color }: { icon: React.ReactNode; label: string; color: string }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <div
        className="p-1.5 rounded-lg"
        style={{ color, backgroundColor: `${color}15`, border: `1px solid ${color}25` }}
      >
        {icon}
      </div>
      <span
        className="text-[10px] font-black uppercase tracking-widest font-mono"
        style={{ color }}
      >
        {label}
      </span>
    </div>
  );
}

const RecoverySteps: React.FC<RecoveryStepsProps> = ({ tradeoffs, slipPrevention, recoveryType }) => {
  const isExtreme = recoveryType === "Sacrifice" || recoveryType === "Impossible";

  const tradeoffSections = [
    {
      icon: <Scissors className="w-3.5 h-3.5" />,
      label: "Cut Immediately",
      items: tradeoffs.cut,
      color: "#FF0000",
      description: "Remove these from scope right now.",
    },
    {
      icon: <Clock className="w-3.5 h-3.5" />,
      label: "Delay / Defer",
      items: tradeoffs.delay,
      color: "#FFB800",
      description: "Move these to after the deadline.",
    },
    {
      icon: <Flame className="w-3.5 h-3.5" />,
      label: "Sacrifice",
      items: tradeoffs.sacrifice,
      color: isExtreme ? "#FF0000" : "#FFB800",
      description: "Accept the cost. These are no longer protected.",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Tradeoffs */}
      <div>
        <h4 className="text-xs font-black uppercase tracking-widest text-white/40 mb-4 font-mono">
          Tradeoff Analysis
        </h4>
        <div className="space-y-4">
          {tradeoffSections.map((section, sIdx) => (
            <motion.div
              key={section.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: sIdx * 0.1 }}
              className="rounded-2xl border bg-black/30 p-4"
              style={{ borderColor: `${section.color}20` }}
            >
              <SectionTitle
                icon={section.icon}
                label={section.label}
                color={section.color}
              />
              <p
                className="text-[10px] font-mono mb-3"
                style={{ color: `${section.color}70` }}
              >
                {section.description}
              </p>
              <ul className="space-y-2">
                {section.items.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-xs text-white/70 leading-snug"
                  >
                    <span
                      className="mt-1 w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: section.color, opacity: 0.6 }}
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Slip Prevention */}
      <div>
        <h4 className="text-xs font-black uppercase tracking-widest text-white/40 mb-4 font-mono flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-ghost-blue" />
          Slip Prevention System
        </h4>
        <div className="space-y-3">
          {slipPrevention.map((rule, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.07 }}
              className="rounded-xl border border-white/5 bg-white/[0.02] p-3"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 w-5 h-5 rounded-full bg-ghost-blue/10 border border-ghost-blue/30 text-ghost-blue flex items-center justify-center text-[9px] font-black shrink-0 font-mono">
                  {i + 1}
                </div>
                <div>
                  <p className="text-xs font-bold text-white/90 mb-0.5">{rule.rule}</p>
                  <p className="text-[10px] text-white/40 font-mono leading-relaxed">{rule.reason}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RecoverySteps;
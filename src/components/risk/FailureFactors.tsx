"use client";

import React from "react";
import { AlertCircle, Zap, ShieldAlert, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";

interface FailureFactorsProps {
  factors: string[];
  riskLevel: "safe" | "warning" | "haunted" | "dangerous" | "critical";
}

const FailureFactors: React.FC<FailureFactorsProps> = ({ factors, riskLevel }) => {
  const getIcon = () => {
    switch (riskLevel) {
      case "critical":
        return <ShieldAlert className="w-4 h-4 text-blood-red shrink-0 mt-0.5 animate-pulse" />;
      case "dangerous":
        return <AlertTriangle className="w-4 h-4 text-amber-warning shrink-0 mt-0.5" />;
      case "warning":
        return <AlertCircle className="w-4 h-4 text-ghost-blue shrink-0 mt-0.5" />;
      case "safe":
      default:
        return <Zap className="w-4 h-4 text-white/55 shrink-0 mt-0.5" />;
    }
  };

  const getBorderColor = () => {
    switch (riskLevel) {
      case "critical":
        return "border-blood-red/20 bg-blood-red/5";
      case "dangerous":
        return "border-amber-warning/20 bg-amber-warning/5";
      case "warning":
        return "border-ghost-blue/20 bg-ghost-blue/5";
      case "safe":
      default:
        return "border-white/5 bg-white/[0.01]";
    }
  };

  return (
    <div className="space-y-3">
      <h4 className="text-xs font-bold uppercase tracking-widest text-white/50 mb-4 font-mono">
        Deconstructed Failure Vectors
      </h4>
      <div className="space-y-3">
        {factors.map((factor, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
            className={`flex items-start gap-3 p-4 rounded-2xl border text-xs font-mono leading-relaxed text-white/80 ${getBorderColor()}`}
          >
            {getIcon()}
            <span>{factor}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default FailureFactors;

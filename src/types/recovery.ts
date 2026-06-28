export type RecoveryType = "Stabilize" | "Compress" | "Sacrifice" | "Impossible";

export interface RecoveryDay {
  day: number;
  date: string; // e.g. "Day 1 – Mon Jun 26"
  action: string; // e.g. "4h focused sprint"
  hoursRequired: number;
  note?: string; // optional tactical note
}

export interface TradeoffAnalysis {
  cut: string[];      // things to cut entirely
  delay: string[];    // things to delay/defer
  sacrifice: string[]; // things to fully sacrifice
}

export interface SlipPrevention {
  rule: string;
  reason: string;
}

export interface RecoveryPlan {
  taskId: string;
  taskTitle: string;
  recoveryType: RecoveryType;
  survivalSummary: string;  // 1-2 sentence AI diagnosis
  timeline: RecoveryDay[];  // day-by-day breakdown
  tradeoffs: TradeoffAnalysis;
  slipPrevention: SlipPrevention[];
  originalTask: import("./task").Task;
  generatedAt: string; // ISO timestamp
}
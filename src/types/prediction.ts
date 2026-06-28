import { Task } from "./task";

export interface PredictionResult {
  taskId: string;
  successProbability: number; // 0 to 100
  failureProbability: number; // 0 to 100
  riskLevel: "safe" | "warning" | "haunted" | "dangerous" | "critical";
  requiredDailyHours: number;
  realisticCompletionPace: number; // hours/day adjusted for estimation bias
  overloadScore: number; // capacity overload rating (percentage)
  bottleneckScore: number; // hidden bottleneck risk score (percentage)
  failureFactors: string[];
  slipTimeDays: number; // estimated delay overrun in days
  ominousWarning: string; // ominous warning quote
}
import { Task, TaskCalculations } from "../types/task";

export function calculateTaskMetrics(task: Task, now: Date = new Date()): TaskCalculations {
  const deadlineDate = new Date(task.deadline);
  const nowTime = now.getTime();
  const deadlineTime = deadlineDate.getTime();
  const diffMs = deadlineTime - nowTime;
  
  // Calculate decimal days left
  const daysLeft = diffMs / (1000 * 60 * 60 * 24);
  const isOverdue = daysLeft <= 0;

  // Calculate Workload Ratio: Required Daily Hours / Daily Available Hours
  let workloadRatio = 0;
  if (task.dailyAvailableHours <= 0) {
    workloadRatio = Infinity;
  } else if (isOverdue) {
    workloadRatio = Infinity;
  } else {
    // Required daily hours = remaining workload / days left
    const requiredDailyHours = task.estimatedWorkload / daysLeft;
    workloadRatio = requiredDailyHours / task.dailyAvailableHours;
  }

  // Calculate Urgency Score: (0 to 100+ danger rating)
  let urgencyScore = 0;
  if (isOverdue) {
    // Overdue urgency starts at 100 and increases by 10 points per day overdue
    urgencyScore = 100 + Math.min(50, Math.abs(daysLeft) * 10);
  } else {
    // Exponential urgency based on time remaining: starts at 100 when daysLeft = 0
    const timeFactor = 100 * Math.exp(-0.25 * daysLeft);

    // Priority weights
    const priorityWeights = {
      low: 0.7,
      medium: 1.0,
      high: 1.4,
      critical: 2.0,
    };
    const priorityWeight = priorityWeights[task.priority] || 1.0;

    // Confidence penalty (lower confidence = higher risk = higher urgency)
    const confidencePenalty = 1.0 + (10 - task.confidence) * 0.05; // 1.0 (conf 10) to 1.45 (conf 1)

    // Workload modifier
    const workloadModifier = 1.0 + Math.min(1.5, Math.max(0, workloadRatio - 0.5));

    urgencyScore = timeFactor * priorityWeight * confidencePenalty * workloadModifier;
  }

  return {
    daysLeft: isOverdue ? 0 : daysLeft,
    workloadRatio: isFinite(workloadRatio) ? workloadRatio : 99.9, // cap at 99.9 for UI display if infinite
    urgencyScore: Math.round(urgencyScore * 10) / 10, // Round to 1 decimal place
    isOverdue,
  };
}

export type UrgencyLevel = "calm" | "warning" | "danger" | "haunted";

export function getUrgencyLevel(score: number, isOverdue: boolean): UrgencyLevel {
  if (isOverdue) return "haunted";
  if (score >= 80) return "danger";
  if (score >= 40) return "warning";
  return "calm";
}

export interface UrgencyColors {
  text: string;
  bg: string;
  border: string;
  glow: string;
  badge: string;
}

export function getUrgencyColors(level: UrgencyLevel): UrgencyColors {
  switch (level) {
    case "haunted":
      return {
        text: "text-blood-red text-glow-red animate-pulse",
        bg: "bg-blood-red/10",
        border: "border-blood-red/40 border-glow-red",
        glow: "rgba(255, 0, 0, 0.4)",
        badge: "bg-blood-red text-white",
      };
    case "danger":
      return {
        text: "text-amber-warning text-glow-amber animate-pulse",
        bg: "bg-amber-warning/10",
        border: "border-amber-warning/40 border-glow-amber",
        glow: "rgba(255, 184, 0, 0.4)",
        badge: "bg-amber-warning text-black",
      };
    case "warning":
      return {
        text: "text-ghost-blue text-glow-blue",
        bg: "bg-ghost-blue/10",
        border: "border-ghost-blue/30 border-glow-blue",
        glow: "rgba(0, 242, 255, 0.3)",
        badge: "bg-ghost-blue text-black",
      };
    case "calm":
    default:
      return {
        text: "text-white/80",
        bg: "bg-white/5",
        border: "border-white/10",
        glow: "rgba(255, 255, 255, 0.1)",
        badge: "bg-white/15 text-white/90",
      };
  }
}

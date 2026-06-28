export interface Task {
  id: string;
  title: string;
  deadline: string; // ISO datetime string (yyyy-MM-ddThh:mm)
  estimatedWorkload: number; // in hours
  dailyAvailableHours: number; // in hours
  priority: "low" | "medium" | "high" | "critical";
  confidence: number; // 1 to 10
  createdAt: string; // ISO timestamp
}

export interface TaskCalculations {
  daysLeft: number; // remaining decimal days (e.g. 1.25 days)
  workloadRatio: number; // (estimatedWorkload / daysLeft) / dailyAvailableHours
  urgencyScore: number; // 0 to 100+ danger rating
  isOverdue: boolean;
}

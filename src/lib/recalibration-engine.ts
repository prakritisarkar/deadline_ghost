import { Task } from "@/types/task";
import { PredictionResult } from "@/types/prediction";
import { predictTaskRisk } from "@/lib/predictor";

// ─────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────

export interface RecalibrationResult {
  updatedTask: Task;
  oldPrediction: PredictionResult;
  newPrediction: PredictionResult;
  progressDetected: number | null;   // 0–100 or null if not found
  blockerDetected: boolean;
  confidenceReduction: number;        // 0, 1, or 2
  workloadReduction: number;          // hours removed
}

// ─────────────────────────────────────────────────────────────
// EXTRACT PROGRESS
// Detects percentage mentions like: "30%", "finished 40%",
// "40 percent", "~50%", "roughly 25%", "about 60 percent"
// ─────────────────────────────────────────────────────────────

export function extractProgress(answer: string): number | null {
  const lower = answer.toLowerCase().trim();

  // Match "40%", "40 %", "~40%", "about 40%", "roughly 40%", "40 percent"
  const percentagePatterns = [
    /(\d{1,3})\s*%/,                          // "40%"
    /(\d{1,3})\s+percent(?:age)?/,            // "40 percent"
    /(?:about|roughly|around|~)\s*(\d{1,3})\s*%?/,
    /(?:finished|completed|done|progress(?:ed)?|through)\s+(\d{1,3})\s*%?/,
  ];

  for (const pattern of percentagePatterns) {
    const match = lower.match(pattern);
    if (match) {
      const value = parseInt(match[1], 10);
      if (value >= 0 && value <= 100) return value;
    }
  }

  // Word-based percentage hints ("half", "quarter", "third")
  if (/\bhalf(?:way)?\b/.test(lower)) return 50;
  if (/\bquarter(?:\s+(?:done|through|complete))?\b/.test(lower)) return 25;
  if (/\bthree[-\s]?quarter/.test(lower)) return 75;
  if (/\bnearly\s+done\b|\balmost\s+done\b|\bjust\s+about\s+done\b/.test(lower)) return 90;
  if (/\bjust\s+started\b|\bbarely\s+started\b/.test(lower)) return 5;

  return null;
}

// ─────────────────────────────────────────────────────────────
// DETECT BLOCKERS
// Returns true if answer suggests the user is stuck/blocked
// ─────────────────────────────────────────────────────────────

const BLOCKER_WORDS = [
  "stuck",
  "blocked",
  "blocking",
  "confused",
  "can't",
  "cannot",
  "unable",
  "struggling",
  "lost",
  "no idea",
  "don't know how",
  "doesn't work",
  "not working",
  "broken",
  "failing",
  "failed",
  "issue",
  "problem",
  "error",
  "bug",
  "help",
];

export function detectBlockers(answer: string): boolean {
  const lower = answer.toLowerCase();
  return BLOCKER_WORDS.some((word) => lower.includes(word));
}

// ─────────────────────────────────────────────────────────────
// RECALIBRATE TASK
// Mutates a copy of the task based on the user's answer
// Returns full recalibration result including old/new prediction
// ─────────────────────────────────────────────────────────────

export function recalibrateTask(
  task: Task,
  answer: string,
  now: Date = new Date()
): RecalibrationResult {
  const oldPrediction = predictTaskRisk(task, now);

  const progressDetected = extractProgress(answer);
  const blockerDetected = detectBlockers(answer);

  // ── Workload reduction ─────────────────────────────────────
  let workloadReduction = 0;
  let newWorkload = task.estimatedWorkload;

  if (progressDetected !== null && progressDetected > 0) {
    workloadReduction =
      task.estimatedWorkload * (progressDetected / 100);
    newWorkload = Math.max(0, task.estimatedWorkload - workloadReduction);
    // Round to 1dp
    newWorkload = Math.round(newWorkload * 10) / 10;
    workloadReduction = Math.round(workloadReduction * 10) / 10;
  }

  // ── Confidence reduction ───────────────────────────────────
  let confidenceReduction = 0;
  if (blockerDetected) {
    // Severity: strong blockers drop 2, softer drop 1
    const strongBlockers = ["stuck", "blocked", "can't", "cannot", "unable", "no idea", "lost"];
    const hasStrongBlocker = strongBlockers.some((w) =>
      answer.toLowerCase().includes(w)
    );
    confidenceReduction = hasStrongBlocker ? 2 : 1;
  }

  const newConfidence = Math.max(1, task.confidence - confidenceReduction);

  // ── Build updated task ─────────────────────────────────────
  const updatedTask: Task = {
    ...task,
    estimatedWorkload: newWorkload,
    confidence: newConfidence,
  };

  const newPrediction = predictTaskRisk(updatedTask, now);

  return {
    updatedTask,
    oldPrediction,
    newPrediction,
    progressDetected,
    blockerDetected,
    confidenceReduction,
    workloadReduction,
  };
}
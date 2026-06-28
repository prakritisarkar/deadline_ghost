import { Task } from "../types/task";
import { PredictionResult } from "../types/prediction";

export function predictTaskRisk(
  task: Task,
  now: Date = new Date()
): PredictionResult {
  const deadlineDate = new Date(task.deadline);
  const nowTime = now.getTime();
  const deadlineTime = deadlineDate.getTime();
  const diffMs = deadlineTime - nowTime;

  const daysLeft = diffMs / (1000 * 60 * 60 * 24);
  const isOverdue = daysLeft <= 0;

  if (isOverdue) {
    const overdueDays = Math.abs(daysLeft);

    return {
      taskId: task.id,
      successProbability: 0,
      failureProbability: 100,
      riskLevel: "critical",
      requiredDailyHours: Infinity,
      realisticCompletionPace: Infinity,
      overloadScore: 100,
      bottleneckScore: 100,
      slipTimeDays: Math.round(overdueDays * 10) / 10,
      failureFactors: [
        "The deadline has already passed.",
        "Time debt is irreversible.",
      ],
      ominousWarning:
        "THE GHOST HAS POSSESSED THIS DEADLINE. TIME HAS EXPIRED.",
    };
  }

  const daysLeftSafe = Math.max(0.05, daysLeft);
  const requiredDailyHours = task.estimatedWorkload / daysLeftSafe;

  const underestimationMultiplier = 1 + (10 - task.confidence) * 0.08;
  const realisticWorkload = task.estimatedWorkload * underestimationMultiplier;
  const realisticCompletionPace = realisticWorkload / daysLeftSafe;

  const overloadRatio =
    realisticCompletionPace / task.dailyAvailableHours;

  const overloadScore = Math.min(
    100,
    Math.round(overloadRatio * 100)
  );

  const confidenceDeficit = (10 - task.confidence) * 6;
  const workloadDensity = Math.min(
    26,
    (task.estimatedWorkload / (daysLeftSafe * 4)) * 10
  );

  const priorityModifier = {
    low: 0,
    medium: 5,
    high: 12,
    critical: 20,
  };

  const priorityWeight = priorityModifier[task.priority];

  const bottleneckScore = Math.min(
    100,
    Math.round(confidenceDeficit + workloadDensity + priorityWeight)
  );

  let baseFailProb = 0;

  if (overloadRatio <= 0.3) {
    baseFailProb = overloadRatio * 50;
  } else if (overloadRatio <= 0.8) {
    baseFailProb = 15 + ((overloadRatio - 0.3) / 0.5) * 35;
  } else if (overloadRatio <= 1.2) {
    baseFailProb = 50 + ((overloadRatio - 0.8) / 0.4) * 20;
  } else if (overloadRatio <= 1.8) {
    baseFailProb = 70 + ((overloadRatio - 1.2) / 0.6) * 20;
  } else {
    baseFailProb = 90 + Math.min(9.9, (overloadRatio - 1.8) * 5);
  }

  const priorityAdjust =
    task.priority === "critical"
      ? 6
      : task.priority === "high"
      ? 3
      : task.priority === "low"
      ? -5
      : 0;

  const confidenceAdjust = (6 - task.confidence) * 2;

  let failProb = baseFailProb + priorityAdjust + confidenceAdjust;

  failProb = Math.min(99.9, Math.max(1, failProb));

  const failureProbability = Math.round(failProb * 10) / 10;
  const successProbability =
    Math.round((100 - failureProbability) * 10) / 10;

  // FIXED RISK BUCKETS
  let riskLevel: PredictionResult["riskLevel"] = "safe";

 if (failureProbability >= 95) {
  riskLevel = "critical";
} else if (failureProbability >= 80) {
  riskLevel = "dangerous";
} else if (failureProbability >= 60) {
  riskLevel = "haunted";
} else if (failureProbability >= 30) {
  riskLevel = "warning";
}

  let slipTimeDays = 0;

  if (
    realisticCompletionPace > task.dailyAvailableHours &&
    task.dailyAvailableHours > 0
  ) {
    const realisticDaysNeeded =
      realisticWorkload / task.dailyAvailableHours;

    slipTimeDays = Math.max(
      0,
      realisticDaysNeeded - daysLeftSafe
    );
  }

  const failureFactors: string[] = [];

  if (overloadRatio > 1) {
    failureFactors.push("Daily workload exceeds sustainable capacity.");
  }

  if (task.confidence <= 4) {
    failureFactors.push("Low confidence is amplifying uncertainty.");
  }

  if (requiredDailyHours > 8) {
    failureFactors.push("Workload density is dangerously high.");
  }

  if (slipTimeDays > 0) {
    failureFactors.push(
      `Projected slip: ${slipTimeDays.toFixed(1)} days.`
    );
  }

  if (failureFactors.length === 0) {
    failureFactors.push("Timeline currently stable.");
  }

  let ominousWarning =
    "The timeline is stable... for now.";

  if (riskLevel === "critical") {
    ominousWarning =
      "FAILURE IS MATHEMATICALLY CERTAIN.";
  } else if (riskLevel === "dangerous") {
    ominousWarning =
      "YOUR DEADLINE IS CRACKING UNDER PRESSURE.";
  } else if (riskLevel === "haunted") {
    ominousWarning =
      "THE GHOST IS NEAR. DELAY IS FORMING.";
  } else if (riskLevel === "warning") {
    ominousWarning =
      "SMALL INSTABILITY DETECTED.";
  }

  return {
    taskId: task.id,
    successProbability,
    failureProbability,
    riskLevel,
    requiredDailyHours: Math.round(requiredDailyHours * 10) / 10,
    realisticCompletionPace:
      Math.round(realisticCompletionPace * 10) / 10,
    overloadScore,
    bottleneckScore,
    failureFactors,
    slipTimeDays: Math.round(slipTimeDays * 10) / 10,
    ominousWarning,
  };
}
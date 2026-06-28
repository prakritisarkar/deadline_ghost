import { Task } from "@/types/task";
import { PredictionResult } from "@/types/prediction";
import {
  RecoveryPlan,
  RecoveryType,
  RecoveryDay,
  TradeoffAnalysis,
  SlipPrevention,
} from "@/types/recovery";

interface RecoveryEngineInput {
  task: Task;
  prediction: PredictionResult;
  now?: Date;
}

function formatDayLabel(baseDate: Date, dayOffset: number): string {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + dayOffset);
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function determineRecoveryType(
  failProb: number,
  overloadScore: number,
  daysLeft: number,
  workloadLeft: number,
  dailyHours: number
): RecoveryType {
  // If truly impossible: less than 0.5 days left or physically impossible workload
  if (daysLeft <= 0.5) return "Impossible";
  const maxPossible = daysLeft * dailyHours;
  if (workloadLeft > maxPossible * 1.8) return "Impossible";

  if (failProb >= 90) return "Sacrifice";
  if (failProb >= 75 || overloadScore >= 90) return "Compress";
  return "Stabilize";
}

function buildTimeline(
  daysLeft: number,
  workloadLeft: number,
  dailyHours: number,
  recoveryType: RecoveryType,
  now: Date
): RecoveryDay[] {
  const days: RecoveryDay[] = [];
  const dayCount = Math.min(7, Math.max(1, Math.ceil(daysLeft)));

  if (recoveryType === "Impossible") {
    return [
      {
        day: 1,
        date: formatDayLabel(now, 0),
        action: "Immediate stakeholder communication — declare timeline failure",
        hoursRequired: 1,
        note: "Do not attempt heroics. Negotiate a revised scope or deadline now.",
      },
      {
        day: 2,
        date: formatDayLabel(now, 1),
        action: "Scope triage — identify minimum viable deliverable",
        hoursRequired: dailyHours,
        note: "Deliver what's possible. Cut everything that is not the core.",
      },
    ];
  }

  // Distribute workload across days
  // Front-load sprints, taper toward end
  let remaining = workloadLeft;
  const maxSprint = Math.min(dailyHours * 1.1, dailyHours + 2); // allow slight overburn on early days

  for (let i = 0; i < dayCount; i++) {
    const isFirst = i === 0;
    const isLast = i === dayCount - 1;
    const isEarlyPhase = i < Math.floor(dayCount / 2);

    let hoursThisDay: number;
    let action: string;
    let note: string | undefined;

    if (recoveryType === "Sacrifice") {
      // Maximum burn strategy — push hard early
      if (isFirst) {
        hoursThisDay = Math.min(maxSprint, remaining);
        action = `${hoursThisDay.toFixed(1)}h maximum-effort sprint — no distractions, no meetings`;
        note = "Block your calendar. Silence all non-critical notifications.";
      } else if (isEarlyPhase) {
        hoursThisDay = Math.min(maxSprint * 0.9, remaining);
        action = `${hoursThisDay.toFixed(1)}h deep work sprint — protect this block`;
        note = i === 1 ? "Cancel optional tasks from today onward." : undefined;
      } else if (isLast) {
        hoursThisDay = Math.min(remaining, maxSprint);
        action = `${hoursThisDay.toFixed(1)}h final push — review + finalize output`;
        note = "No new work. Only polish and deliver.";
      } else {
        hoursThisDay = Math.min(maxSprint * 0.85, remaining);
        action = `${hoursThisDay.toFixed(1)}h focused session`;
      }
    } else if (recoveryType === "Compress") {
      // Steady elevated pace — compress schedule but don't break
      if (isFirst) {
        hoursThisDay = Math.min(dailyHours, remaining);
        action = `${hoursThisDay.toFixed(1)}h sprint — eliminate optional context switches`;
        note = "Start within the first 2 hours of your workday.";
      } else if (isLast) {
        hoursThisDay = Math.min(remaining, dailyHours);
        action = `${hoursThisDay.toFixed(1)}h wrap session — integration and delivery`;
        note = "No scope additions. Close out only.";
      } else if (i === Math.floor(dayCount / 2)) {
        hoursThisDay = Math.min(dailyHours * 0.7, remaining);
        action = `${hoursThisDay.toFixed(1)}h — cut optional tasks, focus on core progress`;
        note = "Review what can be dropped without affecting deliverable quality.";
      } else {
        hoursThisDay = Math.min(dailyHours, remaining);
        action = `${hoursThisDay.toFixed(1)}h focused session`;
      }
    } else {
      // Stabilize — sustainable pacing
      if (isFirst) {
        hoursThisDay = Math.min(dailyHours * 0.9, remaining);
        action = `${hoursThisDay.toFixed(1)}h structured work — prioritize high-risk components first`;
        note = "Tackle the hardest unknowns today, not tomorrow.";
      } else if (isLast) {
        hoursThisDay = Math.min(remaining, dailyHours * 0.8);
        action = `${hoursThisDay.toFixed(1)}h — review, test, and deliver`;
      } else {
        hoursThisDay = Math.min(dailyHours * 0.85, remaining);
        action = `${hoursThisDay.toFixed(1)}h steady work`;
        if (i === 1) note = "Keep 30 minutes buffer for unexpected blockers.";
      }
    }

    hoursThisDay = Math.max(0.5, Math.round(hoursThisDay * 2) / 2);
    remaining = Math.max(0, remaining - hoursThisDay);

    days.push({
      day: i + 1,
      date: formatDayLabel(now, i),
      action,
      hoursRequired: hoursThisDay,
      note,
    });

    if (remaining <= 0) break;
  }

  return days;
}

function buildTradeoffs(
  recoveryType: RecoveryType,
  failProb: number,
  task: Task
): TradeoffAnalysis {
  if (recoveryType === "Impossible") {
    return {
      cut: [
        "All non-essential deliverable features",
        "Documentation and polish work",
        "Stakeholder presentations beyond minimum",
      ],
      delay: ["Every parallel task not directly linked to this deadline"],
      sacrifice: [
        "The original scope — negotiate a reduced deliverable immediately",
        "Discretionary meetings and reviews this week",
      ],
    };
  }

  if (recoveryType === "Sacrifice") {
    return {
      cut: [
        "All optional features and nice-to-haves",
        "Non-critical testing passes",
        `Social commitments during the next ${Math.ceil(failProb / 20)} days`,
      ],
      delay: [
        "Refactoring and code cleanup",
        "Documentation beyond inline comments",
        "Any task rated lower priority than this one",
      ],
      sacrifice: [
        "Sleep quality (short-term) — push to ${task.dailyAvailableHours + 1}h/day max",
        "Comfort work — only mission-critical actions allowed",
      ],
    };
  }

  if (recoveryType === "Compress") {
    return {
      cut: [
        "Scope creep — freeze all new requirements",
        "Low-value polish and aesthetic improvements",
        "Lengthy review cycles — move to async approval",
      ],
      delay: [
        "Other tasks with deadlines beyond this one",
        "Internal meetings that do not unblock this work",
      ],
      sacrifice: [
        "Perfectionism — good enough ships; perfect does not",
        "Multitasking — single-task this project until delivery",
      ],
    };
  }

  // Stabilize
  return {
    cut: [
      "Out-of-scope requests arriving after today",
      "Context-switching habits — batch your communication windows",
    ],
    delay: [
      "Lower-priority tasks competing for daily focus hours",
      "Unnecessary process overhead",
    ],
    sacrifice: [
      "The illusion that more time will appear — it will not",
    ],
  };
}

function buildSlipPrevention(
  recoveryType: RecoveryType,
  daysLeft: number,
  realisticPace: number,
  dailyHours: number
): SlipPrevention[] {
  const rules: SlipPrevention[] = [];

  rules.push({
    rule: "Set a hard daily end-check at the same time each day",
    reason: "Measuring daily progress prevents silent drift — the most common deadline killer.",
  });

  if (realisticPace > dailyHours * 0.8) {
    rules.push({
      rule: "Do not accept new tasks until this deadline passes",
      reason: `Your available capacity (${dailyHours}h/day) is already under pressure from this task alone.`,
    });
  }

  if (daysLeft < 3) {
    rules.push({
      rule: "Communicate status to stakeholders today",
      reason: "Short runways require proactive signaling — surprises at delivery are unrecoverable.",
    });
  }

  if (recoveryType === "Sacrifice" || recoveryType === "Compress") {
    rules.push({
      rule: "Break work into 90-minute blocks with 15-minute breaks",
      reason: "Sustained high-intensity output without recovery leads to compounding errors and slower velocity.",
    });
    rules.push({
      rule: "Define 'done' for each day before you start it",
      reason: "Vague daily goals are the origin of scope creep and lost hours.",
    });
  }

  if (recoveryType === "Stabilize") {
    rules.push({
      rule: "Tackle the highest-uncertainty work first each day",
      reason: "Unknown complexity hiding in late tasks is the ghost that haunts stable timelines.",
    });
  }

  rules.push({
    rule: "Track actual hours spent daily — not estimated",
    reason: "Estimation bias is already priced into your risk score. Reality-checks prevent cascading underestimates.",
  });

  return rules;
}

function buildSurvivalSummary(
  recoveryType: RecoveryType,
  failProb: number,
  daysLeft: number,
  task: Task
): string {
  if (recoveryType === "Impossible") {
    return `With ${daysLeft.toFixed(1)} days left and ${task.estimatedWorkload}h of work remaining, completion is mathematically out of reach. The only viable move is immediate scope renegotiation.`;
  }
  if (recoveryType === "Sacrifice") {
    return `Survival requires a ${failProb.toFixed(0)}% failure-risk override. Every discretionary hour must be redirected to this task. Non-essential commitments must be cut now — not tomorrow.`;
  }
  if (recoveryType === "Compress") {
    return `The timeline is salvageable but requires elevated daily output and strict scope control. Compression mode means no new requirements, no distractions, and daily progress checkpoints.`;
  }
  return `The timeline is under pressure but recoverable through disciplined pacing. Stay consistent, front-load hard work, and cut anything that competes for your focus.`;
}

// ─────────────────────────────────────────────
// MAIN ENGINE FUNCTION
// ─────────────────────────────────────────────
export function generateRecoveryPlan(input: RecoveryEngineInput): RecoveryPlan {
  const { task, prediction, now = new Date() } = input;

  const deadlineDate = new Date(task.deadline);
  const daysLeft = Math.max(0, (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  const workloadLeft = task.estimatedWorkload;
  const dailyHours = task.dailyAvailableHours;

  const recoveryType = determineRecoveryType(
    prediction.failureProbability,
    prediction.overloadScore,
    daysLeft,
    workloadLeft,
    dailyHours
  );

  const timeline = buildTimeline(daysLeft, workloadLeft, dailyHours, recoveryType, now);
  const tradeoffs = buildTradeoffs(recoveryType, prediction.failureProbability, task);
  const slipPrevention = buildSlipPrevention(
    recoveryType,
    daysLeft,
    prediction.realisticCompletionPace,
    dailyHours
  );
  const survivalSummary = buildSurvivalSummary(recoveryType, prediction.failureProbability, daysLeft, task);

  return {
    taskId: task.id,
    taskTitle: task.title,
    recoveryType,
    survivalSummary,
    timeline,
    tradeoffs,
    slipPrevention,
    originalTask: task,
    generatedAt: now.toISOString(),
  };
}
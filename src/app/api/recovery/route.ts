import { NextRequest, NextResponse } from "next/server";
import { Task } from "@/types/task";
import { PredictionResult } from "@/types/prediction";
import { generateRecoveryPlan } from "@/lib/recovery-engine";
import { geminiModel } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const { task, prediction }: { task: Task; prediction: PredictionResult } =
      await req.json();

    if (!task || !prediction) {
      return NextResponse.json(
        { error: "Missing task or prediction in request body." },
        { status: 400 }
      );
    }

    // 1. Always generate the full structural plan locally first.
    //    This gives us: recoveryType, timeline (kept as-is), and rule-based
    //    fallbacks for survivalSummary / tradeoffs / slipPrevention.
    const basePlan = generateRecoveryPlan({ task, prediction });

    // 2. Attempt to upgrade survivalSummary, tradeoffs, slipPrevention via Gemini.
    try {
      const prompt = `
You are Deadline Ghost, an AI productivity strategist. You speak with cold precision and controlled urgency — not dramatic, not friendly. Every word counts.

Task: ${task.title}
Workload remaining: ${task.estimatedWorkload} hours
Deadline: ${task.deadline}
Daily capacity: ${task.dailyAvailableHours} hours/day
Confidence: ${task.confidence}/10
Failure probability: ${prediction.failureProbability}%
Recovery classification: ${basePlan.recoveryType}

Generate ONLY valid JSON in this exact structure, with no markdown fences, no preamble, no trailing text:

{
  "survivalSummary": "1-2 sentence diagnosis. Ruthlessly specific. Reference the actual numbers.",
  "tradeoffs": {
    "cut": ["string", "string"],
    "delay": ["string", "string"],
    "sacrifice": ["string"]
  },
  "slipPrevention": [
    { "rule": "string", "reason": "string" },
    { "rule": "string", "reason": "string" },
    { "rule": "string", "reason": "string" }
  ]
}
`.trim();

      const result = await geminiModel.generateContent(prompt);
      const text = result.response.text();
      const cleaned = text.replace(/```json|```/g, "").trim();
     const geminiFields = JSON.parse(cleaned);

console.log("GEMINI RESPONSE:", geminiFields);

      // 3. Merge Gemini fields into the base plan — timeline is always local.
      const mergedPlan = {
        ...basePlan,
        survivalSummary:
          typeof geminiFields.survivalSummary === "string" && geminiFields.survivalSummary.trim()
            ? geminiFields.survivalSummary
            : basePlan.survivalSummary,
        tradeoffs:
          geminiFields.tradeoffs &&
          Array.isArray(geminiFields.tradeoffs.cut) &&
          Array.isArray(geminiFields.tradeoffs.delay) &&
          Array.isArray(geminiFields.tradeoffs.sacrifice)
            ? geminiFields.tradeoffs
            : basePlan.tradeoffs,
        slipPrevention:
          Array.isArray(geminiFields.slipPrevention) &&
          geminiFields.slipPrevention.length > 0 &&
          geminiFields.slipPrevention[0]?.rule
            ? geminiFields.slipPrevention
            : basePlan.slipPrevention,
      };

      return NextResponse.json({ plan: mergedPlan }, { status: 200 });
    } catch (geminiError) {
      // Gemini failed — return the fully rule-based plan. No user-visible error.
      console.error("[Recovery API] Gemini failed, using fallback:", geminiError);
      return NextResponse.json({ plan: basePlan }, { status: 200 });
    }
  } catch (err) {
    console.error("[Recovery API] Request error:", err);
    return NextResponse.json(
      { error: "Internal server error generating recovery plan." },
      { status: 500 }
    );
  }
}
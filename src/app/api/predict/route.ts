import { NextRequest, NextResponse } from "next/server";
import { predictTaskRisk } from "@/lib/predictor";

export async function POST(request: NextRequest) {
  try {
    const task = await request.json();
    if (!task) {
      return NextResponse.json(
        { error: "Invalid task parameter object." },
        { status: 400 }
      );
    }
    const result = predictTaskRisk(task);
    return NextResponse.json(result);
  } catch (error) {
    console.error("API Prediction Engine error:", error);
    return NextResponse.json(
      { error: "Failed to run predictions." },
      { status: 500 }
    );
  }
}

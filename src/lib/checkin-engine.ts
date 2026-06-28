import { Task } from "@/types/task";
import { CheckIn } from "@/types/checkin";

export function generateCheckIns(task: Task): CheckIn[] {
  const now = new Date();
  const deadline = new Date(task.deadline);
  const diffMs = deadline.getTime() - now.getTime();
  const totalHours = Math.max(1, Math.floor(diffMs / (1000 * 60 * 60)));

  // 2 check-ins minimum, 4 maximum — roughly one every 6 hours
  const checkpoints = Math.min(4, Math.max(2, Math.floor(totalHours / 6)));

  const questions = [
    "Did you start?",
    "What blocked you?",
    "How much progress did you make?",
    "Do survival odds need recalculation?",
  ];

  const checkIns: CheckIn[] = [];

  for (let i = 0; i < checkpoints; i++) {
    const checkTime = new Date(
      now.getTime() + ((i + 1) * diffMs) / (checkpoints + 1)
    );

    checkIns.push({
      id: Math.random().toString(36).slice(2, 9),
      taskId: task.id,
      scheduledFor: checkTime.toISOString(),
      status: "pending",
      question: questions[i % questions.length],
    });
  }

  return checkIns;
}
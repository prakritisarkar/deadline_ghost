export interface CheckIn {
  id: string;
  taskId: string;
  scheduledFor: string;
  status: "pending" | "completed" | "missed";
  question: string;
  response?: string;
  answeredAt?: string; // ISO timestamp — set when status becomes "completed"
}
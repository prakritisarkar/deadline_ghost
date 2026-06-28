"use client";

import React, { useState } from "react";
import { Task } from "@/types/task";
import { AlertOctagon, HelpCircle } from "lucide-react";
import { motion } from "framer-motion";

interface TaskFormProps {
  onAddTask: (task: Omit<Task, "id" | "createdAt">) => void;
}

const TaskForm: React.FC<TaskFormProps> = ({ onAddTask }) => {
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [estimatedWorkload, setEstimatedWorkload] = useState("");
  const [dailyAvailableHours, setDailyAvailableHours] = useState("");
  const [priority, setPriority] = useState<Task["priority"]>("medium");
  const [confidence, setConfidence] = useState(5);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = "A title is required to name your struggle.";
    }
    if (!deadline) {
      newErrors.deadline = "You must select the moment of reckoning.";
    }
    const workloadVal = parseFloat(estimatedWorkload);
    if (isNaN(workloadVal) || workloadVal <= 0) {
      newErrors.estimatedWorkload = "Estimated suffering must be greater than 0.";
    }
    const dailyVal = parseFloat(dailyAvailableHours);
    if (isNaN(dailyVal) || dailyVal <= 0 || dailyVal > 24) {
      newErrors.dailyAvailableHours = "Daily capacity must be between 0.1 and 24 hours.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    onAddTask({
      title: title.trim(),
      deadline,
      estimatedWorkload: workloadVal,
      dailyAvailableHours: dailyVal,
      priority,
      confidence,
    });

    // Reset form
    setTitle("");
    setDeadline("");
    setEstimatedWorkload("");
    setDailyAvailableHours("");
    setPriority("medium");
    setConfidence(5);
  };

  const workloadVal = parseFloat(estimatedWorkload);
  const dailyVal = parseFloat(dailyAvailableHours);
  const isWorkloadWarning = !isNaN(workloadVal) && !isNaN(dailyVal) && workloadVal < dailyVal; 

  return (
    <motion.div
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6 }}
      className="glass-dark border-glow-blue rounded-3xl p-8 border border-white/5 relative overflow-hidden"
    >
      {/* Absolute faint background glow */}
      <div className="absolute -top-24 -left-24 w-48 h-48 bg-ghost-blue/5 rounded-full blur-3xl pointer-events-none" />

      <h2 className="text-2xl font-black uppercase tracking-wider mb-6 flex items-center gap-3">
        <span className="text-blood-red">FEED</span> THE GHOST
      </h2>
      <p className="text-xs text-white/50 mb-8 leading-relaxed">
        Input the raw parameters of your task. Do not try to cheat the math; the ghost sees through all optimistic delusions.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Task Title */}
        <div>
          <label htmlFor="title" className="block text-xs font-bold uppercase tracking-widest text-white/70 mb-2">
            Struggle Name (Title)
          </label>
          <input
            id="title"
            type="text"
            placeholder="e.g. Rewrite Legacy Database Architecture"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-black border border-white/10 text-white placeholder-white/20 focus:outline-none focus:border-ghost-blue focus:ring-1 focus:ring-ghost-blue transition-all text-sm font-medium"
          />
          {errors.title && <p className="text-blood-red text-xs mt-1.5 font-mono">{errors.title}</p>}
        </div>

        {/* Deadline */}
        <div>
          <label htmlFor="deadline" className="block text-xs font-bold uppercase tracking-widest text-white/70 mb-2">
            Moment of Reckoning (Deadline)
          </label>
          <input
            id="deadline"
            type="datetime-local"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-black border border-white/10 text-white focus:outline-none focus:border-ghost-blue focus:ring-1 focus:ring-ghost-blue transition-all text-sm font-medium scheme-dark"
          />
          {errors.deadline && <p className="text-blood-red text-xs mt-1.5 font-mono">{errors.deadline}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Estimated Workload */}
          <div>
            <label htmlFor="estimatedWorkload" className="block text-xs font-bold uppercase tracking-widest text-white/70 mb-2">
              Suffering Hours
            </label>
            <input
              id="estimatedWorkload"
              type="number"
              step="any"
              placeholder="e.g. 24"
              value={estimatedWorkload}
              onChange={(e) => setEstimatedWorkload(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-black border border-white/10 text-white placeholder-white/20 focus:outline-none focus:border-ghost-blue focus:ring-1 focus:ring-ghost-blue transition-all text-sm font-medium"
            />
            {errors.estimatedWorkload && (
              <p className="text-blood-red text-xs mt-1.5 font-mono">{errors.estimatedWorkload}</p>
            )}
          </div>

          {/* Daily Available Hours */}
          <div>
            <label htmlFor="dailyAvailableHours" className="block text-xs font-bold uppercase tracking-widest text-white/70 mb-2">
              Sanity Capacity
            </label>
            <input
              id="dailyAvailableHours"
              type="number"
              step="any"
              placeholder="e.g. 4"
              value={dailyAvailableHours}
              onChange={(e) => setDailyAvailableHours(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-black border border-white/10 text-white placeholder-white/20 focus:outline-none focus:border-ghost-blue focus:ring-1 focus:ring-ghost-blue transition-all text-sm font-medium"
            />
            {errors.dailyAvailableHours && (
              <p className="text-blood-red text-xs mt-1.5 font-mono">{errors.dailyAvailableHours}</p>
            )}
          </div>
        </div>

        {/* Priority & Confidence Container */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 rounded-2xl bg-white/[0.02] border border-white/5">
          {/* Priority */}
          <div>
            <label htmlFor="priority" className="block text-xs font-bold uppercase tracking-widest text-white/70 mb-2">
              Threat level
            </label>
            <select
              id="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Task["priority"])}
              className="w-full px-4 py-2.5 rounded-xl bg-black border border-white/10 text-white focus:outline-none focus:border-ghost-blue transition-all text-sm font-bold uppercase tracking-wide cursor-pointer"
            >
              <option value="low" className="bg-black text-white/50">Low Threat</option>
              <option value="medium" className="bg-black text-ghost-blue">Medium Threat</option>
              <option value="high" className="bg-black text-amber-warning">High Threat</option>
              <option value="critical" className="bg-black text-blood-red">Critical Threat</option>
            </select>
          </div>

          {/* Confidence Slider */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label htmlFor="confidence" className="text-xs font-bold uppercase tracking-widest text-white/70 flex items-center gap-1.5">
                Delusion Quotient{" "}
                <span className="cursor-help text-white/30" title="How realistic is this time estimate? 10 = absolute certainty, 1 = pure hope.">
                  <HelpCircle className="w-3.5 h-3.5" />
                </span>
              </label>
              <span className="text-xs font-mono font-bold text-ghost-blue">{confidence}/10</span>
            </div>
            <input
              id="confidence"
              type="range"
              min="1"
              max="10"
              value={confidence}
              onChange={(e) => setConfidence(parseInt(e.target.value))}
              className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-ghost-blue focus:outline-none"
            />
            <div className="flex justify-between text-[10px] text-white/40 font-mono mt-1">
              <span>Doomed</span>
              <span>Certain</span>
            </div>
          </div>
        </div>

        {/* Dynamic warning banner if workload ratio is problematic */}
        {!isNaN(workloadVal) && !isNaN(dailyVal) && workloadVal > dailyVal && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="flex items-start gap-3 p-4 rounded-xl bg-blood-red/10 border border-blood-red/20 text-blood-red text-xs"
          >
            <AlertOctagon className="w-5 h-5 shrink-0 animate-bounce" />
            <div>
              <span className="font-bold uppercase tracking-wider block mb-0.5">Slight Delay Foreseen</span>
              Workload exceeds daily capacity. The ghost predicts timeline stretch unless adjustments are made.
            </div>
          </motion.div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full py-4 bg-blood-red text-white hover:bg-red-700 font-bold rounded-2xl border-glow-red transition-all duration-300 transform active:scale-95 cursor-pointer text-sm uppercase tracking-widest"
        >
          Submit to the Engine
        </button>
      </form>
    </motion.div>
  );
};

export default TaskForm;

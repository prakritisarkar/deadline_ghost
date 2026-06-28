"use client";

import { predictTaskRisk } from "@/lib/predictor";
import React, { useState, useMemo } from "react";
import { Task } from "@/types/task";
import TaskCard from "./TaskCard";
import { calculateTaskMetrics } from "@/lib/task-utils";
import { Ghost, ShieldAlert, ArrowUpDown, Filter } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

interface TaskListProps {
  tasks: Task[];
  onDeleteTask: (id: string) => void;
  onSummonRecovery?: (task: Task) => void;
  selectedTaskId?: string | null;
  onSelectTask?: (id: string) => void;
}

type SortOption   = "urgency" | "deadline" | "title" | "priority";
type FilterOption = "all" | "haunted" | "danger" | "warning" | "calm";

const FILTER_STYLES: Record<
  FilterOption,
  { active: { color: string; bg: string; border: string; glow: string }; label: string }
> = {
  all:     { label: "All",     active: { color: "#ffffff", bg: "rgba(255,255,255,0.12)", border: "rgba(255,255,255,0.25)", glow: "0 0 12px rgba(255,255,255,0.10)" } },
  haunted: { label: "Haunted", active: { color: "#000",    bg: "#FF0000",                 border: "rgba(255,0,0,0.60)",     glow: "0 0 16px rgba(255,0,0,0.40)"     } },
  danger:  { label: "Danger",  active: { color: "#000",    bg: "#FFB800",                 border: "rgba(255,184,0,0.60)",   glow: "0 0 16px rgba(255,184,0,0.35)"   } },
  warning: { label: "Warning", active: { color: "#000",    bg: "#00F2FF",                 border: "rgba(0,242,255,0.60)",   glow: "0 0 16px rgba(0,242,255,0.30)"   } },
  calm:    { label: "Calm",    active: { color: "#fff",    bg: "rgba(255,255,255,0.08)",   border: "rgba(255,255,255,0.20)", glow: "0 0 10px rgba(255,255,255,0.08)" } },
};

const TaskList: React.FC<TaskListProps> = ({
  tasks,
  onDeleteTask,
  onSummonRecovery,
  selectedTaskId = null,
  onSelectTask,
}) => {
  const [sortBy,   setSortBy]   = useState<SortOption>("urgency");
  const [filterBy, setFilterBy] = useState<FilterOption>("all");

  const now = useMemo(() => new Date(), [tasks]);

  const priorityRank = { critical: 4, high: 3, medium: 2, low: 1 };

  const processedTasks = useMemo(() => {
    return tasks
      .map((task) => ({
        ...task,
        metrics:    calculateTaskMetrics(task, now),
        prediction: predictTaskRisk(task, now),
      }))
      .filter((item) => {
        if (filterBy === "all") return true;
        const riskMap: Record<string, FilterOption> = {
          safe:      "calm",
          warning:   "warning",
          haunted:   "haunted",
          dangerous: "danger",
          critical:  "danger",
        };
        return riskMap[item.prediction.riskLevel] === filterBy;
      })
      .sort((a, b) => {
        if (sortBy === "urgency")  return b.metrics.urgencyScore - a.metrics.urgencyScore;
        if (sortBy === "deadline") return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
        if (sortBy === "title")    return a.title.localeCompare(b.title);
        if (sortBy === "priority") return priorityRank[b.priority] - priorityRank[a.priority];
        return 0;
      });
  }, [tasks, sortBy, filterBy, now]);

  return (
    <div className="space-y-8">
      {/* Controls bar */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between p-5 glass-dark rounded-3xl border border-white/5"
      >
        {/* Filter tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-white/35 flex items-center gap-1.5 mr-2 font-mono">
            <Filter className="w-3.5 h-3.5" /> Filter
          </span>
          {(Object.entries(FILTER_STYLES) as [FilterOption, typeof FILTER_STYLES[FilterOption]][]).map(
            ([opt, cfg]) => {
              const isSelected = filterBy === opt;
              return (
                <motion.button
                  key={opt}
                  onClick={() => setFilterBy(opt)}
                  whileTap={{ scale: 0.93 }}
                  className="px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer font-mono"
                  style={
                    isSelected
                      ? {
                          color:           cfg.active.color,
                          backgroundColor: cfg.active.bg,
                          border:          `1px solid ${cfg.active.border}`,
                          boxShadow:       cfg.active.glow,
                        }
                      : {
                          color:           "rgba(255,255,255,0.40)",
                          backgroundColor: "rgba(255,255,255,0.03)",
                          border:          "1px solid rgba(255,255,255,0.07)",
                        }
                  }
                >
                  {cfg.label}
                </motion.button>
              );
            }
          )}
        </div>

        {/* Sort select */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-white/35 flex items-center gap-1.5 mr-1 font-mono">
            <ArrowUpDown className="w-3.5 h-3.5" /> Sort
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-3 py-2 rounded-xl bg-black border border-white/10 text-[10px] font-bold uppercase tracking-wider text-white focus:outline-none focus:border-ghost-blue transition-all cursor-pointer font-mono"
          >
            <option value="urgency">Ghost Threat Index</option>
            <option value="deadline">Time Remaining</option>
            <option value="priority">Threat Level</option>
            <option value="title">Title Alphabetical</option>
          </select>
        </div>
      </motion.div>

      {/* Task grid with staggered entrance */}
      <AnimatePresence mode="popLayout">
        {processedTasks.length > 0 ? (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {processedTasks.map((task, index) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, y: 28, scale: 0.95 }}
                animate={{ opacity: 1, y: 0,  scale: 1    }}
                exit={{    opacity: 0, y: 16, scale: 0.94 }}
                transition={{
                  duration: 0.4,
                  ease: [0.16, 1, 0.3, 1],
                  delay: index * 0.06,
                }}
                className="h-full"
              >
                <TaskCard
                  task={task}
                  onDelete={onDeleteTask}
                  onSummonRecovery={onSummonRecovery}
                  now={now}
                  isActive={selectedTaskId === task.id}
                  onSelect={onSelectTask}
                />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1,  scale: 1    }}
            className="p-16 text-center glass-dark rounded-3xl border border-white/5 flex flex-col items-center justify-center gap-6"
          >
            {filterBy === "all" ? (
              <>
                <div className="w-16 h-16 rounded-full glass-dark flex items-center justify-center border-glow-blue border border-ghost-blue/20">
                  <Ghost className="w-8 h-8 text-ghost-blue animate-pulse" />
                </div>
                <div className="max-w-md">
                  <h3 className="text-xl font-bold uppercase tracking-widest text-white mb-2">
                    YOUR TIMELINE IS CLEAR
                  </h3>
                  <p className="text-xs text-white/40 leading-relaxed font-mono">
                    No active threats detected. The ghost lies in wait...
                    Feed the engine to track your impending deadlines.
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="w-16 h-16 rounded-full glass-dark flex items-center justify-center border-glow-red border border-blood-red/20">
                  <ShieldAlert className="w-8 h-8 text-blood-red animate-pulse" />
                </div>
                <div className="max-w-md">
                  <h3 className="text-xl font-bold uppercase tracking-widest text-white mb-2">
                    NO TASKS IN {filterBy.toUpperCase()} THREAT
                  </h3>
                  <p className="text-xs text-white/40 leading-relaxed font-mono">
                    You have successfully contained all risks under this level.
                    Keep checking other sectors of the engine.
                  </p>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TaskList;
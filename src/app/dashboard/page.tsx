"use client";

import React, { useState, useEffect } from "react";
import { Task } from "@/types/task";
import { RecoveryPlan } from "@/types/recovery";
import { PredictionResult } from "@/types/prediction";
import RecoveryPanel from "@/components/recovery/RecoveryPanel";
import TaskForm from "@/components/task/TaskForm";
import TaskList from "@/components/task/TaskList";
import { calculateTaskMetrics } from "@/lib/task-utils";
import { predictTaskRisk } from "@/lib/predictor";
import { generateRecoveryPlan } from "@/lib/recovery-engine";
import { Ghost, ArrowLeft, Skull, Clock, Activity, Zap } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // ── Recovery modal state — single owner ───────────────────────────────
  const [recoveryPlan, setRecoveryPlan] = useState<RecoveryPlan | null>(null);
  const [isRecoveryLoading, setIsRecoveryLoading] = useState(false);

  // Load tasks from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("deadline-ghost-tasks");
      if (stored) setTasks(JSON.parse(stored));
    } catch (e) {
      console.error("Failed to load tasks from localStorage:", e);
    }
    setIsLoaded(true);
  }, []);

  // ── Centralised save ───────────────────────────────────────────────────
  const saveTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
    try {
      localStorage.setItem("deadline-ghost-tasks", JSON.stringify(newTasks));
    } catch (e) {
      console.error("Failed to save tasks to localStorage:", e);
    }
  };

  const handleAddTask = (taskData: Omit<Task, "id" | "createdAt">) => {
    const newTask: Task = {
      ...taskData,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    };
    saveTasks([newTask, ...tasks]);
  };

  const handleDeleteTask = (id: string) => {
    saveTasks(tasks.filter((t) => t.id !== id));
  };

  // ── Recovery plan summoning ────────────────────────────────────────────
  // Called by TaskCard via TaskList. Hits the API (which tries Gemini then
  // falls back internally). If the network call itself fails, falls back to
  // pure local generation here.
  const handleSummonRecovery = async (task: Task) => {
    setRecoveryPlan(null);
    setIsRecoveryLoading(true);

    const prediction: PredictionResult = predictTaskRisk(task);

    try {
      const res = await fetch("/api/recovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task, prediction }),
      });

      if (res.ok) {
        const data = await res.json();
        // API always returns { plan: RecoveryPlan }
        setRecoveryPlan(data.plan);
      } else {
        // Non-2xx — use local fallback
        setRecoveryPlan(generateRecoveryPlan({ task, prediction }));
      }
    } catch {
      // Network error — use local fallback
      setRecoveryPlan(generateRecoveryPlan({ task, prediction }));
    } finally {
      setIsRecoveryLoading(false);
    }
  };

  const handleCloseRecovery = () => {
    setRecoveryPlan(null);
    setIsRecoveryLoading(false);
  };

  // ── Recalibration persistence ──────────────────────────────────────────
  const handleTaskRecalibration = (updatedTask: Task) => {
    const updatedTasks = tasks.map((t) =>
      t.id === updatedTask.id ? updatedTask : t
    );
    saveTasks(updatedTasks);
  };

  // ── Stats ──────────────────────────────────────────────────────────────
  const stats = React.useMemo(() => {
    const now = new Date();
    let totalWorkload = 0;
    let sumUrgency = 0;
    let doomedTasksCount = 0;
    let criticalVectorsCount = 0;

    tasks.forEach((t) => {
      const metrics = calculateTaskMetrics(t, now);
      const prediction = predictTaskRisk(t, now);
      totalWorkload += t.estimatedWorkload;
      sumUrgency += metrics.urgencyScore;
      if (metrics.isOverdue || metrics.workloadRatio > 1.0) doomedTasksCount++;
      if (prediction.failureProbability > 70) criticalVectorsCount++;
    });

    const averageUrgency =
      tasks.length > 0 ? Math.round(sumUrgency / tasks.length) : 0;

    return {
      totalTasks: tasks.length,
      totalWorkload: Math.round(totalWorkload * 10) / 10,
      averageUrgency,
      doomedTasksCount,
      criticalVectorsCount,
    };
  }, [tasks]);

  // ── Threat banner ──────────────────────────────────────────────────────
  const getThreatStatus = (avg: number, doomed: number) => {
    if (doomed > 0 || avg >= 80) {
      return {
        label: "CRITICAL BREACH",
        desc: "Severe deadline slippage predicted. Immediate Exorcism required.",
        color: "text-blood-red text-glow-red animate-pulse",
        glow: "border border-blood-red/30 border-glow-red",
        bannerBg: "bg-blood-red/10",
      };
    }
    if (avg >= 40) {
      return {
        label: "TIMELINE INSTABILITY",
        desc: "Slight timeline drift detected. Monitor your capacity levels.",
        color: "text-amber-warning text-glow-amber",
        glow: "border border-amber-warning/30 border-glow-amber",
        bannerBg: "bg-amber-warning/10",
      };
    }
    return {
      label: "STABLE CONTAINMENT",
      desc: "All active vectors are currently within safe operational capacity.",
      color: "text-ghost-blue text-glow-blue",
      glow: "border border-ghost-blue/30 border-glow-blue",
      bannerBg: "bg-ghost-blue/10",
    };
  };

  const threat = getThreatStatus(stats.averageUrgency, stats.doomedTasksCount);

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Ghost className="w-12 h-12 text-ghost-blue animate-bounce" />
          <span className="text-sm font-mono tracking-widest text-white/50 uppercase">
            Loading Sector...
          </span>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white selection:bg-blood-red selection:text-white pb-24">
      {/* Top Navbar */}
      <div className="w-full px-6 py-4 border-b border-white/5 bg-black/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link
            id="back-home-btn"
            href="/"
            className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/50 hover:text-white transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to transmission
          </Link>
          <div className="flex items-center gap-2">
            <Ghost className="w-6 h-6 text-blood-red" />
            <span className="text-sm font-bold tracking-tighter text-white">
              DEADLINE GHOST
            </span>
          </div>
          <div className="px-3 py-1 bg-white/5 rounded-full border border-white/10 font-mono text-[10px] text-white/40">
            SYSTEM STATUS: ONLINE
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-2">
            CONTROL <span className="text-blood-red">SECTOR</span>
          </h1>
          <p className="text-sm text-white/50 font-medium">
            Analyze delay vectors, adjust capacity thresholds, and avert project doom.
          </p>
        </div>

        {/* Threat Status Banner */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-6 rounded-3xl mb-12 flex flex-col md:row md:items-center justify-between gap-6 ${threat.glow} ${threat.bannerBg}`}
        >
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-2xl glass-dark border border-white/10 shrink-0">
              <Skull className={`w-6 h-6 ${threat.color}`} />
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-xs font-bold uppercase tracking-widest text-white/40 font-mono">
                  STATUS OVERVIEW:
                </span>
                <span className={`text-base font-black uppercase font-mono ${threat.color}`}>
                  {threat.label}
                </span>
              </div>
              <p className="text-xs text-white/70 mt-1 max-w-2xl font-mono leading-relaxed">
                {threat.desc}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-8 px-6 py-2 rounded-2xl bg-black/40 border border-white/5 font-mono text-xs shrink-0 self-start md:self-auto">
            <div>
              <span className="text-white/30 block text-[9px] uppercase tracking-wider">
                DOOMED VECTORS
              </span>
              <span
                className={`text-lg font-bold ${
                  stats.doomedTasksCount > 0
                    ? "text-blood-red animate-pulse"
                    : "text-white/80"
                }`}
              >
                {stats.doomedTasksCount}
              </span>
            </div>
            <div className="w-[1px] h-8 bg-white/10" />
            <div>
              <span className="text-white/30 block text-[9px] uppercase tracking-wider">
                THREAT LEVEL
              </span>
              <span className={`text-lg font-bold ${threat.color}`}>
                {stats.averageUrgency}%
              </span>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {[
            {
              label: "Tracked Struggle Vectors",
              value: stats.totalTasks,
              desc: "Active tasks registered in local memory",
              icon: <Activity className="w-5 h-5 text-ghost-blue" />,
            },
            {
              label: "Total Workload Hours",
              value: `${stats.totalWorkload}h`,
              desc: "Total estimated suffering remaining",
              icon: <Clock className="w-5 h-5 text-ghost-blue" />,
            },
            {
              label: "Average Threat Index",
              value: `${stats.averageUrgency}%`,
              desc: "Overall risk of project delay",
              icon: <Skull className="w-5 h-5 text-blood-red" />,
            },
            {
              label: "Recovery Eligible",
              value: stats.criticalVectorsCount,
              desc: `Task${stats.criticalVectorsCount !== 1 ? "s" : ""} with >70% failure risk — summon recovery plan`,
              icon: (
                <Zap
                  className={`w-5 h-5 ${
                    stats.criticalVectorsCount > 0
                      ? "text-blood-red"
                      : "text-white/30"
                  }`}
                />
              ),
            },
          ].map((item, index) => (
            <div
              key={index}
              className="p-6 glass-dark rounded-3xl border border-white/5 flex flex-col justify-between"
            >
              <div className="flex justify-between items-start mb-4">
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/40 max-w-[150px] leading-tight">
                  {item.label}
                </span>
                <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                  {item.icon}
                </div>
              </div>
              <div>
                <div
                  className={`text-3xl font-black font-mono tracking-tight mb-1 ${
                    index === 3 && stats.criticalVectorsCount > 0
                      ? "text-blood-red"
                      : "text-white"
                  }`}
                >
                  {item.value}
                </div>
                <div className="text-[10px] text-white/30 leading-snug font-mono">
                  {item.desc}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Dashboard Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-1 lg:sticky lg:top-28">
            <TaskForm onAddTask={handleAddTask} />
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-2xl font-black uppercase tracking-wider mb-6 flex items-center gap-3">
              <span className="text-ghost-blue">ACTIVE</span> VECTORS
            </h2>
            <TaskList
              tasks={tasks}
              onDeleteTask={handleDeleteTask}
              onSummonRecovery={handleSummonRecovery}
            />
          </div>
        </div>
      </div>

      {/* Single RecoveryPanel instance */}
      <RecoveryPanel
        plan={recoveryPlan}
        isLoading={isRecoveryLoading}
        onClose={handleCloseRecovery}
        onTaskRecalibrated={handleTaskRecalibration}
      />
    </main>
  );
}
"use client";

import React from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Clock, TrendingDown } from "lucide-react";

const ProblemSection = () => {
    return (
        <section id="problem" className="py-32 px-6 relative">
            <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                    <div>
                        <span className="text-blood-red font-bold tracking-widest uppercase text-sm mb-6 block">
                            The Failure Loop
                        </span>
                        <h2 className="text-4xl md:text-6xl font-black mb-8 leading-tight">
                            HUMANS ARE OPTIMISTIC. <br />
                            <span className="text-white/30 italic">DEADLINES ARE NOT.</span>
                        </h2>
                        <p className="text-lg text-white/50 mb-12 leading-relaxed max-w-lg">
                            92% of professionals underestimate the time required for complex tasks.
                            We call this the "Eternal Delay". You call it "Working hard".
                        </p>

                        <div className="space-y-6">
                            {[
                                { icon: <Clock className="w-5 h-5" />, label: "Underestimation Bias", value: "+40% Delay" },
                                { icon: <TrendingDown className="w-5 h-5" />, label: "Productivity Drift", value: "2.4h/day Lost" },
                                { icon: <AlertTriangle className="w-5 h-5" />, label: "Burnout Probability", value: "High Risk" },
                            ].map((item, index) => (
                                <div key={index} className="flex items-center justify-between p-4 glass-dark rounded-xl border border-white/5">
                                    <div className="flex items-center gap-3 text-white/70">
                                        {item.icon}
                                        <span className="font-bold">{item.label}</span>
                                    </div>
                                    <span className="text-blood-red font-mono font-bold animate-pulse">{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="relative">
                        <div className="aspect-square rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
                            <motion.div
                                animate={{
                                    scale: [1, 1.1, 1],
                                    opacity: [0.3, 0.6, 0.3]
                                }}
                                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                                className="absolute inset-0 bg-blood-red/10 blur-[100px]"
                            />
                            <div className="relative z-10 text-center p-8">
                                <div className="text-8xl font-black text-blood-red mb-4 drop-shadow-[0_0_20px_rgba(255,0,0,0.5)]">
                                    74%
                                </div>
                                <div className="text-xl font-bold uppercase tracking-widest text-white/70">
                                    Project Failure Rate
                                </div>
                                <div className="mt-8 text-xs text-amber-warning font-mono">
                                    [SYSTEM WARNING]: CRITICAL DRIFT DETECTED
                                </div>
                            </div>
                        </div>

                        {/* Ominous secondary elements */}
                        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-ghost-blue/10 blur-[60px] rounded-full" />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ProblemSection;

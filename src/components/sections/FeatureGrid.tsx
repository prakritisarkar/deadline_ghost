"use client";

import React from "react";
import { motion } from "framer-motion";
import { Brain, Zap, Bell, Repeat, Eye } from "lucide-react";

const features = [
    {
        title: "Risk Prediction",
        desc: "Real-time failure probability based on historical drift and focus loss.",
        icon: <Brain className="w-6 h-6" />,
        style: "border-glow-blue text-ghost-blue"
    },
    {
        title: "Emergency Recovery",
        desc: "Instant prioritization protocols when detection hits 80% failure risk.",
        icon: <Zap className="w-6 h-6" />,
        style: "border-glow-red text-blood-red"
    },
    {
        title: "Ghost Check-ins",
        desc: "AI-driven nudges that refuse to accept 'In Progress' as an answer.",
        icon: <Bell className="w-6 h-6" />,
        style: "text-white/80"
    },
    {
        title: "Dynamic Replanning",
        desc: "As reality changes, your timeline adapts automatically. No manual tweaks.",
        icon: <Repeat className="w-6 h-6" />,
        style: "text-white/80"
    },
    {
        title: "Focus Drift Detection",
        desc: "Biometric and behavior analysis to see when your mind leaves the task.",
        icon: <Eye className="w-6 h-6" />,
        style: "border-glow-blue text-ghost-blue"
    }
];

const FeatureGrid = () => {
    return (
        <section id="features" className="py-32 px-6">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:row items-end justify-between mb-20 gap-8">
                    <div className="max-w-2xl">
                        <h2 className="text-4xl md:text-6xl font-black mb-6 leading-tight uppercase">
                            TOOLS FOR THE <br />
                            <span className="text-blood-red">OBSESSED.</span>
                        </h2>
                        <p className="text-white/50 text-lg">
                            Generic todo apps are for people with time to waste. Deadline Ghost is for people who must not fail.
                        </p>
                    </div>
                    <div className="px-6 py-2 border border-white/10 rounded-full font-mono text-xs text-white/40 glass-dark">
                        SYSTEM STATUS: ACTIVE
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {features.map((feature, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className={`p-10 glass-dark rounded-[2.5rem] border border-white/5 flex flex-col justify-between aspect-square lg:aspect-auto min-h-[320px] hover:bg-white/[0.02] transition-colors group ${feature.style.includes('border-glow') ? feature.style : ''}`}
                        >
                            <div className={`w-12 h-12 rounded-xl glass-dark flex items-center justify-center mb-12 group-hover:scale-110 transition-transform ${feature.style}`}>
                                {feature.icon}
                            </div>

                            <div>
                                <h3 className="text-2xl font-black mb-4 uppercase tracking-tighter">{feature.title}</h3>
                                <p className="text-white/40 leading-relaxed">
                                    {feature.desc}
                                </p>
                            </div>
                        </motion.div>
                    ))}

                    {/* Call to action card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="p-10 bg-blood-red rounded-[2.5rem] flex flex-col items-center justify-center text-center group cursor-pointer border-glow-red"
                    >
                        <h3 className="text-3xl font-black mb-6 uppercase leading-[0.9]">
                            STOP <br /> FALLING <br /> BEHIND.
                        </h3>
                        <button className="px-8 py-3 bg-white text-black font-bold rounded-xl group-hover:scale-110 transition-transform">
                            Join Now
                        </button>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default FeatureGrid;

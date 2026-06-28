"use client";

import React from "react";
import { motion } from "framer-motion";
import { Database, Search, ShieldCheck, Flame } from "lucide-react";

const steps = [
    {
        title: "INPUT",
        desc: "Feed the ghost your raw data. No lies allowed.",
        icon: <Database className="w-8 h-8 text-white/50" />,
        color: "white"
    },
    {
        title: "PREDICTION",
        desc: "The AI calculates 14,000+ failure vectors.",
        icon: <Search className="w-8 h-8 text-ghost-blue" />,
        color: "ghost-blue"
    },
    {
        title: "RECOVERY",
        desc: "Receive the protocol to avert disaster.",
        icon: <Flame className="w-8 h-8 text-blood-red" />,
        color: "blood-red"
    },
    {
        title: "SUCCESS",
        desc: "Reach the deadline. Alive and on time.",
        icon: <ShieldCheck className="w-8 h-8 text-amber-warning" />,
        color: "amber-warning"
    }
];

const HowItWorks = () => {
    return (
        <section id="how-it-works" className="py-32 px-6 bg-gradient-to-b from-black to-[#050505]">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-24">
                    <h2 className="text-4xl md:text-5xl font-black mb-6">THE PREDICTION PROTOCOL</h2>
                    <p className="text-white/50 max-w-xl mx-auto">
                        A four-stage cycle designed to eliminate uncertainty and ensure results.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {steps.map((step, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 }}
                            className="relative p-8 glass-dark rounded-3xl border border-white/5 hover:border-white/20 transition-all group"
                        >
                            <div className="mb-6 group-hover:scale-110 transition-transform duration-500">
                                {step.icon}
                            </div>
                            <h3 className="text-xl font-black mb-3 tracking-widest">{step.title}</h3>
                            <p className="text-sm text-white/50 leading-relaxed">
                                {step.desc}
                            </p>

                            {/* Connector line for desktop */}
                            {index < steps.length - 1 && (
                                <div className="hidden md:block absolute top-1/2 -right-2 translate-y-[-50%] w-4 h-[1px] bg-white/20" />
                            )}
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default HowItWorks;

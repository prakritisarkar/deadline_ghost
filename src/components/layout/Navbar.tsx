"use client";

import React, { useState } from "react";
import { Ghost, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4">
            <div className="max-w-7xl mx-auto flex items-center justify-between glass-dark rounded-2xl px-6 py-3 border-glow-blue">
                <Link href="/" className="flex items-center gap-2 cursor-pointer">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 260, damping: 20 }}
                    >
                        <Ghost className="w-8 h-8 text-ghost-blue" />
                    </motion.div>
                    <span className="text-xl font-bold tracking-tighter text-glow-blue">
                        DEADLINE GHOST
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white/70">
                    <a href="#problem" className="hover:text-white transition-colors">The Haunting</a>
                    <a href="#how-it-works" className="hover:text-white transition-colors">Prediction</a>
                    <a href="#features" className="hover:text-white transition-colors">Exorcism</a>
                </div>

                {/* Desktop Buttons */}
                <div className="hidden md:flex items-center gap-4">
                    <Link href="/dashboard" className="px-5 py-2 rounded-xl text-sm font-bold bg-white/5 text-white border border-white/10 hover:bg-white hover:text-black transition-all duration-300">
                        Login
                    </Link>
                    <Link href="/dashboard" className="px-5 py-2 rounded-xl text-sm font-bold bg-blood-red text-white hover:bg-red-700 transition-all duration-300 border-glow-red">
                        Join the Hunt
                    </Link>
                </div>

                {/* Mobile Menu Button */}
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="md:hidden p-2 text-white/70 hover:text-white transition-colors"
                    aria-label="Toggle menu"
                >
                    {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </div>

            {/* Mobile Menu Panel */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.2 }}
                        className="md:hidden mt-2 p-6 glass-dark rounded-2xl border border-white/10 flex flex-col gap-6"
                    >
                        <div className="flex flex-col gap-4 text-center">
                            <a
                                href="#problem"
                                onClick={() => setIsOpen(false)}
                                className="text-white/70 hover:text-white font-medium py-2 border-b border-white/5 transition-colors"
                            >
                                The Haunting
                            </a>
                            <a
                                href="#how-it-works"
                                onClick={() => setIsOpen(false)}
                                className="text-white/70 hover:text-white font-medium py-2 border-b border-white/5 transition-colors"
                            >
                                Prediction
                            </a>
                            <a
                                href="#features"
                                onClick={() => setIsOpen(false)}
                                className="text-white/70 hover:text-white font-medium py-2 border-b border-white/5 transition-colors"
                            >
                                Exorcism
                            </a>
                        </div>
                        <div className="flex flex-col gap-3">
                            <Link
                                href="/dashboard"
                                onClick={() => setIsOpen(false)}
                                className="w-full py-3 rounded-xl text-center text-sm font-bold bg-white/5 text-white border border-white/10 hover:bg-white hover:text-black transition-all"
                            >
                                Login
                            </Link>
                            <Link
                                href="/dashboard"
                                onClick={() => setIsOpen(false)}
                                className="w-full py-3 rounded-xl text-center text-sm font-bold bg-blood-red text-white hover:bg-red-700 transition-all border-glow-red"
                            >
                                Join the Hunt
                            </Link>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

export default Navbar;

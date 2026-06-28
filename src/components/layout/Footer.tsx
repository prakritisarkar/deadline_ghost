import React from "react";
import { Ghost } from "lucide-react";

const TwitterIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...props}
    >
        <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
    </svg>
);

const GithubIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...props}
    >
        <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
    </svg>
);

const LinkedinIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...props}
    >
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
    </svg>
);

const Footer = () => {
    return (
        <footer className="relative z-10 border-t border-white/10 bg-black py-12 px-6">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
                <div className="col-span-1 md:col-span-2">
                    <div className="flex items-center gap-2 mb-6">
                        <Ghost className="w-6 h-6 text-blood-red" />
                        <span className="text-lg font-bold tracking-tighter">DEADLINE GHOST</span>
                    </div>
                    <p className="text-white/50 text-sm max-w-sm leading-relaxed">
                        The only AI that refuses to let you lie to yourself.
                        Stop underestimating. Start predicting.
                    </p>
                </div>

                <div>
                    <h4 className="text-sm font-bold mb-6 text-white uppercase tracking-widest">Protocol</h4>
                    <ul className="space-y-4 text-sm text-white/50">
                        <li><a href="#" className="hover:text-blood-red transition-colors">Risk Prediction</a></li>
                        <li><a href="#" className="hover:text-blood-red transition-colors">Emergency Recovery</a></li>
                        <li><a href="#" className="hover:text-blood-red transition-colors">Ghost Check-ins</a></li>
                    </ul>
                </div>

                <div>
                    <h4 className="text-sm font-bold mb-6 text-white uppercase tracking-widest">Transmission</h4>
                    <div className="flex gap-4">
                        <a href="#" className="p-2 glass-dark rounded-lg hover:border-blood-red transition-colors">
                            <TwitterIcon className="w-5 h-5 text-white/70" />
                        </a>
                        <a href="#" className="p-2 glass-dark rounded-lg hover:border-blood-red transition-colors">
                            <GithubIcon className="w-5 h-5 text-white/70" />
                        </a>
                        <a href="#" className="p-2 glass-dark rounded-lg hover:border-blood-red transition-colors">
                            <LinkedinIcon className="w-5 h-5 text-white/70" />
                        </a>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-white/5 flex flex-col md:row items-center justify-between gap-4">
                <p className="text-xs text-white/30 truncate">
                    © 2026 Deadline Ghost. Your time is running out.
                </p>
                <div className="flex gap-8 text-xs text-white/30">
                    <a href="#" className="hover:text-white transition-colors">Privacy Cloak</a>
                    <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
                </div>
            </div>
        </footer>
    );
};

export default Footer;

'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface GaugeProps {
    value: number;
    max: number;
    label: string;
    unit: string;
    color: string;
    icon?: React.ReactNode;
}

export const Gauge: React.FC<GaugeProps> = ({ value, max, label, unit, color, icon }) => {
    const radius = 80;
    const circumference = 2 * Math.PI * radius;
    const progress = Math.min(Math.max(value / max, 0), 1);
    const offset = circumference - progress * circumference;

    return (
        <div className="flex flex-col items-center justify-center p-6 glass-card w-full aspect-square relative group">
            <div className="absolute top-4 left-4 text-white/50 group-hover:text-white/80 transition-colors">
                {icon}
            </div>

            <svg className="w-full h-full circular-progress" viewBox="0 0 200 200">
                <circle
                    cx="100"
                    cy="100"
                    r={radius}
                    fill="transparent"
                    stroke="rgba(255, 255, 255, 0.05)"
                    strokeWidth="12"
                />
                <motion.circle
                    cx="100"
                    cy="100"
                    r={radius}
                    fill="transparent"
                    stroke={color}
                    strokeWidth="12"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    strokeLinecap="round"
                    style={{ filter: `drop-shadow(0 0 8px ${color})` }}
                />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center mt-4">
                <motion.span
                    key={value}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-4xl font-bold font-mono tracking-tighter"
                >
                    {value}
                </motion.span>
                <span className="text-white/40 text-xs font-medium uppercase tracking-widest">{unit}</span>
            </div>

            <span className="mt-4 text-sm font-semibold text-white/60 tracking-wide">{label}</span>
        </div>
    );
};

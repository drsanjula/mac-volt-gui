'use client';

import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

interface PowerChartProps {
    data: any[];
}

export const PowerChart: React.FC<PowerChartProps> = ({ data }) => {
    return (
        <div className="glass-panel p-8 w-full h-[300px] mt-8 overflow-hidden relative">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-xl font-bold tracking-tight">Energy Consumption</h3>
                    <p className="text-white/40 text-sm">Real-time power flow in Watts (W)</p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-[#00f2ff] animate-pulse" />
                    <span className="text-xs font-mono text-white/60 uppercase">Live Stream</span>
                </div>
            </div>

            <div className="w-full h-full -ml-8">
                <ResponsiveContainer width="110%" height="70%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="colorPower" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#00f2ff" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#00f2ff" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <Tooltip
                            contentStyle={{ background: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', backdropFilter: 'blur(10px)' }}
                            itemStyle={{ color: '#00f2ff' }}
                        />
                        <Area
                            type="monotone"
                            dataKey="value"
                            stroke="#00f2ff"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorPower)"
                            isAnimationActive={false}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

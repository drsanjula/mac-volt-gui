'use client';

import React, { useState, useEffect } from 'react';
import {
    Battery,
    Zap,
    Thermometer,
    Activity,
    ShieldCheck,
    RefreshCw,
    Cpu,
    Power
} from 'lucide-react';
import { Gauge } from './Gauge';
import { PowerChart } from './PowerChart';
import { motion, AnimatePresence } from 'framer-motion';

export default function Dashboard() {
    const [data, setData] = useState<any>(null);
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [mode, setMode] = useState('BALANCED');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch('/api/power');
                const newData = await res.json();

                setData(newData);
                setHistory(prev => {
                    const updated = [...prev, { time: new Date().toLocaleTimeString(), value: newData.powerWatts }];
                    return updated.slice(-30); // Keep last 30 points
                });
                setLoading(false);
            } catch (error) {
                console.error('Fetch error:', error);
            }
        };

        fetchData();
        const interval = setInterval(fetchData, mode === 'PERFORMANCE' ? 1000 : (mode === 'ECO' ? 5000 : 2000));

        return () => clearInterval(interval);
    }, [mode]);

    if (loading) {
        return (
            <div className="flex bg-[#050505] inset-0 fixed items-center justify-center">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                    <RefreshCw className="text-[#00f2ff] w-12 h-12" />
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen p-8 max-w-7xl mx-auto space-y-12">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <motion.h1
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="text-5xl font-black gradient-text tracking-tighter"
                    >
                        MAC VOLT
                    </motion.h1>
                    <p className="text-white/40 font-medium tracking-widest text-xs uppercase mt-2">Professional Power Intelligence</p>
                </div>

                <div className="glass-panel p-1 flex gap-1">
                    {['ECO', 'BALANCED', 'PERFORMANCE'].map(m => (
                        <button
                            key={m}
                            onClick={() => setMode(m)}
                            className={`px-4 py-2 rounded-xl text-[10px] font-bold tracking-widest transition-all ${mode === m ? 'bg-white/10 text-white' : 'text-white/30 hover:text-white/50'
                                }`}
                        >
                            {m}
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <Gauge
                    label="Battery Level"
                    value={data.batteryPercent}
                    max={100}
                    unit="%"
                    color="#00f2ff"
                    icon={<Battery size={18} />}
                />
                <Gauge
                    label="Power Flow"
                    value={data.powerWatts}
                    max={100}
                    unit="W"
                    color={data.amperage >= 0 ? "#00ff88" : "#f4ff00"}
                    icon={<Zap size={18} />}
                />
                <Gauge
                    label="Thermal State"
                    value={data.temperature}
                    max={100}
                    unit="°C"
                    color={data.temperature > 50 ? "#ff00ea" : "#00f2ff"}
                    icon={<Thermometer size={18} />}
                />
                <Gauge
                    label="Health"
                    value={data.healthPercent}
                    max={100}
                    unit="%"
                    color="#00ff88"
                    icon={<ShieldCheck size={18} />}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Chart View */}
                <div className="lg:col-span-2">
                    <PowerChart data={history} />
                </div>

                {/* Detailed Stats */}
                <div className="glass-panel p-8 space-y-6">
                    <h3 className="text-xl font-bold tracking-tight">System Metrics</h3>

                    <div className="space-y-4">
                        <StatRow icon={<Activity size={16} />} label="Status" value={data.chargingStatus} color="text-[#00f2ff]" />
                        <StatRow icon={<Power size={16} />} label="Voltage" value={`${data.voltage.toFixed(2)} V`} />
                        <StatRow icon={<Cpu size={16} />} label="Current" value={`${Math.abs(data.amperage)} mA`} />
                        <StatRow icon={<RefreshCw size={16} />} label="Cycles" value={data.cycleCount} />
                    </div>

                    <div className="pt-6 border-t border-white/5 space-y-4">
                        <h4 className="text-xs font-bold text-white/30 tracking-widest uppercase">Adapter Details</h4>
                        {data.isAdapterConnected ? (
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-white/60">Wattage</span>
                                    <span className="font-mono text-[#00ff88] font-bold">{data.chargerWattage}W</span>
                                </div>
                                <div className="text-xs text-white/30">
                                    {data.adapterVoltage}V @ {data.adapterCurrent}mA
                                </div>
                            </div>
                        ) : (
                            <p className="text-sm text-white/20 italic">No adapter connected</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatRow({ icon, label, value, color = "text-white/80" }: any) {
    return (
        <div className="flex justify-between items-center group">
            <div className="flex items-center gap-3">
                <div className="text-white/20 group-hover:text-white/40 transition-colors uppercase">
                    {icon}
                </div>
                <span className="text-sm text-white/50 font-medium tracking-tight uppercase">{label}</span>
            </div>
            <span className={`font-mono font-bold ${color}`}>{value}</span>
        </div>
    );
}

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { DetectionType } from '../types';
import { MODULE_CONFIG } from '../constants';

interface ViolationBarChartProps {
    data: Record<DetectionType, number>;
    isDarkMode: boolean;
}

const ViolationBarChart: React.FC<ViolationBarChartProps> = ({ data, isDarkMode }) => {
    // Transform object data to array for Recharts
    // Include ALL detection types (except SAFE) to maintain X-axis consistency
    const chartData = Object.values(DetectionType)
        .filter(type => type !== DetectionType.SAFE)
        .map(type => ({
            name: MODULE_CONFIG[type].label,
            type: type,
            count: data[type] || 0,
            color: getBarColor(type)
        }));

    // Fixed order (no sorting) ensures bar positions don't jump around

    return (
        <div className="h-full w-full bg-white dark:bg-slate-900 rounded-2xl border border-[#E4E7EC] dark:border-slate-800 p-6 shadow-[0_4px_14px_rgba(0,0,0,0.08)] dark:shadow-none flex flex-col relative overflow-hidden transition-all duration-300">
            <div className="mb-2">
                <h3 className="text-[#101828] dark:text-white font-semibold text-lg">Alerts by Type</h3>
                <p className="text-[#667085] dark:text-slate-400 text-sm mt-0.5">Frequency across {chartData.length} detection categories</p>
            </div>

            <div className="flex-1 w-full min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={chartData}
                        margin={{ top: 20, right: 30, left: 0, bottom: 60 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#334155' : '#E4E7EC'} opacity={0.5} />
                        <XAxis
                            dataKey="name"
                            angle={-45}
                            textAnchor="end"
                            interval={0}
                            tick={{ fontSize: 10, fill: isDarkMode ? '#94a3b8' : '#64748B', fontWeight: 500 }}
                            tickMargin={10}
                            axisLine={{ stroke: isDarkMode ? '#334155' : '#E4E7EC' }}
                            tickLine={false}
                        />
                        <YAxis
                            tick={{ fontSize: 11, fill: isDarkMode ? '#94a3b8' : '#64748B', fontWeight: 500 }}
                            axisLine={false}
                            tickLine={false}
                        />
                        <Tooltip
                            cursor={{ fill: isDarkMode ? '#334155' : '#F2F4F7', opacity: 0.2 }}
                            content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                    const data = payload[0].payload;
                                    return (
                                        <div className={`p-3 rounded-lg shadow-lg border ${isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-[#E4E7EC] text-[#101828]'}`}>
                                            <p className="font-semibold text-sm mb-1">{data.name}</p>
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: data.color }}></div>
                                                <span className="text-xs font-medium">Count: {data.count}</span>
                                            </div>
                                        </div>
                                    );
                                }
                                return null;
                            }}
                        />
                        <Bar dataKey="count" radius={[4, 4, 0, 0]} isAnimationActive={true}>
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

// Helper to extract hex color from Tailwind classes (simplified mapping for Chart)
const getBarColor = (type: DetectionType): string => {
    switch (type) {
        case DetectionType.PPE_COMPLIANCE: return '#EAB308'; // Yellow
        case DetectionType.FIRE_SMOKE: return '#EF4444'; // Red
        case DetectionType.INTRUSION: return '#F97316'; // Orange
        case DetectionType.MAN_OVERBOARD: return '#E11D48'; // Rose
        case DetectionType.UNATTENDED_AREA: return '#3B82F6'; // Blue
        case DetectionType.UNATTENDED_OBJECT: return '#A855F7'; // Purple
        case DetectionType.BLACKOUT: return '#6B7280'; // Gray
        case DetectionType.VIOLENCE: return '#DC2626'; // Red
        case DetectionType.OIL_SPILL: return '#0D9488'; // Teal
        case DetectionType.WEAPON_DETECTED: return '#BE123C'; // Rose circle
        default: return '#64748B';
    }
};

export default ViolationBarChart;

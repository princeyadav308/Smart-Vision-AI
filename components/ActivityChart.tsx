import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ActivityChartProps {
  data: { time: string; violations: number; safe: number }[];
  isDarkMode: boolean;
}

const ActivityChart: React.FC<ActivityChartProps> = ({ data, isDarkMode }) => {
  return (
    <div className="h-full w-full bg-white dark:bg-slate-900 rounded-2xl border border-[#E4E7EC] dark:border-slate-800 p-6 shadow-[0_4px_14px_rgba(0,0,0,0.08)] dark:shadow-none flex flex-col relative overflow-hidden hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(0,0,0,0.1)] dark:hover:shadow-none transition-all duration-300">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-[#101828] dark:text-white font-semibold text-lg">Activity Overview</h3>
          <p className="text-[#667085] dark:text-slate-400 text-sm mt-0.5">Real-time detection frequency (1h)</p>
        </div>
        <div className="flex gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[#344054] dark:text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F04438]"></span> Violations
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#344054] dark:text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-[#12B76A]"></span> Safe
          </div>
        </div>
      </div>

      <div className="flex-1 w-full min-h-[150px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorViolations" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F04438" stopOpacity={0.1} />
                <stop offset="95%" stopColor="#F04438" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorSafe" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#12B76A" stopOpacity={0.1} />
                <stop offset="95%" stopColor="#12B76A" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#334155' : '#F2F4F7'} vertical={false} />
            <XAxis dataKey="time" tick={{ fontSize: 11, fill: isDarkMode ? '#94a3b8' : '#98A2B3', fontWeight: 500 }} axisLine={false} tickLine={false} tickMargin={15} />
            <YAxis tick={{ fontSize: 11, fill: isDarkMode ? '#94a3b8' : '#98A2B3', fontWeight: 500 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
                borderColor: isDarkMode ? '#334155' : '#E4E7EC',
                color: isDarkMode ? '#f1f5f9' : '#101828',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
              itemStyle={{ fontSize: 12, fontWeight: 600 }}
              cursor={{ stroke: isDarkMode ? '#475569' : '#D0D5DD', strokeWidth: 1 }}
            />
            <Area type="monotone" dataKey="violations" stroke="#F04438" strokeWidth={2} fillOpacity={1} fill="url(#colorViolations)" activeDot={{ r: 4, stroke: '#fff', strokeWidth: 2 }} />
            <Area type="monotone" dataKey="safe" stroke="#12B76A" strokeWidth={2} fillOpacity={1} fill="url(#colorSafe)" activeDot={{ r: 4, stroke: '#fff', strokeWidth: 2 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ActivityChart;
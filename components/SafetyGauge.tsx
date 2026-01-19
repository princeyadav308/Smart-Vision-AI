import React from 'react';

interface SafetyGaugeProps {
  score: number;
  isDarkMode: boolean;
}

const SafetyGauge: React.FC<SafetyGaugeProps> = ({ score, isDarkMode }) => {
  // Determine color based on score
  let color = '#12B76A'; // Success Green
  if (score < 50) color = '#F04438'; // Alert Red
  else if (score < 75) color = '#F79009'; // Warning Orange

  // SVG Configuration
  // Reduced radius to fit in the card layout (height constraints)
  const radius = 65;
  const stroke = 10;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  // Container Size (Matches SVG diameter)
  const size = radius * 2;

  return (
    <div className="flex flex-col items-center justify-center relative">
      <div
        className="relative flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        {/* Background Track */}
        <svg
          height={size}
          width={size}
          className="transform -rotate-90 absolute inset-0"
        >
          <circle
            stroke={isDarkMode ? '#334155' : '#F2F4F7'}
            strokeWidth={stroke}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            fill="transparent"
            strokeLinecap="round"
            className="transition-colors duration-300"
          />
          <circle
            stroke={color}
            strokeWidth={stroke}
            strokeDasharray={circumference + ' ' + circumference}
            style={{ strokeDashoffset, transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)' }}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            fill="transparent"
          />
        </svg>

        {/* Text Center */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 pt-1">
          <span className="text-xl font-bold text-[#101828] dark:text-white tracking-tight leading-none transition-colors duration-300">
            {Math.round(score)}%
          </span>
          <span className="text-[8px] font-bold uppercase tracking-widest text-[#98A2B3] dark:text-slate-500 mt-1.5 transition-colors duration-300">
            Safety Score
          </span>
        </div>
      </div>
    </div>
  );
};

export default SafetyGauge;
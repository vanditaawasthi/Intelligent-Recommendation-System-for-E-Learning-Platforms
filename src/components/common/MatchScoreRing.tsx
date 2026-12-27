import React from 'react';

interface MatchScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
}

export const MatchScoreRing: React.FC<MatchScoreRingProps> = ({
  score,
  size = 54,
  strokeWidth = 4.5,
}) => {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    clamped >= 86
      ? '#A78BFA'
      : clamped >= 74
        ? '#818CF8'
        : clamped >= 60
          ? '#38BDF8'
          : '#94A3B8';

  const textColor =
    clamped >= 86
      ? 'text-violet-200'
      : clamped >= 74
        ? 'text-indigo-200'
        : 'text-sky-200';

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      aria-label={`${clamped}% match score`}
      title={`${clamped}% personalized match score`}
    >
      <svg
        width={size}
        height={size}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="rgba(6, 11, 24, 0.72)"
          stroke="rgba(148, 163, 184, 0.16)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className={`font-mono text-xs font-semibold ${textColor}`}>
          {clamped}%
        </span>
        <span className="mt-0.5 text-[8px] font-medium uppercase tracking-wider text-slate-400">
          fit
        </span>
      </div>
    </div>
  );
};

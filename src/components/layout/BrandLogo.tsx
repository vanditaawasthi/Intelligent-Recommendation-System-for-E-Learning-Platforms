import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  onClick?: () => void;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, onClick }) => {
  const content = (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-violet-600 to-indigo-700 shadow-glow-sm ring-1 ring-white/20">
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16 16l4 4" />
          <path d="M11 8v6M8 11h6" strokeWidth="1.8" className="text-violet-100" />
        </svg>
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-violet-300 ring-2 ring-navy-900" />
      </div>
      {!compact && (
        <div className="leading-tight text-left">
          <div className="font-display text-base font-bold tracking-tight text-white">
            LearnLens <span className="text-violet-400">AI</span>
          </div>
          <div className="text-[11px] font-medium text-slate-400">
            Adaptive E-Learning
          </div>
        </div>
      )}
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 transition-opacity hover:opacity-90"
        aria-label="LearnLens AI Home"
      >
        {content}
      </button>
    );
  }

  return content;
};

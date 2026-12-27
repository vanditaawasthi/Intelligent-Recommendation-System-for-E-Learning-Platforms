import React from 'react';

export type BadgeTone =
  | 'violet'
  | 'indigo'
  | 'emerald'
  | 'cyan'
  | 'amber'
  | 'fuchsia'
  | 'slate';

interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  size?: 'xs' | 'sm';
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  violet: 'bg-violet-500/15 text-violet-200 border-violet-500/30',
  indigo: 'bg-indigo-500/15 text-indigo-200 border-indigo-500/30',
  emerald: 'bg-emerald-500/15 text-emerald-200 border-emerald-500/30',
  cyan: 'bg-sky-500/15 text-sky-200 border-sky-500/30',
  amber: 'bg-amber-500/15 text-amber-200 border-amber-500/30',
  fuchsia: 'bg-fuchsia-500/15 text-fuchsia-200 border-fuchsia-500/30',
  slate: 'bg-slate-700/40 text-slate-300 border-slate-600/40',
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  tone = 'violet',
  size = 'sm',
  className = '',
}) => {
  const sizeClass =
    size === 'xs' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-medium leading-none tracking-wide ${sizeClass} ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
};

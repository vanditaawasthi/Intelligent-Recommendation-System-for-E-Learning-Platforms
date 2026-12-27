import React from 'react';
import { FlaskConical, Wifi, WifiOff } from 'lucide-react';
import { SAMPLE_DATASET_LABEL } from '../../data/sampleData';

interface SampleDataNoticeProps {
  compact?: boolean;
  className?: string;
  apiStatus?: 'connected' | 'offline' | 'loading';
  datasetLabel?: string;
  algorithm?: string;
}

export const SampleDataNotice: React.FC<SampleDataNoticeProps> = ({
  compact = false,
  className = '',
  apiStatus = 'loading',
  datasetLabel = SAMPLE_DATASET_LABEL,
  algorithm,
}) => {
  if (compact) {
    return (
      <div
        className={`inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-200 ${className}`}
      >
        <FlaskConical className="h-3 w-3 shrink-0 text-amber-300" />
        <span>Sample Catalog</span>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/20 bg-amber-500/[0.06] px-4 py-2.5 text-xs text-amber-100/90 ${className}`}
    >
      <div className="flex items-center gap-2.5">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-300">
          <FlaskConical className="h-3.5 w-3.5" />
        </span>
        <span>
          <strong className="font-semibold text-amber-200">Sample Data:</strong>{' '}
          Using {datasetLabel.toLowerCase()} served from{' '}
          <code className="rounded bg-navy-900/70 px-1.5 py-0.5 font-mono text-[10px] text-amber-200">
            backend/data/sample_courses.json
          </code>
          {algorithm ? ` · Ranked with ${algorithm}.` : '.'}
        </span>
      </div>

      {apiStatus === 'connected' ? (
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-emerald-300">
          <Wifi className="h-3.5 w-3.5" />
          FastAPI Connected
        </span>
      ) : apiStatus === 'offline' ? (
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-rose-300">
          <WifiOff className="h-3.5 w-3.5" />
          FastAPI Offline
        </span>
      ) : (
        <span className="font-mono text-[10px] uppercase tracking-wider text-violet-300">
          Connecting to FastAPI...
        </span>
      )}
    </div>
  );
};

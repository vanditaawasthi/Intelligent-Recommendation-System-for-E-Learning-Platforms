
import React from 'react';
import { FlaskConical } from 'lucide-react';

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
  datasetLabel,
}) => {
  const isSampleData = /sample|mock/i.test(datasetLabel ?? '');

  if (!isSampleData) {
    return null;
  }

  return (
    <div
      className={`flex items-center gap-2 rounded-xl border border-amber-400/20 bg-amber-500/10 px-4 py-2 text-xs text-amber-200 ${className}`}
    >
      <FlaskConical className="h-4 w-4" />
      <span>
        {compact ? 'Sample Catalog' : 'Currently using the sample course catalogue.'}
      </span>
    </div>
  );
};

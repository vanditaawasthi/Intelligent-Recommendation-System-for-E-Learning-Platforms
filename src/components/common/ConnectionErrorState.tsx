import React from 'react';
import { RefreshCw, ServerOff, Terminal } from 'lucide-react';

interface ConnectionErrorStateProps {
  message: string;
  apiBaseUrl: string;
  onRetry: () => void;
  isRetrying?: boolean;
}

export const ConnectionErrorState: React.FC<ConnectionErrorStateProps> = ({
  message,
  apiBaseUrl,
  onRetry,
  isRetrying = false,
}) => {
  return (
    <div
      role="alert"
      className="surface-panel flex flex-col items-center justify-center rounded-3xl border border-rose-500/30 bg-gradient-to-b from-rose-500/[0.08] via-navy-900 to-navy-950 px-6 py-12 text-center animate-fade-up"
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-400/30 bg-rose-500/15 text-rose-300">
        <ServerOff className="h-6 w-6" />
      </div>

      <h3 className="font-display text-xl font-bold text-white">
        Cannot connect to the recommendation backend
      </h3>
      <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-300">
        {message}
      </p>

      <div className="mt-5 w-full max-w-xl rounded-2xl border border-slate-800 bg-navy-950/90 p-4 text-left">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-violet-300">
          <Terminal className="h-3.5 w-3.5" />
          Start the FastAPI backend (Windows PowerShell)
        </div>
        <pre className="mt-2 overflow-x-auto rounded-xl border border-slate-800/80 bg-black/40 p-3 font-mono text-[11px] leading-relaxed text-slate-200">
{`cd "backend"
python -m uvicorn app.main:app --reload --port 8000`}
        </pre>
        <p className="mt-2 font-mono text-[10px] text-slate-400">
          Expected endpoint: {apiBaseUrl}/recommend
        </p>
      </div>

      <button
        type="button"
        disabled={isRetrying}
        onClick={onRetry}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-xs font-semibold text-white shadow-glow-sm transition hover:bg-violet-500 disabled:opacity-60"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${isRetrying ? 'animate-spin' : ''}`} />
        {isRetrying ? 'Reconnecting...' : 'Retry Connection'}
      </button>
    </div>
  );
};

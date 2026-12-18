import React from 'react';
import { ChevronLeft, Music2 } from 'lucide-react';

interface TopHeaderProps {
  title: string;
  canGoBack: boolean;
  onBack: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ title, canGoBack, onBack }) => {
  return (
    <header className="sticky top-0 z-30 px-4 pt-3 pb-2 pointer-events-none">
      <div className="max-w-5xl mx-auto flex items-center justify-between">
        <div className="pointer-events-auto inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full liquid-glass">
          {canGoBack && (
            <button
              onClick={onBack}
              className="w-7 h-7 -ml-1 rounded-full flex items-center justify-center hover:bg-white/10 transition active:scale-95"
              aria-label="Go back"
            >
              <ChevronLeft size={18} style={{ color: 'var(--ios-accent)' }} />
            </button>
          )}

          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-white shadow-sm shrink-0"
            style={{ background: 'linear-gradient(145deg, var(--ios-accent), #5E5CE6)' }}
            aria-hidden="true"
          >
            <Music2 size={14} strokeWidth={2.5} />
          </div>

          <span className="h-4 w-px bg-white/15" aria-hidden="true" />

          <div className="flex items-baseline gap-2 min-w-0">
            <span className="text-[15px] font-semibold tracking-tight truncate">{title}</span>
            <span className="text-[11px] font-medium hidden sm:inline" style={{ color: 'var(--text-sub)' }}>
              iOS 26
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

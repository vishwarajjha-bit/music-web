import React from 'react';
import { ChevronRight, Settings, ShieldCheck, BarChart3, Sparkles } from 'lucide-react';
import type { ListeningStats } from '../types/music';

interface ProfileViewProps {
  stats: ListeningStats;
  onOpenSettings: () => void;
  onOpenSubPage: (sub: 'privacy' | 'stats') => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  stats,
  onOpenSettings,
  onOpenSubPage
}) => {
  const listenedMinutes = Math.max(1, Math.round(stats.listenedSeconds / 60));

  return (
    <div className="space-y-6 pb-6">
      {/* Top User Glass Card */}
      <div className="rounded-[24px] liquid-glass-card p-5 flex items-center gap-4">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center text-[22px] font-extrabold text-white shadow-lg shrink-0"
          style={{ background: 'linear-gradient(135deg, var(--ios-accent), #BF5AF2)' }}
        >
          LM
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-[19px] font-bold tracking-tight truncate">Listener Mode</h2>
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold uppercase tracking-wider"
              style={{ background: 'var(--ios-accent-soft)', color: 'var(--ios-accent)' }}
            >
              <Sparkles size={10} /> Pro Member
            </span>
          </div>
          <p className="text-[13px] mt-0.5 truncate" style={{ color: 'var(--text-sub)' }}>
            @liquidglass.listener
          </p>
        </div>
      </div>

      {/* Two Side-by-Side Stat Cards */}
      <div className="grid grid-cols-2 gap-3.5">
        <div className="rounded-[22px] liquid-glass-card p-4">
          <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-sub)' }}>
            PLAYED
          </div>
          <div className="text-[30px] font-extrabold tracking-tight tabular-nums mt-1">
            {stats.playedCount}
          </div>
          <div className="text-[12px] mt-0.5" style={{ color: 'var(--text-sub)' }}>
            Tracks streamed
          </div>
        </div>

        <div className="rounded-[22px] liquid-glass-card p-4">
          <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-sub)' }}>
            LISTENED
          </div>
          <div className="text-[30px] font-extrabold tracking-tight tabular-nums mt-1">
            {listenedMinutes} <span className="text-[15px] font-semibold">min</span>
          </div>
          <div className="text-[12px] mt-0.5" style={{ color: 'var(--text-sub)' }}>
            Spatial &amp; Lossless
          </div>
        </div>
      </div>

      {/* Preferences Grouped List */}
      <div>
        <div className="px-1 mb-2 text-[12px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-sub)' }}>
          Preferences
        </div>
        <div className="rounded-[22px] liquid-glass-card overflow-hidden divide-y divide-white/[0.06]">
          <button
            onClick={onOpenSettings}
            className="w-full flex items-center gap-3.5 px-4 py-3.5 hover:bg-white/[0.04] transition text-left"
          >
            <div
              className="w-9 h-9 rounded-[11px] flex items-center justify-center shrink-0"
              style={{ background: 'var(--ios-accent-soft)', color: 'var(--ios-accent)' }}
            >
              <Settings size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[15px] font-semibold">Settings</div>
              <div className="text-[12.5px] truncate" style={{ color: 'var(--text-sub)' }}>
                Appearance, playback and more
              </div>
            </div>
            <ChevronRight size={17} style={{ color: 'var(--text-sub)' }} />
          </button>

          <button
            onClick={() => onOpenSubPage('stats')}
            className="w-full flex items-center gap-3.5 px-4 py-3.5 hover:bg-white/[0.04] transition text-left"
          >
            <div
              className="w-9 h-9 rounded-[11px] flex items-center justify-center shrink-0"
              style={{ background: 'rgba(52,199,89,0.16)', color: '#34C759' }}
            >
              <BarChart3 size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[15px] font-semibold">Listening stats</div>
              <div className="text-[12.5px] truncate" style={{ color: 'var(--text-sub)' }}>
                Recently played history &amp; insights
              </div>
            </div>
            <ChevronRight size={17} style={{ color: 'var(--text-sub)' }} />
          </button>

          <button
            onClick={() => onOpenSubPage('privacy')}
            className="w-full flex items-center gap-3.5 px-4 py-3.5 hover:bg-white/[0.04] transition text-left"
          >
            <div
              className="w-9 h-9 rounded-[11px] flex items-center justify-center shrink-0"
              style={{ background: 'rgba(191,90,242,0.18)', color: '#BF5AF2' }}
            >
              <ShieldCheck size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[15px] font-semibold">Privacy &amp; terms</div>
              <div className="text-[12.5px] truncate" style={{ color: 'var(--text-sub)' }}>
                On-device storage &amp; streaming policy
              </div>
            </div>
            <ChevronRight size={17} style={{ color: 'var(--text-sub)' }} />
          </button>
        </div>
      </div>
    </div>
  );
};

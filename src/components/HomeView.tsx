import React from 'react';
import { ChevronRight, Play, Sparkles } from 'lucide-react';
import type { ChartCard, Track } from '../types/music';
import { ArtworkTile } from './ArtworkTile';

interface HomeViewProps {
  topCharts: ChartCard[];
  cityCharts: ChartCard[];
  exclusivePicks: ChartCard[];
  recentTracks: Track[];
  currentTrackId: string;
  onOpenChart: (chart: ChartCard) => void;
  onPlayCollection: (tracks: Track[]) => void;
  onPlayTrack: (track: Track, queue?: Track[]) => void;
}

const MosaicChartCard: React.FC<{
  chart: ChartCard;
  onOpen: () => void;
  onPlay: (e: React.MouseEvent) => void;
}> = ({ chart, onOpen, onPlay }) => {
  const [c1, c2, c3] = chart.colors;
  return (
    <div
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onOpen()}
      className="w-[168px] sm:w-[190px] shrink-0 group cursor-pointer"
    >
      <div
        className="relative aspect-square rounded-[22px] overflow-hidden border border-white/10 shadow-lg mb-2.5 p-3.5 flex flex-col justify-between transition-transform duration-300 group-hover:scale-[1.02]"
        style={{
          background: `radial-gradient(circle at 20% 20%, ${c1}, transparent 65%), radial-gradient(circle at 85% 80%, ${c2}, ${c3})`
        }}
      >
        {/* Mosaic decorative tiles */}
        <div className="grid grid-cols-2 gap-1.5 opacity-80">
          {(chart.mosaicWords || ['TOP', '100']).slice(0, 4).map((word, idx) => (
            <div
              key={idx}
              className="rounded-lg px-2 py-1 text-[10px] font-extrabold tracking-wider uppercase text-white/95 backdrop-blur-md"
              style={{ background: 'rgba(255,255,255,0.14)' }}
            >
              {word}
            </div>
          ))}
        </div>

        <div className="flex items-end justify-between gap-2">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-white/75">
              {chart.badge || 'CHART'}
            </div>
            <div className="text-[16px] font-extrabold text-white leading-tight mt-0.5">
              {chart.title}
            </div>
          </div>
          <button
            onClick={onPlay}
            className="w-9 h-9 rounded-full bg-white/90 text-black flex items-center justify-center shadow-md opacity-95 group-hover:scale-105 transition shrink-0"
            aria-label={`Play ${chart.title}`}
          >
            <Play size={16} fill="currentColor" className="ml-0.5" />
          </button>
        </div>
      </div>

      <div className="text-[14px] font-semibold truncate">{chart.title}</div>
      <div className="text-[12px] truncate" style={{ color: 'var(--text-sub)' }}>
        {chart.subtitle}
      </div>
    </div>
  );
};

export const HomeView: React.FC<HomeViewProps> = ({
  topCharts,
  cityCharts,
  exclusivePicks,
  recentTracks,
  currentTrackId,
  onOpenChart,
  onPlayCollection,
  onPlayTrack
}) => {
  return (
    <div className="space-y-8 pb-6">
      {/* Section 1: Top Charts */}
      <section>
        <div className="flex items-center justify-between mb-3.5 px-1">
          <button
            onClick={() => topCharts[0] && onOpenChart(topCharts[0])}
            className="inline-flex items-center gap-1 text-[20px] font-bold tracking-tight"
          >
            <span>Top Charts</span>
            <ChevronRight size={20} style={{ color: 'var(--text-sub)' }} />
          </button>
        </div>

        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-1">
          {topCharts.map((chart) => (
            <MosaicChartCard
              key={chart.id}
              chart={chart}
              onOpen={() => onOpenChart(chart)}
              onPlay={(e) => {
                e.stopPropagation();
                onPlayCollection(chart.tracks);
              }}
            />
          ))}
        </div>
      </section>

      {/* Section 2: City Charts */}
      <section>
        <div className="flex items-center justify-between mb-3.5 px-1">
          <button
            onClick={() => cityCharts[0] && onOpenChart(cityCharts[0])}
            className="inline-flex items-center gap-1 text-[20px] font-bold tracking-tight"
          >
            <span>City Charts</span>
            <ChevronRight size={20} style={{ color: 'var(--text-sub)' }} />
          </button>
        </div>

        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-1">
          {cityCharts.map((chart) => (
            <MosaicChartCard
              key={chart.id}
              chart={chart}
              onOpen={() => onOpenChart(chart)}
              onPlay={(e) => {
                e.stopPropagation();
                onPlayCollection(chart.tracks);
              }}
            />
          ))}
        </div>
      </section>

      {/* Section 3: Exclusive Picks / New Releases */}
      <section>
        <div className="flex items-center justify-between mb-3.5 px-1">
          <div className="inline-flex items-center gap-1.5 text-[20px] font-bold tracking-tight">
            <span>Exclusive Picks</span>
            <ChevronRight size={20} style={{ color: 'var(--text-sub)' }} />
          </div>
          <span
            className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full"
            style={{ background: 'var(--ios-accent-soft)', color: 'var(--ios-accent)' }}
          >
            <Sparkles size={11} /> Spatial
          </span>
        </div>

        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-1">
          {exclusivePicks.map((pick) => (
            <div
              key={pick.id}
              onClick={() => onOpenChart(pick)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && onOpenChart(pick)}
              className="w-[164px] sm:w-[184px] shrink-0 group cursor-pointer"
            >
              <div className="relative aspect-square rounded-[22px] overflow-hidden border border-white/10 shadow-lg mb-2.5">
                <ArtworkTile
                  src={pick.tracks[0]?.thumbnail}
                  alt={pick.title}
                  colors={pick.colors}
                  className="w-full h-full transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent flex items-end justify-between p-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-white">
                    {pick.badge}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onPlayCollection(pick.tracks);
                    }}
                    className="w-8 h-8 rounded-full bg-white/90 text-black flex items-center justify-center shadow"
                    aria-label={`Play ${pick.title}`}
                  >
                    <Play size={14} fill="currentColor" className="ml-0.5" />
                  </button>
                </div>
              </div>
              <div className="text-[14px] font-semibold truncate">{pick.title}</div>
              <div className="text-[12px] truncate" style={{ color: 'var(--text-sub)' }}>
                {pick.subtitle}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: Trending Now */}
      <section>
        <div className="flex items-center justify-between mb-3.5 px-1">
          <div className="inline-flex items-center gap-1 text-[20px] font-bold tracking-tight">
            <span>Trending Now</span>
            <ChevronRight size={20} style={{ color: 'var(--text-sub)' }} />
          </div>
        </div>

        <div className="rounded-[22px] liquid-glass-card overflow-hidden divide-y divide-white/[0.06]">
          {recentTracks.slice(0, 6).map((track, idx) => {
            const active = track.id === currentTrackId;
            return (
              <div
                key={track.id}
                onClick={() => onPlayTrack(track, recentTracks.slice(idx + 1))}
                className="flex items-center gap-3 px-3.5 py-2.5 cursor-pointer hover:bg-white/[0.04] transition"
              >
                <span
                  className="w-5 text-center text-[13px] font-bold tabular-nums shrink-0"
                  style={{ color: active ? 'var(--ios-accent)' : 'var(--text-sub)' }}
                >
                  {idx + 1}
                </span>
                <ArtworkTile
                  src={track.thumbnail}
                  alt={track.title}
                  colors={track.colors}
                  className="w-11 h-11 rounded-[11px] shrink-0"
                  iconSize={18}
                />
                <div className="flex-1 min-w-0">
                  <div
                    className="text-[14px] font-semibold truncate"
                    style={{ color: active ? 'var(--ios-accent)' : 'var(--text-main)' }}
                  >
                    {track.title}
                  </div>
                  <div className="text-[12px] truncate" style={{ color: 'var(--text-sub)' }}>
                    {track.artist}
                  </div>
                </div>
                <span className="text-[12px] tabular-nums shrink-0" style={{ color: 'var(--text-sub)' }}>
                  {track.duration}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

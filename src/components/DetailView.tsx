import React from 'react';
import { Play, Shuffle, Plus, Clock } from 'lucide-react';
import type { Track } from '../types/music';
import { ArtworkTile } from './ArtworkTile';

interface DetailViewProps {
  title: string;
  subtitle: string;
  colors: [string, string, string];
  tracks: Track[];
  currentTrackId: string;
  onPlayCollection: (tracks: Track[]) => void;
  onShuffleCollection: (tracks: Track[]) => void;
  onPlayTrack: (track: Track, rest?: Track[]) => void;
  onAddToQueue: (track: Track) => void;
}

export const DetailView: React.FC<DetailViewProps> = ({
  title,
  subtitle,
  colors,
  tracks,
  currentTrackId,
  onPlayCollection,
  onShuffleCollection,
  onPlayTrack,
  onAddToQueue
}) => {
  return (
    <div className="space-y-6 pb-6">
      <div className="rounded-[26px] liquid-glass-card p-5 flex flex-col sm:flex-row items-center sm:items-end gap-5">
        <div
          className="w-40 h-40 rounded-[22px] overflow-hidden shadow-xl shrink-0 border border-white/10"
          style={{ background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]}, ${colors[2]})` }}
        >
          <ArtworkTile
            src={tracks[0]?.thumbnail}
            alt={title}
            colors={colors}
            className="w-full h-full"
            iconSize={42}
          />
        </div>

        <div className="flex-1 min-w-0 text-center sm:text-left">
          <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--ios-accent)' }}>
            Collection
          </div>
          <h2 className="text-[26px] font-extrabold tracking-tight mt-0.5 truncate">{title}</h2>
          <p className="text-[13.5px] mt-1" style={{ color: 'var(--text-sub)' }}>
            {subtitle} • {tracks.length} tracks
          </p>

          <div className="flex items-center justify-center sm:justify-start gap-2.5 mt-4">
            <button
              onClick={() => onPlayCollection(tracks)}
              className="h-10 px-5 rounded-full text-white text-[13.5px] font-semibold inline-flex items-center gap-2 shadow-md transition active:scale-95"
              style={{ backgroundColor: 'var(--ios-accent)' }}
            >
              <Play size={15} fill="currentColor" /> Play
            </button>
            <button
              onClick={() => onShuffleCollection(tracks)}
              className="h-10 px-5 rounded-full liquid-glass-card text-[13.5px] font-semibold inline-flex items-center gap-2 hover:bg-white/10 transition active:scale-95"
            >
              <Shuffle size={15} style={{ color: 'var(--ios-accent)' }} /> Shuffle
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-[22px] liquid-glass-card overflow-hidden divide-y divide-white/[0.06]">
        {tracks.length === 0 ? (
          <div className="p-8 text-center text-[14px]" style={{ color: 'var(--text-sub)' }}>
            This playlist has no tracks yet. Search songs and tap &ldquo;...&rdquo; to add tracks here.
          </div>
        ) : (
          tracks.map((track, idx) => {
            const active = track.id === currentTrackId;
            return (
              <div
                key={`${track.id}-${idx}`}
                onClick={() => onPlayTrack(track, tracks.slice(idx + 1))}
                className="flex items-center gap-3 px-3.5 py-3 cursor-pointer hover:bg-white/[0.04] transition"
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
                  <div className="flex items-center gap-1.5 text-[12px] truncate" style={{ color: 'var(--text-sub)' }}>
                    <span className="truncate">{track.artist}</span>
                    <span>•</span>
                    <Clock size={11} className="shrink-0" />
                    <span className="tabular-nums">{track.duration}</span>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddToQueue(track);
                  }}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 shrink-0"
                  style={{ color: 'var(--ios-accent)' }}
                  aria-label="Add to Queue"
                >
                  <Plus size={18} strokeWidth={2.5} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

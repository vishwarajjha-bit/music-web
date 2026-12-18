import React, { useState } from 'react';
import {
  Search,
  Clock,
  Plus,
  MoreHorizontal,
  X,
  Loader2,
  ListMusic,
  Heart,
  Play
} from 'lucide-react';
import type { SourceType, Track, UserPlaylist } from '../types/music';
import { ArtworkTile } from './ArtworkTile';
import { LiquidSegmentedSlider } from './LiquidSegmentedSlider';

interface SearchViewProps {
  query: string;
  source: SourceType;
  results: Track[];
  isLoading: boolean;
  currentTrackId: string;
  favorites: string[];
  playlists: UserPlaylist[];
  onQueryChange: (q: string) => void;
  onSourceChange: (s: SourceType) => void;
  onSubmitSearch: (q?: string, s?: SourceType) => void;
  onPlayTrack: (track: Track, queue?: Track[]) => void;
  onAddToQueue: (track: Track) => void;
  onToggleFavorite: (trackId: string) => void;
  onAddToPlaylist: (playlistId: string, track: Track) => void;
}

const SOURCES: { key: SourceType; label: string }[] = [
  { key: 'music', label: 'Music' },
  { key: 'saavn', label: 'Saavn' },
  { key: 'youtube', label: 'YouTube' }
];

export const SearchView: React.FC<SearchViewProps> = ({
  query,
  source,
  results,
  isLoading,
  currentTrackId,
  favorites,
  playlists,
  onQueryChange,
  onSourceChange,
  onSubmitSearch,
  onPlayTrack,
  onAddToQueue,
  onToggleFavorite,
  onAddToPlaylist
}) => {
  const [menuTrackId, setMenuTrackId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitSearch(query, source);
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Frosted Search Input */}
      <form onSubmit={handleSubmit} className="relative">
        <Search
          size={17}
          className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: 'var(--text-sub)' }}
        />
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search songs, artists, albums..."
          className="w-full h-12 pl-11 pr-11 rounded-[18px] liquid-glass-card text-[15px] outline-none transition focus:ring-2"
          style={{
            color: 'var(--text-main)'
          }}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              onQueryChange('');
              onSubmitSearch('', source);
            }}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center bg-white/15 hover:bg-white/25 transition"
            aria-label="Clear search"
          >
            <X size={13} />
          </button>
        )}
      </form>

      {/* 3-Way Liquid Segmented Source Filter Pill */}
      <LiquidSegmentedSlider
        variant="pill"
        options={SOURCES}
        value={source}
        onChange={(nextSource) => {
          onSourceChange(nextSource);
          onSubmitSearch(query, nextSource);
        }}
      />

      {/* Section Title */}
      <div className="flex items-center justify-between px-1 pt-1">
        <h2 className="text-[17px] font-bold tracking-tight">
          {query.trim() ? `Results (${results.length})` : 'Suggestions'}
        </h2>
        {isLoading && (
          <span className="inline-flex items-center gap-1.5 text-[12px]" style={{ color: 'var(--ios-accent)' }}>
            <Loader2 size={14} className="animate-spin" /> Searching {source}...
          </span>
        )}
      </div>

      {/* Single Rounded Dark Glass Card Grouping Results */}
      <div className="rounded-[22px] liquid-glass-card overflow-visible divide-y divide-white/[0.06]">
        {results.length === 0 && !isLoading ? (
          <div className="p-8 text-center text-[14px]" style={{ color: 'var(--text-sub)' }}>
            No tracks found. Try searching another song or switch between Music, Saavn, and YouTube.
          </div>
        ) : (
          results.map((track, idx) => {
            const isCurrent = track.id === currentTrackId;
            const isFav = favorites.includes(track.id);
            const menuOpen = menuTrackId === track.id;

            return (
              <div
                key={track.id}
                onClick={() => onPlayTrack(track, results.slice(idx + 1))}
                className="relative flex items-center gap-3 px-3.5 py-3 cursor-pointer hover:bg-white/[0.04] transition first:rounded-t-[22px] last:rounded-b-[22px]"
              >
                <ArtworkTile
                  src={track.thumbnail}
                  alt={track.title}
                  colors={track.colors}
                  className="w-12 h-12 rounded-[12px] shrink-0"
                  iconSize={19}
                />

                <div className="flex-1 min-w-0">
                  <div
                    className="text-[14.5px] font-semibold truncate"
                    style={{ color: isCurrent ? 'var(--ios-accent)' : 'var(--text-main)' }}
                  >
                    {track.title}
                  </div>
                  <div
                    className="flex items-center gap-1.5 text-[12px] mt-0.5 truncate"
                    style={{ color: 'var(--text-sub)' }}
                  >
                    <span className="truncate">{track.artist}</span>
                    <span>•</span>
                    <Clock size={11} className="shrink-0" />
                    <span className="tabular-nums shrink-0">{track.duration}</span>
                  </div>
                </div>

                {/* Blue + Queue/Add Button & ... Context Menu */}
                <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => onAddToQueue(track)}
                    className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 transition active:scale-90"
                    style={{ color: 'var(--ios-accent)' }}
                    title="Add to Up Next Queue"
                    aria-label="Add to Queue"
                  >
                    <Plus size={18} strokeWidth={2.5} />
                  </button>

                  <div className="relative">
                    <button
                      onClick={() => setMenuTrackId(menuOpen ? null : track.id)}
                      className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 transition"
                      style={{ color: 'var(--text-sub)' }}
                      aria-label="More options"
                    >
                      <MoreHorizontal size={18} />
                    </button>

                    {menuOpen && (
                      <div
                        className="absolute right-0 top-9 z-50 w-52 rounded-[18px] liquid-glass p-1.5 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => {
                            onPlayTrack(track, results.slice(idx + 1));
                            setMenuTrackId(null);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[12px] text-[13px] font-medium hover:bg-white/10 text-left"
                        >
                          <Play size={14} /> Play Now
                        </button>
                        <button
                          onClick={() => {
                            onAddToQueue(track);
                            setMenuTrackId(null);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[12px] text-[13px] font-medium hover:bg-white/10 text-left"
                        >
                          <ListMusic size={14} /> Add to Queue
                        </button>
                        <button
                          onClick={() => {
                            onToggleFavorite(track.id);
                            setMenuTrackId(null);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[12px] text-[13px] font-medium hover:bg-white/10 text-left"
                        >
                          <Heart size={14} fill={isFav ? 'currentColor' : 'none'} style={{ color: isFav ? '#FF375F' : undefined }} />
                          {isFav ? 'Remove Favorite' : 'Favorite Song'}
                        </button>
                        {playlists.length > 0 && (
                          <div className="mt-1 pt-1 border-t border-white/10">
                            <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-sub)' }}>
                              Add to Playlist
                            </div>
                            {playlists.map((pl) => (
                              <button
                                key={pl.id}
                                onClick={() => {
                                  onAddToPlaylist(pl.id, track);
                                  setMenuTrackId(null);
                                }}
                                className="w-full px-3 py-1.5 rounded-[10px] text-[12.5px] truncate hover:bg-white/10 text-left"
                              >
                                {pl.name}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

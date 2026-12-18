import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Download,
  Plus,
  Music,
  Play,
  Trash2,
  Loader2
} from 'lucide-react';
import type { ChartCard, Track, UserPlaylist } from '../types/music';
import { ArtworkTile } from './ArtworkTile';

interface LibraryViewProps {
  playlists: UserPlaylist[];
  officialCharts: ChartCard[];
  favoritesCount: number;
  onCreatePlaylist: (name: string) => void;
  onImportPlaylist: (urlOrQuery: string) => Promise<void>;
  onDeletePlaylist: (id: string) => void;
  onOpenPlaylist: (pl: UserPlaylist) => void;
  onOpenChart: (chart: ChartCard) => void;
  onPlayCollection: (tracks: Track[]) => void;
}

const REGIONS = ['India', 'Global', 'USA', 'UK'];

export const LibraryView: React.FC<LibraryViewProps> = ({
  playlists,
  officialCharts,
  favoritesCount,
  onCreatePlaylist,
  onImportPlaylist,
  onDeletePlaylist,
  onOpenPlaylist,
  onOpenChart,
  onPlayCollection
}) => {
  const [selectedRegion, setSelectedRegion] = useState('India');
  const [showRegionMenu, setShowRegionMenu] = useState(false);
  const [mode, setMode] = useState<'none' | 'create' | 'import'>('none');
  const [inputVal, setInputVal] = useState('');
  const [importing, setImporting] = useState(false);

  const filteredCharts = officialCharts.filter(
    (c) => !c.region || c.region.toLowerCase() === selectedRegion.toLowerCase()
  );
  const chartsToShow = filteredCharts.length > 0 ? filteredCharts : officialCharts;

  const handleActionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = inputVal.trim();
    if (!val) return;

    if (mode === 'create') {
      onCreatePlaylist(val);
      setInputVal('');
      setMode('none');
    } else if (mode === 'import') {
      setImporting(true);
      await onImportPlaylist(val);
      setImporting(false);
      setInputVal('');
      setMode('none');
    }
  };

  return (
    <div className="space-y-8 pb-6">
      {/* My Playlists Section */}
      <section className="space-y-3.5">
        <div>
          <h2 className="text-[22px] font-bold tracking-tight">My Playlists</h2>
          <p className="text-[13px] mt-0.5" style={{ color: 'var(--text-sub)' }}>
            Create playlists that stay on this device and open instantly
          </p>
        </div>

        {/* Two Side-by-Side Glass Pill Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => {
              setMode(mode === 'import' ? 'none' : 'import');
              setInputVal('');
            }}
            className="h-11 rounded-full liquid-glass-card px-4 flex items-center justify-center gap-2 text-[14px] font-semibold hover:bg-white/10 transition active:scale-95"
          >
            <Download size={16} style={{ color: 'var(--ios-accent)' }} />
            <span>Import playlist</span>
          </button>

          <button
            onClick={() => {
              setMode(mode === 'create' ? 'none' : 'create');
              setInputVal('');
            }}
            className="h-11 rounded-full liquid-glass-card px-4 flex items-center justify-center gap-2 text-[14px] font-semibold hover:bg-white/10 transition active:scale-95"
          >
            <Plus size={17} style={{ color: 'var(--ios-accent)' }} />
            <span>Create playlist</span>
          </button>
        </div>

        {/* Inline Create / Import Input Card */}
        {mode !== 'none' && (
          <form onSubmit={handleActionSubmit} className="rounded-[20px] liquid-glass-card p-3.5 flex gap-2">
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder={
                mode === 'create'
                  ? 'Playlist name (e.g. Late Night Chill)...'
                  : 'Paste YouTube / Spotify playlist URL or mood...'
              }
              className="flex-1 min-w-0 bg-transparent text-[14px] outline-none px-2"
              autoFocus
            />
            <button
              type="submit"
              disabled={importing}
              className="px-4 py-1.5 rounded-full text-[13px] font-semibold text-white shrink-0 inline-flex items-center gap-1.5"
              style={{ backgroundColor: 'var(--ios-accent)' }}
            >
              {importing && <Loader2 size={13} className="animate-spin" />}
              {mode === 'create' ? 'Create' : 'Import'}
            </button>
          </form>
        )}

        {/* Build your library status / saved playlists */}
        {playlists.length === 0 ? (
          <div className="rounded-[22px] liquid-glass-card p-5 flex items-center gap-4">
            <div
              className="w-12 h-12 rounded-[14px] flex items-center justify-center shrink-0"
              style={{ background: 'var(--ios-accent-soft)', color: 'var(--ios-accent)' }}
            >
              <Music size={22} />
            </div>
            <div className="min-w-0">
              <div className="text-[15px] font-bold">Build your library</div>
              <div className="text-[13px] mt-0.5" style={{ color: 'var(--text-sub)' }}>
                Save your favorite songs ({favoritesCount} liked) or create a custom playlist above.
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-[22px] liquid-glass-card overflow-hidden divide-y divide-white/[0.06]">
            {playlists.map((pl) => (
              <div
                key={pl.id}
                onClick={() => onOpenPlaylist(pl)}
                className="flex items-center gap-3.5 p-3.5 cursor-pointer hover:bg-white/[0.04] transition"
              >
                <ArtworkTile
                  src={pl.tracks[0]?.thumbnail}
                  alt={pl.name}
                  className="w-12 h-12 rounded-[12px] shrink-0"
                  iconSize={20}
                />
                <div className="flex-1 min-w-0">
                  <div className="text-[15px] font-semibold truncate">{pl.name}</div>
                  <div className="text-[12px] truncate" style={{ color: 'var(--text-sub)' }}>
                    {pl.tracks.length} tracks • {pl.subtitle}
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (pl.tracks.length > 0) onPlayCollection(pl.tracks);
                  }}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10"
                  style={{ color: 'var(--ios-accent)' }}
                  aria-label={`Play ${pl.name}`}
                >
                  <Play size={16} fill="currentColor" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeletePlaylist(pl.id);
                  }}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10"
                  style={{ color: 'var(--text-sub)' }}
                  aria-label={`Delete ${pl.name}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Explore Rhythms + Region Dropdown */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[22px] font-bold tracking-tight">Explore Rhythms</h2>

          <div className="relative">
            <button
              onClick={() => setShowRegionMenu((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full liquid-glass-card text-[13px] font-semibold hover:bg-white/10 transition"
            >
              <span>{selectedRegion}</span>
              <ChevronDown size={14} style={{ color: 'var(--ios-accent)' }} />
            </button>

            {showRegionMenu && (
              <div className="absolute right-0 mt-2 w-36 rounded-[18px] liquid-glass p-1.5 z-30">
                {REGIONS.map((region) => (
                  <button
                    key={region}
                    onClick={() => {
                      setSelectedRegion(region);
                      setShowRegionMenu(false);
                    }}
                    className="w-full px-3 py-2 rounded-[12px] text-[13px] font-semibold text-left hover:bg-white/10 transition"
                    style={{
                      color: selectedRegion === region ? 'var(--ios-accent)' : 'var(--text-main)'
                    }}
                  >
                    {region}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-1 text-[17px] font-bold mb-3">
            <span>Official Charts</span>
            <ChevronRight size={18} style={{ color: 'var(--text-sub)' }} />
          </div>

          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-1">
            {chartsToShow.map((chart) => {
              const [c1, c2, c3] = chart.colors;
              return (
                <div
                  key={chart.id}
                  onClick={() => onOpenChart(chart)}
                  className="w-[172px] sm:w-[192px] shrink-0 cursor-pointer group"
                >
                  <div
                    className="relative aspect-square rounded-[22px] p-4 flex flex-col justify-between border border-white/10 shadow-lg mb-2 transition-transform duration-300 group-hover:scale-[1.02]"
                    style={{
                      background: `linear-gradient(145deg, ${c1}, ${c2}, ${c3})`
                    }}
                  >
                    <span className="self-start text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-black/30 backdrop-blur-md text-white">
                      {chart.region || selectedRegion}
                    </span>
                    <div className="flex items-end justify-between gap-2">
                      <div className="text-[16px] font-extrabold text-white leading-tight uppercase">
                        {chart.title}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onPlayCollection(chart.tracks);
                        }}
                        className="w-8 h-8 rounded-full bg-white/90 text-black flex items-center justify-center shrink-0 shadow"
                        aria-label={`Play ${chart.title}`}
                      >
                        <Play size={14} fill="currentColor" className="ml-0.5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-[13.5px] font-semibold truncate">{chart.title}</div>
                  <div className="text-[12px] truncate" style={{ color: 'var(--text-sub)' }}>
                    {chart.subtitle}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

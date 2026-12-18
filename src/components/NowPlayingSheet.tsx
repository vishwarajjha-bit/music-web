import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Star,
  MoreHorizontal,
  SkipBack,
  Play,
  Pause,
  SkipForward,
  Volume1,
  Volume2,
  MessageSquareQuote,
  SlidersHorizontal,
  ListMusic,
  Trash2,
  Loader2,
  Sparkles
} from 'lucide-react';
import type { AppSettings, EQPresetId, LyricLine, Track } from '../types/music';
import { EQ_LABELS, EQ_PRESETS } from '../audio/webAudioEQ';
import { ArtworkTile } from './ArtworkTile';

interface NowPlayingSheetProps {
  track: Track;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isFavorite: boolean;
  queue: Track[];
  lyrics: LyricLine[];
  lyricsLoading: boolean;
  settings: AppSettings;
  onClose: () => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (sec: number) => void;
  onVolumeChange: (v: number) => void;
  onToggleFavorite: () => void;
  onPlayTrack: (t: Track, nextQueue?: Track[]) => void;
  onRemoveQueueAt: (idx: number) => void;
  onClearQueue: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
}

function fmt(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

export const NowPlayingSheet: React.FC<NowPlayingSheetProps> = ({
  track,
  isPlaying,
  currentTime,
  duration,
  volume,
  isFavorite,
  queue,
  lyrics,
  lyricsLoading,
  settings,
  onClose,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleFavorite,
  onPlayTrack,
  onRemoveQueueAt,
  onClearQueue,
  onUpdateSettings
}) => {
  const [panel, setPanel] = useState<'none' | 'lyrics' | 'audio' | 'queue'>('none');
  const [showOptions, setShowOptions] = useState(false);
  const activeLyricRef = useRef<HTMLButtonElement | null>(null);

  const safeDur = duration > 0 ? duration : track.durationSec || 180;
  const progressPct = Math.min(100, Math.max(0, (currentTime / safeDur) * 100));

  let activeLyricIdx = -1;
  for (let i = 0; i < lyrics.length; i++) {
    if (currentTime >= lyrics[i].time) activeLyricIdx = i;
  }

  useEffect(() => {
    if (panel === 'lyrics' && activeLyricRef.current) {
      activeLyricRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeLyricIdx, panel]);

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSeek(parseFloat(e.target.value));
  };

  const applyPreset = (presetId: EQPresetId) => {
    onUpdateSettings({
      eqPreset: presetId,
      eqBands: [...EQ_PRESETS[presetId].bands] as [number, number, number, number, number]
    });
  };

  const updateBand = (index: number, value: number) => {
    const next = [...settings.eqBands] as [number, number, number, number, number];
    next[index] = value;
    onUpdateSettings({ eqBands: next });
  };

  const [c1, c2] = track.colors || ['#0A84FF', '#5E5CE6', '#000000'];

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto no-scrollbar text-white"
      style={{ backgroundColor: '#000000' }}
      role="dialog"
      aria-label="Now Playing"
    >
      {/* Dynamic Ambient Background Glow */}
      <div
        className="fixed inset-0 pointer-events-none opacity-65"
        style={{
          background: `radial-gradient(circle at 30% 20%, ${c1}66, transparent 58%), radial-gradient(circle at 75% 75%, ${c2}55, #000000 72%)`,
          filter: 'blur(48px)'
        }}
      />

      <div className="relative z-10 w-full max-w-md mx-auto flex-1 flex flex-col px-6 pt-3 pb-8">
        {/* Top Drag Handle + Collapse Chevron */}
        <div className="relative flex items-center justify-center mb-5">
          <button
            onClick={onClose}
            className="absolute left-0 w-9 h-9 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center hover:bg-white/20 transition active:scale-90"
            aria-label="Collapse Now Playing"
          >
            <ChevronDown size={20} />
          </button>

          <div
            onClick={onClose}
            className="w-10 h-1.5 rounded-full bg-white/30 cursor-pointer"
            aria-label="Drag handle"
          />
        </div>

        {/* Centered Large Rounded Artwork OR Lyrics / Queue Viewport */}
        {panel === 'lyrics' ? (
          <div className="flex-1 min-h-[280px] max-h-[420px] rounded-[24px] bg-white/[0.06] border border-white/10 backdrop-blur-xl p-5 overflow-y-auto no-scrollbar mb-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[12px] font-bold uppercase tracking-wider text-white/60">
                Synced Lyrics
              </span>
              {lyricsLoading && <Loader2 size={14} className="animate-spin text-white/70" />}
            </div>
            <div className="space-y-4">
              {lyrics.map((line, i) => {
                const isActive = i === activeLyricIdx;
                return (
                  <button
                    key={`${line.time}-${i}`}
                    ref={isActive ? activeLyricRef : null}
                    onClick={() => onSeek(line.time)}
                    className={`block w-full text-left text-[20px] font-bold leading-snug transition-all duration-300 ${
                      isActive ? 'text-white scale-[1.02]' : 'text-white/40 blur-[0.6px] hover:text-white/75 hover:blur-0'
                    }`}
                  >
                    {line.text}
                  </button>
                );
              })}
            </div>
          </div>
        ) : panel === 'queue' ? (
          <div className="flex-1 min-h-[280px] max-h-[420px] rounded-[24px] bg-white/[0.06] border border-white/10 backdrop-blur-xl p-4 overflow-y-auto no-scrollbar mb-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[13px] font-bold uppercase tracking-wider text-white/70">
                Up Next ({queue.length})
              </span>
              {queue.length > 0 && (
                <button
                  onClick={onClearQueue}
                  className="text-[12px] font-semibold"
                  style={{ color: 'var(--ios-accent)' }}
                >
                  Clear
                </button>
              )}
            </div>
            {queue.length === 0 ? (
              <div className="py-12 text-center text-[13px] text-white/50">
                No tracks queued next. Search or tap + on any song.
              </div>
            ) : (
              <div className="space-y-2">
                {queue.map((qt, idx) => (
                  <div
                    key={`${qt.id}-${idx}`}
                    onClick={() => onPlayTrack(qt, queue.slice(idx + 1))}
                    className="flex items-center gap-3 p-2 rounded-[14px] hover:bg-white/10 cursor-pointer transition"
                  >
                    <ArtworkTile
                      src={qt.thumbnail}
                      alt={qt.title}
                      colors={qt.colors}
                      className="w-10 h-10 rounded-[10px] shrink-0"
                      iconSize={16}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-[13.5px] font-semibold truncate">{qt.title}</div>
                      <div className="text-[11.5px] text-white/60 truncate">{qt.artist}</div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveQueueAt(idx);
                      }}
                      className="w-7 h-7 rounded-full flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10"
                      aria-label="Remove from queue"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="my-auto py-3 flex justify-center">
            <div
              className={`w-full max-w-[320px] aspect-square rounded-[26px] overflow-hidden border border-white/15 shadow-2xl transition-transform duration-500 ease-spring ${
                isPlaying ? 'scale-100' : 'scale-[0.92]'
              }`}
              style={{ boxShadow: `0 28px 65px -12px ${c1}66` }}
            >
              <ArtworkTile
                src={track.thumbnail}
                alt={track.title}
                colors={track.colors}
                className="w-full h-full"
                iconSize={56}
              />
            </div>
          </div>
        )}

        {/* Track Title + Artist + Star Favorite + ... Options */}
        <div className="flex items-center justify-between gap-3 mt-2 mb-5 relative">
          <div className="min-w-0 flex-1">
            <h2 className="text-[21px] font-bold tracking-tight truncate">{track.title}</h2>
            <p className="text-[15px] text-white/65 truncate mt-0.5">{track.artist}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onToggleFavorite}
              className="w-9 h-9 rounded-full bg-white/12 flex items-center justify-center hover:bg-white/20 transition active:scale-90"
              style={{ color: isFavorite ? '#FFD60A' : '#ffffff' }}
              aria-label="Favorite track"
            >
              <Star size={17} fill={isFavorite ? 'currentColor' : 'none'} />
            </button>

            <button
              onClick={() => setShowOptions((v) => !v)}
              className="w-9 h-9 rounded-full bg-white/12 flex items-center justify-center hover:bg-white/20 transition active:scale-90"
              aria-label="Track options"
            >
              <MoreHorizontal size={18} />
            </button>
          </div>

          {showOptions && (
            <div className="absolute right-0 bottom-12 w-52 rounded-[18px] liquid-glass p-2 text-[13px] z-30">
              <div className="px-3 py-1.5 text-white/60 text-[11px] font-semibold uppercase tracking-wider">
                Source: {track.source}
              </div>
              <div className="px-3 py-1.5 text-white/90">
                Quality: {settings.audioQuality}
              </div>
              <button
                onClick={() => {
                  setPanel('audio');
                  setShowOptions(false);
                }}
                className="w-full text-left px-3 py-2 rounded-[10px] hover:bg-white/10 font-medium"
                style={{ color: 'var(--ios-accent)' }}
              >
                Open Inline Equalizer
              </button>
            </div>
          )}
        </div>

        {/* Thick Liquid Glass Pill Seek Scrubber */}
        <div className="mb-5 group">
          <div className="relative h-7 flex items-center">
            <div
              className="w-full h-2.5 group-active:h-3.5 transition-all duration-300 ease-spring rounded-full overflow-hidden pointer-events-none border border-white/20 backdrop-blur-md"
              style={{
                background: 'rgba(255,255,255,0.14)',
                boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.28)'
              }}
            >
              <div
                className="h-full rounded-full transition-[width] duration-150"
                style={{
                  width: `${progressPct}%`,
                  background: 'linear-gradient(90deg, rgba(255,255,255,0.75), rgba(255,255,255,0.96))',
                  boxShadow: '0 0 10px rgba(255,255,255,0.35)'
                }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={safeDur}
              step={0.5}
              value={Math.min(currentTime, safeDur)}
              onChange={handleScrub}
              className="absolute inset-0 w-full opacity-0 cursor-pointer"
              aria-label="Seek track"
            />
          </div>
          <div className="flex justify-between text-[11.5px] font-semibold text-white/55 tabular-nums -mt-0.5">
            <span>{fmt(currentTime)}</span>
            <span>-{fmt(Math.max(0, safeDur - currentTime))}</span>
          </div>
        </div>

        {/* Oversized Centered Transport Controls */}
        <div className="flex items-center justify-center gap-10 mb-6">
          <button
            onClick={onPrev}
            className="w-12 h-12 rounded-full flex items-center justify-center hover:bg-white/10 transition active:scale-90"
            aria-label="Previous Track"
          >
            <SkipBack size={32} fill="currentColor" />
          </button>
          <button
            onClick={onTogglePlay}
            className="w-16 h-16 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center hover:bg-white/25 transition active:scale-95 shadow-lg"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
          </button>
          <button
            onClick={onNext}
            className="w-12 h-12 rounded-full flex items-center justify-center hover:bg-white/10 transition active:scale-90"
            aria-label="Next Track"
          >
            <SkipForward size={32} fill="currentColor" />
          </button>
        </div>

        {/* Full-Width Liquid Glass Pill Volume Slider */}
        <div className="flex items-center gap-3 mb-5 group">
          <Volume1 size={16} className="text-white/55 shrink-0" />
          <div className="relative flex-1 h-6 flex items-center">
            <div
              className="w-full h-2 group-active:h-3 transition-all duration-300 ease-spring rounded-full overflow-hidden pointer-events-none border border-white/20 backdrop-blur-md"
              style={{
                background: 'rgba(255,255,255,0.14)',
                boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.28)'
              }}
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${volume * 100}%`,
                  background: 'linear-gradient(90deg, rgba(255,255,255,0.72), rgba(255,255,255,0.95))'
                }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={volume}
              onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
              className="absolute inset-0 w-full opacity-0 cursor-pointer"
              aria-label="Volume"
            />
          </div>
          <Volume2 size={16} className="text-white/55 shrink-0" />
        </div>

        {/* Inline Collapsible Equalizer & Transitions Section */}
        {panel === 'audio' && (
          <div className="mb-4 rounded-[22px] bg-white/[0.08] border border-white/10 backdrop-blur-xl p-4 space-y-3.5 transition-all">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[13px] font-bold">
                <Sparkles size={14} style={{ color: 'var(--ios-accent)' }} />
                <span>5-Band Equalizer &amp; Transitions</span>
              </div>
              <button
                onClick={() => onUpdateSettings({ crossfade: !settings.crossfade })}
                className="text-[11px] font-semibold px-2.5 py-1 rounded-full transition"
                style={{
                  backgroundColor: settings.crossfade ? 'rgba(52,199,89,0.22)' : 'rgba(255,255,255,0.1)',
                  color: settings.crossfade ? '#34C759' : 'rgba(255,255,255,0.7)'
                }}
              >
                Crossfade {settings.crossfade ? 'ON' : 'OFF'}
              </button>
            </div>

            {/* Preset Pills */}
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {(Object.keys(EQ_PRESETS) as EQPresetId[]).map((pid) => {
                const active = settings.eqPreset === pid;
                return (
                  <button
                    key={pid}
                    onClick={() => applyPreset(pid)}
                    className="px-2.5 py-1 rounded-full text-[11.5px] font-semibold shrink-0 transition"
                    style={{
                      backgroundColor: active ? 'var(--ios-accent)' : 'rgba(255,255,255,0.1)',
                      color: '#ffffff'
                    }}
                  >
                    {EQ_PRESETS[pid].label}
                  </button>
                );
              })}
            </div>

            {/* 5-Band Sliders */}
            <div className="grid grid-cols-5 gap-2 pt-1">
              {EQ_LABELS.map((label, idx) => {
                const db = settings.eqBands[idx] ?? 0;
                return (
                  <div key={label} className="flex flex-col items-center gap-1.5">
                    <span className="text-[10px] font-semibold tabular-nums text-white/75">
                      {db > 0 ? `+${db}` : db}dB
                    </span>
                    <input
                      type="range"
                      min={-12}
                      max={12}
                      step={1}
                      value={db}
                      onChange={(e) => updateBand(idx, parseInt(e.target.value, 10))}
                      className="w-full accent-[#0A84FF] cursor-pointer"
                      aria-label={`EQ ${label}`}
                    />
                    <span className="text-[10px] text-white/55 font-medium">{label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom 3-Icon Action Bar */}
        <div className="flex items-center justify-around pt-1">
          <button
            onClick={() => setPanel((p) => (p === 'lyrics' ? 'none' : 'lyrics'))}
            className="w-11 h-11 rounded-full flex items-center justify-center transition active:scale-90"
            style={{
              backgroundColor: panel === 'lyrics' ? 'rgba(255,255,255,0.2)' : 'transparent',
              color: panel === 'lyrics' ? '#ffffff' : 'rgba(255,255,255,0.62)'
            }}
            title="Synced Lyrics"
            aria-label="Synced Lyrics"
          >
            <MessageSquareQuote size={20} />
          </button>

          <button
            onClick={() => setPanel((p) => (p === 'audio' ? 'none' : 'audio'))}
            className="w-11 h-11 rounded-full flex items-center justify-center transition active:scale-90"
            style={{
              backgroundColor: panel === 'audio' ? 'rgba(255,255,255,0.2)' : 'transparent',
              color: panel === 'audio' ? 'var(--ios-accent)' : 'rgba(255,255,255,0.62)'
            }}
            title="Audio / EQ & Transitions"
            aria-label="Inline Equalizer and Transitions"
          >
            <SlidersHorizontal size={20} />
          </button>

          <button
            onClick={() => setPanel((p) => (p === 'queue' ? 'none' : 'queue'))}
            className="w-11 h-11 rounded-full flex items-center justify-center transition active:scale-90"
            style={{
              backgroundColor: panel === 'queue' ? 'rgba(255,255,255,0.2)' : 'transparent',
              color: panel === 'queue' ? '#ffffff' : 'rgba(255,255,255,0.62)'
            }}
            title="Up Next Queue"
            aria-label="Up Next Queue"
          >
            <ListMusic size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

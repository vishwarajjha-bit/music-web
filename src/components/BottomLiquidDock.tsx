import React from 'react';
import { Home, Search, Library, User, Play, Pause, SkipForward } from 'lucide-react';
import type { TabKey, Track } from '../types/music';
import { ArtworkTile } from './ArtworkTile';
import { LiquidSegmentedSlider } from './LiquidSegmentedSlider';

interface BottomLiquidDockProps {
  activeTab: TabKey;
  isCompact: boolean;
  currentTrack: Track;
  isPlaying: boolean;
  onSelectTab: (tab: TabKey) => void;
  onTogglePlay: (e: React.MouseEvent) => void;
  onNext: (e: React.MouseEvent) => void;
  onOpenNowPlaying: () => void;
}

export const BottomLiquidDock: React.FC<BottomLiquidDockProps> = ({
  activeTab,
  isCompact,
  currentTrack,
  isPlaying,
  onSelectTab,
  onTogglePlay,
  onNext,
  onOpenNowPlaying
}) => {
  const dockOptions = [
    {
      key: 'home' as TabKey,
      label: 'Home',
      icon: <Home size={20} strokeWidth={activeTab === 'home' ? 2.4 : 1.8} />
    },
    {
      key: 'search' as TabKey,
      label: 'Search',
      icon: <Search size={20} strokeWidth={activeTab === 'search' ? 2.4 : 1.8} />
    },
    {
      key: 'library' as TabKey,
      label: 'Library',
      icon: <Library size={20} strokeWidth={activeTab === 'library' ? 2.4 : 1.8} />
    },
    {
      key: 'profile' as TabKey,
      label: 'Profile',
      icon: <User size={20} strokeWidth={activeTab === 'profile' ? 2.4 : 1.8} />
    }
  ];

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 px-3 sm:px-4 pb-[max(0.85rem,env(safe-area-inset-bottom))] pointer-events-none">
      <div className="max-w-md mx-auto pointer-events-auto">
        {isCompact ? (
          /* COMPACT INLINE STATE (Scrolled Down) */
          <div className="flex items-center gap-2 transition-all duration-300 ease-spring">
            <button
              onClick={() => onSelectTab('home')}
              className="w-12 h-12 rounded-full liquid-glass flex items-center justify-center shrink-0 transition-transform duration-300 ease-spring active:scale-90"
              style={{
                color: activeTab === 'home' ? 'var(--ios-accent)' : 'var(--text-main)'
              }}
              aria-label="Home"
            >
              <Home size={20} strokeWidth={activeTab === 'home' ? 2.4 : 1.9} />
            </button>

            <div
              onClick={onOpenNowPlaying}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && onOpenNowPlaying()}
              className="flex-1 min-w-0 h-12 rounded-full liquid-glass px-2.5 flex items-center gap-2.5 cursor-pointer transition-transform duration-300 ease-spring active:scale-[0.98]"
            >
              <ArtworkTile
                src={currentTrack.thumbnail}
                alt={currentTrack.title}
                colors={currentTrack.colors}
                className="w-8 h-8 rounded-full shrink-0"
                iconSize={15}
              />
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-semibold truncate leading-tight">
                  {currentTrack.title}
                </div>
                <div className="text-[11px] truncate leading-tight" style={{ color: 'var(--text-sub)' }}>
                  {currentTrack.artist}
                </div>
              </div>
              <button
                onClick={onTogglePlay}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 shrink-0 transition active:scale-90"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
              </button>
              <button
                onClick={onNext}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 shrink-0 transition active:scale-90"
                aria-label="Next"
              >
                <SkipForward size={16} fill="currentColor" />
              </button>
            </div>

            <button
              onClick={() => onSelectTab('search')}
              className="w-12 h-12 rounded-full liquid-glass flex items-center justify-center shrink-0 transition-transform duration-300 ease-spring active:scale-90"
              style={{
                color: activeTab === 'search' ? 'var(--ios-accent)' : 'var(--text-main)'
              }}
              aria-label="Search"
            >
              <Search size={20} strokeWidth={activeTab === 'search' ? 2.4 : 1.9} />
            </button>
          </div>
        ) : (
          /* EXPANDED STACKED STATE (At Scroll Top) */
          <div className="flex flex-col gap-2.5 transition-all duration-300 ease-spring">
            {/* Upper Floating Mini-Player Pill */}
            <div
              onClick={onOpenNowPlaying}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && onOpenNowPlaying()}
              className="h-14 rounded-[24px] liquid-glass px-3 flex items-center gap-3 cursor-pointer transition-transform duration-300 ease-spring active:scale-[0.985]"
            >
              <ArtworkTile
                src={currentTrack.thumbnail}
                alt={currentTrack.title}
                colors={currentTrack.colors}
                className="w-10 h-10 rounded-[12px] shrink-0 shadow-md"
                iconSize={18}
              />
              <div className="flex-1 min-w-0">
                <div className="text-[14px] font-semibold truncate leading-snug">
                  {currentTrack.title}
                </div>
                <div className="text-[12px] truncate leading-snug" style={{ color: 'var(--text-sub)' }}>
                  {currentTrack.artist}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={onTogglePlay}
                  className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/10 transition active:scale-90"
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" />}
                </button>
                <button
                  onClick={onNext}
                  className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/10 transition active:scale-90"
                  aria-label="Fast Forward / Next"
                >
                  <SkipForward size={18} fill="currentColor" />
                </button>
              </div>
            </div>

            {/* Lower Floating 4-Tab Liquid Glass Slider Pill */}
            <nav aria-label="Primary Navigation">
              <LiquidSegmentedSlider
                variant="dock"
                options={dockOptions}
                value={activeTab}
                onChange={onSelectTab}
              />
            </nav>
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AppSettings,
  ChartCard,
  ListeningStats,
  LyricLine,
  SourceType,
  TabKey,
  Track,
  UserPlaylist
} from './types/music';
import { webAudioEQ } from './audio/webAudioEQ';
import { TopHeader } from './components/TopHeader';
import { BottomLiquidDock } from './components/BottomLiquidDock';
import { HomeView } from './components/HomeView';
import { SearchView } from './components/SearchView';
import { LibraryView } from './components/LibraryView';
import { ProfileView } from './components/ProfileView';
import { SettingsView } from './components/SettingsView';
import { DetailView } from './components/DetailView';
import { NowPlayingSheet } from './components/NowPlayingSheet';
import { ArtworkTile } from './components/ArtworkTile';

const DEFAULT_SETTINGS: AppSettings = {
  themeMode: 'dark',
  liquidGlass: true,
  accentColor: '#0A84FF',
  language: 'English',
  crossfade: true,
  keepScreenOn: false,
  audioQuality: 'Dolby Atmos',
  eqPreset: 'flat',
  eqBands: [0, 0, 0, 0, 0]
};

const FALLBACK_TRACK: Track = {
  id: 'demo-kesariya',
  vidid: 'BddP6PYo2gs',
  title: 'Kesariya (From "Brahmāstra")',
  artist: 'Pritam, Arijit Singh, Amitabh Bhattacharya',
  duration: '4:28',
  durationSec: 268,
  thumbnail: 'https://i.ytimg.com/vi/BddP6PYo2gs/hqdefault.jpg',
  source: 'music',
  streamUrl: '/api/music/stream?vidid=BddP6PYo2gs&fallback=demo-kesariya',
  colors: ['#FF9F0A', '#FF375F', '#2C0E1E']
};

type SubScreen =
  | { kind: 'none' }
  | { kind: 'settings' }
  | { kind: 'chart'; chart: ChartCard }
  | { kind: 'playlist'; playlistId: string }
  | { kind: 'privacy' }
  | { kind: 'stats' };

export default function App() {
  // Navigation & Scroll Morph State
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [subScreen, setSubScreen] = useState<SubScreen>({ kind: 'none' });
  const [isDockCompact, setIsDockCompact] = useState(false);

  // Settings & Theme State
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem('lg_settings');
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });
  const [systemDark, setSystemDark] = useState(() =>
    window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)').matches : true
  );

  // Catalog & Search State
  const [topCharts, setTopCharts] = useState<ChartCard[]>([]);
  const [cityCharts, setCityCharts] = useState<ChartCard[]>([]);
  const [exclusivePicks, setExclusivePicks] = useState<ChartCard[]>([]);
  const [officialCharts, setOfficialCharts] = useState<ChartCard[]>([]);
  const [recentTracks, setRecentTracks] = useState<Track[]>([FALLBACK_TRACK]);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchSource, setSearchSource] = useState<SourceType>('music');
  const [searchResults, setSearchResults] = useState<Track[]>([FALLBACK_TRACK]);
  const [searchLoading, setSearchLoading] = useState(false);

  // Library & User Data
  const [playlists, setPlaylists] = useState<UserPlaylist[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('lg_playlists') || '[]');
    } catch {
      return [];
    }
  });
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('lg_favorites') || '["demo-kesariya"]');
    } catch {
      return ['demo-kesariya'];
    }
  });
  const [stats, setStats] = useState<ListeningStats>(() => {
    try {
      return JSON.parse(
        localStorage.getItem('lg_stats') ||
          '{"playedCount":12,"listenedSeconds":2460,"recentlyPlayed":[]}'
      );
    } catch {
      return { playedCount: 12, listenedSeconds: 2460, recentlyPlayed: [] };
    }
  });

  // Audio Player State
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTrack, setCurrentTrack] = useState<Track>(FALLBACK_TRACK);
  const [queue, setQueue] = useState<Track[]>([]);
  const [history, setHistory] = useState<Track[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(FALLBACK_TRACK.durationSec);
  const [volume, setVolume] = useState(0.85);
  const [nowPlayingOpen, setNowPlayingOpen] = useState(false);

  // Lyrics State
  const [lyrics, setLyrics] = useState<LyricLine[]>([]);
  const [lyricsLoading, setLyricsLoading] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2400);
  }, []);

  // Mirror nav state in ref for reliable Android hardware/gesture Back handling
  const navRef = useRef({ activeTab, subScreen, nowPlayingOpen });
  useEffect(() => {
    navRef.current = { activeTab, subScreen, nowPlayingOpen };
  }, [activeTab, subScreen, nowPlayingOpen]);

  const lastBackPressRef = useRef<number>(0);

  // Initialize browser history guard so Android Back navigates inside app instead of closing immediately
  useEffect(() => {
    window.history.replaceState({ lgRoot: true }, '');
    window.history.pushState({ lgGuard: true, tab: 'home', sub: 'none', np: false }, '');

    const onPopState = () => {
      const cur = navRef.current;

      if (cur.nowPlayingOpen) {
        setNowPlayingOpen(false);
        window.history.pushState({ lgGuard: true, tab: cur.activeTab, sub: cur.subScreen.kind, np: false }, '');
        return;
      }

      if (cur.subScreen.kind !== 'none') {
        setSubScreen({ kind: 'none' });
        window.history.pushState({ lgGuard: true, tab: cur.activeTab, sub: 'none', np: false }, '');
        return;
      }

      if (cur.activeTab !== 'home') {
        setActiveTab('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        window.history.pushState({ lgGuard: true, tab: 'home', sub: 'none', np: false }, '');
        return;
      }

      // Already on Home root: require double-back within 2s to exit webapp
      const now = Date.now();
      if (now - lastBackPressRef.current < 2000) {
        window.history.back();
        return;
      }
      lastBackPressRef.current = now;
      window.history.pushState({ lgGuard: true, tab: 'home', sub: 'none', np: false }, '');
      showToast('Press back again to exit');
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [showToast]);

  const navigateTab = useCallback((tab: TabKey) => {
    setActiveTab(tab);
    setSubScreen({ kind: 'none' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.history.pushState({ lgGuard: true, tab, sub: 'none', np: false }, '');
  }, []);

  const navigateSubScreen = useCallback((next: SubScreen) => {
    setSubScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.history.pushState({ lgGuard: true, tab: navRef.current.activeTab, sub: next.kind, np: false }, '');
  }, []);

  const openNowPlayingSheet = useCallback(() => {
    setNowPlayingOpen(true);
    window.history.pushState({ lgGuard: true, tab: navRef.current.activeTab, sub: navRef.current.subScreen.kind, np: true }, '');
  }, []);

  // Scroll listener for Signature Scroll-Morphing Bottom Liquid Glass Dock
  useEffect(() => {
    const onScroll = () => {
      setIsDockCompact(window.scrollY > 36);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // OS color-scheme listener
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const resolvedTheme = useMemo<'dark' | 'light'>(() => {
    if (settings.themeMode === 'auto') return systemDark ? 'dark' : 'light';
    return settings.themeMode;
  }, [settings.themeMode, systemDark]);

  // Apply CSS Theme Tokens & Liquid Glass Mode
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', resolvedTheme);
    root.setAttribute('data-liquid-glass', settings.liquidGlass ? 'on' : 'off');
    root.classList.toggle('dark', resolvedTheme === 'dark');
    root.style.setProperty('--ios-accent', settings.accentColor);
    const hex = settings.accentColor.replace('#', '');
    if (hex.length === 6) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      root.style.setProperty('--ios-accent-soft', `rgba(${r}, ${g}, ${b}, ${resolvedTheme === 'dark' ? 0.22 : 0.14})`);
    }
    localStorage.setItem('lg_settings', JSON.stringify(settings));
  }, [resolvedTheme, settings]);

  // Persist playlists, favorites, stats
  useEffect(() => {
    localStorage.setItem('lg_playlists', JSON.stringify(playlists));
  }, [playlists]);

  useEffect(() => {
    localStorage.setItem('lg_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('lg_stats', JSON.stringify(stats));
  }, [stats]);

  // Update 5-band EQ whenever settings change
  useEffect(() => {
    webAudioEQ.setBands(settings.eqBands);
  }, [settings.eqBands]);

  // Keep Screen On via Wake Lock API when enabled
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    if (settings.keepScreenOn && isPlaying && 'wakeLock' in navigator) {
      navigator.wakeLock
        .request('screen')
        .then((wl) => {
          lock = wl;
        })
        .catch(() => {});
    }
    return () => {
      lock?.release().catch(() => {});
    };
  }, [settings.keepScreenOn, isPlaying]);

  // Load Home & Official Charts from Express backend
  useEffect(() => {
    fetch('/api/music/home')
      .then((r) => r.json())
      .then((data) => {
        if (data.topCharts) setTopCharts(data.topCharts);
        if (data.cityCharts) setCityCharts(data.cityCharts);
        if (data.exclusivePicks) setExclusivePicks(data.exclusivePicks);
        if (data.officialCharts) setOfficialCharts(data.officialCharts);
        if (Array.isArray(data.recentTracks) && data.recentTracks.length > 0) {
          setRecentTracks(data.recentTracks);
          setSearchResults(data.recentTracks);
          setCurrentTrack((prev) => (prev.id === FALLBACK_TRACK.id ? data.recentTracks[0] : prev));
          setQueue(data.recentTracks.slice(1, 5));
        }
      })
      .catch(() => {});
  }, []);

  // Fetch synced LRC lyrics when track changes
  useEffect(() => {
    let cancelled = false;
    setLyricsLoading(true);
    const params = new URLSearchParams({
      q: currentTrack.title,
      title: currentTrack.title,
      artist: currentTrack.artist
    });
    fetch(`/api/music/lyrics?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (Array.isArray(data.synced) && data.synced.length > 0) {
          setLyrics(data.synced);
        } else if (data.plain) {
          setLyrics(
            String(data.plain)
              .split('\n')
              .filter(Boolean)
              .map((line, i) => ({ time: i * 4, text: line }))
          );
        } else {
          setLyrics([{ time: 0, text: `♪ ${currentTrack.title}` }]);
        }
      })
      .catch(() => {
        if (!cancelled) setLyrics([{ time: 0, text: `♪ ${currentTrack.title}` }]);
      })
      .finally(() => {
        if (!cancelled) setLyricsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [currentTrack]);

  // Listen & track seconds played
  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(() => {
      setStats((prev) => ({
        ...prev,
        listenedSeconds: prev.listenedSeconds + 5
      }));
    }, 5000);
    return () => clearInterval(id);
  }, [isPlaying]);

  // Play track handler
  const playTrack = useCallback(
    (track: Track, nextQueue?: Track[]) => {
      setHistory((prev) => [currentTrack, ...prev.slice(0, 19)]);
      setCurrentTrack(track);
      setCurrentTime(0);
      setDuration(track.durationSec || 180);
      if (nextQueue !== undefined) {
        setQueue(nextQueue);
      }

      setStats((prev) => ({
        ...prev,
        playedCount: prev.playedCount + 1,
        recentlyPlayed: [track, ...prev.recentlyPlayed.filter((t) => t.id !== track.id)].slice(0, 15)
      }));

      const audio = audioRef.current;
      if (audio) {
        audio.src = track.streamUrl;
        audio.volume = volume;
        audio.load();
        webAudioEQ.connect(audio, settings.eqBands);
        webAudioEQ.rampCrossfade(settings.crossfade);
        audio
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }
    },
    [currentTrack, settings.crossfade, settings.eqBands, volume]
  );

  const handleTogglePlay = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      const audio = audioRef.current;
      if (!audio) return;

      if (!audio.src) {
        audio.src = currentTrack.streamUrl;
        audio.load();
      }

      if (audio.paused) {
        webAudioEQ.connect(audio, settings.eqBands);
        audio
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      } else {
        audio.pause();
        setIsPlaying(false);
      }
    },
    [currentTrack.streamUrl, settings.eqBands]
  );

  const handleNext = useCallback(
    async (e?: React.MouseEvent) => {
      e?.stopPropagation();
      if (queue.length > 0) {
        const [next, ...rest] = queue;
        playTrack(next, rest);
        return;
      }

      // Fetch autoplay recommendations via /api/music/mix (api.riteshyt.in)
      try {
        const res = await fetch(
          `/api/music/mix?vidid=${encodeURIComponent(currentTrack.vidid || '')}&q=${encodeURIComponent(currentTrack.title)}`
        );
        const data = await res.json();
        if (Array.isArray(data.tracks) && data.tracks.length > 0) {
          playTrack(data.tracks[0], data.tracks.slice(1));
          return;
        }
      } catch {
        // Fallback below
      }

      if (recentTracks.length > 0) {
        const idx = recentTracks.findIndex((t) => t.id === currentTrack.id);
        const nextIdx = (idx + 1) % recentTracks.length;
        playTrack(recentTracks[nextIdx], recentTracks.slice(nextIdx + 1));
      }
    },
    [queue, currentTrack, recentTracks, playTrack]
  );

  const handlePrev = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    if (history.length > 0) {
      const [prevTrack, ...rest] = history;
      setHistory(rest);
      playTrack(prevTrack, [currentTrack, ...queue]);
    }
  }, [history, currentTrack, queue, playTrack]);

  const handleSeek = useCallback((sec: number) => {
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = sec;
      setCurrentTime(sec);
    }
  }, []);

  const handleVolumeChange = useCallback((v: number) => {
    setVolume(v);
    if (audioRef.current) audioRef.current.volume = v;
  }, []);

  // Search handler
  const handleSearch = useCallback(
    async (q = searchQuery, src = searchSource) => {
      setSearchLoading(true);
      try {
        const res = await fetch(
          `/api/music/search?q=${encodeURIComponent(q)}&source=${encodeURIComponent(src)}`
        );
        const data = await res.json();
        if (Array.isArray(data.results)) {
          setSearchResults(data.results);
        }
      } catch {
        showToast('Could not reach search service');
      } finally {
        setSearchLoading(false);
      }
    },
    [searchQuery, searchSource, showToast]
  );

  // Playlist & Library Actions
  const handleCreatePlaylist = (name: string) => {
    const pl: UserPlaylist = {
      id: `pl-${Date.now()}`,
      name,
      subtitle: 'On This Device',
      createdAt: Date.now(),
      tracks: []
    };
    setPlaylists((prev) => [pl, ...prev]);
    showToast(`Created "${name}"`);
  };

  const handleImportPlaylist = async (urlOrQuery: string) => {
    try {
      const res = await fetch(
        `/api/music/search?q=${encodeURIComponent(urlOrQuery)}&source=youtube`
      );
      const data = await res.json();
      const tracks: Track[] = Array.isArray(data.results) ? data.results : [];
      const pl: UserPlaylist = {
        id: `pl-${Date.now()}`,
        name: urlOrQuery.startsWith('http') ? 'Imported Playlist' : `${urlOrQuery} Mix`,
        subtitle: 'Imported via api.riteshyt.in',
        createdAt: Date.now(),
        tracks
      };
      setPlaylists((prev) => [pl, ...prev]);
      showToast(`Imported ${tracks.length} tracks`);
    } catch {
      showToast('Playlist import failed');
    }
  };

  const handleAddToPlaylist = (playlistId: string, track: Track) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id !== playlistId) return pl;
        if (pl.tracks.some((t) => t.id === track.id)) return pl;
        return { ...pl, tracks: [...pl.tracks, track] };
      })
    );
    showToast(`Added "${track.title}" to playlist`);
  };

  const handleToggleFavorite = (trackId: string) => {
    setFavorites((prev) =>
      prev.includes(trackId) ? prev.filter((id) => id !== trackId) : [...prev, trackId]
    );
  };

  const handlePlayCollection = (tracks: Track[]) => {
    if (tracks.length === 0) return;
    playTrack(tracks[0], tracks.slice(1));
  };

  const handleShuffleCollection = (tracks: Track[]) => {
    if (tracks.length === 0) return;
    const shuffled = [...tracks].sort(() => Math.random() - 0.5);
    playTrack(shuffled[0], shuffled.slice(1));
  };

  // Header Title
  const headerTitle = useMemo(() => {
    if (subScreen.kind === 'settings') return 'Settings';
    if (subScreen.kind === 'chart') return subScreen.chart.title;
    if (subScreen.kind === 'playlist') {
      return playlists.find((p) => p.id === subScreen.playlistId)?.name || 'Playlist';
    }
    if (subScreen.kind === 'privacy') return 'Privacy & Terms';
    if (subScreen.kind === 'stats') return 'Listening Stats';

    const map: Record<TabKey, string> = {
      home: 'Home',
      search: 'Search',
      library: 'Library',
      profile: 'Profile'
    };
    return map[activeTab];
  }, [activeTab, subScreen, playlists]);

  const [c1, c2] = currentTrack.colors || ['#0A84FF', '#5E5CE6', '#141416'];

  return (
    <div className="relative min-h-screen flex flex-col">
      {/* Subtle Optical Ambient Light Layer so Liquid Glass refracts soft luminous color */}
      {settings.liquidGlass && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-0 transition-all duration-1000"
          style={{
            opacity: resolvedTheme === 'dark' ? 0.34 : 0.24,
            background: `radial-gradient(circle at 18% 12%, ${c1}55, transparent 48%), radial-gradient(circle at 82% 84%, ${c2}50, transparent 52%)`,
            filter: 'blur(70px) saturate(160%)'
          }}
        />
      )}

      {/* Persistent HTML5 Audio Element connected to Web Audio 5-Band EQ */}
      <audio
        ref={audioRef}
        crossOrigin="anonymous"
        preload="metadata"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onEnded={() => handleNext()}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      <TopHeader
        title={headerTitle}
        canGoBack={subScreen.kind !== 'none'}
        onBack={() => setSubScreen({ kind: 'none' })}
      />

      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 pt-2 pb-40">
        {subScreen.kind === 'settings' ? (
          <SettingsView
            settings={settings}
            onUpdate={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
          />
        ) : subScreen.kind === 'chart' ? (
          <DetailView
            title={subScreen.chart.title}
            subtitle={subScreen.chart.subtitle}
            colors={subScreen.chart.colors}
            tracks={subScreen.chart.tracks}
            currentTrackId={currentTrack.id}
            onPlayCollection={handlePlayCollection}
            onShuffleCollection={handleShuffleCollection}
            onPlayTrack={playTrack}
            onAddToQueue={(t) => {
              setQueue((q) => [...q, t]);
              showToast(`Added "${t.title}" to queue`);
            }}
          />
        ) : subScreen.kind === 'playlist' ? (
          (() => {
            const pl = playlists.find((p) => p.id === subScreen.playlistId);
            if (!pl) return null;
            return (
              <DetailView
                title={pl.name}
                subtitle={pl.subtitle}
                colors={['#0A84FF', '#5E5CE6', '#141416']}
                tracks={pl.tracks}
                currentTrackId={currentTrack.id}
                onPlayCollection={handlePlayCollection}
                onShuffleCollection={handleShuffleCollection}
                onPlayTrack={playTrack}
                onAddToQueue={(t) => {
                  setQueue((q) => [...q, t]);
                  showToast(`Added "${t.title}" to queue`);
                }}
              />
            );
          })()
        ) : subScreen.kind === 'privacy' ? (
          <div className="rounded-[22px] liquid-glass-card p-5 space-y-3 text-[14px]">
            <h2 className="text-[18px] font-bold">On-Device Privacy</h2>
            <p style={{ color: 'var(--text-sub)' }}>
              Your playlists, liked songs, equalizer presets, and appearance settings are stored locally
              in your browser (`localStorage`). Zero sign-in or account tracking is required to browse and stream.
            </p>
            <p style={{ color: 'var(--text-sub)' }}>
              Audio streaming &amp; metadata search queries are routed securely through the Express backend to
              `api.riteshyt.in` and LRCLib.
            </p>
          </div>
        ) : subScreen.kind === 'stats' ? (
          <div className="space-y-4">
            <div className="rounded-[22px] liquid-glass-card p-4">
              <div className="text-[16px] font-bold">Recently Played</div>
              <div className="text-[12.5px] mb-3" style={{ color: 'var(--text-sub)' }}>
                {stats.playedCount} total plays • {Math.max(1, Math.round(stats.listenedSeconds / 60))} mins listened
              </div>
              {stats.recentlyPlayed.length === 0 ? (
                <p className="text-[13px]" style={{ color: 'var(--text-sub)' }}>
                  Play any song to populate your listening history.
                </p>
              ) : (
                <div className="divide-y divide-white/[0.06]">
                  {stats.recentlyPlayed.map((t, i) => (
                    <div
                      key={`${t.id}-${i}`}
                      onClick={() => playTrack(t)}
                      className="flex items-center gap-3 py-2.5 cursor-pointer hover:bg-white/[0.04] rounded-xl px-2"
                    >
                      <ArtworkTile
                        src={t.thumbnail}
                        alt={t.title}
                        colors={t.colors}
                        className="w-10 h-10 rounded-[10px] shrink-0"
                        iconSize={16}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-[14px] font-semibold truncate">{t.title}</div>
                        <div className="text-[12px] truncate" style={{ color: 'var(--text-sub)' }}>
                          {t.artist}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : activeTab === 'home' ? (
          <HomeView
            topCharts={topCharts}
            cityCharts={cityCharts}
            exclusivePicks={exclusivePicks}
            recentTracks={recentTracks}
            currentTrackId={currentTrack.id}
            onOpenChart={(chart) => navigateSubScreen({ kind: 'chart', chart })}
            onPlayCollection={handlePlayCollection}
            onPlayTrack={playTrack}
          />
        ) : activeTab === 'search' ? (
          <SearchView
            query={searchQuery}
            source={searchSource}
            results={searchResults}
            isLoading={searchLoading}
            currentTrackId={currentTrack.id}
            favorites={favorites}
            playlists={playlists}
            onQueryChange={setSearchQuery}
            onSourceChange={setSearchSource}
            onSubmitSearch={handleSearch}
            onPlayTrack={playTrack}
            onAddToQueue={(t) => {
              setQueue((q) => [...q, t]);
              showToast(`Added "${t.title}" to queue`);
            }}
            onToggleFavorite={handleToggleFavorite}
            onAddToPlaylist={handleAddToPlaylist}
          />
        ) : activeTab === 'library' ? (
          <LibraryView
            playlists={playlists}
            officialCharts={officialCharts}
            favoritesCount={favorites.length}
            onCreatePlaylist={handleCreatePlaylist}
            onImportPlaylist={handleImportPlaylist}
            onDeletePlaylist={(id) => {
              setPlaylists((prev) => prev.filter((p) => p.id !== id));
              showToast('Playlist deleted');
            }}
            onOpenPlaylist={(pl) => navigateSubScreen({ kind: 'playlist', playlistId: pl.id })}
            onOpenChart={(chart) => navigateSubScreen({ kind: 'chart', chart })}
            onPlayCollection={handlePlayCollection}
          />
        ) : (
          <ProfileView
            stats={stats}
            onOpenSettings={() => navigateSubScreen({ kind: 'settings' })}
            onOpenSubPage={(sub) => navigateSubScreen({ kind: sub })}
          />
        )}
      </main>

      {/* Signature Scroll-Morphing Bottom Liquid Glass Dock */}
      {!nowPlayingOpen && (
        <BottomLiquidDock
          activeTab={activeTab}
          isCompact={isDockCompact}
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          onSelectTab={navigateTab}
          onTogglePlay={handleTogglePlay}
          onNext={handleNext}
          onOpenNowPlaying={openNowPlayingSheet}
        />
      )}

      {/* Full-Screen Now Playing Sheet */}
      {nowPlayingOpen && (
        <NowPlayingSheet
          track={currentTrack}
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          volume={volume}
          isFavorite={favorites.includes(currentTrack.id)}
          queue={queue}
          lyrics={lyrics}
          lyricsLoading={lyricsLoading}
          settings={settings}
          onClose={() => setNowPlayingOpen(false)}
          onTogglePlay={() => handleTogglePlay()}
          onPrev={handlePrev}
          onNext={() => handleNext()}
          onSeek={handleSeek}
          onVolumeChange={handleVolumeChange}
          onToggleFavorite={() => handleToggleFavorite(currentTrack.id)}
          onPlayTrack={playTrack}
          onRemoveQueueAt={(idx) => setQueue((q) => q.filter((_, i) => i !== idx))}
          onClearQueue={() => setQueue([])}
          onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
        />
      )}

      {/* Floating Glass Toast */}
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-full liquid-glass text-[13px] font-semibold shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}

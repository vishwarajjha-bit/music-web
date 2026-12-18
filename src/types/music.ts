export type SourceType = 'music' | 'saavn' | 'youtube';
export type TabKey = 'home' | 'search' | 'library' | 'profile';
export type ThemeMode = 'auto' | 'light' | 'dark';

export interface LyricLine {
  time: number;
  text: string;
}

export interface Track {
  id: string;
  vidid?: string;
  title: string;
  artist: string;
  album?: string;
  duration: string;
  durationSec: number;
  thumbnail: string;
  source: SourceType;
  streamUrl: string;
  directUrl?: string;
  colors?: [string, string, string];
  lyrics?: LyricLine[];
}

export interface ChartCard {
  id: string;
  title: string;
  subtitle: string;
  category: 'top-chart' | 'city-chart' | 'exclusive' | 'official';
  region?: string;
  badge?: string;
  colors: [string, string, string];
  mosaicWords?: string[];
  tracks: Track[];
}

export interface UserPlaylist {
  id: string;
  name: string;
  subtitle: string;
  createdAt: number;
  tracks: Track[];
}

export type EQPresetId = 'flat' | 'bass' | 'vocal' | 'spatial' | 'electronic' | 'late-night';

export interface AppSettings {
  themeMode: ThemeMode;
  liquidGlass: boolean;
  accentColor: string;
  language: string;
  crossfade: boolean;
  keepScreenOn: boolean;
  audioQuality: 'Lossless' | 'Dolby Atmos' | 'High Efficiency';
  eqPreset: EQPresetId;
  eqBands: [number, number, number, number, number]; // 60Hz, 230Hz, 910Hz, 3.6kHz, 14kHz (-12 to +12 dB)
}

export interface ListeningStats {
  playedCount: number;
  listenedSeconds: number;
  recentlyPlayed: Track[];
}

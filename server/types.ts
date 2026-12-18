export type SourceType = 'music' | 'saavn' | 'youtube';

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

import type { EQPresetId } from '../types/music';

export const EQ_FREQUENCIES = [60, 230, 910, 3600, 14000] as const;
export const EQ_LABELS = ['60Hz', '230Hz', '910Hz', '3.6k', '14k'] as const;

export const EQ_PRESETS: Record<EQPresetId, { label: string; bands: [number, number, number, number, number] }> = {
  flat: { label: 'Flat', bands: [0, 0, 0, 0, 0] },
  bass: { label: 'Bass Boost', bands: [6, 4, 0, -1, 1] },
  vocal: { label: 'Vocal Clarity', bands: [-2, 1, 5, 4, 2] },
  spatial: { label: 'Spatial Air', bands: [3, 0, 2, 4, 6] },
  electronic: { label: 'Electronic', bands: [5, 2, -1, 3, 5] },
  'late-night': { label: 'Late Night', bands: [-3, 2, 3, 1, -2] }
};

class WebAudioEQController {
  private ctx: AudioContext | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private filters: BiquadFilterNode[] = [];
  private gainNode: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private connectedAudio: HTMLAudioElement | null = null;

  connect(audioEl: HTMLAudioElement, bands: [number, number, number, number, number]) {
    if (this.connectedAudio === audioEl && this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.setBands(bands);
      return;
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      if (!this.sourceNode) {
        this.sourceNode = this.ctx.createMediaElementSource(audioEl);
        this.gainNode = this.ctx.createGain();
        this.gainNode.gain.value = 1;

        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 64;

        this.filters = EQ_FREQUENCIES.map((freq, idx) => {
          const filter = this.ctx!.createBiquadFilter();
          filter.type = idx === 0 ? 'lowshelf' : idx === EQ_FREQUENCIES.length - 1 ? 'highshelf' : 'peaking';
          filter.frequency.value = freq;
          filter.Q.value = 1.1;
          filter.gain.value = bands[idx] ?? 0;
          return filter;
        });

        let chain: AudioNode = this.sourceNode;
        for (const f of this.filters) {
          chain.connect(f);
          chain = f;
        }
        chain.connect(this.gainNode);
        this.gainNode.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);
        this.connectedAudio = audioEl;
      }
    } catch {
      // Fallback safely to native audio output if browser blocks CORS MediaElementAudioSourceNode
    }
  }

  setBands(bands: [number, number, number, number, number]) {
    if (!this.ctx || this.filters.length === 0) return;
    const now = this.ctx.currentTime;
    this.filters.forEach((filter, idx) => {
      filter.gain.setTargetAtTime(bands[idx] ?? 0, now, 0.05);
    });
  }

  rampCrossfade(enabled: boolean) {
    if (!this.ctx || !this.gainNode || !enabled) return;
    const now = this.ctx.currentTime;
    this.gainNode.gain.cancelScheduledValues(now);
    this.gainNode.gain.setValueAtTime(0.05, now);
    this.gainNode.gain.linearRampToValueAtTime(1, now + 0.9);
  }
}

export const webAudioEQ = new WebAudioEQController();

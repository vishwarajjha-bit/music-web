import React from 'react';
import { Sun, Moon, Monitor, Globe, Check, SlidersHorizontal, Info } from 'lucide-react';
import type { AppSettings, EQPresetId, ThemeMode } from '../types/music';
import { EQ_PRESETS } from '../audio/webAudioEQ';
import { LiquidSegmentedSlider } from './LiquidSegmentedSlider';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdate: (patch: Partial<AppSettings>) => void;
}

const ACCENT_SWATCHES = [
  { label: 'iOS Blue', hex: '#0A84FF' },
  { label: 'Apple Red', hex: '#FA243C' },
  { label: 'Purple', hex: '#BF5AF2' },
  { label: 'Emerald', hex: '#34C759' },
  { label: 'Orange', hex: '#FF9F0A' },
  { label: 'Pink', hex: '#FF2D55' }
];

const LANGUAGES = ['English', 'Hindi / Hinglish', 'Español', '日本語'];
const QUALITIES: AppSettings['audioQuality'][] = ['Lossless', 'Dolby Atmos', 'High Efficiency'];

const IosToggle: React.FC<{ checked: boolean; onToggle: () => void; label: string }> = ({
  checked,
  onToggle,
  label
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={onToggle}
    className="w-12 h-7 rounded-full p-0.5 transition-colors duration-200 shrink-0"
    style={{
      backgroundColor: checked ? '#34C759' : 'rgba(142, 142, 147, 0.35)'
    }}
  >
    <div
      className={`w-6 h-6 rounded-full bg-white shadow-md transition-transform duration-200 ${
        checked ? 'translate-x-5' : 'translate-x-0'
      }`}
    />
  </button>
);

export const SettingsView: React.FC<SettingsViewProps> = ({ settings, onUpdate }) => {
  return (
    <div className="space-y-6 pb-8">
      {/* Appearance Card */}
      <section>
        <div className="px-1 mb-2 text-[12px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-sub)' }}>
          Appearance
        </div>
        <div className="rounded-[22px] liquid-glass-card p-4 space-y-4">
          {/* 3-way Auto | Light | Dark Liquid Slider Switch */}
          <div>
            <div className="text-[13.5px] font-semibold mb-2">Theme Mode</div>
            <LiquidSegmentedSlider
              variant="compact"
              value={settings.themeMode}
              onChange={(mode) => onUpdate({ themeMode: mode })}
              options={[
                { key: 'auto' as ThemeMode, label: 'Auto', icon: <Monitor size={14} /> },
                { key: 'light' as ThemeMode, label: 'Light', icon: <Sun size={14} /> },
                { key: 'dark' as ThemeMode, label: 'Dark', icon: <Moon size={14} /> }
              ]}
            />
          </div>

          <div className="border-t border-white/[0.06] pt-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Globe size={17} style={{ color: 'var(--ios-accent)' }} />
              <span className="text-[14.5px] font-medium">Choose Language</span>
            </div>
            <select
              value={settings.language}
              onChange={(e) => onUpdate({ language: e.target.value })}
              className="rounded-full px-3 py-1.5 text-[13px] font-semibold outline-none cursor-pointer"
              style={{ background: 'var(--bg-pill)', color: 'var(--text-main)' }}
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang} className="bg-[#1c1c1e] text-white">
                  {lang}
                </option>
              ))}
            </select>
          </div>

          <div className="border-t border-white/[0.06] pt-3.5 flex items-center justify-between gap-3">
            <div>
              <div className="text-[14.5px] font-medium">Liquid Glass</div>
              <div className="text-[12px]" style={{ color: 'var(--text-sub)' }}>
                Real-time translucent blur &amp; saturation
              </div>
            </div>
            <IosToggle
              checked={settings.liquidGlass}
              onToggle={() => onUpdate({ liquidGlass: !settings.liquidGlass })}
              label="Toggle Liquid Glass"
            />
          </div>

          <div className="border-t border-white/[0.06] pt-3.5">
            <div className="text-[14.5px] font-medium mb-2.5">Theme Customization</div>
            <div className="flex items-center gap-3 flex-wrap">
              {ACCENT_SWATCHES.map((swatch) => {
                const active = settings.accentColor.toLowerCase() === swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.hex}
                    onClick={() => onUpdate({ accentColor: swatch.hex })}
                    className="w-8 h-8 rounded-full flex items-center justify-center transition hover:scale-110"
                    style={{
                      backgroundColor: swatch.hex,
                      boxShadow: active ? '0 0 0 2px #000, 0 0 0 4px #fff' : undefined
                    }}
                    title={swatch.label}
                    aria-label={swatch.label}
                  >
                    {active && <Check size={14} className="text-white" strokeWidth={3} />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Playback & Controls Card */}
      <section>
        <div className="px-1 mb-2 text-[12px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-sub)' }}>
          Playback &amp; Controls
        </div>
        <div className="rounded-[22px] liquid-glass-card p-4 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[14.5px] font-medium">Song Transitions</div>
              <div className="text-[12px]" style={{ color: 'var(--text-sub)' }}>
                Smooth crossfade ramp between tracks
              </div>
            </div>
            <IosToggle
              checked={settings.crossfade}
              onToggle={() => onUpdate({ crossfade: !settings.crossfade })}
              label="Toggle Song Transitions"
            />
          </div>

          <div className="border-t border-white/[0.06] pt-3.5 flex items-center justify-between gap-3">
            <div>
              <div className="text-[14.5px] font-medium">Keep screen on</div>
              <div className="text-[12px]" style={{ color: 'var(--text-sub)' }}>
                Prevent display sleep during playback
              </div>
            </div>
            <IosToggle
              checked={settings.keepScreenOn}
              onToggle={() => onUpdate({ keepScreenOn: !settings.keepScreenOn })}
              label="Toggle Keep screen on"
            />
          </div>

          <div className="border-t border-white/[0.06] pt-3.5 flex items-center justify-between gap-3">
            <div className="text-[14.5px] font-medium">Audio Quality</div>
            <select
              value={settings.audioQuality}
              onChange={(e) => onUpdate({ audioQuality: e.target.value as AppSettings['audioQuality'] })}
              className="rounded-full px-3 py-1.5 text-[13px] font-semibold outline-none cursor-pointer"
              style={{ background: 'var(--bg-pill)', color: 'var(--text-main)' }}
            >
              {QUALITIES.map((q) => (
                <option key={q} value={q} className="bg-[#1c1c1e] text-white">
                  {q}
                </option>
              ))}
            </select>
          </div>

          <div className="border-t border-white/[0.06] pt-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={16} style={{ color: 'var(--ios-accent)' }} />
              <span className="text-[14.5px] font-medium">Equalizer Preset</span>
            </div>
            <select
              value={settings.eqPreset}
              onChange={(e) => {
                const pid = e.target.value as EQPresetId;
                onUpdate({
                  eqPreset: pid,
                  eqBands: [...EQ_PRESETS[pid].bands] as [number, number, number, number, number]
                });
              }}
              className="rounded-full px-3 py-1.5 text-[13px] font-semibold outline-none cursor-pointer"
              style={{ background: 'var(--bg-pill)', color: 'var(--text-main)' }}
            >
              {(Object.keys(EQ_PRESETS) as EQPresetId[]).map((pid) => (
                <option key={pid} value={pid} className="bg-[#1c1c1e] text-white">
                  {EQ_PRESETS[pid].label}
                </option>
              ))}
            </select>
          </div>

          <div className="border-t border-white/[0.06] pt-3.5 flex items-center justify-between gap-3">
            <div>
              <div className="text-[14.5px] font-medium">Lyrics</div>
              <div className="text-[12px]" style={{ color: 'var(--text-sub)' }}>
                Synced LRC via api.riteshyt.in &amp; LRCLib
              </div>
            </div>
            <span className="text-[12px] font-semibold" style={{ color: '#34C759' }}>
              Active
            </span>
          </div>
        </div>
      </section>

      {/* About & Support Card */}
      <section>
        <div className="px-1 mb-2 text-[12px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-sub)' }}>
          About &amp; Support
        </div>
        <div className="rounded-[22px] liquid-glass-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Info size={16} style={{ color: 'var(--ios-accent)' }} />
              <span className="text-[14.5px] font-medium">App Version</span>
            </div>
            <span className="text-[13px] font-semibold" style={{ color: 'var(--text-sub)' }}>
              iOS 26 Liquid Glass v2.6.0
            </span>
          </div>
          <div className="border-t border-white/[0.06] pt-3 flex items-center justify-between">
            <span className="text-[14.5px] font-medium">Streaming Backend</span>
            <span className="text-[13px] font-semibold" style={{ color: '#34C759' }}>
              api.riteshyt.in Connected
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};

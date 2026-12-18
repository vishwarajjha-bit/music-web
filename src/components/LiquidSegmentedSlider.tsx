import React, { useEffect, useRef, useState } from 'react';

export interface SliderOption<T extends string> {
  key: T;
  label: string;
  icon?: React.ReactNode;
}

interface LiquidSegmentedSliderProps<T extends string> {
  options: SliderOption<T>[];
  value: T;
  onChange: (next: T) => void;
  variant?: 'dock' | 'pill' | 'compact';
  className?: string;
}

export function LiquidSegmentedSlider<T extends string>({
  options,
  value,
  onChange,
  variant = 'pill',
  className = ''
}: LiquidSegmentedSliderProps<T>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeIndex = Math.max(0, options.findIndex((o) => o.key === value));
  const prevIndexRef = useRef(activeIndex);

  const [isInflated, setIsInflated] = useState(false);
  const [stretchDir, setStretchDir] = useState(0); // -1 left, +1 right
  const [dragRatio, setDragRatio] = useState<number | null>(null);
  const startXRef = useRef<number | null>(null);
  const movedRef = useRef(false);
  const inflateTimerRef = useRef<number | null>(null);

  const count = options.length;
  const padPx = variant === 'dock' ? 6 : 4;

  // Trigger inflate -> slide with bouncy inertia -> flatten ("chapta") on every value switch
  useEffect(() => {
    if (prevIndexRef.current !== activeIndex) {
      setStretchDir(activeIndex > prevIndexRef.current ? 1 : -1);
      setIsInflated(true);
      prevIndexRef.current = activeIndex;

      if (inflateTimerRef.current) window.clearTimeout(inflateTimerRef.current);
      inflateTimerRef.current = window.setTimeout(() => {
        setIsInflated(false);
        setStretchDir(0);
      }, 270);
    }
    return () => {
      if (inflateTimerRef.current) window.clearTimeout(inflateTimerRef.current);
    };
  }, [activeIndex]);

  const computeIndexFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return activeIndex;
    const rect = el.getBoundingClientRect();
    const innerWidth = Math.max(1, rect.width - padPx * 2);
    const rel = Math.max(0, Math.min(innerWidth, clientX - rect.left - padPx));
    const ratio = rel / innerWidth;
    setDragRatio(ratio);
    return Math.min(count - 1, Math.max(0, Math.floor(ratio * count)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    startXRef.current = e.clientX;
    movedRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (startXRef.current === null) return;
    if (!movedRef.current && Math.abs(e.clientX - startXRef.current) > 8) {
      movedRef.current = true;
      setIsInflated(true);
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    if (movedRef.current) {
      const idx = computeIndexFromClientX(e.clientX);
      if (options[idx] && options[idx].key !== value) {
        setStretchDir(idx > prevIndexRef.current ? 1 : -1);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (startXRef.current === null) return;
    const wasDrag = movedRef.current;
    startXRef.current = null;
    movedRef.current = false;

    if (wasDrag) {
      const idx = computeIndexFromClientX(e.clientX);
      setDragRatio(null);
      if (options[idx] && options[idx].key !== value) {
        onChange(options[idx].key);
      } else {
        window.setTimeout(() => {
          setIsInflated(false);
          setStretchDir(0);
        }, 160);
      }
    } else {
      setDragRatio(null);
    }
  };

  const slotWidthPct = 100 / count;
  const targetLeftPct =
    dragRatio !== null
      ? Math.max(0, Math.min(100 - slotWidthPct, dragRatio * 100 - slotWidthPct / 2))
      : activeIndex * slotWidthPct;

  const scaleTransform = isInflated
    ? `scaleX(1.13) scaleY(${variant === 'dock' ? 1.16 : 1.18}) skewX(${stretchDir * -2.5}deg)`
    : 'scaleX(1) scaleY(1) skewX(0deg)';

  const containerStyle =
    variant === 'dock'
      ? 'h-[62px] rounded-[28px] p-1.5 liquid-glass'
      : variant === 'compact'
      ? 'h-11 rounded-[16px] p-1 liquid-glass-card'
      : 'h-11 rounded-full p-1 liquid-glass-card';

  const dropletRadius = variant === 'compact' ? 'rounded-[12px]' : 'rounded-[22px]';

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative select-none touch-pan-y overflow-visible ${containerStyle} ${className}`}
    >
      {/* Inner Track */}
      <div className="relative w-full h-full flex items-center">
        {/* Sliding Liquid Glass Droplet Indicator */}
        <div
          aria-hidden="true"
          className={`liquid-droplet ${dropletRadius} ${isInflated ? 'inflated' : ''} pointer-events-none absolute inset-y-0 z-0`}
          style={{
            width: `${slotWidthPct}%`,
            left: `${targetLeftPct}%`,
            transform: scaleTransform,
            transition:
              dragRatio !== null
                ? 'transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1)'
                : 'left 430ms cubic-bezier(0.34, 1.48, 0.64, 1), transform 340ms cubic-bezier(0.22, 1.4, 0.36, 1)',
            backgroundColor: `color-mix(in srgb, var(--ios-accent) 14%, var(--droplet-bg))`
          }}
        />

        {/* Interactive Buttons */}
        {options.map((opt) => {
          const isActive = opt.key === value;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => {
                if (opt.key !== value) onChange(opt.key);
              }}
              className={`relative z-10 flex-1 h-full flex ${
                variant === 'dock' ? 'flex-col gap-0.5' : 'flex-row gap-1.5'
              } items-center justify-center transition-all duration-200 active:scale-95`}
              style={{
                color: isActive ? 'var(--text-main)' : 'var(--text-sub)'
              }}
            >
              {opt.icon && (
                <span
                  className="transition-transform duration-300"
                  style={{
                    color: isActive ? 'var(--ios-accent)' : 'var(--text-sub)',
                    transform: isActive && isInflated ? 'scale(1.14)' : 'scale(1)'
                  }}
                >
                  {opt.icon}
                </span>
              )}
              <span
                className={`${
                  variant === 'dock' ? 'text-[10.5px]' : 'text-[13px]'
                } font-semibold tracking-tight`}
              >
                {opt.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

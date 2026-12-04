import { RefObject } from 'react';
import { RULER_MAX_METERS } from '../data/pictures';

interface HeightRulerProps {
  dotRef: RefObject<HTMLDivElement | null>;
  initialHeight: number;
  revealed: boolean;
}

const TICKS = Array.from({ length: 25 }, (_, i) => i * 20); // 0..480 m every 20 m

export function HeightRuler({
  dotRef,
  initialHeight,
  revealed,
}: HeightRulerProps) {
  const initialPercent = Math.max(
    0,
    Math.min(100, (initialHeight / RULER_MAX_METERS) * 100)
  );

  return (
    <div
      aria-hidden="true"
      className={`aeris-height-ruler pointer-events-none absolute z-20 hud-reveal ${
        revealed ? 'hud-reveal-visible' : ''
      }`}
      style={{
        right: '2.1vw',
        top: '18vh',
        bottom: '28vh',
        width: '60px',
        transitionDelay: revealed ? '0.6s' : '0s',
      }}
    >
      {/* 1px white vertical line at 55% opacity */}
      <div
        className="absolute right-[5px] top-0 bottom-0 w-[1px]"
        style={{ backgroundColor: 'rgba(255, 255, 255, 0.55)' }}
      />

      {/* Ticks every 20 m from 0 m to 480 m, labels at every 120 m */}
      {TICKS.map((meters) => {
        const isMajor = meters % 120 === 0;
        const pctFromBottom = (meters / RULER_MAX_METERS) * 100;
        return (
          <div
            key={meters}
            className="absolute right-[6px] flex items-center"
            style={{
              bottom: `${pctFromBottom}%`,
              transform: 'translateY(50%)',
            }}
          >
            {isMajor && (
              <span className="mr-2 whitespace-nowrap font-poppins text-[10px] font-medium text-white/75 tabular-nums">
                {meters} м
              </span>
            )}
            <span
              className="block h-[1px]"
              style={{
                width: isMajor ? '11px' : '5px',
                backgroundColor: isMajor
                  ? 'rgba(255, 255, 255, 0.72)'
                  : 'rgba(255, 255, 255, 0.42)',
              }}
            />
          </div>
        );
      })}

      {/* 11px white dot with warm glow riding the line at the current height */}
      <div
        ref={dotRef}
        className="absolute right-0 h-[11px] w-[11px] rounded-full bg-white will-change-[bottom]"
        style={{
          bottom: `${initialPercent}%`,
          transform: 'translateY(50%)',
          boxShadow:
            '0 0 10px 2px rgba(255, 226, 182, 0.9), 0 0 22px 5px rgba(255, 198, 128, 0.45)',
        }}
      />
    </div>
  );
}

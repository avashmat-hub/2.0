import { useEffect, useRef, useState } from 'react';
import { CHAPTERS } from '../data/pictures';

interface ChapterHeadlineProps {
  chapterIndex: number;
  revealed: boolean;
}

type TransitionPhase = 'idle' | 'exiting' | 'prep-enter' | 'entering';

export function ChapterHeadline({
  chapterIndex,
  revealed,
}: ChapterHeadlineProps) {
  const [displayedIndex, setDisplayedIndex] = useState(chapterIndex);
  const [phase, setPhase] = useState<TransitionPhase>('idle');

  const latestTargetRef = useRef(chapterIndex);
  const displayedRef = useRef(displayedIndex);
  const phaseRef = useRef<TransitionPhase>('idle');
  const timersRef = useRef<number[]>([]);

  latestTargetRef.current = chapterIndex;
  displayedRef.current = displayedIndex;
  phaseRef.current = phase;

  const clearTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  useEffect(() => {
    if (chapterIndex === displayedRef.current) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) {
      setDisplayedIndex(chapterIndex);
      setPhase('idle');
      return;
    }

    // If already exiting, the pending 0.82s swap will pick up latestTargetRef automatically
    if (phaseRef.current === 'exiting' || phaseRef.current === 'prep-enter') {
      return;
    }

    clearTimers();
    setPhase('exiting');

    // 0.82 s later: swap chapter copy and slide new lines up from below
    const swapTimer = window.setTimeout(() => {
      setDisplayedIndex(latestTargetRef.current);
      setPhase('prep-enter');

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setPhase('entering');

          const settleTimer = window.setTimeout(() => {
            setPhase('idle');
            // If user crossed into yet another chapter during entry, chain cleanly
            if (latestTargetRef.current !== displayedRef.current) {
              setPhase('exiting');
            }
          }, 860);
          timersRef.current.push(settleTimer);
        });
      });
    }, 820);

    timersRef.current.push(swapTimer);
  }, [chapterIndex]);

  useEffect(() => clearTimers, []);

  const chapter = CHAPTERS[displayedIndex] ?? CHAPTERS[0];

  const getLineStyle = (lineIdx: 0 | 1): React.CSSProperties => {
    const delay = lineIdx === 0 ? '0ms' : '60ms';

    if (phase === 'exiting') {
      return {
        transform: 'translateY(-112%)',
        transition: `transform 0.8s cubic-bezier(0.77, 0, 0.18, 1) ${delay}`,
      };
    }
    if (phase === 'prep-enter') {
      return {
        transform: 'translateY(112%)',
        transition: 'none',
      };
    }
    if (phase === 'entering') {
      return {
        transform: 'translateY(0%)',
        transition: `transform 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${delay}`,
      };
    }
    return {
      transform: 'translateY(0%)',
      transition: 'none',
    };
  };

  const labelOpacity =
    phase === 'exiting' || phase === 'prep-enter' ? 0 : 1;

  return (
    <div
      className={`aeris-headline-block pointer-events-none absolute z-20 hud-reveal ${
        revealed ? 'hud-reveal-visible' : ''
      }`}
      style={{
        left: '4.2vw',
        bottom: 'clamp(28px, 5.4vh, 56px)',
        transitionDelay: revealed ? '0.3s' : '0s',
      }}
    >
      {/* Chapter hairline + uppercase label */}
      <div
        className="flex items-center gap-3.5"
        style={{
          opacity: labelOpacity,
          transition:
            phase === 'prep-enter'
              ? 'none'
              : 'opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <span
          aria-hidden="true"
          className="inline-block h-[1px] w-[28px] bg-white/80"
        />
        <span
          className="font-poppins text-[12px] font-semibold uppercase text-white/95"
          style={{ letterSpacing: '0.28em' }}
        >
          {chapter.label}
        </span>
      </div>

      {/* Two-line display headline with clipped rows */}
      <h1
        className="aeris-headline-title font-poppins mt-[14px] font-bold text-white"
        style={{
          fontSize: 'clamp(44px, 6.1vw, 104px)',
          lineHeight: 0.98,
          letterSpacing: '-0.035em',
          textShadow: '0 2px 30px rgba(0, 0, 0, 0.22)',
        }}
      >
        <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
          <span className="block will-change-transform" style={getLineStyle(0)}>
            {chapter.lines[0]}
          </span>
        </span>
        <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
          <span className="block will-change-transform" style={getLineStyle(1)}>
            {chapter.lines[1]}
          </span>
        </span>
      </h1>
    </div>
  );
}

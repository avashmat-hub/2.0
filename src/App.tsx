import { Menu, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BottomCards } from './components/BottomCards';
import { ChapterHeadline } from './components/ChapterHeadline';
import { CalculatorState, CostCalculator } from './components/CostCalculator';
import { FloorSectionExplorer } from './components/FloorSectionExplorer';
import { HeightRuler } from './components/HeightRuler';
import { InquiryAndFooter } from './components/InquiryAndFooter';
import { LoaderOverlay } from './components/LoaderOverlay';
import { OverviewAndArchitecture } from './components/OverviewAndArchitecture';
import { SystemsAndRoadmap } from './components/SystemsAndRoadmap';
import {
  getInterpolatedHeight,
  getNextPictureIndex,
  PICTURES,
  RULER_MAX_METERS,
} from './data/pictures';
import { ExtraOptionId } from './data/projectData';
import { InfiniteDiveEngine, INITIAL_T } from './engine/InfiniteDiveEngine';

const INITIAL_HEIGHT = getInterpolatedHeight(INITIAL_T);
const INITIAL_NEXT_INDEX = getNextPictureIndex(INITIAL_T);

const NAV_LINKS = [
  { label: 'Архитектура и Геотехника', href: 'architecture' },
  { label: 'Поэтажный разрез (6 ярусов)', href: 'section-tiers' },
  { label: 'Инженерные системы', href: 'systems' },
  { label: 'Этапы строительства', href: 'roadmap' },
  { label: 'Смета проекта', href: 'calculator' },
];

export default function App() {
  const heroRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<InfiniteDiveEngine | null>(null);
  const heightNumberRef = useRef<HTMLSpanElement | null>(null);
  const rulerDotRef = useRef<HTMLDivElement | null>(null);

  const [loadProgress, setLoadProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [chapterIndex, setChapterIndex] = useState(0);
  const [nextPictureIndex, setNextPictureIndex] = useState(INITIAL_NEXT_INDEX);
  const [isDragging, setIsDragging] = useState(false);
  const [headerSolid, setHeaderSolid] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  const [calcState, setCalcState] = useState<CalculatorState>({
    areaSqm: 1450,
    glazingId: 'thermoglass-arctic',
    autonomyId: 'rock-autonomy',
    extras: {
      spa: true,
      grotto: true,
      snowmelt: true,
      helipad: false,
    },
  });

  const [prefilledInquiry, setPrefilledInquiry] = useState('');

  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    lastY: number;
    lastX: number;
  }>({
    active: false,
    pointerId: -1,
    lastY: 0,
    lastX: 0,
  });

  // Track page scroll for sticky top bar transition
  useEffect(() => {
    const onScroll = () => {
      setHeaderSolid(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Initialize WebGL 2 InfiniteDiveEngine once + pause when scrolled out of view
  useEffect(() => {
    const canvas = canvasRef.current;
    const hero = heroRef.current;
    if (!canvas) return;

    // Guarantee the page reveals even on slow CDNs or restricted GPUs
    const safetyTimer = window.setTimeout(() => {
      setReady(true);
      setRevealed(true);
    }, 2400);

    let engine: InfiniteDiveEngine;
    try {
      engine = new InfiniteDiveEngine(canvas, {
        onLoadProgress: (progress01) => {
          setLoadProgress(progress01);
        },
        onReady: () => {
          window.clearTimeout(safetyTimer);
          setCanvasReady(true);
          setReady(true);
          requestAnimationFrame(() => {
            setRevealed(true);
          });
        },
        onChapterChange: (idx) => {
          setChapterIndex(idx);
        },
        onNextPictureChange: (idx) => {
          setNextPictureIndex(idx);
        },
        onHeightFrame: (heightMeters) => {
          if (heightNumberRef.current) {
            const rounded = String(Math.round(heightMeters));
            if (heightNumberRef.current.textContent !== rounded) {
              heightNumberRef.current.textContent = rounded;
            }
          }
          if (rulerDotRef.current) {
            const pct = Math.max(
              0,
              Math.min(100, (heightMeters / RULER_MAX_METERS) * 100)
            );
            rulerDotRef.current.style.bottom = `${pct.toFixed(3)}%`;
          }
        },
        onFirstInteract: () => {
          // Handled naturally
        },
      });
    } catch (err) {
      window.clearTimeout(safetyTimer);
      setWebglError(
        err instanceof Error
          ? err.message
          : 'WebGL 2 недоступен в этом браузере.'
      );
      setReady(true);
      setRevealed(true);
      return;
    }

    engineRef.current = engine;
    void engine.start();

    const handleResize = () => engine.resize();
    window.addEventListener('resize', handleResize);

    // Pause WebGL render loop when user scrolls past the hero to keep page scrolling at 120 FPS
    let observer: IntersectionObserver | null = null;
    if (hero && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            engine.setVisible(entry.isIntersecting);
          }
        },
        { threshold: 0.01 }
      );
      observer.observe(hero);
    }

    // Keyboard shortcuts when viewing the hero
    const handleKeyDown = (e: KeyboardEvent) => {
      if (window.scrollY > window.innerHeight * 0.6) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        engine.applyPush(0.9, true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        engine.applyPush(-0.9, true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(safetyTimer);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
      observer?.disconnect();
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const scrollToSection = useCallback((id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      // On touch devices, preserve native vertical scrolling down the page
      if (e.pointerType !== 'mouse' || e.button !== 0) return;

      e.currentTarget.setPointerCapture(e.pointerId);
      dragStateRef.current = {
        active: true,
        pointerId: e.pointerId,
        lastY: e.clientY,
        lastX: e.clientX,
      };
      setIsDragging(true);
    },
    []
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (
        e.pointerType === 'mouse' &&
        window.innerWidth > 0 &&
        window.innerHeight > 0
      ) {
        const nx = (e.clientX / window.innerWidth) * 2 - 1;
        const ny = (e.clientY / window.innerHeight) * 2 - 1;
        engineRef.current?.setPointerNormalized(nx, ny);
      }

      const drag = dragStateRef.current;
      if (!drag.active || drag.pointerId !== e.pointerId) return;

      const deltaUpward = drag.lastY - e.clientY + (drag.lastX - e.clientX) * 0.4;
      drag.lastY = e.clientY;
      drag.lastX = e.clientX;
      if (deltaUpward !== 0) {
        engineRef.current?.applyDragDelta(deltaUpward);
      }
    },
    []
  );

  const endDrag = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragStateRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    drag.active = false;
    drag.pointerId = -1;
    setIsDragging(false);
  }, []);

  const handleNextCardClick = useCallback(() => {
    engineRef.current?.clickNextCard();
  }, []);

  const handleIncludeInEstimate = useCallback(
    (optionId?: ExtraOptionId) => {
      if (optionId) {
        setCalcState((prev) => ({
          ...prev,
          extras: { ...prev.extras, [optionId]: true },
        }));
      }
      scrollToSection('calculator');
    },
    [scrollToSection]
  );

  const handleFixConfiguration = useCallback(
    (summaryText: string) => {
      setPrefilledInquiry(summaryText);
      scrollToSection('inquiry');
    },
    [scrollToSection]
  );

  return (
    <div className="min-h-screen bg-[#0a0f18] text-white">
      {/* Sticky 3-Zone Top Navigation Bar */}
      <header
        className={`fixed inset-x-0 top-0 z-30 transition-colors duration-300 ${
          headerSolid || mobileMenuOpen
            ? 'border-b border-white/10 bg-[#0a0f18]/90 backdrop-blur-md'
            : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-8 px-6 sm:px-10">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setMobileMenuOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="whitespace-nowrap shrink-0 font-marcellus text-[22px] tracking-[0.22em] text-white"
          >
            SKY RIFT
          </a>

          {/* Zone 2: 5 Single-Line Engineering Navigation Links */}
          <nav
            aria-label="Основная навигация"
            className="hidden items-center gap-6 xl:gap-8 lg:flex"
          >
            {NAV_LINKS.map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => scrollToSection(item.href)}
                className="aeris-nav-link cursor-pointer whitespace-nowrap shrink-0 text-[12.5px] font-medium text-white/85 transition-colors hover:text-white"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Drawer Toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection('inquiry')}
              className="hidden cursor-pointer whitespace-nowrap shrink-0 rounded-full bg-white px-5 py-2.5 text-[12.5px] font-semibold text-[#0d1420] transition-colors hover:bg-slate-200 sm:inline-flex"
            >
              Запросить проект (РД)
            </button>

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Panel */}
        {mobileMenuOpen && (
          <div className="border-t border-white/10 bg-[#0a0f18]/98 px-6 py-5 lg:hidden">
            <nav className="flex flex-col gap-3">
              {NAV_LINKS.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => scrollToSection(item.href)}
                  className="cursor-pointer py-2 text-left text-[15px] font-medium text-white/90 hover:text-white"
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => scrollToSection('inquiry')}
                className="mt-2 w-full cursor-pointer rounded-full bg-white px-5 py-3 text-center text-[13px] font-semibold text-[#0d1420]"
              >
                Запросить проект (РД)
              </button>
            </nav>
          </div>
        )}
      </header>

      {/* Start Screen: Full-Viewport WebGL 2 Infinite Optical Zoom */}
      <section
        id="top"
        ref={heroRef}
        className="relative h-screen min-h-[680px] w-full overflow-hidden bg-[#0d1420]"
      >
        {/* Immediate photographic backdrop so hero is visible even before WebGL or without WebGL 2 */}
        <img
          src={PICTURES[0].src}
          alt="SKY RIFT — Консольная скальная резиденция над заснеженным каньоном"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover"
        />

        {!webglError && (
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            className={`absolute inset-0 z-[1] block h-full w-full touch-pan-y transition-opacity duration-700 ${
              canvasReady ? 'opacity-100' : 'opacity-0'
            } ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          />
        )}

        {/* Soft legibility scrims */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            backgroundImage:
              'linear-gradient(to bottom, rgba(8, 14, 26, 0.52) 0%, rgba(8, 14, 26, 0) 28%), linear-gradient(to top, rgba(6, 10, 20, 0.72) 0%, rgba(6, 10, 20, 0) 46%)',
          }}
        />

        {/* Subtle centered architectural subtitle beneath header */}
        <div
          className={`pointer-events-none absolute inset-x-0 top-[92px] z-20 flex justify-center px-6 hud-reveal ${
            revealed ? 'hud-reveal-visible' : ''
          }`}
          style={{ transitionDelay: revealed ? '0.2s' : '0s' }}
        >
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-[10.5px] font-semibold uppercase tracking-[0.26em] text-white/80">
            <span>Cantilever Rock Residence</span>
            <span aria-hidden="true" className="text-white/35">
              ·
            </span>
            <span>Архитектура на грани возможного</span>
          </div>
        </div>

        {/* Bottom-Left Chapter Label & Display Headline */}
        <ChapterHeadline chapterIndex={chapterIndex} revealed={revealed} />

        {/* Bottom-Center Scroll-Down Cue into the Engineering Dossier */}
        <div
          className="aeris-scroll-hint absolute left-1/2 z-20 -translate-x-1/2"
          style={{ bottom: 'clamp(28px, 5.4vh, 56px)' }}
        >
          <button
            type="button"
            onClick={() => scrollToSection('overview')}
            className={`flex cursor-pointer flex-col items-center gap-3 hud-reveal ${
              revealed ? 'hud-reveal-visible' : ''
            }`}
            style={{ transitionDelay: revealed ? '0.6s' : '0s' }}
          >
            <div className="flex h-[32px] w-[20px] justify-center rounded-full border-[1.5px] border-white/80 pt-[6px]">
              <span className="aeris-scroll-dot block h-[5px] w-[3px] rounded-full bg-white" />
            </div>
            <span
              className="whitespace-nowrap font-poppins text-[10.5px] font-semibold uppercase text-white/85"
              style={{ letterSpacing: '0.26em', paddingLeft: '0.26em' }}
            >
              ИЗУЧИТЬ ПРОЕКТ
            </span>
          </button>
        </div>

        {/* Bottom-Right Next Card & Elevation Card */}
        <BottomCards
          nextPictureIndex={nextPictureIndex}
          heightNumberRef={heightNumberRef}
          initialHeight={INITIAL_HEIGHT}
          revealed={revealed}
          onNextClick={handleNextCardClick}
        />

        {/* Right-Edge Height Ruler */}
        <HeightRuler
          dotRef={rulerDotRef}
          initialHeight={INITIAL_HEIGHT}
          revealed={revealed}
        />

      </section>

      {/* Main Engineering Dossier Sections */}
      <main>
        <OverviewAndArchitecture onScrollToSection={scrollToSection} />
        <FloorSectionExplorer onIncludeInEstimate={handleIncludeInEstimate} />
        <SystemsAndRoadmap />
        <CostCalculator
          state={calcState}
          onChange={setCalcState}
          onFixConfiguration={handleFixConfiguration}
        />
        <InquiryAndFooter prefilledConfig={prefilledInquiry} />
      </main>

      {/* Full-Screen Initial Loader */}
      {!webglError && <LoaderOverlay progress={loadProgress} ready={ready} />}
    </div>
  );
}

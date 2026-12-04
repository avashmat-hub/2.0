import { ArrowRight } from 'lucide-react';
import { RefObject, useEffect, useState } from 'react';
import { getPictureUrl, PICTURES } from '../data/pictures';

interface BottomCardsProps {
  nextPictureIndex: number;
  heightNumberRef: RefObject<HTMLSpanElement | null>;
  initialHeight: number;
  revealed: boolean;
  onNextClick: () => void;
}

export function BottomCards({
  nextPictureIndex,
  heightNumberRef,
  initialHeight,
  revealed,
  onNextClick,
}: BottomCardsProps) {
  const [shownIndex, setShownIndex] = useState(nextPictureIndex);
  const [textVisible, setTextVisible] = useState(true);

  useEffect(() => {
    if (nextPictureIndex === shownIndex) return;
    setTextVisible(false);
    const timer = window.setTimeout(() => {
      setShownIndex(nextPictureIndex);
      setTextVisible(true);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [nextPictureIndex, shownIndex]);

  const shownPic = PICTURES[shownIndex] ?? PICTURES[1];
  const thumbUrl = getPictureUrl(nextPictureIndex);

  return (
    <div
      data-hud-interactive="true"
      className={`aeris-cards-dock absolute z-20 flex items-stretch gap-4 hud-reveal ${
        revealed ? 'hud-reveal-visible' : ''
      }`}
      style={{
        right: '4.2vw',
        bottom: 'clamp(28px, 5.4vh, 56px)',
        transitionDelay: revealed ? '0.45s' : '0s',
      }}
    >
      {/* Card 1: Next picture in the dive */}
      <button
        type="button"
        onClick={onNextClick}
        aria-label={`Перейти к следующему виду: ${PICTURES[nextPictureIndex]?.title ?? ''}`}
        className="aeris-next-card group relative flex min-w-[270px] cursor-pointer items-center gap-3.5 rounded-[20px] bg-white p-[10px] pr-[18px] text-left text-[#121418] transition-transform duration-300 ease-out hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        style={{
          boxShadow: '0 20px 50px -18px rgba(0, 0, 0, 0.45)',
        }}
      >
        <div className="aeris-next-thumb relative h-[74px] w-[96px] shrink-0 overflow-hidden rounded-[13px] bg-[#161e2e]">
          <img
            src={thumbUrl}
            alt={PICTURES[nextPictureIndex]?.title ?? ''}
            referrerPolicy="no-referrer"
            draggable={false}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="min-w-0 flex-1 pr-6">
          <div
            className="font-poppins text-[10px] font-semibold uppercase text-[#9aa1ad]"
            style={{ letterSpacing: '0.2em' }}
          >
            ДАЛЕЕ
          </div>
          <div
            className="transition-opacity duration-150"
            style={{ opacity: textVisible ? 1 : 0 }}
          >
            <div className="mt-1 truncate font-poppins text-[15px] font-semibold leading-tight text-[#121418]">
              {shownPic.title}
            </div>
            <div className="mt-0.5 truncate font-poppins text-[11px] font-normal leading-snug text-[#6b7280]">
              {shownPic.subtitle}
            </div>
          </div>
        </div>

        {/* Top-right 24px black round arrow */}
        <span
          aria-hidden="true"
          className="aeris-card-arrow absolute right-[12px] top-[12px] flex h-[24px] w-[24px] items-center justify-center rounded-full bg-[#121418] text-white transition-transform duration-200 ease-out group-hover:translate-x-[3px]"
        >
          <ArrowRight className="h-[12px] w-[12px]" strokeWidth={2.2} />
        </span>
      </button>

      {/* Card 2: Camera elevation readout */}
      <div
        className="aeris-height-card flex min-w-[148px] flex-col justify-center rounded-[20px] bg-white px-[22px] py-[14px] text-[#121418] transition-transform duration-300 ease-out hover:-translate-y-1"
        style={{
          boxShadow: '0 20px 50px -18px rgba(0, 0, 0, 0.45)',
        }}
      >
        <div className="flex items-baseline gap-1 leading-none">
          <span
            ref={heightNumberRef}
            className="aeris-height-num font-poppins text-[34px] font-semibold tracking-tight text-[#121418] tabular-nums"
          >
            {Math.round(initialHeight)}
          </span>
          <span className="font-poppins text-[15px] font-medium text-[#6b7280]">
            м
          </span>
        </div>
        <div className="mt-1.5 whitespace-nowrap font-poppins text-[12px] font-normal text-[#8b93a1]">
          над рекой
        </div>
      </div>
    </div>
  );
}

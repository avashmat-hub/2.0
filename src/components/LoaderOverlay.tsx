import { useEffect, useState } from 'react';

interface LoaderOverlayProps {
  progress: number; // 0..1
  ready: boolean;
}

export function LoaderOverlay({ progress, ready }: LoaderOverlayProps) {
  const [unmounted, setUnmounted] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => {
      setUnmounted(true);
    }, 1050);
    return () => window.clearTimeout(timer);
  }, [ready]);

  if (unmounted) return null;

  return (
    <div
      aria-hidden={ready}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0d1420]"
      style={{
        opacity: ready ? 0 : 1,
        pointerEvents: ready ? 'none' : 'auto',
        transition: 'opacity 1s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <div
        className="font-marcellus text-[38px] leading-none text-white"
        style={{ letterSpacing: '0.24em', paddingLeft: '0.24em' }}
      >
        SKY RIFT
      </div>
      <div
        className="mt-3 font-poppins text-[10px] font-semibold uppercase text-white/65"
        style={{ letterSpacing: '0.22em', paddingLeft: '0.22em' }}
      >
        Архитектура на грани возможного
      </div>
      <div className="mt-6 h-[1px] w-[160px] overflow-hidden bg-white/15">
        <div
          className="h-full w-full origin-left bg-white"
          style={{
            transform: `scaleX(${Math.max(0.02, Math.min(1, progress))})`,
            transition: 'transform 160ms ease-out',
          }}
        />
      </div>
    </div>
  );
}

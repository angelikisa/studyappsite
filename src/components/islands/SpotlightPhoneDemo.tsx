import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import TiltParallaxFrame from './TiltParallaxFrame';
import type { Dictionary } from '../../i18n';

export interface SpotlightPhoneDemoProps {
  copy: Dictionary['spotlights']['lockIn']['phone'];
}

export default function SpotlightPhoneDemo({ copy }: SpotlightPhoneDemoProps) {
  const [mode, setMode] = useState<'demo' | 'feed'>('demo');
  const [paused, setPaused] = useState(false);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const inView = useInView(frameRef, { amount: 0.35 });
  const prefersReduced = Boolean(useReducedMotion());

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || mode !== 'demo') return;

    if (inView && !paused && !prefersReduced) {
      void vid.play().catch(() => {
        // Ignore autoplay restrictions
      });
    } else {
      vid.pause();
    }
  }, [inView, mode, paused, prefersReduced]);

  const togglePlayback = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      setPaused(false);
      void vid.play().catch(() => {});
    } else {
      setPaused(true);
      vid.pause();
    }
  };

  return (
    <div ref={frameRef} className="w-full flex flex-col items-center">
      {/* Segmented Pill: Real App Demo Video vs Real Home Feed Screenshot */}
      <div className="inline-flex items-center rounded-full bg-white/[0.05] p-1 border border-white/[0.09] mb-6">
        {(
          [
            { id: 'demo', label: copy.tabDemo },
            { id: 'feed', label: copy.tabFeed },
          ] as const
        ).map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              aria-pressed={active}
              className={`relative px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                active ? 'text-[#141517]' : 'text-[#85868D] hover:text-[#F3F2EF]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="real-demo-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#F3F2EF]"
                />
              )}
              {tab.id === 'demo' && (
                <span className="relative z-10 h-1.5 w-1.5 rounded-full bg-[#FF3B1F]" aria-hidden="true" />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3D Tilting + Subtle Parallax Real App iPhone Frame */}
      <TiltParallaxFrame className="w-full max-w-[310px] sm:max-w-[330px]" maxTilt={5} parallaxOffset={10}>
        <div className="rounded-[44px] bg-[#121315] p-2.5 border border-[#F3F2EF]/[0.12] shadow-[0_32px_80px_rgba(0,0,0,0.68)]">
          <div className="relative rounded-[34px] overflow-hidden bg-[#141517] border border-[#F3F2EF]/[0.06] flex flex-col">
            {/* Slim Non-Overlapping Status Bar + Dynamic Island */}
            <div className="flex items-center justify-between px-5 pt-2.5 pb-1.5 bg-[#141517] text-[10px] font-semibold text-[#F3F2EF]/85 tabular-nums select-none">
              <span>21:42</span>
              <div className="h-4 w-20 rounded-full bg-[#060607] border border-white/[0.06]" aria-hidden="true" />
              <div className="flex items-center gap-1 text-[#B4B4B8]" aria-hidden="true">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#F3F2EF]/80" />
                <span className="inline-block h-2 w-3.5 rounded-[2px] border border-[#B4B4B8] p-[1px]">
                  <span className="block h-full w-3/4 rounded-[1px] bg-[#F3F2EF]" />
                </span>
              </div>
            </div>

            {/* Real App Screen Viewport (exact 1170x2532 aspect ratio) */}
            <div className="relative aspect-[780/1688] w-full bg-[#0B0C0D] overflow-hidden">
              {mode === 'demo' ? (
                <>
                  <video
                    ref={videoRef}
                    src="/demo/selaps-demo.mp4"
                    poster="/images/app-feed.webp"
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={togglePlayback}
                    aria-label={paused || prefersReduced ? copy.playAria : copy.pauseAria}
                    className="tactile-pill absolute bottom-3.5 right-3.5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[#F3F2EF] hover:bg-black/85 cursor-pointer"
                  >
                    {paused || prefersReduced ? (
                      <svg className="h-3.5 w-3.5 translate-x-[0.5px]" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                        <path d="M4.5 3.2L13 8l-8.5 4.8V3.2z" />
                      </svg>
                    ) : (
                      <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                        <rect x="4" y="3" width="3" height="10" rx="0.8" />
                        <rect x="9" y="3" width="3" height="10" rx="0.8" />
                      </svg>
                    )}
                  </button>
                </>
              ) : (
                <img
                  src="/images/app-feed.webp"
                  alt={copy.captionFeed}
                  width={780}
                  height={1688}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          </div>
        </div>
      </TiltParallaxFrame>

      <p className="mt-4 text-center text-xs text-[#85868D] max-w-xs">
        {mode === 'demo' ? copy.captionDemo : copy.captionFeed}
      </p>
    </div>
  );
}

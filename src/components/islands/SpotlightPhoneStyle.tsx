import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import TiltParallaxFrame from './TiltParallaxFrame';
import type { Dictionary, Locale } from '../../i18n';

export interface SpotlightPhoneStyleProps {
  locale: Locale;
  copy: Dictionary['spotlights']['ritual']['phone'];
}

type ClockStyle = 'minimal' | 'pill' | 'editorial';
type OverlayAnchor = 'center' | 'bottom-left' | 'top-left' | 'top-right' | 'bottom-right';

const TIMER_FONTS: { id: string; label: string; style: React.CSSProperties }[] = [
  { id: 'inter', label: 'Inter', style: { fontFamily: '"Inter Tight", sans-serif', fontWeight: 700, letterSpacing: '-0.02em' } },
  { id: 'mono', label: 'Mono', style: { fontFamily: '"JetBrains Mono", monospace', fontWeight: 600, letterSpacing: '-0.03em' } },
  { id: 'bebas', label: 'Bebas', style: { fontFamily: '"Bebas Neue", sans-serif', fontWeight: 400, letterSpacing: '0.06em' } },
  { id: 'caveat', label: 'Caveat', style: { fontFamily: '"Caveat", cursive', fontWeight: 700 } },
  { id: 'serif', label: 'Serif', style: { fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 600 } },
  { id: 'tall', label: 'Tall', style: { fontFamily: '"Bebas Neue", sans-serif', fontWeight: 400, letterSpacing: '0.12em' } },
  { id: 'code', label: 'Code', style: { fontFamily: '"JetBrains Mono", monospace', fontWeight: 400, letterSpacing: '0.04em' } },
  { id: 'clean', label: 'Clean', style: { fontFamily: '"Inter Tight", sans-serif', fontWeight: 400, letterSpacing: '0.04em' } },
];

const ANCHOR_ORDER: OverlayAnchor[] = ['center', 'bottom-left', 'top-left', 'top-right', 'bottom-right'];

const ANCHOR_CLASSES: Record<OverlayAnchor, string> = {
  'top-left': 'top-3 left-3',
  'top-right': 'top-3 right-3',
  center: 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
  'bottom-left': 'bottom-3 left-3',
  'bottom-right': 'bottom-3 right-3',
};

export default function SpotlightPhoneStyle({ locale, copy }: SpotlightPhoneStyleProps) {
  const [tab, setTab] = useState<'style' | 'demo'>('style');
  const [fontIdx, setFontIdx] = useState(1);
  const [clockStyle, setClockStyle] = useState<ClockStyle>('editorial');
  const [clipSeconds, setClipSeconds] = useState(30);
  const [anchorIdx, setAnchorIdx] = useState(0);
  const [shareOn, setShareOn] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [demoPlaying, setDemoPlaying] = useState(false);

  const activeFont = TIMER_FONTS[fontIdx] ?? TIMER_FONTS[0];
  const activeAnchor = ANCHOR_ORDER[anchorIdx] ?? 'center';
  const secUnit = locale === 'el' ? 'δ' : 's';
  const clipSummary =
    locale === 'el' ? `2ω 14λ → ${clipSeconds}δ` : `2h 14m → ${clipSeconds}s`;

  const handlePlayDemo = async () => {
    const vid = videoRef.current;
    if (!vid) return;
    try {
      await vid.play();
      setDemoPlaying(true);
    } catch {
      setDemoPlaying(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Mode Pill: Style Clip vs Product Film */}
      <div className="inline-flex items-center rounded-full bg-white/[0.05] p-1 border border-white/[0.09] mb-6">
        {(
          [
            { id: 'style', label: copy.tabStyle },
            { id: 'demo', label: copy.tabDemo },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              aria-pressed={active}
              className={`relative px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                active ? 'text-[#141517]' : 'text-[#85868D] hover:text-[#F3F2EF]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="ritual-mode-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#F3F2EF]"
                />
              )}
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3D Tilting + Parallax Phone Frame */}
      <TiltParallaxFrame className="w-full max-w-[356px]" maxTilt={6.5} parallaxOffset={26}>
        <div className="rounded-[46px] bg-[#121315] p-3 border border-white/[0.13] shadow-[0_40px_100px_rgba(0,0,0,0.75)]">
          <div className="relative rounded-[36px] overflow-hidden border border-white/[0.07] bg-[#1B1C1E] min-h-[590px] flex flex-col">
            {/* Status Bar */}
            <div className="flex items-center justify-between px-5 pt-3.5 pb-2 text-[11px] font-semibold text-[#F3F2EF] tabular-nums select-none">
              <span>22:45</span>
              <div className="h-5 w-22 rounded-full bg-[#060607] border border-white/[0.07]" aria-hidden="true" />
              <div className="flex items-center gap-1 text-[#B4B4B8]" aria-hidden="true">
                <span className="inline-block h-2 w-2 rounded-full bg-[#F3F2EF]/80" />
                <span className="inline-block h-2.5 w-4 rounded-[3px] border border-[#B4B4B8] p-[1px]">
                  <span className="block h-full w-3/4 rounded-[1px] bg-[#F3F2EF]" />
                </span>
              </div>
            </div>

            {tab === 'style' ? (
              <div className="flex-1 flex flex-col px-4 pb-4 pt-1 gap-3">
                {/* Interactive Candid Frame */}
                <button
                  type="button"
                  onClick={() => setAnchorIdx((prev) => (prev + 1) % ANCHOR_ORDER.length)}
                  title={copy.dragHint}
                  className="relative w-full aspect-[4/3.1] rounded-2xl overflow-hidden border border-white/[0.1] bg-[#141517] text-left cursor-pointer group"
                >
                  <img
                    src="/images/study-2135.jpg"
                    alt={copy.subjectLabel}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-black/32" />

                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
                    <span className="rounded-full bg-black/65 backdrop-blur-xs px-2.5 py-0.5 text-[10px] font-medium text-[#F3F2EF]">
                      {copy.subjectLabel}
                    </span>
                    <span className="rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-semibold text-[#F3F2EF] tabular-nums">
                      {clipSeconds}{secUnit}
                    </span>
                  </div>

                  {/* Repositionable Clock Overlay */}
                  <div
                    className={`absolute transition-all duration-300 pointer-events-none ${ANCHOR_CLASSES[activeAnchor]}`}
                  >
                    {clockStyle === 'editorial' && (
                      <div className="relative flex items-center justify-center h-28 w-28">
                        <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
                          <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(243,242,239,0.25)" strokeWidth="2.5" />
                          <circle
                            cx="50"
                            cy="50"
                            r="44"
                            fill="none"
                            stroke="#F3F2EF"
                            strokeWidth="2.5"
                            strokeDasharray="276"
                            strokeDashoffset="76"
                            strokeLinecap="round"
                          />
                        </svg>
                        <span
                          className="text-lg text-[#F3F2EF] tabular-nums leading-none drop-shadow"
                          style={activeFont.style}
                        >
                          {copy.elapsed}
                        </span>
                      </div>
                    )}

                    {clockStyle === 'pill' && (
                      <div className="rounded-full bg-black/75 backdrop-blur-xs border border-white/15 px-3.5 py-1.5 flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#FF3B1F]" />
                        <span
                          className="text-lg text-[#F3F2EF] tabular-nums leading-none"
                          style={activeFont.style}
                        >
                          {copy.elapsed}
                        </span>
                      </div>
                    )}

                    {clockStyle === 'minimal' && (
                      <span
                        className="text-2xl text-[#F3F2EF] tabular-nums leading-none drop-shadow-md"
                        style={activeFont.style}
                      >
                        {copy.elapsed}
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[9px] text-[#F3F2EF]/75 pointer-events-none">
                    <span>{copy.dragHint}</span>
                    <span className="tabular-nums">{clipSummary}</span>
                  </div>
                </button>

                {/* Live Styling Sheet */}
                <div className="rounded-2xl bg-[#27282B] border border-[#303135] p-3.5 flex flex-col gap-3">
                  {/* Clip Length 10–90s */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-1.5">
                      <span className="text-[#B4B4B8] font-medium">{copy.clipLength}</span>
                      <span className="tabular-nums font-semibold text-[#F3F2EF]">
                        {clipSeconds}{secUnit} <span className="text-[#85868D] font-normal">(10–90{secUnit})</span>
                      </span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={90}
                      step={5}
                      value={clipSeconds}
                      onChange={(e) => setClipSeconds(Number(e.target.value))}
                      aria-label={copy.clipLength}
                      className="selaps-range w-full cursor-pointer"
                    />
                  </div>

                  {/* 3 Clock Styles */}
                  <div>
                    <p className="text-[10px] font-medium text-[#85868D] mb-1.5">{copy.styleLabel}</p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'minimal', label: copy.styles.minimal },
                          { id: 'pill', label: copy.styles.pill },
                          { id: 'editorial', label: copy.styles.editorial },
                        ] as const
                      ).map((st) => (
                        <motion.button
                          key={st.id}
                          type="button"
                          whileTap={{ scale: 0.94 }}
                          onClick={() => setClockStyle(st.id)}
                          className={`rounded-xl py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                            clockStyle === st.id
                              ? 'bg-[#45464B] text-[#F3F2EF]'
                              : 'bg-[#303135] text-[#85868D] hover:text-[#F3F2EF]'
                          }`}
                        >
                          {st.label}
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  {/* 8 Timer Fonts */}
                  <div>
                    <p className="text-[10px] font-medium text-[#85868D] mb-1.5">{copy.fontLabel}</p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {TIMER_FONTS.map((f, idx) => (
                        <motion.button
                          key={f.id}
                          type="button"
                          whileTap={{ scale: 0.94 }}
                          onClick={() => setFontIdx(idx)}
                          style={f.style}
                          className={`rounded-xl px-1.5 py-1.5 text-[11px] truncate transition-colors cursor-pointer ${
                            fontIdx === idx
                              ? 'bg-[#F3F2EF] text-[#141517]'
                              : 'bg-[#303135] text-[#B4B4B8] hover:bg-[#3A3B3F]'
                          }`}
                        >
                          {f.label}
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  {/* Interactive Privacy-First Default OFF Switch */}
                  <div className="pt-2.5 border-t border-[#303135] flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold text-[#F3F2EF]">{copy.shareLabel}</p>
                      <p className="text-[10px] text-[#85868D]">{copy.offBadge}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={shareOn}
                      onClick={() => setShareOn((v) => !v)}
                      className={`h-6 w-11 rounded-full p-0.5 transition-colors cursor-pointer flex items-center ${
                        shareOn ? 'bg-[#199E70] justify-end' : 'bg-[#1B1C1E] border border-[#3A3B3F] justify-start'
                      }`}
                    >
                      <motion.span
                        layout
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                        className={`h-4.5 w-4.5 rounded-full ${shareOn ? 'bg-[#F3F2EF]' : 'bg-[#85868D]'}`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Drop-In Product Film Cinema Slot filling full phone frame */
              <div className="flex-1 flex flex-col px-4 pb-4 pt-2">
                <div className="relative flex-1 min-h-[500px] rounded-2xl overflow-hidden border border-white/[0.1] bg-[#0B0C0D]">
                  <video
                    ref={videoRef}
                    poster="/images/demo-poster.jpg"
                    preload="none"
                    playsInline
                    controls={demoPlaying}
                    className="absolute inset-0 h-full w-full object-cover"
                  >
                    <source src="/demo/selaps-demo.mp4" type="video/mp4" />
                  </video>

                  {!demoPlaying && (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/20 p-4 flex flex-col justify-between">
                      <span className="self-start inline-flex items-center gap-1.5 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-medium text-[#F3F2EF] tabular-nums">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#FF3B1F]" />
                        {copy.demoTitle}
                      </span>

                      <div className="flex flex-col gap-3">
                        <p className="text-xs leading-relaxed text-[#F3F2EF]/85">{copy.demoCaption}</p>
                        <button
                          type="button"
                          onClick={() => void handlePlayDemo()}
                          className="selaps-pill-btn self-start inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer"
                        >
                          <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                            <path d="M4.5 3.2L13 8l-8.5 4.8V3.2z" />
                          </svg>
                          {copy.demoPlay}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Home Indicator */}
            <div className="pb-2.5 pt-1 flex justify-center" aria-hidden="true">
              <div className="h-1 w-28 rounded-full bg-white/[0.18]" />
            </div>
          </div>
        </div>
      </TiltParallaxFrame>
    </div>
  );
}

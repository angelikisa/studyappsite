import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import TiltParallaxFrame from './TiltParallaxFrame';
import type { Dictionary, Locale } from '../../i18n';

export interface StatsDashboardCardProps {
  locale: Locale;
  copy: Dictionary['spotlights']['stats']['card'];
}

interface DayBar {
  dayEn: string;
  dayEl: string;
  totalHours: string;
  totalHoursEl: string;
  heightPct: number;
  segments: { pct: number; color: string }[];
}

const WEEKLY_BARS: DayBar[] = [
  {
    dayEn: 'Mon',
    dayEl: 'Δευ',
    totalHours: '3h 40m',
    totalHoursEl: '3ω 40λ',
    heightPct: 58,
    segments: [
      { pct: 60, color: '#3987E5' },
      { pct: 40, color: '#C98500' },
    ],
  },
  {
    dayEn: 'Tue',
    dayEl: 'Τρι',
    totalHours: '5h 15m',
    totalHoursEl: '5ω 15λ',
    heightPct: 84,
    segments: [
      { pct: 48, color: '#199E70' },
      { pct: 32, color: '#3987E5' },
      { pct: 20, color: '#D55181' },
    ],
  },
  {
    dayEn: 'Wed',
    dayEl: 'Τετ',
    totalHours: '2h 50m',
    totalHoursEl: '2ω 50λ',
    heightPct: 45,
    segments: [
      { pct: 65, color: '#9085E9' },
      { pct: 35, color: '#C98500' },
    ],
  },
  {
    dayEn: 'Thu',
    dayEl: 'Πεμ',
    totalHours: '6h 10m',
    totalHoursEl: '6ω 10λ',
    heightPct: 98,
    segments: [
      { pct: 45, color: '#3987E5' },
      { pct: 35, color: '#D55181' },
      { pct: 20, color: '#199E70' },
    ],
  },
  {
    dayEn: 'Fri',
    dayEl: 'Παρ',
    totalHours: '4h 25m',
    totalHoursEl: '4ω 25λ',
    heightPct: 72,
    segments: [
      { pct: 55, color: '#C98500' },
      { pct: 45, color: '#199E70' },
    ],
  },
  {
    dayEn: 'Sat',
    dayEl: 'Σαβ',
    totalHours: '5h 52m',
    totalHoursEl: '5ω 52λ',
    heightPct: 92,
    segments: [
      { pct: 50, color: '#9085E9' },
      { pct: 30, color: '#3987E5' },
      { pct: 20, color: '#008300' },
    ],
  },
  {
    dayEn: 'Sun',
    dayEl: 'Κυρ',
    totalHours: '4h 42m',
    totalHoursEl: '4ω 42λ',
    heightPct: 76,
    segments: [
      { pct: 58, color: '#D55181' },
      { pct: 42, color: '#199E70' },
    ],
  },
];

interface HeatmapDot {
  day: number;
  level: 0 | 1 | 2 | 3 | 4;
  durationEn: string;
  durationEl: string;
  friends: number;
}

const HEATMAP_DOTS: HeatmapDot[] = [
  { day: 1, level: 1, durationEn: '1h 15m', durationEl: '1ω 15λ', friends: 2 },
  { day: 2, level: 2, durationEn: '2h 30m', durationEl: '2ω 30λ', friends: 4 },
  { day: 3, level: 0, durationEn: 'Rest day', durationEl: 'Ρεπό', friends: 0 },
  { day: 4, level: 2, durationEn: '2h 10m', durationEl: '2ω 10λ', friends: 3 },
  { day: 5, level: 3, durationEn: '3h 45m', durationEl: '3ω 45λ', friends: 5 },
  { day: 6, level: 3, durationEn: '3h 20m', durationEl: '3ω 20λ', friends: 4 },
  { day: 7, level: 1, durationEn: '1h 05m', durationEl: '1ω 05λ', friends: 2 },
  { day: 8, level: 2, durationEn: '2h 40m', durationEl: '2ω 40λ', friends: 3 },
  { day: 9, level: 3, durationEn: '3h 55m', durationEl: '3ω 55λ', friends: 6 },
  { day: 10, level: 4, durationEn: '4h 42m', durationEl: '4ω 42λ', friends: 7 },
  { day: 11, level: 4, durationEn: '4h 18m', durationEl: '4ω 18λ', friends: 6 },
  { day: 12, level: 2, durationEn: '2h 25m', durationEl: '2ω 25λ', friends: 3 },
  { day: 13, level: 1, durationEn: '1h 30m', durationEl: '1ω 30λ', friends: 2 },
  { day: 14, level: 4, durationEn: '4h 35m', durationEl: '4ω 35λ', friends: 8 },
  { day: 15, level: 3, durationEn: '3h 10m', durationEl: '3ω 10λ', friends: 5 },
  { day: 16, level: 2, durationEn: '2h 05m', durationEl: '2ω 05λ', friends: 3 },
  { day: 17, level: 0, durationEn: 'Rest day', durationEl: 'Ρεπό', friends: 0 },
  { day: 18, level: 2, durationEn: '2h 45m', durationEl: '2ω 45λ', friends: 4 },
  { day: 19, level: 3, durationEn: '3h 50m', durationEl: '3ω 50λ', friends: 5 },
  { day: 20, level: 2, durationEn: '2h 20m', durationEl: '2ω 20λ', friends: 3 },
  { day: 21, level: 1, durationEn: '1h 40m', durationEl: '1ω 40λ', friends: 2 },
  { day: 22, level: 3, durationEn: '3h 30m', durationEl: '3ω 30λ', friends: 5 },
  { day: 23, level: 3, durationEn: '3h 15m', durationEl: '3ω 15λ', friends: 4 },
  { day: 24, level: 4, durationEn: '4h 28m', durationEl: '4ω 28λ', friends: 7 },
  { day: 25, level: 2, durationEn: '2h 35m', durationEl: '2ω 35λ', friends: 3 },
  { day: 26, level: 2, durationEn: '2h 15m', durationEl: '2ω 15λ', friends: 4 },
  { day: 27, level: 3, durationEn: '3h 40m', durationEl: '3ω 40λ', friends: 6 },
  { day: 28, level: 4, durationEn: '4h 12m', durationEl: '4ω 12λ', friends: 7 },
];

const DOT_STYLES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-white/[0.08]',
  1: 'bg-[#3987E5]/45',
  2: 'bg-[#3987E5]/80 shadow-[0_0_10px_rgba(57,135,229,0.38)]',
  3: 'bg-[#199E70]/85 shadow-[0_0_12px_rgba(25,158,112,0.45)]',
  4: 'bg-[#199E70] shadow-[0_0_16px_rgba(25,158,112,0.75)]',
};

function useCountUp(target: number, active: boolean, reduced: boolean, durationMs = 1100) {
  const [val, setVal] = useState(reduced ? target : 0);

  useEffect(() => {
    if (!active) return;
    if (reduced) {
      setVal(target);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(target * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, target, reduced, durationMs]);

  return val;
}

export default function StatsDashboardCard({ locale, copy }: StatsDashboardCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(cardRef, { once: true, amount: 0.2 });
  const prefersReduced = Boolean(useReducedMotion());

  const [tab, setTab] = useState<'stats' | 'challenges'>('stats');
  const [activeBarIdx, setActiveBarIdx] = useState<number | null>(3);
  const [activeDot, setActiveDot] = useState<HeatmapDot>(HEATMAP_DOTS[13]);

  const totalMinutes = useCountUp(1974, inView, prefersReduced, 1200);
  const totalSessions = useCountUp(30, inView, prefersReduced, 1050);
  const longestMinutes = useCountUp(282, inView, prefersReduced, 1100);

  const formatDuration = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    const padM = String(m).padStart(2, '0');
    return locale === 'el' ? `${h}ω ${padM}λ` : `${h}h ${padM}m`;
  };

  const sessionsLabel =
    locale === 'el' ? `${totalSessions} συνεδρίες` : `${totalSessions} sessions`;

  const catColors = ['#3987E5', '#C98500', '#199E70', '#9085E9', '#D55181', '#008300'];

  return (
    <div ref={cardRef} className="w-full">
      <TiltParallaxFrame maxTilt={4} parallaxOffset={16} sheenRadius={440}>
        <div className="opal-card rounded-[30px] p-5 sm:p-7 lg:p-8 relative overflow-hidden">
          {/* Header: STATISTICS / CHALLENGES Pill Toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/[0.07]">
            <div>
              <div
                role="tablist"
                aria-label={locale === 'el' ? 'Προβολή στατιστικών και challenges' : 'Statistics and challenges view'}
                className="inline-flex items-center rounded-full bg-[#0B0C0D] p-1 border border-white/[0.09]"
              >
                {(
                  [
                    { id: 'stats', label: copy.tabStats },
                    { id: 'challenges', label: copy.tabChallenges },
                  ] as const
                ).map((item) => {
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTab(item.id)}
                      className={`relative px-4 py-1.5 rounded-full text-[11px] font-bold tracking-[0.1em] transition-colors cursor-pointer ${
                        active ? 'text-[#141517]' : 'text-[#85868D] hover:text-[#F3F2EF]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="opal-stats-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-[#F3F2EF]"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-[#85868D]">
                {tab === 'stats' ? copy.subtitleStats : copy.subtitleChallenges}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#199E70]/15 border border-[#199E70]/30 px-3 py-1 text-[11px] font-semibold text-[#199E70]">
                {copy.noAdsBadge}
              </span>
              <span className="rounded-full bg-white/[0.05] border border-white/[0.09] px-3 py-1 text-[11px] font-medium text-[#B4B4B8]">
                {copy.manualBadge}
              </span>
            </div>
          </div>

          {/* Oversized Tabular Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 py-6 border-b border-white/[0.07]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#85868D]">
                {copy.metric1Label}
              </p>
              <p className="mt-1 text-3xl lg:text-[2rem] xl:text-4xl font-bold tracking-[-0.04em] text-[#F3F2EF] tabular-nums whitespace-nowrap">
                {formatDuration(totalMinutes)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#85868D]">
                {copy.metric2Label}
              </p>
              <p className="mt-1 text-3xl lg:text-[1.75rem] xl:text-[2rem] font-bold tracking-[-0.04em] text-[#F3F2EF] tabular-nums whitespace-nowrap">
                {sessionsLabel}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#85868D]">
                {copy.metric3Label}
              </p>
              <p className="mt-1 text-3xl lg:text-[2rem] xl:text-4xl font-bold tracking-[-0.04em] text-[#F3F2EF] tabular-nums whitespace-nowrap">
                {formatDuration(longestMinutes)}
              </p>
            </div>
          </div>

          {/* Dynamic Body: STATISTICS vs CHALLENGES */}
          <AnimatePresence mode="wait">
            {tab === 'stats' ? (
              <motion.div
                key="stats"
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24 }}
                className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch"
              >
                {/* Animated Stacked Category Bars */}
                <div className="rounded-2xl bg-[#0E0F11] border border-white/[0.07] p-4 sm:p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div>
                      <p className="text-sm font-semibold text-[#F3F2EF]">{copy.barsTitle}</p>
                      <p className="text-[11px] text-[#85868D]">{copy.barsHint}</p>
                    </div>
                    {activeBarIdx !== null && WEEKLY_BARS[activeBarIdx] && (
                      <span className="rounded-full bg-[#27282B] border border-white/[0.1] px-2.5 py-1 text-[11px] font-semibold text-[#F3F2EF] tabular-nums whitespace-nowrap shrink-0">
                        {locale === 'el'
                          ? `${WEEKLY_BARS[activeBarIdx].dayEl} · ${WEEKLY_BARS[activeBarIdx].totalHoursEl}`
                          : `${WEEKLY_BARS[activeBarIdx].dayEn} · ${WEEKLY_BARS[activeBarIdx].totalHours}`}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-7 gap-2 items-end h-40 pt-4">
                    {WEEKLY_BARS.map((bar, idx) => {
                      const isActive = activeBarIdx === idx;
                      return (
                        <button
                          key={bar.dayEn}
                          type="button"
                          onMouseEnter={() => setActiveBarIdx(idx)}
                          onFocus={() => setActiveBarIdx(idx)}
                          onClick={() => setActiveBarIdx(idx)}
                          className="group relative flex flex-col items-center justify-end h-full gap-2 cursor-pointer focus:outline-none"
                        >
                          <span
                            className={`pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#F3F2EF] px-2 py-0.5 text-[10px] font-bold text-[#141517] tabular-nums shadow-lg transition-opacity duration-150 ${
                              isActive ? 'opacity-100' : 'opacity-0'
                            }`}
                          >
                            {locale === 'el' ? bar.totalHoursEl : bar.totalHours}
                          </span>

                          <div className="w-full max-w-[26px] h-full flex items-end">
                            <motion.div
                              initial={prefersReduced ? { scaleY: 1 } : { scaleY: 0 }}
                              animate={inView ? { scaleY: 1 } : { scaleY: 0 }}
                              transition={{
                                duration: 0.7,
                                delay: idx * 0.06,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              style={{
                                height: `${bar.heightPct}%`,
                                transformOrigin: 'bottom',
                              }}
                              className={`w-full rounded-xl overflow-hidden flex flex-col gap-[2px] p-[2px] transition-all ${
                                isActive
                                  ? 'bg-white/[0.12] ring-1 ring-[#F3F2EF]/60'
                                  : 'bg-white/[0.04] opacity-85 group-hover:opacity-100'
                              }`}
                            >
                              {bar.segments.map((seg, sIdx) => (
                                <span
                                  key={sIdx}
                                  style={{ height: `${seg.pct}%`, backgroundColor: seg.color }}
                                  className="w-full rounded-[5px]"
                                />
                              ))}
                            </motion.div>
                          </div>

                          <span
                            className={`text-[11px] font-medium transition-colors ${
                              isActive ? 'text-[#F3F2EF]' : 'text-[#85868D]'
                            }`}
                          >
                            {locale === 'el' ? bar.dayEl : bar.dayEn}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Glowing Dot-Matrix Monthly Calendar */}
                <div className="rounded-2xl bg-[#0E0F11] border border-white/[0.07] p-4 sm:p-5 flex flex-col justify-between">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div>
                      <p className="text-sm font-semibold text-[#F3F2EF]">{copy.heatmapTitle}</p>
                      <p className="text-[11px] text-[#85868D]">{copy.heatmapHint}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 gap-2.5 py-2 place-items-center">
                    {HEATMAP_DOTS.map((dot, idx) => {
                      const selected = activeDot.day === dot.day;
                      return (
                        <motion.button
                          key={dot.day}
                          type="button"
                          initial={prefersReduced ? { scale: 1, opacity: 1 } : { scale: 0.4, opacity: 0 }}
                          animate={inView ? { scale: 1, opacity: 1 } : { scale: 0.4, opacity: 0 }}
                          transition={{ duration: 0.35, delay: idx * 0.015 }}
                          whileHover={{ scale: 1.3 }}
                          whileTap={{ scale: 0.92 }}
                          onMouseEnter={() => setActiveDot(dot)}
                          onFocus={() => setActiveDot(dot)}
                          onClick={() => setActiveDot(dot)}
                          aria-label={`${locale === 'el' ? `${dot.day} Δεκ` : `Dec ${dot.day}`}: ${locale === 'el' ? dot.durationEl : dot.durationEn}`}
                          className={`relative h-5 w-5 rounded-full cursor-pointer transition-all ${
                            DOT_STYLES[dot.level]
                          } ${selected ? 'ring-2 ring-[#F3F2EF] ring-offset-2 ring-offset-[#0E0F11]' : ''}`}
                        />
                      );
                    })}
                  </div>

                  <div className="mt-3 rounded-xl bg-[#161719] border border-white/[0.09] px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 rounded-full shrink-0 ${DOT_STYLES[activeDot.level]}`}
                      />
                      <span className="text-xs font-semibold text-[#F3F2EF] tabular-nums">
                        {locale === 'el' ? `${activeDot.day} Δεκ` : `Dec ${activeDot.day}`}
                      </span>
                      <span className="text-[#85868D]">·</span>
                      <span className="text-xs font-bold text-[#F3F2EF] tabular-nums">
                        {locale === 'el' ? activeDot.durationEl : activeDot.durationEn}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#85868D] tabular-nums">
                      {activeDot.friends > 0
                        ? locale === 'el'
                          ? `${activeDot.friends} φίλοι`
                          : `${activeDot.friends} friends`
                        : '—'}
                    </span>
                  </div>
                </div>
              </motion.div>
            ) : (
              /* CHALLENGES TAB: Personal & Group/Friend Challenges */
              <motion.div
                key="challenges"
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24 }}
                className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                {/* Personal Challenges (target hours / target date) */}
                <div className="rounded-2xl bg-[#0E0F11] border border-white/[0.07] p-4 sm:p-5 flex flex-col gap-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#85868D]">
                    {copy.personalHeading}
                  </p>
                  {copy.personalChallenges.map((ch, idx) => (
                    <div key={ch.title} className="rounded-xl bg-[#161719] border border-white/[0.07] p-3.5 flex flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#F3F2EF]">{ch.title}</p>
                          <p className="text-[11px] text-[#85868D]">{ch.meta}</p>
                        </div>
                        <span className="text-xs font-bold text-[#F3F2EF] tabular-nums shrink-0">
                          {ch.pct}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${ch.pct}%` }}
                          transition={{ duration: 0.65, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                          style={{ backgroundColor: ch.color }}
                          className="h-full rounded-full"
                        />
                      </div>
                      <p className="text-[11px] text-[#B4B4B8] tabular-nums">{ch.progress}</p>
                    </div>
                  ))}
                </div>

                {/* Group & Friend Challenges */}
                <div className="rounded-2xl bg-[#0E0F11] border border-white/[0.07] p-4 sm:p-5 flex flex-col gap-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#85868D]">
                    {copy.groupHeading}
                  </p>
                  {copy.groupChallenges.map((ch, idx) => (
                    <div key={ch.title} className="rounded-xl bg-[#161719] border border-white/[0.07] p-3.5 flex flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#F3F2EF]">{ch.title}</p>
                          <p className="text-[11px] text-[#85868D]">{ch.meta}</p>
                        </div>
                        <span className="text-xs font-bold text-[#F3F2EF] tabular-nums shrink-0">
                          {ch.pct}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${ch.pct}%` }}
                          transition={{ duration: 0.65, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                          style={{ backgroundColor: ch.color }}
                          className="h-full rounded-full"
                        />
                      </div>
                      <p className="text-[11px] text-[#B4B4B8] tabular-nums">{ch.progress}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom Strip: Broad Focus Categories & University Communities */}
          <div className="mt-6 pt-5 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {copy.categories.map((cat, idx) => (
                <span
                  key={cat}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.05] border border-white/[0.08] px-3 py-1 text-[11px] text-[#F3F2EF]/90"
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: catColors[idx % catColors.length] }}
                  />
                  {cat}
                </span>
              ))}
            </div>
            <span className="text-[11px] text-[#85868D]">{copy.uniBadge}</span>
          </div>
        </div>
      </TiltParallaxFrame>
    </div>
  );
}

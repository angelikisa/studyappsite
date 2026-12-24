import { useRef, useState } from 'react';
import type { Dictionary, Locale } from '../../i18n';

export interface HeroMediaShowcaseProps {
  locale: Locale;
  copy: Dictionary['hero']['showcase'];
}

type ShowcaseView = 'interactive' | 'demo';
type PhoneScreen = 'feed' | 'oled' | 'group';
type ClockStyle = 'minimal' | 'pill' | 'editorial';
type OverlayAnchor = 'top-left' | 'top-right' | 'center' | 'bottom-left' | 'bottom-right';

interface TimerFontOption {
  id: string;
  label: string;
  style: React.CSSProperties;
}

const TIMER_FONTS: TimerFontOption[] = [
  {
    id: 'inter',
    label: 'Inter',
    style: { fontFamily: '"Inter Tight", sans-serif', fontWeight: 700, letterSpacing: '-0.02em' },
  },
  {
    id: 'mono',
    label: 'Mono',
    style: { fontFamily: '"JetBrains Mono", monospace', fontWeight: 600, letterSpacing: '-0.03em' },
  },
  {
    id: 'bebas',
    label: 'Bebas',
    style: { fontFamily: '"Bebas Neue", sans-serif', fontWeight: 400, letterSpacing: '0.06em' },
  },
  {
    id: 'caveat',
    label: 'Caveat',
    style: { fontFamily: '"Caveat", cursive', fontWeight: 700, letterSpacing: '0.01em' },
  },
  {
    id: 'editorial',
    label: 'Serif',
    style: { fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 600, letterSpacing: '-0.01em' },
  },
  {
    id: 'condensed',
    label: 'Tall',
    style: { fontFamily: '"Bebas Neue", "Inter Tight", sans-serif', fontWeight: 400, letterSpacing: '0.12em' },
  },
  {
    id: 'typewriter',
    label: 'Code',
    style: { fontFamily: '"JetBrains Mono", monospace', fontWeight: 400, letterSpacing: '0.04em' },
  },
  {
    id: 'light',
    label: 'Clean',
    style: { fontFamily: '"Inter Tight", sans-serif', fontWeight: 400, letterSpacing: '0.04em' },
  },
];

const ANCHOR_ORDER: OverlayAnchor[] = [
  'center',
  'bottom-left',
  'top-left',
  'top-right',
  'bottom-right',
];

const ANCHOR_CLASSES: Record<OverlayAnchor, string> = {
  'top-left': 'top-3 left-3',
  'top-right': 'top-3 right-3',
  center: 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
  'bottom-left': 'bottom-3 left-3',
  'bottom-right': 'bottom-3 right-3',
};

// Monthly heatmap intensity for January (28 days shown in 4 full weeks)
const HEATMAP_DAYS: { day: number; level: 0 | 1 | 2 | 3 | 4; featured?: boolean }[] = [
  { day: 1, level: 1 },
  { day: 2, level: 2 },
  { day: 3, level: 0 },
  { day: 4, level: 2 },
  { day: 5, level: 1 },
  { day: 6, level: 3, featured: true },
  { day: 7, level: 2 },
  { day: 8, level: 1 },
  { day: 9, level: 2 },
  { day: 10, level: 3 },
  { day: 11, level: 4, featured: true },
  { day: 12, level: 2 },
  { day: 13, level: 1 },
  { day: 14, level: 4, featured: true },
  { day: 15, level: 3 },
  { day: 16, level: 2 },
  { day: 17, level: 0 },
  { day: 18, level: 2 },
  { day: 19, level: 3, featured: true },
  { day: 20, level: 2 },
  { day: 21, level: 1 },
  { day: 22, level: 2 },
  { day: 23, level: 3 },
  { day: 24, level: 4, featured: true },
  { day: 25, level: 2 },
  { day: 26, level: 1 },
  { day: 27, level: 2 },
  { day: 28, level: 3 },
];

const HEATMAP_LEVEL_STYLES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-[#1B1C1E] text-[#85868D]',
  1: 'bg-[#303135] text-[#B4B4B8]',
  2: 'bg-[#3987E5]/35 text-[#F3F2EF]',
  3: 'bg-[#199E70]/55 text-[#F3F2EF]',
  4: 'bg-[#199E70] text-[#141517] font-semibold',
};

export default function HeroMediaShowcase({ locale, copy }: HeroMediaShowcaseProps) {
  const [view, setView] = useState<ShowcaseView>('interactive');
  const [screen, setScreen] = useState<PhoneScreen>('feed');

  // Screen 1 (Feed) interactive state
  const [liked, setLiked] = useState(false);
  const [selectedStoryIdx, setSelectedStoryIdx] = useState<number>(0);

  // Screen 2 (OLED & Styling) interactive state
  const [isOledBlack, setIsOledBlack] = useState(true);
  const [fontIdx, setFontIdx] = useState(1); // JetBrains Mono default
  const [clockStyle, setClockStyle] = useState<ClockStyle>('editorial');
  const [clipSeconds, setClipSeconds] = useState(30);
  const [anchorIdx, setAnchorIdx] = useState(0); // center

  // Screen 3 (Group Calendar) interactive state
  const [selectedDay, setSelectedDay] = useState<number>(14);

  // Demo video slot state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [demoNotice, setDemoNotice] = useState(false);
  const [demoPlaying, setDemoPlaying] = useState(false);

  const activeFont = TIMER_FONTS[fontIdx] ?? TIMER_FONTS[0];
  const activeAnchor = ANCHOR_ORDER[anchorIdx] ?? 'center';

  const dayKey = String(selectedDay) as keyof typeof copy.group.dayCheckins;
  const activeDayCheckins =
    copy.group.dayCheckins[dayKey] ?? copy.group.dayCheckins['14'];

  const handleCanvasTap = () => {
    setAnchorIdx((prev) => (prev + 1) % ANCHOR_ORDER.length);
  };

  const handlePlayDemo = async () => {
    const vid = videoRef.current;
    if (!vid) {
      setDemoNotice(true);
      return;
    }
    try {
      await vid.play();
      setDemoPlaying(true);
      setDemoNotice(false);
    } catch {
      setDemoNotice(true);
      setDemoPlaying(false);
    }
  };

  const weekdayLabels =
    locale === 'el'
      ? ['Δ', 'Τ', 'Τ', 'Π', 'Π', 'Σ', 'Κ']
      : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <div className="w-full flex flex-col items-center">
      {/* Top Mode Switcher: Interactive Preview vs AI Product Demo */}
      <div
        role="tablist"
        aria-label="Hero showcase mode"
        className="inline-flex items-center rounded-full bg-[#27282B] p-1 border border-[#303135] mb-5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={view === 'interactive'}
          onClick={() => setView('interactive')}
          className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
            view === 'interactive'
              ? 'bg-[#45464B] text-[#F3F2EF]'
              : 'text-[#85868D] hover:text-[#F3F2EF]'
          }`}
        >
          {copy.tabInteractive}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'demo'}
          onClick={() => setView('demo')}
          className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
            view === 'demo'
              ? 'bg-[#45464B] text-[#F3F2EF]'
              : 'text-[#85868D] hover:text-[#F3F2EF]'
          }`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#FF3B1F]" aria-hidden="true" />
          {copy.tabDemo}
        </button>
      </div>

      {view === 'interactive' ? (
        <div className="w-full flex flex-col items-center">
          {/* 3-Screen Selector Pills */}
          <div
            role="tablist"
            aria-label="App preview screens"
            className="flex flex-wrap justify-center gap-1.5 mb-4"
          >
            {(
              [
                { id: 'feed', num: '1', label: copy.screen1 },
                { id: 'oled', num: '2', label: copy.screen2 },
                { id: 'group', num: '3', label: copy.screen3 },
              ] as const
            ).map((tab) => {
              const active = screen === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setScreen(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer border ${
                    active
                      ? 'bg-[#3A3B3F] text-[#F3F2EF] border-[#45464B]'
                      : 'bg-[#27282B] text-[#85868D] border-[#303135] hover:text-[#B4B4B8]'
                  }`}
                >
                  <span className="tabular-nums text-[10px] opacity-75">{tab.num}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Selaps Tactile Phone Hardware Frame */}
          <div className="w-full max-w-[340px] rounded-[42px] bg-[#141517] p-2.5 border border-[#3A3B3F] shadow-[0_28px_70px_rgba(0,0,0,0.58)]">
            <div
              className={`relative rounded-[33px] overflow-hidden border border-[#2A2B2E] min-h-[560px] flex flex-col transition-colors duration-200 ${
                screen === 'oled' && isOledBlack ? 'bg-[#000000]' : 'bg-[#1B1C1E]'
              }`}
            >
              {/* Status Bar + Dynamic Island */}
              <div className="flex items-center justify-between px-5 pt-3 pb-2 text-[11px] font-semibold text-[#F3F2EF] tabular-nums select-none">
                <span>22:18</span>
                <div
                  className="h-5 w-20 rounded-full bg-[#09090B] border border-[#27282B]"
                  aria-hidden="true"
                />
                <div className="flex items-center gap-1 text-[#B4B4B8]" aria-hidden="true">
                  <span className="inline-block h-2 w-2 rounded-full bg-[#F3F2EF]/80" />
                  <span className="inline-block h-2.5 w-4 rounded-[3px] border border-[#B4B4B8] p-[1px]">
                    <span className="block h-full w-3/4 rounded-[1px] bg-[#F3F2EF]" />
                  </span>
                </div>
              </div>

              {/* SCREEN 1: HOME FEED & TIMELAPSING NOW */}
              {screen === 'feed' && (
                <div className="flex-1 flex flex-col px-3.5 pb-4 pt-1 gap-3">
                  {/* Top Bar */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <svg className="h-5 w-5" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                        <path
                          d="M46 15H23.5C18.8 15 16.5 20.6 19.9 23.8L44.1 40.2C47.5 43.4 45.2 49 40.5 49H18"
                          stroke="#FF3B1F"
                          strokeWidth="7.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span className="text-sm font-bold tracking-tight text-[#F3F2EF]">
                        {copy.feed.greeting}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#27282B] border border-[#303135] px-2 py-0.5 text-[10px] text-[#85868D]">
                      <svg className="h-2.5 w-2.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path
                          d="M2.5 2.5L13.5 13.5M6 5.5V4a2 2 0 114 0v3.5M10 10.5A2 2 0 016 9V8"
                          stroke="currentColor"
                          strokeWidth="1.4"
                          strokeLinecap="round"
                        />
                      </svg>
                      {copy.feed.noAudio}
                    </span>
                  </div>

                  {/* Timelapsing Now Strip */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#B4B4B8]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#FF3B1F] animate-rec-dot" />
                        {copy.feed.timelapsingNow}
                      </span>
                      <span className="text-[10px] text-[#85868D] tabular-nums">3 live</span>
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                      {copy.feed.stories.map((story, idx) => {
                        const isSelected = selectedStoryIdx === idx;
                        return (
                          <button
                            key={story.name}
                            type="button"
                            onClick={() => setSelectedStoryIdx(idx)}
                            className={`flex flex-col items-center gap-1 rounded-xl p-1 transition-colors cursor-pointer ${
                              isSelected ? 'bg-[#27282B]' : 'hover:bg-[#27282B]/60'
                            }`}
                          >
                            <div
                              className={`relative h-11 w-11 rounded-full p-[2px] ${
                                story.live ? 'ring-2 ring-[#FF3B1F]' : 'ring-1 ring-[#3A3B3F]'
                              }`}
                            >
                              <div className="h-full w-full rounded-full bg-[#27282B] flex items-center justify-center text-xs font-bold text-[#F3F2EF]">
                                {story.name.slice(0, 1)}
                              </div>
                              {story.live && (
                                <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 rounded-full bg-[#DB331B] px-1 text-[8px] font-bold tracking-wider text-[#F3F2EF]">
                                  {copy.feed.liveLabel}
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] font-medium text-[#F3F2EF] truncate max-w-full">
                              {story.name}
                            </span>
                            <span className="text-[9px] text-[#85868D] tabular-nums truncate max-w-full">
                              {story.elapsed}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Selected Story Context Pill */}
                    {copy.feed.stories[selectedStoryIdx] && (
                      <div className="mt-2 flex items-center justify-between rounded-xl bg-[#27282B] border border-[#303135] px-2.5 py-1.5 text-[11px]">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{ backgroundColor: copy.feed.stories[selectedStoryIdx].color }}
                          />
                          <span className="font-semibold text-[#F3F2EF] truncate">
                            {copy.feed.stories[selectedStoryIdx].name}
                          </span>
                          <span className="text-[#85868D]">·</span>
                          <span className="text-[#B4B4B8] truncate">
                            {copy.feed.stories[selectedStoryIdx].subject}
                          </span>
                        </div>
                        <span className="tabular-nums text-[10px] text-[#85868D] shrink-0">
                          {copy.feed.stories[selectedStoryIdx].elapsed}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Chronological Study Timelapse Card */}
                  <article className="rounded-2xl bg-[#27282B] border border-[#303135] overflow-hidden flex flex-col">
                    <div className="flex items-center justify-between px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="h-7 w-7 rounded-full bg-[#3A3B3F] flex items-center justify-center text-[11px] font-bold text-[#F3F2EF]">
                          {copy.feed.postUser.slice(0, 1)}
                        </div>
                        <div className="leading-tight">
                          <p className="text-xs font-semibold text-[#F3F2EF]">
                            {copy.feed.postUser}
                          </p>
                          <p className="text-[10px] text-[#85868D]">{copy.feed.postUni}</p>
                        </div>
                      </div>
                      <span className="text-[10px] text-[#85868D] tabular-nums">
                        {copy.feed.postTime}
                      </span>
                    </div>

                    {/* Candid Timelapse Frame */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#141517]">
                      <img
                        src="/images/study-2010.jpg"
                        alt={copy.feed.postSubject}
                        className="h-full w-full object-cover"
                        loading="eager"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/25" />

                      {/* Overlaid Styled Timer */}
                      <div className="absolute top-2.5 left-2.5 rounded-full bg-black/65 backdrop-blur-xs border border-white/10 px-2.5 py-1 flex items-center gap-1.5">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: '#9085E9' }}
                        />
                        <span className="text-[10px] font-semibold text-[#F3F2EF]">
                          {copy.feed.postSubject}
                        </span>
                      </div>

                      <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-end justify-between">
                        <span
                          className="text-xl leading-none text-[#F3F2EF] tabular-nums drop-shadow"
                          style={{ fontFamily: '"JetBrains Mono", monospace', fontWeight: 600 }}
                        >
                          02:18:04
                        </span>
                        <span className="rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-medium text-[#F3F2EF] tabular-nums">
                          {copy.feed.postDuration}
                        </span>
                      </div>
                    </div>

                    {/* Caption & Interactive Like */}
                    <div className="px-3 py-2.5 flex items-start justify-between gap-2.5">
                      <p className="text-[11px] leading-snug text-[#B4B4B8]">
                        {copy.feed.postCaption}
                      </p>
                      <button
                        type="button"
                        onClick={() => setLiked((v) => !v)}
                        aria-pressed={liked}
                        aria-label={copy.feed.likeAria}
                        className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums transition-transform active:scale-90 cursor-pointer border ${
                          liked
                            ? 'bg-[#FF3B1F]/15 border-[#FF3B1F]/40 text-[#FF3B1F]'
                            : 'bg-[#303135] border-[#3A3B3F] text-[#B4B4B8] hover:text-[#F3F2EF]'
                        }`}
                      >
                        <svg
                          className="h-3.5 w-3.5"
                          viewBox="0 0 20 20"
                          fill={liked ? '#FF3B1F' : 'none'}
                          stroke={liked ? '#FF3B1F' : 'currentColor'}
                          strokeWidth="1.75"
                          aria-hidden="true"
                        >
                          <path d="M10 17.2s-6.5-4.1-6.5-8.9A3.8 3.8 0 0110 5.5a3.8 3.8 0 016.5 2.8c0 4.8-6.5 8.9-6.5 8.9z" />
                        </svg>
                        <span>{liked ? 15 : 14}</span>
                      </button>
                    </div>
                  </article>
                </div>
              )}

              {/* SCREEN 2: OLED BLACK-SCREEN RING CLOCK & TIMER CUSTOMIZER */}
              {screen === 'oled' && (
                <div className="flex-1 flex flex-col px-3.5 pb-4 pt-1 gap-2.5">
                  {/* Sub-mode Toggle */}
                  <div className="grid grid-cols-2 rounded-full bg-[#27282B] p-0.5 border border-[#303135]">
                    <button
                      type="button"
                      onClick={() => setIsOledBlack(true)}
                      className={`rounded-full py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        isOledBlack
                          ? 'bg-[#45464B] text-[#F3F2EF]'
                          : 'text-[#85868D] hover:text-[#B4B4B8]'
                      }`}
                    >
                      {copy.oled.modeFilming}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsOledBlack(false)}
                      className={`rounded-full py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        !isOledBlack
                          ? 'bg-[#45464B] text-[#F3F2EF]'
                          : 'text-[#85868D] hover:text-[#B4B4B8]'
                      }`}
                    >
                      {copy.oled.modeStyling}
                    </button>
                  </div>

                  {/* Interactive Filming / Styling Preview Canvas */}
                  <button
                    type="button"
                    onClick={handleCanvasTap}
                    title={copy.oled.dragHint}
                    className={`relative w-full aspect-[4/3.1] rounded-2xl overflow-hidden border text-left cursor-pointer transition-colors ${
                      isOledBlack
                        ? 'bg-[#000000] border-[#27282B]'
                        : 'bg-[#141517] border-[#3A3B3F]'
                    }`}
                  >
                    {!isOledBlack && (
                      <>
                        <img
                          src="/images/study-2135.jpg"
                          alt={copy.oled.subjectLabel}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/30" />
                      </>
                    )}

                    {/* Top status chips inside canvas */}
                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
                      {isOledBlack ? (
                        <span className="inline-flex items-center gap-1.5 text-[10px] text-[#85868D]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#FF3B1F] animate-rec-dot" />
                          {copy.oled.dimBadge}
                        </span>
                      ) : (
                        <span className="rounded-full bg-black/60 px-2 py-0.5 text-[10px] text-[#F3F2EF]">
                          {copy.oled.subjectLabel}
                        </span>
                      )}
                      <span className="rounded-full bg-black/60 px-2 py-0.5 text-[9px] text-[#85868D]">
                        {copy.oled.silentBadge}
                      </span>
                    </div>

                    {/* Dynamic Timer Overlay */}
                    <div
                      className={`absolute transition-all duration-300 pointer-events-none ${ANCHOR_CLASSES[activeAnchor]}`}
                    >
                      {clockStyle === 'editorial' && (
                        <div className="relative flex items-center justify-center h-28 w-28">
                          <svg
                            className="absolute inset-0 h-full w-full -rotate-90"
                            viewBox="0 0 100 100"
                            aria-hidden="true"
                          >
                            <circle
                              cx="50"
                              cy="50"
                              r="44"
                              fill="none"
                              stroke={isOledBlack ? '#27282B' : 'rgba(243,242,239,0.22)'}
                              strokeWidth="2.5"
                            />
                            <circle
                              cx="50"
                              cy="50"
                              r="44"
                              fill="none"
                              stroke="#F3F2EF"
                              strokeOpacity={isOledBlack ? '0.68' : '0.92'}
                              strokeWidth="2.5"
                              strokeDasharray="276"
                              strokeDashoffset="86"
                              strokeLinecap="round"
                            />
                          </svg>
                          <div className="flex flex-col items-center">
                            <span
                              className="text-lg text-[#F3F2EF] tabular-nums leading-none"
                              style={activeFont.style}
                            >
                              {copy.oled.elapsed}
                            </span>
                            <span className="mt-1 text-[9px] text-[#85868D] uppercase tracking-wider">
                              {copy.oled.subjectLabel}
                            </span>
                          </div>
                        </div>
                      )}

                      {clockStyle === 'pill' && (
                        <div className="rounded-full bg-black/75 border border-[#3A3B3F] px-3.5 py-1.5 flex items-center gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#FF3B1F]" />
                          <span
                            className="text-lg text-[#F3F2EF] tabular-nums leading-none"
                            style={activeFont.style}
                          >
                            {copy.oled.elapsed}
                          </span>
                        </div>
                      )}

                      {clockStyle === 'minimal' && (
                        <span
                          className="text-2xl text-[#F3F2EF] tabular-nums leading-none drop-shadow"
                          style={activeFont.style}
                        >
                          {copy.oled.elapsed}
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[9px] text-[#85868D] pointer-events-none">
                      <span>{copy.oled.dragHint}</span>
                      <span className="tabular-nums text-[#B4B4B8]">{clipSeconds}s</span>
                    </div>
                  </button>

                  {/* Live Customizer Sheet */}
                  <div className="rounded-2xl bg-[#27282B] border border-[#303135] p-3 flex flex-col gap-2.5">
                    {/* Clip Length Slider (10-90s) */}
                    <div>
                      <div className="flex items-center justify-between text-[11px] mb-1.5">
                        <span className="text-[#B4B4B8] font-medium">{copy.oled.clipLength}</span>
                        <span className="tabular-nums font-semibold text-[#F3F2EF]">
                          {clipSeconds}s <span className="text-[#85868D] font-normal">(10–90s)</span>
                        </span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={90}
                        step={5}
                        value={clipSeconds}
                        onChange={(e) => setClipSeconds(Number(e.target.value))}
                        aria-label={copy.oled.clipLength}
                        className="selaps-range w-full cursor-pointer"
                      />
                    </div>

                    {/* 3 Clock Styles */}
                    <div>
                      <p className="text-[10px] font-medium text-[#85868D] mb-1.5">
                        {copy.oled.styleLabel}
                      </p>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          [
                            { id: 'minimal', label: copy.oled.styles.minimal },
                            { id: 'pill', label: copy.oled.styles.pill },
                            { id: 'editorial', label: copy.oled.styles.editorial },
                          ] as const
                        ).map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => setClockStyle(st.id)}
                            className={`rounded-lg py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                              clockStyle === st.id
                                ? 'bg-[#45464B] text-[#F3F2EF]'
                                : 'bg-[#303135] text-[#85868D] hover:text-[#F3F2EF]'
                            }`}
                          >
                            {st.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 8 Selectable Timer Fonts */}
                    <div>
                      <p className="text-[10px] font-medium text-[#85868D] mb-1.5">
                        {copy.oled.fontLabel}
                      </p>
                      <div className="grid grid-cols-4 gap-1">
                        {TIMER_FONTS.map((f, idx) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setFontIdx(idx)}
                            style={f.style}
                            className={`rounded-lg px-1.5 py-1 text-[10px] truncate transition-colors cursor-pointer ${
                              fontIdx === idx
                                ? 'bg-[#F3F2EF] text-[#141517]'
                                : 'bg-[#303135] text-[#B4B4B8] hover:bg-[#3A3B3F]'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <p className="text-[10px] text-[#85868D] text-center pt-0.5 border-t border-[#303135]">
                      {copy.oled.savedOnDevice}
                    </p>
                  </div>
                </div>
              )}

              {/* SCREEN 3: STUDY GROUP LEADERBOARD & INTERACTIVE MONTHLY HEATMAP */}
              {screen === 'group' && (
                <div className="flex-1 flex flex-col px-3.5 pb-4 pt-1 gap-2.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-[#F3F2EF]">{copy.group.groupName}</p>
                      <p className="text-[10px] text-[#85868D]">{copy.group.monthLabel}</p>
                    </div>
                    <span className="rounded-full bg-[#303135] px-2 py-0.5 text-[10px] text-[#B4B4B8]">
                      {copy.group.inviteOnly}
                    </span>
                  </div>

                  {/* Interactive Monthly Heatmap */}
                  <div className="rounded-2xl bg-[#27282B] border border-[#303135] p-2.5">
                    <div className="grid grid-cols-7 gap-1 mb-1 text-center text-[9px] text-[#85868D]">
                      {weekdayLabels.map((wd, idx) => (
                        <span key={`${wd}-${idx}`}>{wd}</span>
                      ))}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                      {HEATMAP_DAYS.map((cell) => {
                        const isSelected = selectedDay === cell.day;
                        return (
                          <button
                            key={cell.day}
                            type="button"
                            onClick={() => setSelectedDay(cell.day)}
                            aria-pressed={isSelected}
                            className={`h-7 rounded-md text-[10px] tabular-nums flex items-center justify-center transition-all cursor-pointer ${
                              HEATMAP_LEVEL_STYLES[cell.level]
                            } ${
                              isSelected
                                ? 'ring-2 ring-[#F3F2EF] ring-offset-1 ring-offset-[#27282B]'
                                : 'hover:opacity-90'
                            }`}
                          >
                            {cell.day}
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-2 text-[10px] text-[#85868D] text-center">
                      {copy.group.calendarHint}
                    </p>
                  </div>

                  {/* Tapped Day Check-Ins */}
                  <div className="rounded-2xl bg-[#2A2B2E] border border-[#3A3B3F] p-2.5">
                    <p className="text-[10px] font-semibold text-[#B4B4B8] mb-1.5 tabular-nums">
                      {copy.group.showedUp} {selectedDay} · {activeDayCheckins.length}
                    </p>
                    <div className="flex flex-col gap-1.5">
                      {activeDayCheckins.slice(0, 3).map((entry) => (
                        <div
                          key={`${entry.name}-${entry.subject}`}
                          className="flex items-center justify-between text-[11px]"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span
                              className="h-2 w-2 rounded-full shrink-0"
                              style={{ backgroundColor: entry.color }}
                            />
                            <span className="font-medium text-[#F3F2EF] truncate">
                              {entry.name}
                            </span>
                            <span className="text-[#85868D] truncate">{entry.subject}</span>
                          </div>
                          <span className="tabular-nums text-[10px] text-[#B4B4B8] shrink-0">
                            {entry.duration}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Weekly Leaderboard with Colorblind-Safe Subject Bars */}
                  <div className="rounded-2xl bg-[#27282B] border border-[#303135] p-2.5 flex flex-col gap-2">
                    <p className="text-[10px] font-semibold text-[#85868D] uppercase tracking-wider">
                      {copy.group.weeklyBoard}
                    </p>
                    {copy.group.members.map((member, rank) => (
                      <div key={member.name} className="flex flex-col gap-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-medium text-[#F3F2EF]">
                            <span className="text-[#85868D] tabular-nums mr-1.5">
                              0{rank + 1}
                            </span>
                            {member.name}
                          </span>
                          <span className="tabular-nums text-[10px] font-semibold text-[#B4B4B8]">
                            {member.total}
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[#1B1C1E] overflow-hidden flex gap-0.5 p-[1px]">
                          {member.segments.map((seg) => (
                            <div
                              key={seg.label}
                              title={`${seg.label}`}
                              style={{ width: `${seg.pct}%`, backgroundColor: seg.color }}
                              className="h-full rounded-full"
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Bottom Home Indicator */}
              <div className="pb-2 pt-1 flex justify-center" aria-hidden="true">
                <div className="h-1 w-28 rounded-full bg-[#3A3B3F]" />
              </div>
            </div>
          </div>

          <p className="mt-3.5 text-center text-xs text-[#85868D] max-w-xs">{copy.screenHint}</p>
        </div>
      ) : (
        /* AI PRODUCT DEMO CINEMA SLOT */
        <div className="w-full max-w-[540px] rounded-3xl bg-[#27282B] border border-[#303135] overflow-hidden shadow-[0_28px_70px_rgba(0,0,0,0.5)]">
          <div className="relative aspect-video w-full bg-[#141517] overflow-hidden">
            <video
              ref={videoRef}
              poster="/images/demo-poster.jpg"
              preload="none"
              playsInline
              controls={demoPlaying}
              onError={() => setDemoNotice(true)}
              className="h-full w-full object-cover"
            >
              <source src="/demo/selaps-demo.mp4" type="video/mp4" />
            </video>

            {!demoPlaying && (
              <div className="absolute inset-0 bg-gradient-to-t from-[#141517]/90 via-[#141517]/35 to-transparent flex flex-col justify-between p-5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-black/65 backdrop-blur-xs border border-white/10 px-3 py-1 text-[11px] font-medium text-[#F3F2EF] tabular-nums">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF3B1F]" />
                    {copy.demo.eyebrow}
                  </span>
                </div>

                <div className="flex flex-col items-start gap-3">
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[#F3F2EF]">
                      {copy.demo.title}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-[#B4B4B8] max-w-md leading-relaxed">
                      {copy.demo.caption}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => void handlePlayDemo()}
                      className="selaps-pill-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer"
                    >
                      <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                        <path d="M4.5 3.2L13 8l-8.5 4.8V3.2z" />
                      </svg>
                      {copy.demo.playButton}
                    </button>
                    <button
                      type="button"
                      onClick={() => setView('interactive')}
                      className="rounded-full bg-[#27282B]/90 border border-[#3A3B3F] px-4 py-2 text-xs font-medium text-[#F3F2EF] hover:bg-[#303135] transition-colors cursor-pointer"
                    >
                      {copy.demo.switchBack}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="px-5 py-3.5 bg-[#27282B] border-t border-[#303135] flex items-center justify-between gap-3">
            <p className="text-xs text-[#85868D] leading-relaxed">
              {demoNotice ? copy.demo.dropInNote : copy.demo.dropInNote}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

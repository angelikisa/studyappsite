import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import TiltParallaxFrame from './TiltParallaxFrame';
import type { Dictionary } from '../../i18n';

export interface SpotlightPhoneLiveProps {
  copy: Dictionary['spotlights']['lockIn']['phone'];
}

export default function SpotlightPhoneLive({ copy }: SpotlightPhoneLiveProps) {
  const [mode, setMode] = useState<'feed' | 'oled'>('feed');
  const [liked, setLiked] = useState(false);
  const [selectedStoryIdx, setSelectedStoryIdx] = useState(0);

  return (
    <div className="w-full flex flex-col items-center">
      {/* Segmented Mode Pill */}
      <div className="inline-flex items-center rounded-full bg-white/[0.05] p-1 border border-white/[0.09] mb-6">
        {(
          [
            { id: 'feed', label: copy.modeFeed },
            { id: 'oled', label: copy.modeOled },
          ] as const
        ).map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              aria-pressed={active}
              className={`relative px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                active ? 'text-[#141517]' : 'text-[#85868D] hover:text-[#F3F2EF]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="lockin-mode-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#F3F2EF]"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3D Tilting + Parallax Large Phone Frame */}
      <TiltParallaxFrame className="w-full max-w-[356px]" maxTilt={6.5} parallaxOffset={24}>
        <div className="rounded-[46px] bg-[#121315] p-3 border border-white/[0.13] shadow-[0_40px_100px_rgba(0,0,0,0.75)]">
          <div
            className={`relative rounded-[36px] overflow-hidden border border-white/[0.07] min-h-[590px] flex flex-col transition-colors duration-300 ${
              mode === 'oled' ? 'bg-[#000000]' : 'bg-[#1B1C1E]'
            }`}
          >
            {/* Status Bar + Dynamic Island */}
            <div className="flex items-center justify-between px-5 pt-3.5 pb-2.5 text-[11px] font-semibold text-[#F3F2EF] tabular-nums select-none">
              <span>22:18</span>
              <div className="h-5 w-22 rounded-full bg-[#060607] border border-white/[0.07]" aria-hidden="true" />
              <div className="flex items-center gap-1 text-[#B4B4B8]" aria-hidden="true">
                <span className="inline-block h-2 w-2 rounded-full bg-[#F3F2EF]/80" />
                <span className="inline-block h-2.5 w-4 rounded-[3px] border border-[#B4B4B8] p-[1px]">
                  <span className="block h-full w-3/4 rounded-[1px] bg-[#F3F2EF]" />
                </span>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {mode === 'feed' ? (
                <motion.div
                  key="feed"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="flex-1 flex flex-col px-4 pb-4 pt-1 gap-3.5"
                >
                  {/* Header */}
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
                        {copy.greeting}
                      </span>
                    </div>
                    <span className="rounded-full bg-[#27282B] border border-[#303135] px-2.5 py-0.5 text-[10px] text-[#85868D]">
                      {copy.noAudio}
                    </span>
                  </div>

                  {/* Timelapsing Now Strip */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#B4B4B8]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#FF3B1F] animate-rec-dot" />
                        {copy.timelapsingNow}
                      </span>
                      <span className="text-[10px] text-[#85868D] tabular-nums">3 live</span>
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                      {copy.stories.map((story, idx) => {
                        const selected = selectedStoryIdx === idx;
                        return (
                          <motion.button
                            key={story.name}
                            type="button"
                            whileTap={{ scale: 0.94 }}
                            onClick={() => setSelectedStoryIdx(idx)}
                            className={`flex flex-col items-center gap-1 rounded-xl p-1.5 transition-colors cursor-pointer ${
                              selected ? 'bg-[#27282B]' : 'hover:bg-[#27282B]/60'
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
                                  {copy.liveLabel}
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] font-medium text-[#F3F2EF] truncate max-w-full">
                              {story.name}
                            </span>
                            <span className="text-[9px] text-[#85868D] tabular-nums">
                              {story.elapsed}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>

                    {copy.stories[selectedStoryIdx] && (
                      <div className="mt-2 flex items-center justify-between rounded-xl bg-[#27282B] border border-[#303135] px-3 py-1.5 text-[11px]">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{ backgroundColor: copy.stories[selectedStoryIdx].color }}
                          />
                          <span className="font-semibold text-[#F3F2EF] truncate">
                            {copy.stories[selectedStoryIdx].name}
                          </span>
                          <span className="text-[#85868D]">·</span>
                          <span className="text-[#B4B4B8] truncate">
                            {copy.stories[selectedStoryIdx].subject}
                          </span>
                        </div>
                        <span className="tabular-nums text-[10px] text-[#85868D] shrink-0">
                          {copy.stories[selectedStoryIdx].elapsed}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Chronological Study Timelapse Post */}
                  <article className="rounded-2xl bg-[#27282B] border border-[#303135] overflow-hidden flex flex-col">
                    <div className="flex items-center justify-between px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="h-7 w-7 rounded-full bg-[#3A3B3F] flex items-center justify-center text-[11px] font-bold text-[#F3F2EF]">
                          {copy.postUser.slice(0, 1)}
                        </div>
                        <div className="leading-tight">
                          <p className="text-xs font-semibold text-[#F3F2EF]">{copy.postUser}</p>
                          <p className="text-[10px] text-[#85868D]">{copy.postUni}</p>
                        </div>
                      </div>
                      <span className="text-[10px] text-[#85868D] tabular-nums">
                        {copy.postTime}
                      </span>
                    </div>

                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#141517]">
                      <img
                        src="/images/study-2010.jpg"
                        alt={copy.postSubject}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />

                      <div className="absolute top-2.5 left-2.5 rounded-full bg-black/65 backdrop-blur-xs border border-white/10 px-2.5 py-1 flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#9085E9]" />
                        <span className="text-[10px] font-semibold text-[#F3F2EF]">
                          {copy.postSubject}
                        </span>
                      </div>

                      <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between">
                        <span
                          className="text-xl leading-none text-[#F3F2EF] tabular-nums drop-shadow"
                          style={{ fontFamily: '"JetBrains Mono", monospace', fontWeight: 600 }}
                        >
                          02:18:04
                        </span>
                        <span className="rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-medium text-[#F3F2EF] tabular-nums">
                          {copy.postDuration}
                        </span>
                      </div>
                    </div>

                    <div className="px-3 py-2.5 flex items-start justify-between gap-2.5">
                      <p className="text-[11px] leading-snug text-[#B4B4B8]">
                        {copy.postCaption}
                      </p>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.85 }}
                        onClick={() => setLiked((v) => !v)}
                        aria-pressed={liked}
                        aria-label={copy.likeAria}
                        className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums cursor-pointer border transition-colors ${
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
                      </motion.button>
                    </div>
                  </article>
                </motion.div>
              ) : (
                <motion.div
                  key="oled"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.25 }}
                  className="flex-1 flex flex-col items-center justify-between px-5 py-6 text-center"
                >
                  <div className="w-full flex items-center justify-between text-[11px] text-[#85868D]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#FF3B1F] animate-rec-dot" />
                      {copy.oledDimBadge}
                    </span>
                    <span className="rounded-full bg-[#141517] border border-[#27282B] px-2.5 py-0.5 text-[10px]">
                      {copy.oledSilent}
                    </span>
                  </div>

                  {/* Subtle OLED Ring Clock */}
                  <div className="relative flex items-center justify-center h-56 w-56 my-4">
                    <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
                      <circle cx="60" cy="60" r="52" fill="none" stroke="#1B1C1E" strokeWidth="2.5" />
                      <motion.circle
                        cx="60"
                        cy="60"
                        r="52"
                        fill="none"
                        stroke="#F3F2EF"
                        strokeOpacity="0.72"
                        strokeWidth="2.5"
                        strokeDasharray="326"
                        initial={{ strokeDashoffset: 326 }}
                        animate={{ strokeDashoffset: 96 }}
                        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="flex flex-col items-center">
                      <span
                        className="text-3xl text-[#F3F2EF] tabular-nums tracking-tight"
                        style={{ fontFamily: '"JetBrains Mono", monospace', fontWeight: 600 }}
                      >
                        {copy.oledElapsed}
                      </span>
                      <span className="mt-2 text-xs text-[#85868D] uppercase tracking-[0.14em]">
                        {copy.oledSubject}
                      </span>
                    </div>
                  </div>

                  <div className="w-full flex flex-col items-center gap-3">
                    <div className="inline-flex items-center gap-2 rounded-full bg-[#121315] border border-[#27282B] px-3.5 py-1.5 text-[11px] text-[#85868D]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#199E70]" />
                      {copy.oledPrivacy}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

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

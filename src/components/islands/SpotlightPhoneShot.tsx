import TiltParallaxFrame from './TiltParallaxFrame';

export interface SpotlightPhoneShotProps {
  src: string;
  alt: string;
  caption?: string;
  statusTime?: string;
  parallaxOffset?: number;
}

export default function SpotlightPhoneShot({
  src,
  alt,
  caption,
  statusTime = '22:15',
  parallaxOffset = 24,
}: SpotlightPhoneShotProps) {
  return (
    <div className="w-full flex flex-col items-center">
      <TiltParallaxFrame
        className="w-full max-w-[300px] sm:max-w-[320px]"
        maxTilt={5}
        parallaxOffset={parallaxOffset}
      >
        <div className="rounded-[44px] bg-[#121315] p-2.5 border border-[#F3F2EF]/[0.12] shadow-[0_32px_80px_rgba(0,0,0,0.68)]">
          <div className="relative rounded-[34px] overflow-hidden bg-[#141517] border border-[#F3F2EF]/[0.06] flex flex-col">
            {/* Slim Non-Overlapping Status Bar + Dynamic Island */}
            <div className="flex items-center justify-between px-5 pt-2.5 pb-1.5 bg-[#141517] text-[10px] font-semibold text-[#F3F2EF]/85 tabular-nums select-none">
              <span>{statusTime}</span>
              <div className="h-4 w-20 rounded-full bg-[#060607] border border-white/[0.06]" aria-hidden="true" />
              <div className="flex items-center gap-1 text-[#B4B4B8]" aria-hidden="true">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#F3F2EF]/80" />
                <span className="inline-block h-2 w-3.5 rounded-[2px] border border-[#B4B4B8] p-[1px]">
                  <span className="block h-full w-3/4 rounded-[1px] bg-[#F3F2EF]" />
                </span>
              </div>
            </div>

            <div className="relative aspect-[780/1688] w-full bg-[#0B0C0D] overflow-hidden">
              <img
                src={src}
                alt={alt}
                width={780}
                height={1688}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </TiltParallaxFrame>

      {caption && (
        <p className="mt-4 text-center text-xs text-[#85868D] max-w-xs">{caption}</p>
      )}
    </div>
  );
}

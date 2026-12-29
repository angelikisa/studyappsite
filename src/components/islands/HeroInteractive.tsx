import BlurText from '../reactbits/BlurText';
import Magnet from '../reactbits/Magnet';

export interface HeroInteractiveProps {
  eyebrow: string;
  headlineLine1: string;
  headlineLine2: string;
  subheadline: string;
  cta: string;
}

export default function HeroInteractive({
  eyebrow,
  headlineLine1,
  headlineLine2,
  subheadline,
  cta,
}: HeroInteractiveProps) {
  const openNotify = () => {
    window.dispatchEvent(new CustomEvent('selaps:open-notify'));
  };

  return (
    <div className="relative z-10 mx-auto max-w-4xl text-center flex flex-col items-center pt-14 pb-10">
      <p className="text-[13px] font-medium text-[#F3F2EF]/68 tabular-nums">
        {eyebrow}
      </p>

      <h1 className="mt-5 text-5xl sm:text-7xl lg:text-[5.25rem] font-semibold leading-[1.01] tracking-[-0.035em] text-[#F3F2EF] [text-wrap:balance] drop-shadow-[0_12px_36px_rgba(0,0,0,0.55)]">
        <BlurText
          text={headlineLine1}
          animateBy="words"
          direction="bottom"
          trigger="load"
          delay={65}
          stepDuration={0.32}
          blur={6}
          distance={14}
          className="justify-center"
        />
        <BlurText
          text={headlineLine2}
          animateBy="words"
          direction="bottom"
          trigger="load"
          delay={75}
          stepDuration={0.34}
          blur={6}
          distance={14}
          className="justify-center text-[#F3F2EF]/90"
        />
      </h1>

      <p className="mt-6 text-base sm:text-xl leading-relaxed text-[#F3F2EF]/76 max-w-xl [text-wrap:balance]">
        {subheadline}
      </p>

      <div className="mt-10 flex items-center justify-center">
        <Magnet padding={56} magnetStrength={5} maxOffset={10}>
          <button
            type="button"
            onClick={openNotify}
            className="selaps-pill-btn inline-flex items-center gap-2 rounded-full px-8 py-4 text-base font-semibold tracking-[-0.01em] cursor-pointer shadow-[0_14px_40px_rgba(0,0,0,0.45)]"
          >
            <span>{cta}</span>
            <span aria-hidden="true" className="text-sm leading-none">
              ↗
            </span>
          </button>
        </Magnet>
      </div>
    </div>
  );
}

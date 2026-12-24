import { useEffect } from 'react';

export interface LanguageSwitcherProps {
  locale: 'en' | 'el';
  size?: 'sm' | 'md';
  ariaLabel?: string;
}

const STORAGE_KEY = 'selaps-locale';

export default function LanguageSwitcher({
  locale,
  size = 'sm',
  ariaLabel = 'Language switcher',
}: LanguageSwitcherProps) {
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        window.localStorage.setItem(STORAGE_KEY, locale);
      }
    } catch {
      // Ignore storage access errors in restricted browsing contexts
    }
  }, [locale]);

  const switchLocale = (target: 'en' | 'el') => {
    try {
      window.localStorage.setItem(STORAGE_KEY, target);
    } catch {
      // Ignore storage access errors
    }

    if (target === locale) return;

    const hash = window.location.hash || '';
    const nextPath = target === 'el' ? `/el/${hash}` : `/${hash}`;
    window.location.assign(nextPath);
  };

  const btnPadding = size === 'md' ? 'px-3 py-1.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex items-center rounded-full bg-[#303135] p-0.5 border border-[#3A3B3F]"
    >
      <button
        type="button"
        onClick={() => switchLocale('en')}
        aria-pressed={locale === 'en'}
        className={`${btnPadding} rounded-full font-semibold tracking-wide transition-colors cursor-pointer ${
          locale === 'en'
            ? 'bg-[#45464B] text-[#F3F2EF]'
            : 'text-[#85868D] hover:text-[#F3F2EF]'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => switchLocale('el')}
        aria-pressed={locale === 'el'}
        className={`${btnPadding} rounded-full font-semibold tracking-wide transition-colors cursor-pointer ${
          locale === 'el'
            ? 'bg-[#45464B] text-[#F3F2EF]'
            : 'text-[#85868D] hover:text-[#F3F2EF]'
        }`}
      >
        EL
      </button>
    </div>
  );
}

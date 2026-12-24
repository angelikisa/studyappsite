import { useEffect } from 'react';
import { motion } from 'framer-motion';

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
      // Ignore storage errors
    }
  }, [locale]);

  const switchLocale = (target: 'en' | 'el') => {
    try {
      window.localStorage.setItem(STORAGE_KEY, target);
    } catch {
      // Ignore storage errors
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
      className="inline-flex items-center rounded-full bg-white/[0.06] backdrop-blur-md p-0.5 border border-white/[0.11]"
    >
      {(['en', 'el'] as const).map((code) => {
        const active = locale === code;
        return (
          <motion.button
            key={code}
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => switchLocale(code)}
            aria-pressed={active}
            className={`${btnPadding} rounded-full font-semibold uppercase tracking-wide transition-colors cursor-pointer ${
              active
                ? 'bg-[#F3F2EF] text-[#141517]'
                : 'text-[#B4B4B8] hover:text-[#F3F2EF]'
            }`}
          >
            {code.toUpperCase()}
          </motion.button>
        );
      })}
    </div>
  );
}

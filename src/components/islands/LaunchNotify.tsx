import { useEffect, useRef, useState, type SyntheticEvent } from 'react';
import type { Dictionary, Locale } from '../../i18n';

export interface LaunchNotifyProps {
  locale: Locale;
  copy: Dictionary['hero']['notify'];
}

const STORAGE_EMAIL_KEY = 'selaps-waitlist-email';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LaunchNotify({ locale, copy }: LaunchNotifyProps) {
  const [email, setEmail] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalEmail, setModalEmail] = useState('');
  const [modalError, setModalError] = useState<string | null>(null);

  const modalInputRef = useRef<HTMLInputElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_EMAIL_KEY);
      if (saved && EMAIL_REGEX.test(saved)) {
        setSubmittedEmail(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    const handleOpen = () => {
      lastFocusedRef.current = document.activeElement as HTMLElement | null;
      setModalError(null);
      setModalOpen(true);
    };

    window.addEventListener('selaps:open-notify', handleOpen);
    return () => window.removeEventListener('selaps:open-notify', handleOpen);
  }, []);

  useEffect(() => {
    if (!modalOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      modalInputRef.current?.focus();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      lastFocusedRef.current?.focus?.();
    };
  }, [modalOpen]);

  const submitAddress = async (rawValue: string, source: 'inline' | 'modal') => {
    const cleaned = rawValue.trim().toLowerCase();
    const setErr = source === 'modal' ? setModalError : setError;

    if (!EMAIL_REGEX.test(cleaned)) {
      setErr(copy.invalidEmail);
      return;
    }

    setErr(null);
    setSubmitting(true);

    const endpoint = import.meta.env.PUBLIC_WAITLIST_ENDPOINT as string | undefined;

    if (endpoint && endpoint.trim().length > 0) {
      try {
        await fetch(endpoint.trim(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: cleaned,
            locale,
            source,
            submittedAt: new Date().toISOString(),
          }),
        });
      } catch {
        // Keep static client-side confirmation smooth even if webhook is unreachable
      }
    }

    try {
      window.localStorage.setItem(STORAGE_EMAIL_KEY, cleaned);
    } catch {
      // Ignore storage errors
    }

    setSubmittedEmail(cleaned);
    setEmail('');
    setModalEmail('');
    setSubmitting(false);
  };

  const handleInlineSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    void submitAddress(email, 'inline');
  };

  const handleModalSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    void submitAddress(modalEmail, 'modal');
  };

  const resetSubmission = () => {
    setSubmittedEmail(null);
    setError(null);
    setModalError(null);
    try {
      window.localStorage.removeItem(STORAGE_EMAIL_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const formatSuccessBody = (addr: string) => copy.successBody.replace('{email}', addr);

  return (
    <>
      {/* Inline Hero Waitlist Bar */}
      <div className="w-full max-w-md" id="launch-notify">
        {submittedEmail ? (
          <div
            role="status"
            aria-live="polite"
            className="rounded-2xl bg-[#27282B] border border-[#3A3B3F] px-4 py-3.5 flex flex-col gap-1.5"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#199E70]/20 text-[#199E70]"
                  aria-hidden="true"
                >
                  <svg className="h-3 w-3" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M3.5 8.5L6.5 11.5L12.5 4.5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <p className="text-sm font-semibold text-[#F3F2EF]">{copy.successTitle}</p>
              </div>
              <button
                type="button"
                onClick={resetSubmission}
                className="text-xs font-medium text-[#85868D] hover:text-[#F3F2EF] underline underline-offset-4 cursor-pointer"
              >
                {copy.changeEmail}
              </button>
            </div>
            <p className="text-xs leading-relaxed text-[#B4B4B8]">
              {formatSuccessBody(submittedEmail)}
            </p>
          </div>
        ) : (
          <form onSubmit={handleInlineSubmit} noValidate className="flex flex-col gap-2">
            <div className="flex flex-col sm:flex-row gap-2 p-1.5 rounded-2xl sm:rounded-full bg-[#27282B] border border-[#3A3B3F] focus-within:border-[#85868D] transition-colors">
              <label htmlFor="selaps-inline-email" className="sr-only">
                {copy.placeholder}
              </label>
              <input
                id="selaps-inline-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={copy.placeholder}
                className="flex-1 bg-transparent px-3.5 py-2 text-sm text-[#F3F2EF] placeholder:text-[#85868D] focus:outline-none min-w-0"
                aria-invalid={Boolean(error)}
              />
              <button
                type="submit"
                disabled={submitting}
                className="selaps-pill-btn rounded-xl sm:rounded-full px-5 py-2.5 text-sm font-semibold whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                {submitting ? copy.submitting : copy.button}
              </button>
            </div>
            {error ? (
              <p role="alert" className="text-xs text-[#FF3B1F] pl-3">
                {error}
              </p>
            ) : (
              <p className="text-xs text-[#85868D] pl-3">{copy.helper}</p>
            )}
          </form>
        )}
      </div>

      {/* Accessible Modal triggered by Navbar CTA / Store Coming Soon buttons */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="selaps-notify-modal-title"
            className="relative w-full max-w-md rounded-3xl bg-[#2A2B2E] border border-[#3A3B3F] p-6 sm:p-7 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label={copy.closeLabel}
              className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#303135] text-[#B4B4B8] hover:text-[#F3F2EF] hover:bg-[#3A3B3F] transition-colors cursor-pointer"
            >
              <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M4 4L12 12M12 4L4 12"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B1C1E] border border-[#303135]">
              <svg className="h-6 w-6" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                <path
                  d="M46 15H23.5C18.8 15 16.5 20.6 19.9 23.8L44.1 40.2C47.5 43.4 45.2 49 40.5 49H18"
                  stroke="#FF3B1F"
                  strokeWidth="7.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="44.5" cy="24.5" r="2.8" fill="#FF3B1F" opacity="0.45" />
                <circle cx="19.5" cy="39.5" r="2.8" fill="#FF3B1F" opacity="0.45" />
              </svg>
            </div>

            <h2
              id="selaps-notify-modal-title"
              className="text-xl font-bold tracking-tight text-[#F3F2EF] pr-6"
            >
              {copy.modalTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#B4B4B8]">
              {copy.modalSubtitle}
            </p>

            <div className="mt-5">
              {submittedEmail ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="rounded-2xl bg-[#1B1C1E] border border-[#303135] p-4 flex flex-col gap-2"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#199E70]/20 text-[#199E70]"
                      aria-hidden="true"
                    >
                      <svg className="h-3 w-3" viewBox="0 0 16 16" fill="none">
                        <path
                          d="M3.5 8.5L6.5 11.5L12.5 4.5"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    <p className="text-sm font-semibold text-[#F3F2EF]">{copy.successTitle}</p>
                  </div>
                  <p className="text-xs leading-relaxed text-[#B4B4B8]">
                    {formatSuccessBody(submittedEmail)}
                  </p>
                  <div className="pt-1 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={resetSubmission}
                      className="text-xs text-[#85868D] hover:text-[#F3F2EF] underline underline-offset-4 cursor-pointer"
                    >
                      {copy.changeEmail}
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalOpen(false)}
                      className="selaps-pill-btn rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      OK
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleModalSubmit} noValidate className="flex flex-col gap-3">
                  <label htmlFor="selaps-modal-email" className="sr-only">
                    {copy.placeholder}
                  </label>
                  <input
                    ref={modalInputRef}
                    id="selaps-modal-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={modalEmail}
                    onChange={(e) => {
                      setModalEmail(e.target.value);
                      if (modalError) setModalError(null);
                    }}
                    placeholder={copy.placeholder}
                    className="w-full rounded-2xl bg-[#1B1C1E] border border-[#3A3B3F] px-4 py-3 text-sm text-[#F3F2EF] placeholder:text-[#85868D] focus:border-[#F3F2EF] focus:outline-none"
                    aria-invalid={Boolean(modalError)}
                  />
                  {modalError && (
                    <p role="alert" className="text-xs text-[#FF3B1F] -mt-1 pl-1">
                      {modalError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="selaps-pill-btn w-full rounded-full py-3 text-sm font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? copy.submitting : copy.button}
                  </button>
                  <p className="text-center text-xs text-[#85868D]">{copy.helper}</p>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

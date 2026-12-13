'use client';
import { useCallback, useEffect, useState } from 'react';
import { LOCALES, type Locale } from '@/forms/types';
import { isLocale, LOCALE_LABEL } from '@/lib/i18n';

const KEY = 'bsb-lang';

/** ?lang= in the URL wins, then the dancer's last choice; otherwise Romanian */
export function useLocale(): [Locale, (l: Locale) => void] {
  const [locale, setLocaleState] = useState<Locale>('ro');

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    const stored = localStorage.getItem(KEY);
    const pick = [fromUrl, stored].find(isLocale);
    if (pick) setLocaleState(pick);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    try {
      localStorage.setItem(KEY, l);
    } catch {}
    const url = new URL(window.location.href);
    url.searchParams.set('lang', l);
    window.history.replaceState(null, '', url);
  }, []);

  return [locale, setLocale];
}

export function LanguageSwitch({ locale, onChange }: { locale: Locale; onChange: (l: Locale) => void }) {
  return (
    <nav aria-label="Language" className="flex items-center gap-1 font-nav text-[0.7rem] tracking-[0.25em]">
      {LOCALES.map((l, i) => (
        <span key={l} className="flex items-center gap-1">
          {i > 0 && <span className="text-white/15">/</span>}
          <button
            type="button"
            onClick={() => onChange(l)}
            aria-current={l === locale ? 'true' : undefined}
            className={`px-1.5 py-2 transition-colors ${l === locale ? 'text-gold' : 'text-white/35 hover:text-white/80'}`}
          >
            {LOCALE_LABEL[l]}
          </button>
        </span>
      ))}
    </nav>
  );
}

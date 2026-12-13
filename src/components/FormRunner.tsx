'use client';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getForm } from '@/forms';
import type { Locale, Values } from '@/forms/types';
import { fill, t } from '@/lib/i18n';
import { SITE } from '@/lib/site';
import { checkStep, formatPhone, normalizePhone } from '@/lib/validate';
import { FieldInput } from './Fields';
import { LanguageSwitch, useLocale } from './LanguageSwitch';
import { Blossom, Diamond, Flower, ORNAMENTS, Star } from './Ornaments';
import { ThreadProgress } from './ThreadProgress';

type Stage = 'intro' | 'step' | 'sending' | 'error' | 'done';

interface Draft {
  values: Values;
  step: number;
  requestId: string;
  startedAt: number;
  /** a submission was attempted and did not get confirmed: retry on next visit */
  pending?: boolean;
}

const EASE = [0.16, 1, 0.3, 1] as const;

function newDraft(): Draft {
  return { values: {}, step: 0, requestId: crypto.randomUUID(), startedAt: Date.now() };
}

export function FormRunner({ slug }: { slug: string }) {
  const form = getForm(slug)!;
  const steps = form.steps;
  const storageKey = `bsb-form:${slug}`;
  const [locale, setLocale] = useLocale();
  const reduced = useReducedMotion();

  const [stage, setStage] = useState<Stage>('intro');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [resumed, setResumed] = useState(false);
  const [submitted, setSubmitted] = useState<{ firstName: string; phone: string } | null>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const contentTop = useRef<HTMLDivElement>(null);

  /* ── draft persistence: nothing is lost if the tab closes or the network drops ── */
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (!saved) return;
      const d = JSON.parse(saved) as Draft;
      if (!d.requestId) return;
      setDraft(d);
      if (d.pending) {
        setStage('sending');
        void submit(d);
      } else if (Object.keys(d.values).length) {
        setResumed(true);
      }
    } catch {
      localStorage.removeItem(storageKey);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  const persist = useCallback(
    (d: Draft | null) => {
      setDraft(d);
      try {
        if (d) localStorage.setItem(storageKey, JSON.stringify(d));
        else localStorage.removeItem(storageKey);
      } catch {
        /* private mode: keep going without persistence */
      }
    },
    [storageKey],
  );

  const scrollUp = () => contentTop.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });

  const d = draft ?? null;
  const stepIdx = d?.step ?? 0;
  const step = steps[Math.min(stepIdx, steps.length - 1)];

  function start() {
    const next = d && Object.keys(d.values).length ? d : newDraft();
    persist({ ...next, startedAt: next.startedAt || Date.now() });
    setStage('step');
    setResumed(false);
  }

  function startOver() {
    persist(null);
    setErrors({});
    setResumed(false);
    setStage('intro');
  }

  function setValue(key: string, v: Values[string]) {
    if (!d) return;
    persist({ ...d, values: { ...d.values, [key]: v } });
    if (errors[key]) setErrors(({ [key]: _, ...rest }) => rest);
  }

  function goTo(i: number) {
    if (!d) return;
    setErrors({});
    persist({ ...d, step: i });
    scrollUp();
  }

  async function submit(current: Draft) {
    const pendingDraft = { ...current, pending: true };
    persist(pendingDraft);
    setStage('sending');
    try {
      const res = await fetch(`/api/forms/${slug}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          values: current.values,
          locale,
          requestId: current.requestId,
          website: honeypot.current?.value ?? '',
          elapsedMs: Date.now() - current.startedAt,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; errors?: Record<string, string> };
      if (res.ok && data.ok) {
        const phone = typeof current.values.phone === 'string' ? normalizePhone(current.values.phone) : null;
        setSubmitted({
          firstName: String(current.values.firstName ?? '').trim(),
          phone: phone ? formatPhone(phone) : '',
        });
        persist(null);
        setStage('done');
        scrollUp();
        return;
      }
      if (res.status === 422 && data.errors) {
        // the server disagreed with the browser: send the dancer to the first faulty step
        const first = steps.findIndex((s) => s.fields.some((f) => data.errors![f.key]));
        persist({ ...current, pending: false, step: Math.max(0, first) });
        setErrors(data.errors);
        setStage('step');
        return;
      }
      throw new Error(`HTTP ${res.status}`);
    } catch {
      setStage('error');
    }
  }

  function onNext(e: React.FormEvent) {
    e.preventDefault();
    if (!d) return;
    const errs = checkStep(step, d.values, locale);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`f-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    if (stepIdx < steps.length - 1) goTo(stepIdx + 1);
    else void submit(d);
  }

  const threadCurrent = stage === 'intro' ? -1 : stage === 'done' ? steps.length : stepIdx;
  const accent = stage === 'done' ? '#c9a227' : step.accent;

  return (
    <div className="relative min-h-dvh lg:grid lg:grid-cols-[minmax(340px,36%)_1fr]">
      {/* ── left rail (desktop): logo + the thread ─────────────── */}
      <aside className="relative hidden lg:flex lg:sticky lg:top-0 lg:h-dvh flex-col items-center justify-between border-r border-white/[0.06] px-10 py-10 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 rail-glow" style={{ ['--accent' as string]: accent }} />
        <a href={SITE.website || undefined} className="relative block w-28" aria-label="Basarab's Dance">
          <img src="/logo-mark.png" alt="Basarab's Dance" className="w-full" />
        </a>
        <div className="relative flex-1 flex items-center py-8">
          <ThreadProgress steps={steps} current={threadCurrent} orientation="vertical" locale={locale} onJump={stage === 'step' ? goTo : undefined} />
        </div>
        <p className="relative font-nav text-[0.65rem] tracking-[0.4em] uppercase text-white/25">Basarab&apos;s Dance</p>
      </aside>

      {/* ── main column ──────────────────────────────────────── */}
      <main className="relative flex min-h-dvh flex-col">
        <header className="flex items-center justify-between px-6 sm:px-10 pt-6 lg:pt-10">
          <img src="/logo-mark.png" alt="Basarab's Dance" className="h-14 w-auto lg:invisible" />
          <LanguageSwitch locale={locale} onChange={setLocale} />
        </header>

        {/* mobile thread */}
        {stage !== 'intro' && (
          <div className="px-5 pt-4 lg:hidden">
            <ThreadProgress steps={steps} current={threadCurrent} orientation="horizontal" locale={locale} onJump={stage === 'step' ? goTo : undefined} />
          </div>
        )}

        <div ref={contentTop} className="scroll-mt-4" />
        <div className="relative flex flex-1 items-center px-6 sm:px-10 lg:px-20 py-10 lg:py-16">
          <div className="w-full max-w-2xl">
            <AnimatePresence mode="wait" initial={false}>
              {stage === 'intro' && (
                <motion.section
                  key="intro"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.7, ease: EASE }}
                >
                  <p className="mb-8 flex items-center gap-3 font-nav text-xs uppercase tracking-[0.4em] text-crimson">
                    <Star className="h-5 w-5" />
                    {form.intro.eyebrow[locale]}
                  </p>
                  <h1 className="font-display font-light leading-[0.92] text-white" style={{ fontSize: 'clamp(3.6rem, 11vw, 8.5rem)' }}>
                    {form.intro.title[locale]}{' '}
                    <span className="italic text-gold">{form.intro.titleAccent[locale]}</span>
                  </h1>
                  {form.intro.details && (
                    <p className="mt-8 flex items-center gap-3 font-nav text-sm uppercase tracking-[0.22em] text-gold-light">
                      <Diamond size={6} />
                      {form.intro.details[locale]}
                    </p>
                  )}
                  <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/55">{form.intro.text[locale]}</p>

                  <IntroOrnaments />

                  <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-5">
                    <PrimaryButton onClick={start} accent="#c9a227">
                      {resumed ? t('resume', locale) : form.intro.cta[locale]}
                    </PrimaryButton>
                    {resumed && (
                      <button type="button" onClick={startOver} className="font-nav text-xs uppercase tracking-[0.3em] text-white/40 hover:text-white">
                        {t('startOver', locale)}
                      </button>
                    )}
                  </div>
                  <p className="mt-6 text-sm text-white/30">{resumed ? t('resumed', locale) : form.intro.note[locale]}</p>
                </motion.section>
              )}

              {(stage === 'step' || stage === 'sending') && d && (
                <motion.form
                  key={`step-${stepIdx}`}
                  noValidate
                  onSubmit={onNext}
                  initial={{ opacity: 0, x: reduced ? 0 : 28 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: reduced ? 0 : -28 }}
                  transition={{ duration: 0.55, ease: EASE }}
                >
                  <StepHeading
                    index={stepIdx}
                    total={steps.length}
                    accent={step.accent}
                    ornament={step.ornament}
                    title={step.title[locale]}
                    label={t('step', locale)}
                  />
                  {step.lead && <p className="-mt-4 mb-10 max-w-lg text-white/45 leading-relaxed">{step.lead[locale]}</p>}

                  <div className="flex flex-col gap-11">
                    {step.fields.map((f, i) => (
                      <FieldInput
                        key={f.key}
                        field={f}
                        value={d.values[f.key]}
                        error={errors[f.key]}
                        locale={locale}
                        accent={step.accent}
                        autoFocus={i === 0 && f.type !== 'chips' && f.type !== 'yesno' && typeof window !== 'undefined' && window.innerWidth >= 1024}
                        onChange={(v) => setValue(f.key, v)}
                      />
                    ))}
                  </div>

                  {/* honeypot: invisible to people, irresistible to bots */}
                  <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                    <label>
                      Website
                      <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" />
                    </label>
                  </div>

                  <div className="mt-14 flex items-center justify-between gap-6">
                    {stepIdx > 0 ? (
                      <button
                        type="button"
                        onClick={() => goTo(stepIdx - 1)}
                        disabled={stage === 'sending'}
                        className="font-nav text-xs uppercase tracking-[0.3em] text-white/40 transition-colors hover:text-white disabled:opacity-30"
                      >
                        ← {t('back', locale)}
                      </button>
                    ) : (
                      <span />
                    )}
                    <PrimaryButton type="submit" accent={step.accent} busy={stage === 'sending'}>
                      {stage === 'sending'
                        ? t('sending', locale)
                        : stepIdx === steps.length - 1
                          ? t('submit', locale)
                          : t('next', locale)}
                    </PrimaryButton>
                  </div>
                </motion.form>
              )}

              {stage === 'error' && d && (
                <motion.section key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <p className="mb-6 flex items-center gap-3 font-nav text-xs uppercase tracking-[0.4em] text-crimson-light">
                    <Diamond size={7} color="#e84555" />
                    {t('errorTitle', locale)}
                  </p>
                  <p className="max-w-lg font-display text-3xl font-light leading-snug text-white/85">{t('errorText', locale)}</p>
                  <div className="mt-10 flex flex-wrap items-center gap-6">
                    <PrimaryButton onClick={() => void submit(d)} accent="#d42b3a">
                      {t('retry', locale)}
                    </PrimaryButton>
                    {SITE.instagram && (
                      <a href={`https://instagram.com/${SITE.instagram}`} target="_blank" rel="noopener" className="text-white/45 underline underline-offset-4 hover:text-white">
                        @{SITE.instagram}
                      </a>
                    )}
                  </div>
                </motion.section>
              )}

              {stage === 'done' && submitted && (
                <motion.section
                  key="done"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, ease: EASE, delay: 0.3 }}
                >
                  <Knot />
                  <h1 className="mt-10 font-display font-light leading-[0.95] text-white" style={{ fontSize: 'clamp(3rem, 8vw, 6rem)' }}>
                    {(() => {
                      const [head, tail = ''] = form.success.title[locale].split('{firstName}');
                      return (
                        <>
                          {head}
                          <span className="italic text-gold">{submitted.firstName}</span>
                          {tail}
                        </>
                      );
                    })()}
                  </h1>
                  <p className="mt-8 max-w-lg text-lg leading-relaxed text-white/55">
                    {fill(form.success.text[locale], { phone: submitted.phone })}
                  </p>
                  <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4">
                    {SITE.instagram && (
                      <a
                        href={`https://instagram.com/${SITE.instagram}`}
                        target="_blank"
                        rel="noopener"
                        className="group flex items-center gap-3 font-nav text-xs uppercase tracking-[0.3em] text-white/60 hover:text-white"
                      >
                        <Diamond size={6} color="#c06080" className="transition-transform group-hover:rotate-[135deg]" />
                        {t('followUs', locale)} · @{SITE.instagram}
                      </a>
                    )}
                    <button type="button" onClick={startOver} className="font-nav text-xs uppercase tracking-[0.3em] text-white/30 hover:text-white">
                      {t('newEntry', locale)}
                    </button>
                  </div>
                </motion.section>
              )}
            </AnimatePresence>
          </div>
        </div>

        <footer className="flex items-center justify-between px-6 sm:px-10 lg:px-20 pb-6 text-xs text-white/25">
          <span>© {new Date().getFullYear()} Basarab&apos;s Dance</span>
          <a href={`/confidentialitate?lang=${locale}`} className="hover:text-white/60">
            {t('privacy', locale)}
          </a>
        </footer>
      </main>
    </div>
  );
}

/* ── pieces ─────────────────────────────────────────────────── */

function PrimaryButton({
  children,
  onClick,
  type = 'button',
  accent,
  busy,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  accent: string;
  busy?: boolean;
}) {
  // gold/yellow fills need dark ink, red/blue keep white
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(accent.slice(i, i + 2), 16));
  const lightFill = 0.299 * r + 0.587 * g + 0.114 * b > 150;
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={busy}
      className={`group relative inline-flex items-center gap-4 overflow-hidden border px-8 py-4 font-nav text-sm uppercase tracking-[0.25em] text-white transition-colors duration-500 disabled:cursor-wait ${lightFill ? 'hover:text-[#060606] disabled:text-[#060606]' : ''}`}
      style={{ borderColor: `${accent}99` }}
    >
      <span
        aria-hidden
        className="absolute inset-0 origin-left scale-x-0 transition-transform duration-500 ease-out group-hover:scale-x-100 group-disabled:scale-x-100"
        style={{ backgroundColor: accent }}
      />
      <span className="relative">{children}</span>
      {busy ? (
        <Flower className="relative h-5 w-5 animate-spin [animation-duration:1.4s]" />
      ) : (
        <Diamond size={7} color="currentColor" className="relative transition-transform duration-500 group-hover:rotate-[135deg]" />
      )}
    </button>
  );
}

function StepHeading({
  index,
  total,
  accent,
  ornament,
  title,
  label,
}: {
  index: number;
  total: number;
  accent: string;
  ornament: keyof typeof ORNAMENTS;
  title: string;
  label: string;
}) {
  const Icon = ORNAMENTS[ornament];
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    <div className="mb-12">
      <p className="mb-5 flex items-center gap-3 font-nav text-[0.7rem] uppercase tracking-[0.4em]" style={{ color: accent }}>
        <Diamond size={6} color={accent} />
        {label} {pad(index + 1)}
        <span className="text-white/25">/ {pad(total)}</span>
      </p>
      <div className="flex items-end justify-between gap-6">
        <h2 className="font-display font-light leading-none text-white" style={{ fontSize: 'clamp(2.6rem, 7vw, 4.75rem)' }}>
          {title}
        </h2>
        <Icon className="h-16 w-16 shrink-0 opacity-90 lg:hidden" />
      </div>
    </div>
  );
}

/** small ornament procession on the intro screen, like the logo's rim */
function IntroOrnaments() {
  const reduced = useReducedMotion();
  const items = (['rooster', 'vine', 'wheat', 'flower', 'blossom'] as const).map((name) => ({ name, Icon: ORNAMENTS[name] }));
  return (
    <div className="mt-12 flex items-end gap-5 sm:gap-7" aria-hidden>
      {items.map(({ name, Icon }, i) => (
        <motion.span
          key={name}
          initial={{ opacity: 0, y: reduced ? 0 : 14, rotate: reduced ? 0 : -12 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ delay: 0.35 + i * 0.09, type: 'spring', stiffness: 160, damping: 14 }}
        >
          <Icon className="h-9 w-9 sm:h-11 sm:w-11" />
        </motion.span>
      ))}
      <span className="mb-4 h-px flex-1 stitch-line" />
    </div>
  );
}

/** the final knot: the thread closes around the red blossom */
function Knot() {
  const reduced = useReducedMotion();
  return (
    <div className="relative h-28 w-28">
      <svg viewBox="0 0 112 112" className="absolute inset-0 h-full w-full" aria-hidden>
        <motion.circle
          cx="56"
          cy="56"
          r="52"
          fill="none"
          stroke="#c9a227"
          strokeWidth="1.5"
          strokeDasharray="7 5"
          initial={{ pathLength: reduced ? 1 : 0, rotate: -90 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, ease: EASE, delay: 0.5 }}
          style={{ transformOrigin: 'center' }}
        />
      </svg>
      <motion.div
        className="absolute inset-5"
        initial={{ scale: reduced ? 1 : 0.3, rotate: reduced ? 0 : -40, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 140, damping: 12, delay: 0.9 }}
      >
        <Blossom className="h-full w-full drop-shadow-[0_0_24px_rgba(224,27,53,0.45)]" />
      </motion.div>
    </div>
  );
}

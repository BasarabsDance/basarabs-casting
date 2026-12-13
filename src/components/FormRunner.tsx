'use client';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useRef } from 'react';
import { getForm } from '@/forms';
import { fill, t } from '@/lib/i18n';
import { SITE } from '@/lib/site';
import { FieldInput } from './Fields';
import { IntroOrnaments, Knot, PrimaryButton, StepHeading } from './FormPieces';
import { LanguageSwitch, useLocale } from './LanguageSwitch';
import { Diamond, Star } from './Ornaments';
import { ThreadProgress } from './ThreadProgress';
import { useFormFlow } from './useFormFlow';

const EASE = [0.16, 1, 0.3, 1] as const;
const DESKTOP_PX = 1024;

/** splits a template at its first {placeholder}, so that value can be styled */
function splitFirstPlaceholder(template: string, vars: Record<string, string>) {
  const m = template.match(/\{(\w+)\}/);
  if (!m || m.index === undefined) return { head: fill(template, vars), value: '', tail: '' };
  return {
    head: fill(template.slice(0, m.index), vars),
    value: vars[m[1]] ?? '',
    tail: fill(template.slice(m.index + m[0].length), vars),
  };
}

export function FormRunner({ slug }: { slug: string }) {
  // the pages only render slugs from the registry
  const form = getForm(slug)!;
  const steps = form.steps;
  const [locale, setLocale] = useLocale();
  const reduced = useReducedMotion();
  const flow = useFormFlow(form, locale);
  const { stage, draft, step, stepIdx, submitted } = flow;
  const contentTop = useRef<HTMLDivElement>(null);
  const navigated = useRef(false);

  const isDesktop = () => typeof window !== 'undefined' && window.innerWidth >= DESKTOP_PX;
  const scrollUp = () => contentTop.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  const privacyHref = `/confidentialitate/${form.slug}?lang=${locale}`;
  const instagramUrl = SITE.instagram ? `https://instagram.com/${SITE.instagram}` : null;

  function goTo(i: number) {
    navigated.current = true;
    flow.goTo(i);
    scrollUp();
  }

  function onNext(e: React.FormEvent) {
    e.preventDefault();
    const before = stepIdx;
    const invalid = flow.next();
    if (invalid) document.getElementById(`f-${invalid}`)?.focus();
    else if (before < steps.length - 1) {
      navigated.current = true;
      scrollUp();
    }
  }

  const threadCurrent = stage === 'intro' ? -1 : stage === 'done' ? steps.length : stepIdx;
  const accent = stage === 'done' ? '#c9a227' : step.accent;
  const jump = stage === 'step' ? goTo : undefined;

  return (
    <div className="relative min-h-dvh lg:grid lg:grid-cols-[minmax(340px,36%)_1fr]">
      {/* ── left rail (desktop): logo + the thread ─────────────── */}
      <aside className="relative hidden flex-col items-center justify-between overflow-hidden border-r border-white/[0.06] px-10 py-10 lg:sticky lg:top-0 lg:flex lg:h-dvh">
        <div className="rail-glow pointer-events-none absolute inset-0" style={{ ['--accent' as string]: accent }} />
        <img src="/logo-mark.png" alt="Basarab's Dance" className="relative w-28" />
        <div className="relative flex flex-1 items-center py-8">
          <ThreadProgress steps={steps} current={threadCurrent} orientation="vertical" locale={locale} onJump={jump} />
        </div>
        <p className="relative font-nav text-[0.65rem] uppercase tracking-[0.4em] text-white/25">Basarab&apos;s Dance</p>
      </aside>

      {/* ── main column ──────────────────────────────────────── */}
      <main className="relative flex min-h-dvh flex-col">
        <header className="flex items-center justify-between px-6 pt-6 sm:px-10 lg:pt-10">
          <img src="/logo-mark.png" alt="" className="h-14 w-auto lg:invisible" />
          <LanguageSwitch locale={locale} onChange={setLocale} />
        </header>

        {stage !== 'intro' && (
          <div className="px-5 pt-4 lg:hidden">
            <ThreadProgress steps={steps} current={threadCurrent} orientation="horizontal" locale={locale} onJump={jump} />
          </div>
        )}

        <div ref={contentTop} className="scroll-mt-4" />
        <div className="relative flex flex-1 items-center px-6 py-10 sm:px-10 lg:px-20 lg:py-16">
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
                    {form.intro.title[locale]} <span className="italic text-gold">{form.intro.titleAccent[locale]}</span>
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
                    <PrimaryButton onClick={flow.start} accent="#c9a227">
                      {flow.resumed ? t('resume', locale) : form.intro.cta[locale]}
                    </PrimaryButton>
                    {flow.resumed && (
                      <button
                        type="button"
                        onClick={flow.startOver}
                        className="font-nav text-xs uppercase tracking-[0.3em] text-white/40 hover:text-white"
                      >
                        {t('startOver', locale)}
                      </button>
                    )}
                  </div>
                  <p className="mt-6 text-sm text-white/30">{flow.resumed ? t('resumed', locale) : form.intro.note[locale]}</p>
                </motion.section>
              )}

              {(stage === 'step' || stage === 'sending') && draft && (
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
                    focusOnMount={navigated.current && !isDesktop()}
                  />
                  {step.lead && <p className="-mt-4 mb-10 max-w-lg leading-relaxed text-white/45">{step.lead[locale]}</p>}

                  {/* disabled while sending: nothing typed now could be lost if the server sends us back */}
                  <fieldset disabled={stage === 'sending'} className="flex flex-col gap-11">
                    {step.fields.map((f, i) => (
                      <FieldInput
                        key={f.key}
                        field={f}
                        value={draft.values[f.key]}
                        error={flow.errorFor(f)}
                        locale={locale}
                        accent={step.accent}
                        privacyHref={privacyHref}
                        autoFocus={i === 0 && f.type !== 'chips' && f.type !== 'yesno' && isDesktop()}
                        onChange={(v) => flow.setValue(f.key, v)}
                      />
                    ))}
                  </fieldset>

                  {/* honeypot: invisible to people, irresistible to bots */}
                  <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                    <label>
                      Website
                      <input ref={flow.honeypotRef} type="text" name="website" tabIndex={-1} autoComplete="off" />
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

              {stage === 'error' && (
                <motion.section key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <p className="mb-6 flex items-center gap-3 font-nav text-xs uppercase tracking-[0.4em] text-crimson-light">
                    <Diamond size={7} color="#e84555" />
                    {t(flow.errorKind === 'busy' ? 'busyTitle' : 'errorTitle', locale)}
                  </p>
                  <p className="max-w-lg font-display text-3xl font-light leading-snug text-white/85">
                    {t(flow.errorKind === 'busy' ? 'busyText' : flow.errorKind === 'fatal' ? 'fatalText' : 'errorText', locale)}
                  </p>
                  {flow.errorKind === 'network' && <p className="mt-4 text-sm text-white/35">{t('retrying', locale)}</p>}
                  <div className="mt-10 flex flex-wrap items-center gap-6">
                    {flow.errorKind === 'fatal' ? (
                      <PrimaryButton onClick={() => goTo(steps.length - 1)} accent="#d42b3a">
                        {t('editAnswers', locale)}
                      </PrimaryButton>
                    ) : (
                      <PrimaryButton onClick={flow.retry} accent="#d42b3a">
                        {t('retry', locale)}
                      </PrimaryButton>
                    )}
                    {instagramUrl && (
                      <a href={instagramUrl} target="_blank" rel="noopener" className="text-white/45 underline underline-offset-4 hover:text-white">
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
                      const { head, value, tail } = splitFirstPlaceholder(form.success.title[locale], submitted.vars);
                      return (
                        <>
                          {head}
                          <span className="italic text-gold">{value}</span>
                          {tail}
                        </>
                      );
                    })()}
                  </h1>
                  <p className="mt-8 max-w-lg text-lg leading-relaxed text-white/55">
                    {fill(
                      (!submitted.smsPossible && form.success.textNoSms ? form.success.textNoSms : form.success.text)[locale],
                      submitted.vars,
                    )}
                  </p>
                  <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4">
                    {instagramUrl && (
                      <a
                        href={instagramUrl}
                        target="_blank"
                        rel="noopener"
                        className="group flex items-center gap-3 font-nav text-xs uppercase tracking-[0.3em] text-white/60 hover:text-white"
                      >
                        <Diamond size={6} color="#c06080" className="transition-transform group-hover:rotate-[135deg]" />
                        {t('followUs', locale)} · @{SITE.instagram}
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={flow.startOver}
                      className="font-nav text-xs uppercase tracking-[0.3em] text-white/30 hover:text-white"
                    >
                      {t('newEntry', locale)}
                    </button>
                  </div>
                </motion.section>
              )}
            </AnimatePresence>
          </div>
        </div>

        <footer className="flex items-center justify-between px-6 pb-6 text-xs text-white/25 sm:px-10 lg:px-20">
          <span>© {new Date().getFullYear()} Basarab&apos;s Dance</span>
          <a href={privacyHref} className="hover:text-white/60">
            {t('privacy', locale)}
          </a>
        </footer>
      </main>
    </div>
  );
}

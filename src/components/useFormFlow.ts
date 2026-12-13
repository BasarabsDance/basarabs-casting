'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Field, FormConfig, Locale, Values } from '@/forms/types';
import { safeStorage, uuid } from '@/lib/storage';
import { checkField, checkForm, checkStep, formatPhone, phoneFieldKey, SMS_COUNTRY_PREFIX, templateVars } from '@/lib/validate';

export type Stage = 'intro' | 'step' | 'sending' | 'error' | 'done';
/** network: retried automatically · busy: rate limited, retry later · fatal: our side, retry won't help */
export type ErrorKind = 'network' | 'busy' | 'fatal';

interface Draft {
  values: Values;
  step: number;
  requestId: string;
  startedAt: number;
  /** language at the moment of sending: a later automatic resend must keep it */
  locale?: Locale;
  /** sent but not confirmed: resend on the next visit */
  pending?: boolean;
}

export interface Submitted {
  vars: Record<string, string>;
  smsPossible: boolean;
}

/** a draft older than this is discarded (it may be someone else's on a shared phone) */
const DRAFT_TTL_MS = 48 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 25_000;
const RETRY_EVERY_MS = 30_000;

export function useFormFlow(form: FormConfig, locale: Locale) {
  const steps = form.steps;
  const storageKey = `bsb-form:${form.slug}`;

  const [stage, setStage] = useState<Stage>('intro');
  const [errorKind, setErrorKind] = useState<ErrorKind>('network');
  const [draft, setDraft] = useState<Draft | null>(null);
  /** fields whose error is visible; the message itself is computed in the current language */
  const [shown, setShown] = useState<string[]>([]);
  const [resumed, setResumed] = useState(false);
  const [submitted, setSubmitted] = useState<Submitted | null>(null);
  const draftRef = useRef<Draft | null>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const sendingRef = useRef(false);

  const persist = useCallback(
    (d: Draft | null) => {
      draftRef.current = d;
      setDraft(d);
      if (d) safeStorage.set(storageKey, JSON.stringify(d));
      else safeStorage.remove(storageKey);
    },
    [storageKey],
  );

  const submit = useCallback(
    async (current: Draft) => {
      if (sendingRef.current) return;
      sendingRef.current = true;
      persist({ ...current, pending: true });
      setStage('sending');
      try {
        const res = await fetch(`/api/forms/${form.slug}/submit`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(REQUEST_TIMEOUT_MS) : undefined,
          body: JSON.stringify({
            values: current.values,
            locale: current.locale ?? 'ro',
            requestId: current.requestId,
            website: honeypotRef.current?.value ?? '',
            elapsedMs: Date.now() - current.startedAt,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as { ok?: boolean; errors?: Record<string, string> };

        if (res.ok && data.ok) {
          const { clean } = checkForm(form, current.values, current.locale ?? 'ro');
          const phoneKey = phoneFieldKey(form);
          const phone = phoneKey ? clean[phoneKey] : undefined;
          const vars = templateVars(clean, 60);
          if (phoneKey && typeof phone === 'string') vars[phoneKey] = formatPhone(phone);
          setSubmitted({ vars, smsPossible: typeof phone === 'string' && phone.startsWith(SMS_COUNTRY_PREFIX) });
          persist(null);
          setStage('done');
          return;
        }
        if (res.status === 422 && data.errors) {
          // the server disagreed with the browser: back to the first faulty step, keeping anything typed meanwhile
          const latest = draftRef.current ?? current;
          const keys = Object.keys(data.errors);
          const first = steps.findIndex((s) => s.fields.some((f) => keys.includes(f.key)));
          persist({ ...latest, pending: false, step: Math.max(0, first) });
          setShown(keys);
          setStage('step');
          return;
        }
        if (res.status === 429) {
          setErrorKind('busy');
        } else if (res.status >= 400 && res.status < 500) {
          // a resend would fail the same way: stop resending, let them review or write to us
          persist({ ...current, pending: false });
          setErrorKind('fatal');
        } else {
          setErrorKind('network');
        }
        setStage('error');
      } catch {
        setErrorKind('network');
        setStage('error');
      } finally {
        sendingRef.current = false;
      }
    },
    [form, steps, persist],
  );

  /* restore the draft; resend a pending one */
  useEffect(() => {
    const saved = safeStorage.get(storageKey);
    if (!saved) return;
    try {
      const d = JSON.parse(saved) as Draft;
      if (!d.requestId || Date.now() - d.startedAt > DRAFT_TTL_MS) throw new Error('stale');
      persist(d);
      if (d.pending) void submit(d);
      else if (Object.keys(d.values).length) setResumed(true);
    } catch {
      safeStorage.remove(storageKey);
    }
  }, [storageKey, persist, submit]);

  /* after a network failure: resend when the phone is back online, and every 30s while waiting */
  useEffect(() => {
    if (stage !== 'error' || errorKind === 'fatal') return;
    const retry = () => draftRef.current && void submit(draftRef.current);
    window.addEventListener('online', retry);
    const timer = window.setInterval(retry, RETRY_EVERY_MS);
    return () => {
      window.removeEventListener('online', retry);
      window.clearInterval(timer);
    };
  }, [stage, errorKind, submit]);

  const stepIdx = Math.min(draft?.step ?? 0, steps.length - 1);
  const step = steps[stepIdx];

  function start() {
    const current = draftRef.current;
    persist(current && Object.keys(current.values).length ? current : { values: {}, step: 0, requestId: uuid(), startedAt: Date.now() });
    setResumed(false);
    setStage('step');
  }

  function startOver() {
    persist(null);
    setShown([]);
    setResumed(false);
    setSubmitted(null);
    setStage('intro');
  }

  function setValue(key: string, v: Values[string]) {
    const current = draftRef.current;
    if (!current) return;
    persist({ ...current, values: { ...current.values, [key]: v } });
    setShown((s) => s.filter((k) => k !== key));
  }

  function goTo(i: number) {
    const current = draftRef.current;
    if (!current) return;
    setShown([]);
    persist({ ...current, step: i });
    setStage('step');
  }

  /** validates the current step; returns the first invalid field key, or sends / advances */
  function next(): string | null {
    const current = draftRef.current;
    if (!current) return null;
    const keys = Object.keys(checkStep(step, current.values, locale));
    setShown(keys);
    if (keys.length) return keys[0];
    if (stepIdx < steps.length - 1) goTo(stepIdx + 1);
    else void submit({ ...current, locale });
    return null;
  }

  function retry() {
    if (draftRef.current) void submit(draftRef.current);
  }

  function errorFor(field: Field): string | null {
    if (!draft || !shown.includes(field.key)) return null;
    return checkField(field, draft.values[field.key], locale).error;
  }

  return {
    stage,
    errorKind,
    draft,
    step,
    stepIdx,
    resumed,
    submitted,
    honeypotRef,
    start,
    startOver,
    setValue,
    goTo,
    next,
    retry,
    errorFor,
  };
}

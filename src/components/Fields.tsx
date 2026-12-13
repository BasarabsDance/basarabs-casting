'use client';
import { AnimatePresence, motion } from 'framer-motion';
import type { Field, Locale, Values } from '@/forms/types';
import { t } from '@/lib/i18n';
import { Diamond } from './Ornaments';

interface FieldProps {
  field: Field;
  value: Values[string] | undefined;
  error?: string;
  locale: Locale;
  accent: string;
  autoFocus?: boolean;
  onChange: (v: Values[string]) => void;
  onBlur?: () => void;
}

function Label({ field, locale, htmlFor }: { field: Field; locale: Locale; htmlFor?: string }) {
  const Tag = htmlFor ? 'label' : 'span';
  return (
    <Tag htmlFor={htmlFor} className="mb-3 flex items-baseline gap-3 font-nav text-[0.7rem] uppercase tracking-[0.28em] text-white/55">
      {field.label[locale]}
      {!field.required && field.type !== 'consent' && (
        <span className="normal-case tracking-normal text-white/25 font-sans text-xs">· {t('optional', locale)}</span>
      )}
    </Tag>
  );
}

function ErrorLine({ id, error }: { id: string; error?: string }) {
  return (
    <AnimatePresence initial={false}>
      {error && (
        <motion.p
          id={id}
          role="alert"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="mt-2.5 flex items-center gap-2 text-sm text-crimson-light"
        >
          <Diamond size={5} color="#e84555" />
          {error}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

const inputBase =
  'w-full bg-transparent border-0 border-b border-white/15 px-0 pb-3 pt-1 text-xl sm:text-2xl text-white placeholder:text-white/20 ' +
  'outline-none transition-colors duration-300 focus:border-transparent rounded-none';

/** underline that "stitches" in gold on focus */
function Underline({ accent }: { accent: string }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 transition-transform duration-500 ease-out peer-focus:scale-x-100"
      style={{ backgroundImage: `linear-gradient(90deg, ${accent}, #e8c16e)` }}
    />
  );
}

export function FieldInput({ field, value, error, locale, accent, autoFocus, onChange, onBlur }: FieldProps) {
  const id = `f-${field.key}`;
  const errId = `${id}-err`;
  const hintId = `${id}-hint`;
  const describedBy = [error ? errId : null, field.hint ? hintId : null].filter(Boolean).join(' ') || undefined;
  const str = typeof value === 'string' ? value : '';
  const common = {
    id,
    name: field.key,
    autoFocus,
    'aria-invalid': !!error || undefined,
    'aria-describedby': describedBy,
    onBlur,
  };

  const hint = field.hint && (
    <p id={hintId} className="mt-2.5 text-sm text-white/35">
      {field.hint[locale]}
    </p>
  );

  switch (field.type) {
    case 'text':
    case 'phone':
    case 'instagram':
    case 'number':
      return (
        <div>
          <Label field={field} locale={locale} htmlFor={id} />
          <div className={`relative flex items-end gap-2 ${field.type === 'number' ? 'max-w-[14rem]' : ''}`}>
            {field.type === 'instagram' && <span className="pb-3 text-xl sm:text-2xl text-white/30">@</span>}
            <div className="relative flex-1">
              <input
                {...common}
                className={`peer ${inputBase}`}
                value={str}
                maxLength={field.type === 'text' ? field.maxLength : field.type === 'number' ? 3 : 64}
                placeholder={field.placeholder?.[locale]}
                onChange={(e) => onChange(field.type === 'instagram' ? e.target.value.replace(/^@/, '') : e.target.value)}
                {...(field.type === 'phone' && { type: 'tel', inputMode: 'tel', autoComplete: 'tel' })}
                {...(field.type === 'number' && { inputMode: 'numeric', pattern: '[0-9]*', autoComplete: 'off' })}
                {...(field.type === 'instagram' && { autoCapitalize: 'none', autoCorrect: 'off', spellCheck: false, autoComplete: 'off' })}
                {...(field.type === 'text' && { autoComplete: field.autoComplete ?? 'off' })}
              />
              <Underline accent={accent} />
            </div>
            {field.type === 'number' && field.suffix && (
              <span className="pb-3 font-display italic text-xl text-white/35">{field.suffix[locale]}</span>
            )}
          </div>
          {hint}
          <ErrorLine id={errId} error={error} />
        </div>
      );

    case 'textarea':
      return (
        <div>
          <Label field={field} locale={locale} htmlFor={id} />
          <div className="relative">
            <textarea
              {...common}
              rows={4}
              value={str}
              maxLength={field.maxLength}
              placeholder={field.placeholder?.[locale]}
              onChange={(e) => onChange(e.target.value)}
              className={`peer ${inputBase} resize-none text-lg sm:text-xl leading-relaxed field-sizing-content min-h-28`}
            />
            <Underline accent={accent} />
          </div>
          <div className="mt-2 flex justify-between gap-4">
            <span>{hint}</span>
            <span className="text-xs tabular-nums text-white/25">
              {str.length}/{field.maxLength}
            </span>
          </div>
          <ErrorLine id={errId} error={error} />
        </div>
      );

    case 'chips': {
      const selected = Array.isArray(value) ? value : [];
      return (
        <fieldset aria-describedby={describedBy}>
          <legend className="contents">
            <Label field={field} locale={locale} />
          </legend>
          <div className="flex flex-wrap gap-2.5">
            {field.options.map((o) => {
              const on = selected.includes(o.value);
              return (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onChange(on ? selected.filter((x) => x !== o.value) : [...selected, o.value])}
                  className={`group flex items-center gap-2.5 border px-4 py-2.5 text-[0.95rem] transition-all duration-300 ${
                    on ? 'text-white' : 'border-white/12 text-white/60 hover:border-white/30 hover:text-white/90'
                  }`}
                  style={on ? { borderColor: accent, backgroundColor: `${accent}1f` } : undefined}
                >
                  <Diamond
                    size={6}
                    color={on ? accent : 'rgba(255,255,255,0.2)'}
                    className="transition-transform duration-300 group-aria-pressed:scale-125"
                  />
                  {o.label[locale]}
                </button>
              );
            })}
          </div>
          <ErrorLine id={errId} error={error} />
        </fieldset>
      );
    }

    case 'yesno':
      return (
        <fieldset aria-describedby={describedBy}>
          <legend className="contents">
            <Label field={field} locale={locale} />
          </legend>
          <div role="radiogroup" className="grid grid-cols-2 gap-3 max-w-sm">
            {[true, false].map((opt) => {
              const on = value === opt;
              return (
                <button
                  key={String(opt)}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => onChange(opt)}
                  className={`relative flex items-center justify-center gap-3 border py-5 font-display text-2xl transition-all duration-300 ${
                    on ? 'text-white' : 'border-white/12 text-white/50 hover:border-white/30 hover:text-white/85'
                  }`}
                  style={on ? { borderColor: accent, backgroundColor: `${accent}22` } : undefined}
                >
                  {on && <Diamond size={7} color={accent} />}
                  {t(opt ? 'yes' : 'no', locale)}
                </button>
              );
            })}
          </div>
          <ErrorLine id={errId} error={error} />
        </fieldset>
      );

    case 'consent': {
      const on = value === true;
      return (
        <div>
          <label htmlFor={id} className="flex cursor-pointer items-start gap-4 text-[0.95rem] leading-relaxed text-white/60">
            <input
              {...common}
              type="checkbox"
              className="peer sr-only"
              checked={on}
              onChange={(e) => onChange(e.target.checked)}
            />
            <span
              aria-hidden
              className="mt-1 grid h-5 w-5 shrink-0 place-items-center border transition-colors duration-300 peer-focus-visible:ring-2 peer-focus-visible:ring-gold/60"
              style={{ borderColor: on ? accent : 'rgba(255,255,255,0.25)' }}
            >
              <motion.span
                initial={false}
                animate={{ scale: on ? 1 : 0, rotate: on ? 45 : 0 }}
                className="block h-2.5 w-2.5"
                style={{ backgroundColor: accent }}
              />
            </span>
            <span>
              {field.label[locale]}{' '}
              <a
                href={`${field.href}?lang=${locale}`}
                target="_blank"
                rel="noopener"
                className="text-gold-light underline decoration-gold/40 underline-offset-4 hover:decoration-gold"
                onClick={(e) => e.stopPropagation()}
              >
                {field.linkText[locale]}
              </a>
              .
            </span>
          </label>
          <ErrorLine id={errId} error={error} />
        </div>
      );
    }
  }
}

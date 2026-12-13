'use client';
import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { Blossom, Diamond, Flower, ORNAMENTS } from './Ornaments';

const EASE = [0.16, 1, 0.3, 1] as const;

/* ── pieces ─────────────────────────────────────────────────── */

export function PrimaryButton({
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

export function StepHeading({
  index,
  total,
  accent,
  ornament,
  title,
  label,
  focusOnMount,
}: {
  focusOnMount?: boolean;
  index: number;
  total: number;
  accent: string;
  ornament: keyof typeof ORNAMENTS;
  title: string;
  label: string;
}) {
  const Icon = ORNAMENTS[ornament];
  const headingRef = useRef<HTMLHeadingElement>(null);
  // after "Continue" the pressed button is gone; move focus to the new step so screen readers follow
  useEffect(() => {
    if (focusOnMount) headingRef.current?.focus({ preventScroll: true });
  }, [focusOnMount]);
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    <div className="mb-12">
      <p className="mb-5 flex items-center gap-3 font-nav text-[0.7rem] uppercase tracking-[0.4em]" style={{ color: accent }}>
        <Diamond size={6} color={accent} />
        {label} {pad(index + 1)}
        <span className="text-white/25">/ {pad(total)}</span>
      </p>
      <div className="flex items-end justify-between gap-6">
        <h2 ref={headingRef} tabIndex={-1} className="font-display font-light leading-none text-white outline-none" style={{ fontSize: 'clamp(2.6rem, 7vw, 4.75rem)' }}>
          {title}
        </h2>
        <Icon className="h-16 w-16 shrink-0 opacity-90 lg:hidden" />
      </div>
    </div>
  );
}

/** small ornament procession on the intro screen, like the logo's rim */
export function IntroOrnaments() {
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
export function Knot() {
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

'use client';
import { motion, useReducedMotion } from 'framer-motion';
import { useId } from 'react';
import type { Locale, Step } from '@/forms/types';
import { ORNAMENTS } from './Ornaments';

/*
 * The embroidery thread from the website, turned into the form's progress bar:
 * a gold stitch sews from ornament to ornament as the dancer moves through the steps.
 * Vertical on desktop (left rail), horizontal on phones (top band).
 */

interface Props {
  steps: Step[];
  /** index of the current step; steps.length = everything done */
  current: number;
  orientation: 'vertical' | 'horizontal';
  locale: Locale;
  onJump?: (index: number) => void;
}

const V = { w: 120, h: 640, a: 34, b: 86 }; // vertical box + the two weaving columns
const H = { w: 640, h: 84, a: 30, b: 58 }; // horizontal box + the two weaving rows

function points(n: number, vertical: boolean) {
  if (n === 1) return [vertical ? { x: V.w / 2, y: V.h / 2 } : { x: H.w / 2, y: H.h / 2 }];
  return Array.from({ length: n }, (_, i) => {
    const odd = i % 2 === 1;
    if (vertical) return { x: odd ? V.b : V.a, y: 56 + (i * (V.h - 112)) / (n - 1) };
    return { x: 36 + (i * (H.w - 72)) / (n - 1), y: odd ? H.b : H.a };
  });
}

function pathFor(pts: { x: number; y: number }[], vertical: boolean) {
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const p0 = pts[i - 1];
    const p1 = pts[i];
    if (vertical) {
      const dy = (p1.y - p0.y) * 0.5;
      d += ` C ${p0.x} ${p0.y + dy}, ${p1.x} ${p1.y - dy}, ${p1.x} ${p1.y}`;
    } else {
      const dx = (p1.x - p0.x) * 0.5;
      d += ` C ${p0.x + dx} ${p0.y}, ${p1.x - dx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
  }
  return d;
}

export function ThreadProgress({ steps, current, orientation, locale, onJump }: Props) {
  const vertical = orientation === 'vertical';
  const box = vertical ? V : H;
  const n = steps.length;
  const pts = points(n, vertical);
  const d = pathFor(pts, vertical);
  const reduced = useReducedMotion();
  const uid = useId().replace(/:/g, '');
  const progress = n === 1 ? (current >= 1 ? 1 : 0) : Math.min(1, Math.max(0, current / (n - 1)));
  const size = vertical ? 58 : 34;

  return (
    <div
      className="relative mx-auto"
      style={{
        aspectRatio: `${box.w} / ${box.h}`,
        ...(vertical ? { height: 'min(640px, 72vh)' } : { width: '100%' }),
      }}
    >
      <svg viewBox={`0 0 ${box.w} ${box.h}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <defs>
          <linearGradient id={`g-${uid}`} x1="0" y1="0" x2={vertical ? 0 : 1} y2={vertical ? 1 : 0}>
            <stop offset="0%" stopColor="#c9a227" />
            <stop offset="55%" stopColor="#e8c16e" />
            <stop offset="100%" stopColor="#d42b3a" />
          </linearGradient>
          <mask id={`m-${uid}`} maskUnits="userSpaceOnUse">
            <motion.path
              d={d}
              fill="none"
              stroke="#fff"
              strokeWidth={12}
              strokeLinecap="round"
              initial={false}
              animate={{ pathLength: progress }}
              transition={reduced ? { duration: 0 } : { duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
            />
          </mask>
        </defs>
        {/* the route still to sew */}
        <path d={d} fill="none" stroke="#fff" strokeOpacity={0.09} strokeWidth={1} strokeDasharray="2 8" />
        {/* the sewn stitch */}
        <g mask={`url(#m-${uid})`} style={{ filter: 'drop-shadow(0 0 5px rgba(201,162,39,0.55))' }}>
          <path d={d} fill="none" stroke={`url(#g-${uid})`} strokeWidth={1.8} strokeDasharray="9 6" />
        </g>
      </svg>

      {steps.map((s, i) => {
        const Icon = ORNAMENTS[s.ornament];
        const state = i < current ? 'done' : i === current ? 'current' : 'todo';
        const p = pts[i];
        const clickable = !!onJump && i < current;
        const Tag = clickable ? 'button' : 'span';
        return (
          // finished steps are links back; the others are decoration
          <Tag
            key={s.id}
            {...(clickable
              ? { type: 'button' as const, onClick: () => onJump?.(i), 'aria-label': s.title[locale] }
              : { 'aria-hidden': true })}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${(p.x / box.w) * 100}%`, top: `${(p.y / box.h) * 100}%`, width: size, height: size }}
          >
            {state === 'current' && !reduced && (
              <motion.span
                key={`pulse-${current}`}
                className="absolute inset-[-14%] rounded-full border"
                style={{ borderColor: s.accent }}
                initial={{ scale: 0.6, opacity: 0.8 }}
                animate={{ scale: 1.6, opacity: 0 }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
              />
            )}
            <motion.span
              className="block h-full w-full"
              initial={false}
              animate={
                state === 'todo'
                  ? { scale: 0.62, opacity: 0.2, rotate: -18, filter: 'grayscale(1)' }
                  : { scale: state === 'current' ? 1.06 : 0.9, opacity: 1, rotate: 0, filter: 'grayscale(0)' }
              }
              transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 170, damping: 15 }}
            >
              <Icon
                className="h-full w-full"
                style={{
                  filter: state === 'todo' ? undefined : `drop-shadow(0 0 ${vertical ? 14 : 8}px ${s.accent}66)`,
                }}
              />
            </motion.span>
          </Tag>
        );
      })}
    </div>
  );
}

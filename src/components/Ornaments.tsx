import type { OrnamentName } from '@/forms/types';
import type { SVGProps } from 'react';

/*
 * The ornaments of the Basarab's Dance logo, redrawn as vectors:
 * crisp at any size, no white background to strip, animatable piece by piece.
 * Colours are the logo's own.
 */

type P = SVGProps<SVGSVGElement>;

const RED = '#e01b35';
const WINE = '#9b1648';
const GOLD = '#f5c431';
const PINK = '#c0508a';
const BLUE = '#3b6aa0';
const YELLOW = '#f2d000';
const GREEN = '#4f8f3a';
const TEAL = '#0f7c99';

/** the rooster perched on the first "b" */
export function Rooster(props: P) {
  return (
    <svg viewBox="0 0 230 265" {...props}>
      <g fill={RED}>
        <polygon points="178,0 202,0 190,14" />
        <polygon points="150,72 190,30 230,72" />
        <polygon points="0,72 42,72 70,108 150,108 150,72 206,72 206,138 180,190 88,190 30,118" />
        <rect x="104" y="188" width="12" height="76" />
        <polygon points="138,188 152,188 154,232 128,256 119,247 140,228" />
      </g>
    </svg>
  );
}

/** pink branch with square buds (upper right of the logo) */
export function Vine(props: P) {
  const ys = [40, 90, 140, 190];
  return (
    <svg viewBox="0 0 90 210" {...props}>
      <g stroke={PINK} strokeWidth="5" fill="none" strokeLinecap="square">
        <line x1="45" y1="40" x2="45" y2="204" />
        {ys.map((y) => (
          <g key={y}>
            <line x1="45" y1={y + 12} x2="16" y2={y - 16} />
            <line x1="45" y1={y + 12} x2="74" y2={y - 16} />
          </g>
        ))}
      </g>
      <g fill={PINK}>
        {ys.map((y) => (
          <g key={y}>
            <rect x="4" y={y - 30} width="18" height="18" transform={`rotate(45 13 ${y - 21})`} />
            <rect x="68" y={y - 30} width="18" height="18" transform={`rotate(45 77 ${y - 21})`} />
          </g>
        ))}
      </g>
    </svg>
  );
}

/** golden wheat ears (left side of the logo) */
export function Wheat(props: P) {
  const ear = (x: number, top: number, s: number) => (
    <g key={x}>
      <rect
        x={x - 11 * s}
        y={top}
        width={22 * s}
        height={22 * s}
        transform={`rotate(45 ${x} ${top + 11 * s})`}
        fill={GOLD}
      />
      <g stroke={GOLD} strokeWidth={3.2} fill="none">
        <line x1={x} y1={top + 26 * s} x2={x + 1} y2={top + 150 * s} />
        {[0, 1, 2].map((i) => {
          const y = top + (66 + i * 32) * s;
          return (
            <g key={i}>
              <line x1={x - 24 * s} y1={y - 24 * s} x2={x} y2={y} />
              <line x1={x + 24 * s} y1={y - 24 * s} x2={x} y2={y} />
            </g>
          );
        })}
      </g>
    </g>
  );
  return (
    <svg viewBox="0 0 120 190" {...props}>
      {ear(36, 6, 1.1)}
      {ear(92, 58, 0.82)}
    </svg>
  );
}

/** blue pinwheel flower with a yellow heart (lower right of the logo) */
export function Flower(props: P) {
  return (
    <svg viewBox="-52 -52 104 104" {...props}>
      <g transform="rotate(-12)">
        {[0, 90, 180, 270].map((a) => (
          <polygon key={a} points="7,-9 -14,-48 38,-40" fill={BLUE} transform={`rotate(${a})`} />
        ))}
        <rect x="-9" y="-9" width="18" height="18" fill={YELLOW} transform="rotate(33)" />
      </g>
    </svg>
  );
}

/** two-tone red diamond on a green stem (the trail inside the "b") */
export function Blossom(props: P) {
  return (
    <svg viewBox="0 0 120 150" {...props}>
      <polygon points="60,2 20,42 60,82" fill={WINE} />
      <polygon points="60,2 100,42 60,82" fill={RED} />
      <g stroke={GREEN} strokeWidth="3" fill="none">
        <line x1="60" y1="82" x2="60" y2="148" />
        <line x1="60" y1="130" x2="16" y2="90" />
        <line x1="60" y1="130" x2="104" y2="96" />
      </g>
      <rect x="4" y="74" width="18" height="18" fill={TEAL} />
      <rect x="98" y="80" width="18" height="18" fill={TEAL} />
    </svg>
  );
}

/** red eight-point star before "BASARAB'S" */
export function Star(props: P) {
  const petal = 'M0 0 L6 -26 L0 -40 L-14 -20 Z';
  return (
    <svg viewBox="-44 -44 88 88" {...props}>
      <g fill={RED}>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <path key={a} d={petal} transform={`rotate(${a})`} />
        ))}
      </g>
    </svg>
  );
}

export const ORNAMENTS: Record<OrnamentName, (p: P) => React.JSX.Element> = {
  rooster: Rooster,
  vine: Vine,
  wheat: Wheat,
  flower: Flower,
  blossom: Blossom,
  star: Star,
};

/** a small rotated square: the "needle" and bullet of the whole system */
export function Diamond({ size = 6, color = '#c9a227', className = '' }: { size?: number; color?: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-block rotate-45 shrink-0 ${className}`}
      style={{ width: size, height: size, backgroundColor: color }}
    />
  );
}

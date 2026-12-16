'use client';

import { motion } from 'framer-motion';

// Decorative: two groups of points and the boundary that separates them, as a classifier would draw it.
// Positions come from a fixed formula. They are not data and carry no labels or numbers.
const cluster = (count: number, cx: number, cy: number, spread: number, seed: number) =>
  Array.from({ length: count }, (_, i) => {
    const angle = (i + seed) * 2.39996;
    const radius = spread * Math.sqrt((i + 0.6) / count);
    return {
      x: Math.round((cx + Math.cos(angle) * radius * 1.25) * 10) / 10,
      y: Math.round((cy + Math.sin(angle) * radius) * 10) / 10,
    };
  });

const GROUP_A = cluster(34, 150, 285, 100, 1);
const GROUP_B = cluster(30, 345, 130, 92, 7);

export function HeroPlot() {
  return (
    <svg viewBox="19 19 462 382" className="h-auto w-full" aria-hidden>
      <g stroke="var(--line)">
        {[60, 120, 180, 240, 300, 360].map((y) => (
          <line key={y} x1="20" x2="480" y1={y} y2={y} />
        ))}
        {[80, 160, 240, 320, 400].map((x) => (
          <line key={x} x1={x} x2={x} y1="20" y2="400" />
        ))}
      </g>
      {GROUP_A.map(({ x, y }, i) => (
        <motion.circle
          key={`a${i}`}
          cx={x}
          cy={y}
          r="6"
          fill="var(--accent)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.85 }}
          transition={{ delay: i * 0.012, duration: 0.3 }}
        />
      ))}
      {GROUP_B.map(({ x, y }, i) => (
        <motion.circle
          key={`b${i}`}
          cx={x}
          cy={y}
          r="5.5"
          fill="var(--page)"
          stroke="var(--muted)"
          strokeWidth="2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 + i * 0.012, duration: 0.3 }}
        />
      ))}
      <motion.path
        d="M 60 60 C 170 110, 190 180, 255 215 S 400 270, 450 375"
        fill="none"
        stroke="var(--ink)"
        strokeWidth="2.5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: 0.7, duration: 1, ease: 'easeInOut' }}
      />
    </svg>
  );
}

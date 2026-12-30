"use client";

import { useEffect, useRef, useState } from "react";

interface CountUpProps {
  value: number;
  format?: (n: number) => string;
  durationMs?: number;
}

/**
 * Renders the exact value during SSR/initial hydration (zero $0.00 flash),
 * then smoothly animates subsequent numeric changes on the client.
 * Respects `prefers-reduced-motion`.
 */
export function CountUp({
  value,
  format = (n) => String(Math.round(n)),
  durationMs = 450,
}: CountUpProps) {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const from = prevRef.current;
    prevRef.current = value;
    if (from === value) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let start: number | null = null;
    const tick = (now: number) => {
      if (reduced) {
        setDisplay(value);
        return;
      }
      start ??= now;
      const t = Math.min((now - start) / durationMs, 1);
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setDisplay(from + (value - from) * eased);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [value, durationMs]);

  return <span className="tabular-nums">{format(display)}</span>;
}

'use client';

import { animate } from 'motion/react';
import { useEffect, useRef } from 'react';

const GLYPHS = '#*+-/<>[]{}_=';

/** Decode text from random glyphs once on mount. Honors reduced motion. */
export function DecodeText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      element.textContent = text;
      return;
    }
    const controls = animate(0, 1, {
      duration: 1,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (progress) => {
        const shown = Math.floor(progress * text.length);
        element.textContent =
          text.slice(0, shown) +
          text.slice(shown).replace(/[^\s]/g, () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]);
      },
    });
    return () => controls.stop();
  }, [text]);

  return (
    <span ref={ref} className={className}>
      {text}
    </span>
  );
}

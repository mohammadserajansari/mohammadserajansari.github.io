import { useEffect, useRef, type RefObject } from 'react';

/** Calls back with 0..1 as a tall section scrolls past its sticky child. */
export function useScrollProgress(section: RefObject<HTMLElement>, onChange: (progress: number) => void) {
  const callback = useRef(onChange);
  callback.current = onChange;

  useEffect(() => {
    const update = () => {
      const el = section.current;
      if (!el) return;
      const { top, height } = el.getBoundingClientRect();
      callback.current(Math.min(1, Math.max(0, -top / (height - window.innerHeight))));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [section]);
}

export const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

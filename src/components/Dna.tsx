import { useEffect, useRef } from 'react';
import { show } from '@/scene/views';

/** The helix beside the career timeline. Its canvas is as long as the timeline, so it can never slip against the text. */
export function DnaRail() {
  const rail = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const roles = [...rail.current!.parentElement!.querySelectorAll<HTMLElement>('ol > li')];
    // Read once per size, not once per frame.
    let marks: number[] = [];
    const measure = () => {
      const top = rail.current!.getBoundingClientRect().top;
      marks = roles.map((li) => li.getBoundingClientRect().top - top + 15); // the middle of the first line of the date
    };
    const sized = new ResizeObserver(measure);
    sized.observe(rail.current!);
    // A role is lit from the moment the reader gets to it.
    const seen = new IntersectionObserver((list) => list.forEach((e) => e.target.toggleAttribute('data-reached', e.isIntersecting || e.boundingClientRect.top < 0)), { rootMargin: '0px 0px -45% 0px' });
    roles.forEach((li) => seen.observe(li));
    const hide = show({ kind: 'rail', canvas: canvas.current!, rail: rail.current!, marks: () => marks });
    return () => { hide(); sized.disconnect(); seen.disconnect(); };
  }, []);

  return <div className="rail" ref={rail}><canvas ref={canvas} aria-hidden="true" /></div>;
}

/** On a phone there is no room beside the text, so the helix lies across the page above it. */
export function DnaStrip() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => show({ kind: 'strip', canvas: canvas.current! }), []);
  return <canvas ref={canvas} className="strip" aria-hidden="true" />;
}

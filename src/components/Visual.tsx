import { useEffect, useRef } from 'react';
import { NIGHT, VISUALS } from '@/scene/visuals';

interface Props {
  name: string;
  /** What the drawing shows, for people who cannot see it. */
  label: string;
}

/** An animated drawing that runs only while it is on screen. */
export function Visual({ name, label }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    const draw = (now: number) => {
      const ratio = Math.min(devicePixelRatio, 2);
      const { clientWidth: w, clientHeight: h } = canvas;
      if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (w) VISUALS[name](ctx, w, h, now / 1000, NIGHT);
    };
    const loop = (now: number) => { draw(now); frame = requestAnimationFrame(loop); };
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      if (still) draw(4000);
      else frame = requestAnimationFrame(loop);
    });
    const resized = new ResizeObserver(() => { if (still) draw(4000); });
    seen.observe(canvas);
    resized.observe(canvas);
    return () => { cancelAnimationFrame(frame); seen.disconnect(); resized.disconnect(); };
  }, [name]);

  return <canvas ref={ref} className="visual" role="img" aria-label={label} />;
}

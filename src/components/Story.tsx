import { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { chapters, links } from '@/data/portfolio';
import { prefersStill, useScrollProgress } from '@/hooks/use-scroll-progress';
import { useLiquidGlass } from '@/hooks/use-liquid-glass';
import type { DropStage } from '@/scene/DropStage';

/** The opening film: one glass drop turns into each stage of the career as you scroll. */
export function Story() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const layers = useRef<HTMLDivElement[]>([]);
  const stage = useRef<DropStage>();
  const progress = useRef(0);
  const [live, setLive] = useState(false);
  const resume = useLiquidGlass<HTMLAnchorElement>(16, 40);

  useScrollProgress(section, (value) => {
    progress.current = value * chapters.length;
    if (stage.current) stage.current.progress = progress.current;
    layers.current.forEach((layer, i) => {
      const away = Math.abs(progress.current - i);
      const opacity = Math.min(1, Math.max(0, (0.46 - away) / 0.18));
      layer.style.setProperty('--show', String(opacity));
      layer.style.visibility = opacity ? 'visible' : 'hidden';
    });
  });

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      import('@/scene/DropStage'),
      document.fonts.load('600 expanded 100px "Archivo Variable"'),
    ])
      .then(([{ DropStage }]) => {
        if (cancelled) return;
        stage.current = new DropStage(canvas.current!, layers.current, prefersStill());
        stage.current.progress = progress.current;
        setLive(true);
      })
      // Without WebGL the page keeps its HTML headline and chapter text.
      .catch((error) => console.warn('3D scene unavailable:', error));
    return () => {
      cancelled = true;
      stage.current?.dispose();
      stage.current = undefined;
    };
  }, []);

  const layer = (i: number) => (el: HTMLDivElement | null) => {
    if (el) layers.current[i] = el;
  };

  return (
    <section ref={section} id="home" className="story">
      <div className={`stage ${live ? 'is-live' : ''}`}>
        <canvas ref={canvas} aria-hidden="true" />

        <div ref={layer(0)} className="layer hero">
          <h1>
            <span data-etch>Mohammad</span> <span data-etch>Seraj</span>
          </h1>
          <div className="hero-foot">
            <p>
              AI engineer building agents and retrieval systems for medicine, documents and molecules.
            </p>
            <div className="actions">
              <a className="button" href="#projects">
                See the projects
              </a>
              <a ref={resume} className="button glass" href={links.resume} download>
                Download résumé
              </a>
            </div>
            <span className="hero-hint">
              Scroll <ArrowDown size={16} aria-hidden="true" />
            </span>
          </div>
        </div>

        {chapters.map((chapter, i) => (
          <div key={chapter.year} ref={layer(i + 1)} className="layer chapter">
            <span className="chapter-year" data-etch>
              {chapter.year}
            </span>
            <div className="chapter-copy">
              <h2>{chapter.title}</h2>
              <p>{chapter.body}</p>
              <p className="chapter-stat">
                <strong>{chapter.stat}</strong> {chapter.statLabel}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

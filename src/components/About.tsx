import { useEffect, useRef, useState } from 'react';
import portrait from '@/assets/portrait.webp';
import { ABOUT } from '@/data/portfolio';
import { told } from '@/scene/views';

const PATH = ['Biotechnology', 'Computational Biology', 'Artificial Intelligence', 'Enterprise AI Engineering'];

export function About() {
  const story = useRef<HTMLDivElement>(null), text = useRef<HTMLParagraphElement>(null);
  const [reveal, setReveal] = useState<'' | 'on'>();

  // The paragraph is lit, held and dimmed in a loop. Away from it the loop waits, and goes on from the same place.
  useEffect(() => {
    if (!('registerProperty' in CSS)) return; // an old browser cannot animate the light: plain text
    const seen = new IntersectionObserver(([e]) => setReveal(e.isIntersecting ? 'on' : ''), { threshold: 0.2 });
    seen.observe(text.current!);
    return () => seen.disconnect();
  }, []);

  // --told runs from 0 to 1 while the scene is held on screen; the background follows the same number,
  // so the path and the picture move as one.
  useEffect(() => {
    const el = story.current!, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) return;
    const update = () => {
      const r = el.getBoundingClientRect();
      if (r.top > innerHeight || r.bottom < 0) return;
      el.style.setProperty('--told', told(el).toFixed(3));
    };
    update();
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    return () => { removeEventListener('scroll', update); removeEventListener('resize', update); };
  }, []);

  return (
    <section id="about" className="about" aria-label="Biography">
      <div className="story" ref={story}>
        <div className="shot">
          <div className="portrait">
            <img src={portrait} width="1254" height="1254" alt="Mohammad Seraj in a dark suit and tie" loading="lazy" />
          </div>
          <div className="words">
            <p ref={text}><span className={reveal === undefined ? undefined : `reveal ${reveal}`}>{ABOUT.story.join(' ')}</span></p>
            <ol className="path" aria-label="Professional path">
              {PATH.map((step, i) => <li key={step} style={{ '--i': i } as React.CSSProperties}>{step}</li>)}
            </ol>
          </div>
        </div>
      </div>
      <dl className="metrics">
        {ABOUT.metrics.map((m) => (
          <div key={m.label} className="rise">
            <dt>{m.label}</dt>
            <dd>{m.value}</dd>
          </div>
        ))}
      </dl>
      <div className="pillars">
        {ABOUT.pillars.map((p) => (
          <article key={p.title}>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

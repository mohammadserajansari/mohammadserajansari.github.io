import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { projects } from '@/data/portfolio';
import { prefersStill, useScrollProgress } from '@/hooks/use-scroll-progress';
import { useLiquidGlass } from '@/hooks/use-liquid-glass';
import type { Hall } from '@/scene/Hall';

const last = projects.length - 1;

export function Projects() {
  const section = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const hall = useRef<Hall>();
  const progress = useRef(0);
  const caption = useLiquidGlass<HTMLDivElement>(26, 70);
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  const project = projects[index];

  useScrollProgress(section, (value) => {
    progress.current = value * last;
    if (hall.current) hall.current.progress = progress.current;
    setIndex(Math.round(progress.current));
  });

  // The hall loads when the visitor is about a screen and a half away.
  useEffect(() => {
    let cancelled = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        Promise.all([import('@/scene/Hall'), document.fonts.load('620 expanded 60px "Archivo Variable"')])
          .then(([{ Hall }]) => {
            if (cancelled) return;
            hall.current = new Hall(canvas.current!, projects, prefersStill());
            hall.current.progress = progress.current;
          })
          .catch((error) => {
            console.warn('3D hall unavailable:', error);
            setFailed(true);
          });
      },
      { rootMargin: '150% 0px' },
    );
    near.observe(section.current!);
    return () => {
      cancelled = true;
      near.disconnect();
      hall.current?.dispose();
      hall.current = undefined;
    };
  }, []);

  const walkTo = (target: number) => {
    const el = section.current!;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (target / last) * travel, behavior: prefersStill() ? 'auto' : 'smooth' });
  };

  const onCanvasClick = (event: MouseEvent) => {
    const hit = hall.current?.pick(event) ?? -1;
    if (hit < 0) return;
    if (hit !== index) walkTo(hit);
    else if (projects[hit].repo) window.open(projects[hit].repo, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="projects">
      <h2 className="sr-only">Projects</h2>

      {!failed && (
        <div ref={section} className="hall" style={{ height: `${100 + last * 60}vh` }}>
          <div className="hall-stage">
            <canvas ref={canvas} aria-hidden="true" onClick={onCanvasClick} />
            <div ref={caption} className="caption glass on-night">
              <div key={index} className="caption-body">
                <p className="muted">
                  {project.area}, {index + 1} of {projects.length}
                </p>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <p className="muted">{project.stack.join(', ')}</p>
              </div>
              <div className="caption-foot">
                <button type="button" aria-label="Previous project" disabled={index === 0} onClick={() => walkTo(index - 1)}>
                  <ArrowLeft size={18} aria-hidden="true" />
                </button>
                <button type="button" aria-label="Next project" disabled={index === last} onClick={() => walkTo(index + 1)}>
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
                {project.repo && (
                  <a className="text-link" href={project.repo} target="_blank" rel="noopener noreferrer">
                    View code <ArrowUpRight size={18} aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
            <a className="hall-skip" href="#project-list">
              View as a list
            </a>
          </div>
        </div>
      )}

      <div id="project-list" className="section">
        <h2 className="section-title">All projects</h2>
        <ul className="project-list">
          {projects.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              {item.repo ? (
                <a className="text-link" href={item.repo} target="_blank" rel="noopener noreferrer" aria-label={`View code for ${item.title}`}>
                  Code <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              ) : (
                <span className="muted">No public code</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

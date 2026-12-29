import { useEffect, useState } from 'react';
import { useLiquidGlass } from '@/hooks/use-liquid-glass';
import { links } from '@/data/portfolio';

const sections = [
  ['About', '#about'],
  ['Experience', '#experience'],
  ['Projects', '#projects'],
  ['Skills', '#skills'],
  ['Contact', '#contact'],
];

export function Navbar() {
  const ref = useLiquidGlass<HTMLElement>(18, 48);
  const [open, setOpen] = useState(false);
  const [night, setNight] = useState(false);

  // The project hall is dark, so the bar switches to light text while over it.
  useEffect(() => {
    const update = () => {
      const hall = document.querySelector('.hall')?.getBoundingClientRect();
      setNight(!!hall && hall.top < 44 && hall.bottom > 44);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    // The hall is removed if 3D is unavailable, which changes the page height.
    const resized = new ResizeObserver(update);
    resized.observe(document.body);
    return () => {
      window.removeEventListener('scroll', update);
      resized.disconnect();
    };
  }, []);

  return (
    <header ref={ref} className={`nav glass ${night ? 'on-night' : ''} ${open ? 'is-open' : ''}`}>
      <a className="nav-name" href="#home" onClick={() => setOpen(false)}>
        Mohammad Seraj
      </a>
      <button
        className="nav-toggle"
        type="button"
        aria-expanded={open}
        aria-controls="nav-links"
        onClick={() => setOpen(!open)}
      >
        {open ? 'Close' : 'Menu'}
      </button>
      <nav id="nav-links" className="nav-links" aria-label="Main">
        {sections.map(([label, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
        <a className="nav-resume" href={links.resume} download>
          Résumé
        </a>
      </nav>
    </header>
  );
}

import { useEffect, useRef, useState } from 'react';
import { LINKS, PROFILE } from '@/data/portfolio';

const SECTIONS = [
  ['about', 'About'],
  ['kernel', 'Neural Kernel'],
  ['experience', 'Experience'],
  ['projects', 'Projects'],
  ['research', 'Research'],
  ['skills', 'Skills'],
  ['education', 'Education'],
  ['contact', 'Contact'],
] as const;

export function Navbar() {
  const [active, setActive] = useState('');
  const [moved, setMoved] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const read = () => {
      setMoved(scrollY > 40);
      const passed = SECTIONS.filter(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < innerHeight * 0.4);
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      setActive(atEnd ? 'contact' : passed.at(-1)?.[0] ?? '');
    };
    read();
    addEventListener('scroll', read, { passive: true });
    return () => removeEventListener('scroll', read);
  }, []);

  const links = (onClick?: () => void) =>
    SECTIONS.map(([id, label]) => (
      <a key={id} href={`#${id}`} aria-current={active === id ? 'true' : undefined} onClick={onClick}>
        {label}
      </a>
    ));

  return (
    <header className={moved ? 'bar moved' : 'bar'}>
      <a className="skip" href="#about">Skip to content</a>
      <a className="mark" href="#home">{PROFILE.name}</a>
      <nav aria-label="Sections">{links()}</nav>
      <a className="bar-resume" href={LINKS.resume} download>Resume</a>
      <button className="menu-open" type="button" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>Menu</button>
      <dialog ref={menu} className="menu" aria-label="Menu">
        <button type="button" onClick={() => menu.current?.close()}>Close</button>
        <nav aria-label="Menu sections">{links(() => menu.current?.close())}</nav>
        <a className="button" href={LINKS.resume} download>Download Resume</a>
      </dialog>
    </header>
  );
}

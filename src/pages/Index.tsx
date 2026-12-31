import { useLayoutEffect } from 'react';
import { About } from '@/components/About';
import { Contact } from '@/components/Contact';
import { Education } from '@/components/Education';
import { Experience } from '@/components/Experience';
import { ScientificBackground } from '@/components/ScientificBackground';
import { Hero } from '@/components/Hero';
import { Kernel } from '@/components/Kernel';
import { Navbar } from '@/components/Navbar';
import { Projects } from '@/components/Projects';
import { Research } from '@/components/Research';
import { Skills } from '@/components/Skills';

const PLACE = 'scroll-position';

/** The browser looks for its place before React has drawn the page, so it is set again here. */
function useStartingPlace() {
  useLayoutEffect(() => {
    const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    const saved = sessionStorage.getItem(PLACE);
    if (visit?.type !== 'navigate' && saved) {
      const back = () => scrollTo({ top: Number(saved), behavior: 'instant' });
      back();
      // The fonts change the height of the text above, so once more when they are in, unless the reader has moved on.
      const moved = new AbortController();
      for (const act of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(act, () => moved.abort(), { once: true, passive: true, signal: moved.signal });
      document.fonts.ready.then(() => { if (!moved.signal.aborted) back(); moved.abort(); });
    }
    else if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    const save = () => sessionStorage.setItem(PLACE, String(scrollY));
    addEventListener('pagehide', save);
    return () => removeEventListener('pagehide', save);
  }, []);
}

export default function Index() {
  useStartingPlace();
  return (
    <>
      <ScientificBackground />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Kernel />
        <Experience />
        <Projects />
        <Research />
        <Skills />
        <Education />
        <Contact />
      </main>
    </>
  );
}

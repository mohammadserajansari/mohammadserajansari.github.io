import { useEffect, useRef, useState } from 'react';
import still from '@/assets/background.webp';
import type { Intelligence, Pose } from '@/scene/Intelligence';
import { told as howFar } from '@/scene/views';

// One pose for each part of the page. The stage glides from one to the next and never restarts.
// The story runs from molecules to networks: biology leads in the opening, computation takes over from the biography on.
// air: x and y of the light, its strength, its colour (0 cyan, 0.5 blue, 1 violet), network, data contours.
const REST = { dna: [-0.6, 0.2, -0.1, 0.4, 0.1, 0], head: [0.7, 0.1, -1.05, 2.3, 0] } as Pick<Pose, 'dna' | 'head'>;
const at = (air: Pose['air'], journey: Pose['journey'] = [0.6, 0.2, 0.08, 0, 2]): Pose => ({ ...REST, journey, air });
const WIDE: Record<string, Pose> = {
  home: { dna: [-0.1, 0.27, -0.02, 0.34, 0.094, 1], head: [0.62, 0.02, -1.08, 2.36, 1], journey: [0.2, 0, 0.075, 0, 0], air: [0.3, 0.25, 1.05, 0.42, 0.12, 0] },
  about: at([0.45, 0.1, 1, 0.12, 0, 0], [0.48, 0, 0.074, 0.95, 0]),
  facts: at([-0.4, 0.3, 0.8, 0.6, 0.7, 0], [0.62, 0, 0.09, 0, 2]),
  kernel: at([0.35, 0.2, 1.05, 0.86, 1, 0]),
  experience: at([-0.75, 0, 0.8, 0.5, 0.6, 0]),
  'project-dealership': at([-0.4, 0, 0.95, 0.55, 0.6, 0]),
  'project-recruitment': at([0.45, 0, 0.9, 0.3, 0.75, 0]),
  'project-quantum': at([-0.45, 0, 0.95, 0.85, 0.2, 0.5]),
  'project-mri': at([0.3, 0, 1, 0.22, 0, 0]),
  projects: at([-0.3, 0.3, 0.85, 0.5, 0.5, 0]),
  research: at([0.45, 0.35, 0.95, 0.95, 0.05, 1], [0.62, 0.46, 0.075, 0.42, 3]),
  skills: at([0.5, 0.2, 0.8, 0.5, 1, 0]),
  education: at([-0.35, -0.1, 0.8, 0.15, 0.1, 0.65]),
  contact: at([0.1, -0.35, 0.9, 0.62, 0.16, 0]),
};
const NARROW: Record<string, Pose> = {
  home: { dna: [-0.16, 0.40, -0.55, 0.3, 0.046, 1], head: [0.66, 0.43, -1.08, 1.2, 1], journey: [0, 0.3, 0.045, 0, 0], air: [0.2, 0.5, 1, 0.42, 0.1, 0] },
  about: at([0.1, -0.2, 0.9, 0.12, 0, 0], [0, -0.2, 0.04, 0.65, 0]),
};
/** On a phone the other sections keep the same air, and the text has the screen to itself. */
const narrow = (key: string): Pose => NARROW[key] ?? { ...WIDE[key], journey: [0.4, 0.6, 0.06, WIDE[key].journey[3] * 0.4, WIDE[key].journey[4]], air: WIDE[key].air.map((v, i) => (i === 2 ? v * 0.8 : v)) as Pose['air'] };

const PARTS = 'main > section, .case, .metrics';
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** What the reader is looking at now, and how far through it they are. */
function pose() {
  const middle = innerHeight * 0.55, small = innerWidth < innerHeight * 0.9;
  const here = [...document.querySelectorAll<HTMLElement>(PARTS)].filter((s) => s.getBoundingClientRect().top < middle).at(-1);
  const name = !here ? 'home' : here.className === 'metrics' ? 'facts' : here.id, key = name in WIDE ? name : 'projects';
  const next = structuredClone(small ? narrow(key) : WIDE[key]), box = here?.getBoundingClientRect();
  if (key === 'about') {
    // Molecules, then the mathematics that describes them, then a neural network. The air follows from cyan to violet.
    const words = document.querySelector('.words')!.getBoundingClientRect();
    // On a phone the story passes by with the words instead of being held.
    const told = small ? Math.min(1, Math.max(0, (innerHeight * 0.15 - words.top) / (words.height * 0.5))) : howFar(document.querySelector('.story')!);
    next.journey[4] = told * 2;
    // The helix and the network stand in the open space above the text, not behind its letters.
    if (!small) { next.journey[1] = 0.62 * Math.min(1, told * 2.5); next.journey[2] = mix(0.074, 0.04, Math.max(0, told * 2 - 1)); }
    // Not before the opening's text has left. On a phone, not before the photograph has made room for the words.
    const top = small ? words.top - innerHeight * 0.2 : box!.top;
    next.journey[3] *= Math.min(1, Math.max(0, 1 - top / (innerHeight * 0.3)));
    if (small) next.journey[3] *= Math.min(1, Math.max(0, words.bottom / innerHeight - 0.5) * 4); // gone before the figures below
    next.air[3] = mix(0.05, 0.85, told);
    next.air[4] = Math.max(0, told - 0.6);
  } else if (key === 'experience') {
    // The newest work is at the top: a network. Further down the timeline it returns to molecules.
    const back = Math.min(1, Math.max(0, (middle - box!.top) / box!.height));
    next.air[3] = mix(0.72, 0.05, back);
    next.air[4] = mix(0.95, 0.05, back);
  }
  return next;
}

/** One fixed canvas behind every section. */
export function ScientificBackground() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    const canvas = ref.current!;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let scene: Intelligence | undefined;
    let gone = false;

    const place = () => {
      if (!scene) return;
      scene.aim(pose());
      if (document.hidden) scene.stop();
      else scene.start();
    };
    const point = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') scene?.point((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    };
    const resize = () => { scene?.resize(); place(); };

    import('@/scene/Intelligence')
      .then(async ({ Intelligence }) => {
        if (gone) return;
        const next = new Intelligence(canvas, calm);
        scene = next;
        await next.load();
        if (gone) return;
        place();
        canvas.dataset.ready = '';
      })
      .catch(() => {
        // No WebGL, or a file did not load: a still picture of the same scene takes its place.
        scene?.dispose();
        scene = undefined;
        if (gone) return;
        setFlat(true);
        document.documentElement.dataset.flat = ''; // the pictures inside the page show their stills too
      });
    addEventListener('scroll', place, { passive: true });
    addEventListener('pointermove', point, { passive: true });
    addEventListener('resize', resize);
    document.addEventListener('visibilitychange', place);
    return () => {
      gone = true;
      removeEventListener('scroll', place);
      removeEventListener('pointermove', point);
      removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', place);
      scene?.dispose();
    };
  }, []);

  return (
    <>
      <canvas ref={ref} className="backdrop" hidden={flat} aria-hidden="true" />
      {flat && <img className="backdrop-still" src={still} alt="" />}
    </>
  );
}

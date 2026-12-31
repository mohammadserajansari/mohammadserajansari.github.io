import { useEffect } from 'react';
import { FIELDS, LINKS, PROJECTS, type Project } from '@/data/portfolio';
import { BrainExplorer } from './Brain';
import { Visual } from './Visual';

const DRAWN: Record<string, string> = {
  dealership: 'Speech passing through a ring of agents and coming out as a spoken reply',
  quantum: 'A molecule whose atoms pass messages along their bonds',
  recruitment: 'Patient records passing three code checks, ICD-10, CPT and LOINC, with the matches marked',
  researcher: 'Six agents, from Plan to Report, handing work to one another',
  eccn: 'A product description narrowed through categories and candidates to one code',
  docqa: 'Vector and BM25 rankings merging into one ranking',
  biobert: 'A grid of 4-bit weights with two rows of trained adapters',
  slides: 'Six slide layouts being tried one after another',
  evaluation: 'A chat conversation with each reply being checked',
  paraphrase: 'The words of one sentence reordered by T5 and by GPT-2',
};

function Details({ project: p }: { project: Project }) {
  return (
    <>
      <p className="tagline">{p.tagline}</p>
      <p>{p.text}</p>
      <p className="result">{p.result}</p>
      <p className="stack"><span className="sr-only">Technologies: </span>{p.stack.join(', ')}</p>
      <p>
        <a className="more" href={p.repo ?? LINKS.github} target="_blank" rel="noopener noreferrer">
          {p.repo ? 'View the code' : 'GitHub profile'}<span className="sr-only"> for {p.title}, opens in a new tab</span>
        </a>
      </p>
    </>
  );
}

export function Projects() {
  // A link to a folded project, from the Kernel or from outside, opens it.
  useEffect(() => {
    const open = () => {
      const target = location.hash && document.getElementById(location.hash.slice(1));
      if (target instanceof HTMLDetailsElement) target.open = true;
    };
    open();
    addEventListener('hashchange', open);
    return () => removeEventListener('hashchange', open);
  }, []);

  return (
    <section id="projects" className="projects">
      <header className="lead">
        <h2 className="rise">Featured AI Projects</h2>
        <p>From multi-agent voice systems to quantum-inspired deep learning.</p>
      </header>
      {PROJECTS.filter((p) => p.featured).map((p) => (
        <article className={p.id === 'mri' ? 'case volume' : 'case'} key={p.id} id={`project-${p.id}`}>
          {p.id !== 'mri' && <div className="case-view"><Visual name={p.id} label={DRAWN[p.id]} /></div>}
          <div className="case-text">
            <p className="soft">{FIELDS[p.field]}</p>
            <h3>{p.title}</h3>
            <Details project={p} />
          </div>
          {p.id === 'mri' && <BrainExplorer />}
        </article>
      ))}
      <div className="folded">
        {PROJECTS.filter((p) => !p.featured).map((p) => (
          <details key={p.id} id={`project-${p.id}`}>
            <summary>
              <h3>{p.title}</h3>
              <span className="soft">{FIELDS[p.field]}</span>
            </summary>
            <div>
              <Visual name={p.id} label={DRAWN[p.id]} />
              <div className="case-text"><Details project={p} /></div>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}

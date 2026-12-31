import { LINKS, RESEARCH, THESIS } from '@/data/portfolio';
import { Visual } from './Visual';

export function Research() {
  return (
    <section id="research" className="research">
      <h2 className="rise">Research and Publications</h2>
      <article className="paper">
        <div>
          <p className="venue">{RESEARCH.venue}</p>
          <h3>{RESEARCH.paper}</h3>
          <p className="soft">{RESEARCH.published}. ACS Omega {RESEARCH.issue}.</p>
          <p className="authors">{RESEARCH.authors.map((a, i) => <span key={a}>{i > 0 && ', '}{a === 'Mohammad Seraj' ? <strong>{a}</strong> : a}</span>)}</p>
          <p>{RESEARCH.text}</p>
          <a className="button" href={LINKS.paper} target="_blank" rel="noopener noreferrer">
            Read the paper<span className="sr-only">, opens in a new tab</span>
          </a>
        </div>
        <figure>
          <Visual name="quantum" label="A molecular graph with message passing between atoms" />
          <table>
            <caption>{RESEARCH.method} R² for logP prediction, from the published abstract.</caption>
            <thead><tr><th scope="col">Model</th><th scope="col">R²</th></tr></thead>
            <tbody>{RESEARCH.results.map((r) => <tr key={r.name}><th scope="row">{r.name}</th><td>{r.value}</td></tr>)}</tbody>
          </table>
        </figure>
      </article>
      <article className="thesis" id="thesis">
        <div>
          <p className="soft">Master’s Thesis, IIIT-D</p>
          <h3>{THESIS.title}</h3>
        </div>
        <div>
          <p>{THESIS.text}</p>
          <p><a className="more" href="#project-mri">Open the volumetric view</a></p>
        </div>
      </article>
    </section>
  );
}

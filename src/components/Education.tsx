import { ArrowUpRight } from 'lucide-react';
import { education, links } from '@/data/portfolio';

export function Education() {
  return (
    <section id="education" className="section">
      <h2 className="section-title">Education and research</h2>
      <div className="rows">
        {education.map((item) => (
          <article key={item.degree} className="row">
            <header>
              <h3>{item.degree}</h3>
              <p className="muted">{item.years}</p>
            </header>
            <div>
              <p className="lead">{item.school}</p>
              <p>{item.note}</p>
            </div>
          </article>
        ))}
        <article className="row">
          <header>
            <h3>Research paper</h3>
            <p className="muted">Co-author</p>
          </header>
          <div>
            <p className="lead">Quantum-Physics Inspired ML Model for Partition Coefficient Prediction</p>
            <p>Manuscript ct-2026-00508r, submitted to the Journal of Chemical Theory and Computation (under review).</p>
            <a className="text-link" href={links.paper} target="_blank" rel="noopener noreferrer">
              Read on ACS Publications <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </div>
        </article>
        <article className="row">
          <header>
            <h3>All India Rank 133</h3>
            <p className="muted">2022</p>
          </header>
          <div>
            <p className="lead">DBT GAT-B</p>
            <p>National biotechnology aptitude examination, Department of Biotechnology, Government of India.</p>
          </div>
        </article>
      </div>
    </section>
  );
}

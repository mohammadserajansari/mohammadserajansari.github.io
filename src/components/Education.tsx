import { EDUCATION, HONOR } from '@/data/portfolio';

export function Education() {
  return (
    <section id="education" className="education">
      <header className="lead">
        <h2 className="rise">Education & Honors</h2>
        <p>Rigorous computational and mathematical foundation grounded at premier institutions.</p>
      </header>
      <div className="degrees">
        {EDUCATION.map((e) => (
          <article key={e.id}>
            <h3>{e.degree}</h3>
            <p className="where">{e.school}</p>
            <p className="soft">{e.dates}, {e.location}</p>
            {e.note && <p>{e.note}</p>}
            <h4>Core focus</h4>
            <ul>{e.focus.map((f) => <li key={f}>{f}</li>)}</ul>
          </article>
        ))}
      </div>
      <article className="honor" id="honor">
        <p className="rank" aria-hidden="true">133</p>
        <div>
          <h3>{HONOR.title}</h3>
          <p className="where">{HONOR.org}</p>
          <p>{HONOR.text}</p>
        </div>
      </article>
    </section>
  );
}

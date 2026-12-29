import { experiences } from '@/data/portfolio';

export function Experience() {
  return (
    <section id="experience" className="section">
      <h2 className="section-title">Experience</h2>
      <div className="rows">
        {experiences.map((job) => (
          <article key={job.company} className="row">
            <header>
              <h3>{job.role}</h3>
              <p>{job.company}</p>
              <p className="muted">
                {job.duration}
                <br />
                {job.location}
              </p>
            </header>
            <div>
              <p className="lead">{job.summary}</p>
              <ul>
                {job.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
              <p className="muted">{job.techStack.join(', ')}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

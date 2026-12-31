import { EXPERIENCE } from '@/data/portfolio';
import { DnaRail, DnaStrip } from './Dna';

export function Experience() {
  return (
    <section id="experience" className="experience">
      <h2 className="rise">Experience in AI and research</h2>
      <DnaStrip />
      <div className="journey">
        <DnaRail />
        <ol>
          {EXPERIENCE.map((job) => (
            <li key={job.id} id={`role-${job.id}`}>
              <div className="when">
                <p>{job.dates}</p>
                <p className="soft">{job.type}<br />{job.location}</p>
              </div>
              <div className="what">
                <h3>{job.role}</h3>
                <p className="where">{job.company}</p>
                <p className="summary">{job.summary}</p>
                <ul>{job.points.map((point) => <li key={point}>{point}</li>)}</ul>
                <p className="stack"><span className="sr-only">Technologies: </span>{job.stack.join(', ')}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

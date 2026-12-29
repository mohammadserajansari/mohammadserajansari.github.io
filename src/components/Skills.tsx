import { skills } from '@/data/portfolio';

export function Skills() {
  return (
    <section id="skills" className="section">
      <h2 className="section-title">Skills</h2>
      <dl className="skills">
        {skills.map((group) => (
          <div key={group.title}>
            <dt>{group.title}</dt>
            {group.skills.map((skill) => (
              <dd key={skill}>{skill}</dd>
            ))}
          </div>
        ))}
      </dl>
    </section>
  );
}

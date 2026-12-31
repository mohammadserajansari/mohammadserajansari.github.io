import { useState } from 'react';
import { SKILLS } from '@/data/portfolio';
import { RELATIONS } from '@/kernel/relations';

export function Skills() {
  const [picked, setPicked] = useState(RELATIONS.find((s) => s.works.length > 5)!);
  const kinds = [
    ['Projects', picked.works.filter((w) => w.work.kind === 'project')],
    ['Experience and research', picked.works.filter((w) => w.work.kind === 'role')],
  ] as const;

  return (
    <section id="skills" className="skills">
      <header className="lead">
        <h2 className="rise">Technical Stack & Core Skills</h2>
        <p>A comprehensive, battle-tested stack spanning LLMs, agentic swarms, clinical RAG, and deep learning.</p>
      </header>
      <div className="skill-map">
        <div className="skill-groups">
          {SKILLS.map((group) => (
            <div key={group.id}>
              <h3>{group.title}</h3>
              <ul>
                {RELATIONS.filter((s) => s.groupId === group.id).map((skill) => (
                  <li key={skill.id}>
                    <button type="button" id={`skill-${skill.id}`} aria-pressed={picked === skill} data-related={picked.related.includes(skill.id) || undefined} onClick={() => setPicked(skill)}>
                      {skill.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <aside aria-live="polite" aria-label="Work that uses the selected skill" tabIndex={0}>
          <div key={picked.id}>
            <h3>{picked.name}</h3>
            {picked.works.length === 0 && (
              <p>No role or project on this page names this skill directly. It is part of the wider toolkit in {picked.group}.</p>
            )}
            {kinds.map(([title, works]) => works.length > 0 && (
              <div key={title}>
                <h4>{title}</h4>
                <ul>
                  {works.map(({ work, why }) => (
                    <li key={work.id}>
                      <a href={work.href}>{work.name}{work.place && `, ${work.place}`}</a>
                      <p>{why}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {picked.related.length > 0 && <p className="soft">Skills used in the same work are marked in the list.</p>}
          </div>
        </aside>
      </div>
    </section>
  );
}

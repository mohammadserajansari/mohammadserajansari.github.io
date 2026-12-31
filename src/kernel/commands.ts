// Every command the terminal understands. Answers come only from the portfolio data. Nothing is generated.
import { ABOUT, CONTACT, EDUCATION, EXPERIENCE, FIELDS, HONOR, LINKS, PROFILE, PROJECTS, RESEARCH, SKILLS, THESIS } from '../data/portfolio.ts';
import { RELATIONS } from './relations.ts';

export interface Row { name: string; text?: string; href?: string; run?: string }
export interface Output {
  status: 'done' | 'not found' | 'clear';
  text?: string[];
  rows?: Row[];
  /** The record in the graph that this answer is about. */
  node?: string;
}
interface Command { use: string; about: string; run: (argument: string) => Output }

const done = (o: Omit<Output, 'status'>): Output => ({ status: 'done', ...o });
const words = (s: string) => s.toLowerCase().match(/[a-z0-9.+]+/g) ?? [];

/** The one entry whose own words contain every word asked for, or nothing. */
function pick<T>(all: T[], asked: string, describe: (item: T) => string) {
  const wanted = words(asked);
  const hits = all.filter((item) => { const own = words(describe(item)); return wanted.every((w) => own.some((o) => o.startsWith(w))); });
  return wanted.length ? hits[0] : undefined;
}
const missing = (what: string, asked: string, rows: Row[]): Output => ({ status: 'not found', text: [`No public ${what} matches “${asked}”.`, `These are available:`], rows });

const projectRows = PROJECTS.map((p): Row => ({ name: p.title, text: p.tagline, run: `project ${p.id}` }));
const roleRows = EXPERIENCE.map((e): Row => ({ name: `${e.role}, ${e.company}`, text: e.dates, run: `experience ${e.id}` }));

export const COMMANDS: Record<string, Command> = {
  help: { use: 'help', about: 'Show every command', run: () => done({ rows: Object.values(COMMANDS).map((c) => ({ name: c.use, text: c.about, run: c.use.includes('<') ? undefined : c.use })) }) },
  whoami: { use: 'whoami', about: 'Whose portfolio this is', run: () => done({ node: 'profile', text: [`${PROFILE.name}. ${PROFILE.role}.`, PROFILE.credential] }) },
  profile: { use: 'profile', about: 'A short professional introduction', run: () => done({ node: 'profile', text: [PROFILE.role, PROFILE.intro] }) },
  about: { use: 'about', about: 'The professional biography', run: () => done({ node: 'profile', text: ABOUT.story, rows: [{ name: 'Read the About section', href: '#about' }] }) },
  experience: {
    use: 'experience <company>',
    about: 'Professional experience, or one role in full',
    run: (a) => {
      if (!a) return done({ node: 'experience', rows: roleRows });
      const e = pick(EXPERIENCE, a, (x) => `${x.id} ${x.company} ${x.role}`);
      return e
        ? done({ node: `role-${e.id}`, text: [`${e.role}, ${e.company}`, `${e.dates}, ${e.location}`, e.summary], rows: [...e.points.map((name) => ({ name })), { name: 'Open this role', href: `#role-${e.id}` }] })
        : missing('role', a, roleRows);
    },
  },
  education: { use: 'education', about: 'Degrees', run: () => done({ node: 'education', rows: EDUCATION.map((e) => ({ name: e.degree, text: `${e.school}, ${e.dates}`, href: '#education' })) }) },
  achievements: { use: 'achievements', about: 'National rank', run: () => done({ node: 'honor', text: [HONOR.title, HONOR.org, HONOR.text] }) },
  skills: { use: 'skills', about: 'Technical expertise by group', run: () => done({ node: 'skills', rows: SKILLS.map((g) => ({ name: g.title, text: g.items.join(', ') })) }) },
  skill: {
    use: 'skill <name>',
    about: 'Where one skill has been used',
    run: (a) => {
      const s = pick(RELATIONS, a, (x) => x.name);
      const some = ['LangChain & LangGraph', 'PyTorch & PyTorch Geometric', 'RDKit Cheminformatics', 'FastAPI High-Speed Microservices'];
      if (!s) return a ? missing('skill', a, some.map((name) => ({ name, run: `skill ${words(name)[0]}` }))) : { status: 'not found', text: ['Add a skill name, for example:'], rows: [{ name: 'skill langgraph', run: 'skill langgraph' }] };
      return done({
        node: `skills-${s.groupId}`,
        text: [s.name, s.works.length ? 'Used in:' : 'No role or project on this page names this skill directly.'],
        rows: s.works.map(({ work, why }) => ({ name: work.place ? `${work.name}, ${work.place}` : work.name, text: why, href: work.href })),
      });
    },
  },
  projects: { use: 'projects', about: 'All public projects', run: () => done({ node: 'projects', rows: projectRows }) },
  project: {
    use: 'project <name>',
    about: 'One project in full',
    run: (a) => {
      if (!a) return done({ node: 'projects', text: ['Add a project name, or pick one:'], rows: projectRows });
      const p = pick(PROJECTS, a, (x) => `${x.id} ${x.title}`);
      return p
        ? done({ node: `project-${p.id}`, text: [p.title, `${FIELDS[p.field]}. ${p.tagline}.`, p.text, `Built with ${p.stack.join(', ')}.`], rows: [{ name: 'Open this project', href: `#project-${p.id}` }, ...(p.repo ? [{ name: 'View the code', href: p.repo }] : [])] })
        : missing('project', a, projectRows);
    },
  },
  research: { use: 'research', about: 'Research and publications', run: () => done({ node: 'research', rows: [{ name: RESEARCH.paper, text: `${RESEARCH.venue}. ${RESEARCH.published}.`, run: 'publication' }, { name: THESIS.title, text: `Master’s thesis. ${THESIS.text}`, href: '#thesis' }] }) },
  publication: { use: 'publication', about: 'The published paper', run: () => done({ node: 'paper', text: [RESEARCH.paper, `${RESEARCH.venue}, ${RESEARCH.issue}. ${RESEARCH.published}.`, RESEARCH.authors.join(', '), RESEARCH.text, RESEARCH.method], rows: [{ name: 'Read the paper', href: LINKS.paper }] }) },
  'drug-discovery': {
    use: 'drug-discovery',
    about: 'Computational drug discovery work',
    run: () => done({
      node: 'project-quantum',
      rows: [
        ...PROJECTS.filter((p) => p.id === 'quantum').map((p) => ({ name: p.title, text: p.text, href: '#project-quantum' })),
        ...EXPERIENCE.filter((e) => ['neurocare', 'independent'].includes(e.id)).map((e) => ({ name: `${e.role}, ${e.company}`, text: e.summary, href: `#role-${e.id}` })),
        { name: 'Published paper', text: `${RESEARCH.venue}, ${RESEARCH.issue}`, run: 'publication' },
      ],
    }),
  },
  contact: { use: 'contact', about: 'How to get in touch', run: () => done({ node: 'contact', text: [CONTACT.text, `Based in ${CONTACT.location}.`], rows: [{ name: 'Open the contact form', href: '#contact' }, { name: 'LinkedIn', href: LINKS.linkedin }, { name: 'GitHub', href: LINKS.github }] }) },
  github: { use: 'github', about: 'Public code', run: () => done({ node: 'github', rows: [{ name: 'github.com/mohammadserajansari', href: LINKS.github }, ...PROJECTS.filter((p) => p.repo).map((p) => ({ name: p.title, href: p.repo }))] }) },
  linkedin: { use: 'linkedin', about: 'Professional profile', run: () => done({ node: 'linkedin', rows: [{ name: 'linkedin.com/in/ansariserajmd', href: LINKS.linkedin }] }) },
  resume: { use: 'resume', about: 'Download the résumé', run: () => done({ node: 'profile', rows: [{ name: 'Download the résumé (PDF)', href: LINKS.resume }] }) },
  system: { use: 'system', about: 'What the Neural Kernel is', run: () => done({ text: ['The Neural Kernel is the command interface to this portfolio.', 'Each command reads the public records on this page and lights up the matching record in the graph.'] }) },
  clear: { use: 'clear', about: 'Clear the screen', run: () => ({ status: 'clear' }) },
};

const NAMES = Object.keys(COMMANDS);

/** How many single-letter edits turn one word into another. */
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** Supported commands close to what was typed: misspellings first, then commands mentioned in a sentence. */
export function suggest(typed: string): string[] {
  const said = typed.toLowerCase().match(/[a-z-]+/g) ?? [];
  const near = NAMES
    .map((name) => ({ name, score: Math.min(...said.map((w) => (w.length > 2 && name.startsWith(w) ? 0 : distance(w, name) / name.length)), 1) }))
    .filter((n) => n.score <= 0.4)
    .sort((a, b) => a.score - b.score)
    .slice(0, 3)
    .map((n) => n.name);
  return near.length ? near : ['profile', 'projects', 'research'];
}

export const complete = (typed: string) => (typed ? NAMES.filter((n) => n.startsWith(typed.toLowerCase())) : []);

export function run(typed: string): Output {
  const [name, ...rest] = typed.trim().replace(/\s+/g, ' ').split(' ');
  const command = NAMES.includes(name.toLowerCase()) ? COMMANDS[name.toLowerCase()] : undefined;
  if (!command || (rest.length && !command.use.includes('<')))
    return {
      status: 'not found',
      text: ['Command not recognized.', 'Please use one of the supported commands. Type ‘help’ to see available commands.'],
      rows: [...suggest(typed), 'help'].map((c) => ({ name: c, text: COMMANDS[c].about, run: c })),
    };
  return command.run(rest.join(' '));
}

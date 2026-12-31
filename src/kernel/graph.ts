// The Kernel's map of the portfolio. Every line is a stated relationship between two records.
import { CONTACT, EDUCATION, EXPERIENCE, HONOR, LINKS, PROFILE, PROJECTS, RESEARCH, SKILLS, THESIS } from '../data/portfolio.ts';
import { RELATIONS } from './relations.ts';

export const CATEGORIES = ['projects', 'skills', 'contact', 'education', 'experience', 'research'] as const;
export type Category = (typeof CATEGORIES)[number];

export interface Node { id: string; label: string; category: Category | 'profile'; kind: 'profile' | 'category' | 'record'; text: string; href: string }
export interface Edge { from: string; to: string; label: string }

const SHORT: Record<string, string> = {
  dealership: 'Voice agent', recruitment: 'Patient recruitment', quantum: 'Molecular GNN', mri: '3D MRI', researcher: 'Research agents', eccn: 'ECCN RAG',
  docqa: 'Document Q&A', biobert: 'BioBERT', slides: 'PowerPoint', evaluation: 'Chatbot evaluation', paraphrase: 'Text transformer',
  mgt: 'MGT', independent: 'Independent research', anervea: 'Anervea', neurocare: 'NeuroCare-eLab', thesis: 'IIIT-D thesis',
  mtech: 'Computational Biology', btech: 'Biotechnology',
  genai: 'Generative AI', rag: 'RAG & databases', deep: 'Deep learning', cloud: 'Cloud & MLOps', biology: 'Comp. biology', languages: 'Languages & tools',
};

const category = (id: Category, label: string, text: string): Node => ({ id, label, category: id, kind: 'category', text, href: `#${id}` });
const record = (id: string, label: string, of: Category, text: string, href: string): Node => ({ id, label, category: of, kind: 'record', text, href });

export const NODES: Node[] = [
  { id: 'profile', label: PROFILE.name, category: 'profile', kind: 'profile', text: `${PROFILE.role}. ${PROFILE.credential}.`, href: '#about' },
  category('education', 'Education', 'Two degrees, in computational biology and biotechnology, and a national rank.'),
  category('experience', 'Experience', 'Five roles across AI engineering and research.'),
  category('research', 'Research', 'A published paper and a Master’s thesis.'),
  category('projects', 'Projects', `${PROJECTS.length} projects, from voice agents to molecular graph networks.`),
  category('skills', 'Technical skills', `${RELATIONS.length} skills in ${SKILLS.length} groups.`),
  category('contact', 'Contact', CONTACT.text),
  ...EDUCATION.map((e) => record(`education-${e.id}`, SHORT[e.id], 'education', `${e.degree}, ${e.school}, ${e.dates}.`, '#education')),
  record('honor', 'All India Rank 133', 'education', `${HONOR.title}. ${HONOR.text}`, '#honor'),
  ...EXPERIENCE.map((e) => record(`role-${e.id}`, SHORT[e.id], 'experience', `${e.role}, ${e.company}, ${e.dates}.`, `#role-${e.id}`)),
  record('paper', 'ACS Omega paper', 'research', `${RESEARCH.paper}. ${RESEARCH.venue}, ${RESEARCH.issue}.`, '#research'),
  record('thesis', 'Master’s thesis', 'research', `${THESIS.title}. ${THESIS.text}`, '#thesis'),
  ...PROJECTS.map((p) => record(`project-${p.id}`, SHORT[p.id], 'projects', `${p.title}. ${p.tagline}.`, `#project-${p.id}`)),
  ...SKILLS.map((g) => record(`skills-${g.id}`, SHORT[g.id], 'skills', `${g.title}: ${g.items.join(', ')}.`, '#skills')),
  record('email', 'Email', 'contact', 'Send a message with the contact form, or by email.', '#contact'),
  record('linkedin', 'LinkedIn', 'contact', 'Professional profile and messages.', LINKS.linkedin),
  record('github', 'GitHub', 'contact', 'Public code for the projects on this page.', LINKS.github),
];

/** One line from a piece of work to each skill group it draws on, naming the skills. */
const uses = (workId: string): Edge[] =>
  SKILLS.flatMap((g) => {
    const names = RELATIONS.filter((s) => s.groupId === g.id && s.works.some((w) => w.work.id === workId)).map((s) => s.name);
    return names.length ? [{ from: workId, to: `skills-${g.id}`, label: `uses ${names.join(', ')}` }] : [];
  });

export const EDGES: Edge[] = [
  ...CATEGORIES.map((c): Edge => ({ from: 'profile', to: c, label: 'has' })),
  ...NODES.filter((n) => n.kind === 'record').map((n): Edge => ({ from: n.category, to: n.id, label: 'includes' })),
  ...PROJECTS.flatMap((p): Edge[] => [...uses(`project-${p.id}`), ...(p.madeAt ? [{ from: `role-${p.madeAt}`, to: `project-${p.id}`, label: 'where it was done' }] : [])]),
  ...EXPERIENCE.flatMap((e) => uses(`role-${e.id}`)),
  { from: 'paper', to: 'project-quantum', label: 'published result of this research' },
  { from: 'paper', to: 'role-independent', label: 'published during this role' },
  { from: 'thesis', to: 'project-mri', label: 'the same work' },
  { from: 'thesis', to: 'role-thesis', label: 'written in this role' },
  { from: 'thesis', to: 'education-mtech', label: 'part of this degree' },
];

/** Everything wrong with a graph, in words. An empty list means it is sound. */
export function problems(nodes: Node[], edges: Edge[]): string[] {
  const found: string[] = [];
  const byId = new Map(nodes.map((n) => [n.id, n]));
  if (byId.size !== nodes.length) found.push('Two nodes share an id');
  const seen = new Set<string>();
  for (const { from, to, label } of edges) {
    const key = [from, to].sort().join(' ');
    if (!byId.has(from) || !byId.has(to)) found.push(`Missing node: ${from} to ${to}`);
    if (from === to) found.push(`Points to itself: ${from}`);
    if (seen.has(key)) found.push(`Repeated: ${key}`);
    if (!label) found.push(`Says nothing: ${key}`);
    seen.add(key);
  }
  for (const n of nodes) {
    const parents = edges.filter((e) => e.to === n.id && ['profile', 'category'].includes(byId.get(e.from)?.kind ?? ''));
    const expected = n.kind === 'record' ? n.category : 'profile';
    if (n.kind !== 'profile' && (parents.length !== 1 || parents[0].from !== expected)) found.push(`Wrong category: ${n.id}`);
  }
  return found;
}

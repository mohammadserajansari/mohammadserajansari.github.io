// Run with: npm test
import assert from 'node:assert/strict';
import test from 'node:test';
import { PROJECTS, SKILLS } from '../src/data/portfolio.ts';
import { COMMANDS, run, suggest } from '../src/kernel/commands.ts';
import { EDGES, NODES, problems } from '../src/kernel/graph.ts';
import { RELATIONS, WORK } from '../src/kernel/relations.ts';

test('the graph is sound, and the check notices each kind of fault', () => {
  assert.deepEqual(problems(NODES, EDGES), []);
  const bad = (edge: Partial<(typeof EDGES)[0]>, expected: RegExp) =>
    assert.match(problems(NODES, [...EDGES, { from: 'profile', to: 'paper', label: 'x', ...edge }]).join('\n'), expected);
  bad({ to: 'nowhere' }, /Missing node/);
  bad({ to: 'profile' }, /itself/);
  bad({ to: 'skills' }, /Repeated/);
  bad({}, /Wrong category: paper/);
  assert.match(problems([...NODES, NODES[1]], EDGES).join(), /share an id/);
});

test('every command answers, and points at a record that exists', () => {
  const ids = new Set(NODES.map((n) => n.id));
  for (const name of Object.keys(COMMANDS)) {
    const out = run(name);
    assert.ok(out.status === 'clear' || out.text?.length || out.rows?.length, name);
    if (out.node) assert.ok(ids.has(out.node), `${name}: ${out.node}`);
    for (const row of out.rows ?? []) if (row.run) assert.equal(run(row.run).status === 'not found', false, row.run);
  }
  for (const p of PROJECTS) assert.equal(run(`project ${p.id}`).node, `project-${p.id}`);
});

test('unknown input is refused with suggestions, never answered', () => {
  for (const typed of ['hello there', 'sudo rm -rf /', 'constructor', '__proto__', 'projects now', '<img src=x>']) {
    const out = run(typed);
    assert.equal(out.status, 'not found', typed);
    assert.equal(out.text![0], 'Command not recognized.');
    assert.ok(out.rows!.length >= 2);
  }
  assert.equal(suggest('projcts')[0], 'projects');
  assert.ok(suggest('show me his research').includes('research'));
});

test('every skill has a unique id, and its links lead to real work', () => {
  assert.equal(RELATIONS.length, SKILLS.flatMap((g) => g.items).length);
  assert.equal(new Set(RELATIONS.map((s) => s.id)).size, RELATIONS.length);
  const works = new Set(WORK.map((w) => w.id)), skills = new Set(RELATIONS.map((s) => s.id));
  for (const s of RELATIONS) {
    for (const w of s.works) { assert.ok(works.has(w.work.id)); assert.ok(w.why); }
    assert.ok(s.related.every((id) => skills.has(id) && id !== s.id));
  }
  // The skills that no role or project names. Anything new here means a missing name in relations.ts.
  assert.deepEqual(RELATIONS.filter((s) => !s.works.length).map((s) => s.name), [
    'Reciprocal Rank Fusion (RRF)', 'spaCy & NLTK Text Processing', 'MLflow & Model Tracking',
    'EHR & Clinical Claims Ingestion', 'Linux / Bash Scripting', 'VS Code & PyCharm', 'Google Colab Pro & Jupyter',
  ]);
});

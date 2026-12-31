import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { CATEGORIES, EDGES, NODES, problems, type Node } from '@/kernel/graph';

if (import.meta.env.DEV) problems(NODES, EDGES).forEach((p) => console.error('Kernel graph:', p));

const W = 1000, H = 720;
const byId = new Map(NODES.map((n) => [n.id, n]));

/** The profile in the middle, its categories around it, and each category's records fanned out behind it. */
const AT = (() => {
  const at: Record<string, { x: number; y: number }> = { profile: { x: W / 2, y: H / 2 } };
  const groups = CATEGORIES.map((c) => NODES.filter((n) => n.kind === 'record' && n.category === c));
  const GAP = 1.3;
  const total = groups.reduce((sum, g) => sum + g.length + GAP, 0);
  let turn = -(groups[0].length - 1) / 2; // the first category is centred on the right
  groups.forEach((records, i) => {
    const place = (slot: number, reach: number) => { const a = (slot / total) * Math.PI * 2; return { x: W / 2 + Math.cos(a) * 310 * reach, y: H / 2 + Math.sin(a) * 290 * reach }; };
    at[CATEGORIES[i]] = place(turn + (records.length - 1) / 2, 0.52);
    records.forEach((r, j) => { at[r.id] = place(turn + j, 1); });
    turn += records.length + GAP;
  });
  return at;
})();

const path = (from: string, to: string) => {
  const a = AT[from], b = AT[to];
  if (byId.get(from)!.kind !== 'record') return `M${a.x} ${a.y}L${b.x} ${b.y}`;
  // Links between two records bend through the middle, clear of the other records.
  const x = W / 2 + ((a.x + b.x) / 2 - W / 2) * 0.35, y = H / 2 + ((a.y + b.y) / 2 - H / 2) * 0.35;
  return `M${a.x} ${a.y}Q${x} ${y} ${b.x} ${b.y}`;
};

const linksOf = (id: string) => EDGES.filter((e) => e.from === id || e.to === id);

interface Props { active: string; onPick: (id: string) => void }

export function NeuralGraph({ active, onPick }: Props) {
  const [hover, setHover] = useState('');
  const svg = useRef<SVGSVGElement>(null);
  const lit = hover || active;
  const near = useMemo(() => new Set(linksOf(lit).flatMap((e) => [e.from, e.to])), [lit]);
  const node = byId.get(active) ?? NODES[0];

  // One tab stop for the whole graph. The arrow keys move between records.
  const move = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = NODES[(NODES.indexOf(node) + step + NODES.length) % NODES.length].id;
    onPick(next);
    svg.current!.querySelector<SVGGElement>(`[data-id="${next}"]`)!.focus();
  };

  return (
    <div className="graph">
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Map of the portfolio. Use the arrow keys to move between records." onKeyDown={move}>
        {EDGES.map((e) => (
          <path
            key={`${e.from} ${e.to}`}
            d={path(e.from, e.to)}
            className={byId.get(e.from)!.kind === 'record' ? 'edge cross' : 'edge'}
            data-category={byId.get(e.to)!.category}
            data-lit={e.from === lit || e.to === lit || undefined}
          />
        ))}
        {NODES.map((n, i) => {
          const { x, y } = AT[n.id];
          // Labels sit outside the ring. At the top and bottom they take turns at two heights, to stay apart.
          const side = n.kind !== 'record' ? 0 : x < W / 2 - 110 ? -1 : x > W / 2 + 110 ? 1 : 0;
          const drop = n.kind === 'record' ? (i % 2) * 40 : 0;
          const lean = { experience: 1, research: -1 }[n.id] ?? 0; // these two are close together
          return (
            <g
              key={n.id}
              data-id={n.id}
              data-category={n.category}
              className={`node ${n.kind}`}
              data-near={near.has(n.id) || undefined}
              data-lit={n.id === lit || undefined}
              role="button"
              tabIndex={n.id === node.id ? 0 : -1}
              aria-pressed={n.id === active}
              aria-label={`${n.label}${n.kind === 'record' ? `, ${byId.get(n.category)!.label}` : ''}`}
              transform={`translate(${x} ${y})`}
              onClick={() => onPick(n.id)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(n.id); } }}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHover(n.id); }}
              onPointerLeave={() => setHover('')}
            >
              <circle className="hit" r="27" />
              <circle className="halo" />
              <circle className="core" />
              <text x={side * 18 + lean * 14} y={side ? 6 : n.kind === 'profile' ? 50 : y > H / 2 || n.kind === 'category' ? 34 + drop : -20 - drop} textAnchor={side - lean > 0 ? 'start' : side - lean ? 'end' : 'middle'}>{n.label}</text>
            </g>
          );
        })}
      </svg>
      <Card node={node} onPick={onPick} />
    </div>
  );
}

function Card({ node, onPick }: { node: Node; onPick: (id: string) => void }) {
  const others = linksOf(node.id)
    .filter((e) => byId.get(e.from)!.kind === 'record' && byId.get(e.to)!.kind === 'record')
    .map((e) => ({ other: byId.get(e.from === node.id ? e.to : e.from)!, label: e.label }));
  const outside = node.href.startsWith('http');
  return (
    <div className="graph-card" aria-live="polite" key={node.id}>
      <p className="graph-title" data-category={node.category}>{node.label}</p>
      <p>{node.text}</p>
      {others.length > 0 && (
        <ul>
          {others.map(({ other, label }) => (
            <li key={other.id}><button type="button" onClick={() => onPick(other.id)}>{other.label}</button> <span className="soft">{label}</span></li>
          ))}
        </ul>
      )}
      <a className="more" href={node.href} target={outside ? '_blank' : undefined} rel={outside ? 'noopener noreferrer' : undefined}>
        {outside ? `Open ${node.label}` : 'Go to this section'}<span className="sr-only">{outside ? ', opens in a new tab' : `: ${node.label}`}</span>
      </a>
    </div>
  );
}

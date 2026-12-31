// One drawing per project. Each shows how that project works, never an invented screenshot or measurement.
export interface Ink { line: string; soft: string; a: string; b: string; c: string; ground: string }
export const NIGHT: Ink = { line: '#e7eefa', soft: '#7485a3', a: '#3d7bff', b: '#5fe0ff', c: '#a594ff', ground: '#0a0f1a' };

type Draw = (c: CanvasRenderingContext2D, w: number, h: number, t: number, ink: Ink) => void;

const TAU = Math.PI * 2;
const dot = (c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) => {
  c.fillStyle = color; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill();
};
const line = (c: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, width = 1.2) => {
  c.strokeStyle = color; c.lineWidth = width; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
};
const box = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, stroke?: string, fill?: string) => {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.2; c.stroke(); }
};
const text = (c: CanvasRenderingContext2D, s: string, x: number, y: number, color: string, size: number, align: CanvasTextAlign = 'center') => {
  c.fillStyle = color; c.font = `500 ${size}px "Host Grotesk Variable", sans-serif`; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
};
const along = (t: number, speed: number, offset = 0) => (((t * speed + offset) % 1) + 1) % 1;

// Speech in, a guarded decision, speech out.
const dealership: Draw = (c, w, h, t, k) => {
  const n = 64, mid = h * 0.5, s = Math.min(w, h);
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), x = w * 0.07 + u * w * 0.86;
    const gate = Math.abs(u - 0.5);
    if (gate < 0.15) continue;
    const voice = Math.abs(Math.sin(i * 0.9 + t * 3) * Math.sin(i * 0.31 - t * 1.4)) * Math.sin(Math.min(1, gate * 2.2) * Math.PI);
    const tall = u < 0.5 ? voice * s * 0.36 : (0.35 + 0.65 * Math.abs(Math.sin(i * 0.5 - t * 2.4))) * Math.sin((u - 0.64) / 0.36 * Math.PI) * s * 0.26;
    c.lineCap = 'round';
    line(c, x, mid - tall - 2, x, mid + tall + 2, u < 0.5 ? k.line : k.a, Math.max(2, w * 0.0055));
  }
  for (let r = 0; r < 3; r++) {
    c.strokeStyle = r === 1 ? k.b : k.soft; c.lineWidth = r === 1 ? 2.4 : 1.2;
    c.beginPath(); c.arc(w / 2, mid, s * (0.075 + r * 0.035), t * (r - 1.4) , t * (r - 1.4) + TAU * (0.6 + r * 0.1)); c.stroke();
  }
  dot(c, w / 2, mid, s * 0.03, k.line);
  text(c, 'Speech to text', w * 0.24, h * 0.9, k.soft, 14); text(c, 'Agents and guardrails', w * 0.5, h * 0.12, k.soft, 14); text(c, 'Text to speech', w * 0.77, h * 0.9, k.soft, 14);
};

// A fused-ring molecule passing messages between its atoms.
const ATOMS = [[-2, 0], [-1.5, -0.87], [-0.5, -0.87], [0, 0], [-0.5, 0.87], [-1.5, 0.87], [1, 0], [1.5, -0.87], [2.5, -0.87], [3, 0], [2.5, 0.87], [1.5, 0.87], [-3, 0], [-2, 1.73], [3, -1.73], [4, 0]];
const BONDS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [3, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 6], [0, 12], [5, 13], [8, 14], [9, 15]];
const quantum: Draw = (c, w, h, t, k) => {
  const s = Math.min(w / 8.8, h / 4.8), turn = Math.sin(t * 0.25) * 0.5;
  const at = ATOMS.map(([x, y]) => { const px = x - 0.5; return [w / 2 + px * s * Math.cos(turn), h / 2 + (y + px * 0.16 * Math.sin(turn)) * s]; });
  BONDS.forEach(([a, b], i) => {
    line(c, at[a][0], at[a][1], at[b][0], at[b][1], k.soft, 2);
    if (i % 2 === 0 && i < 13) line(c, at[a][0] + 4, at[a][1] + 5, at[b][0] + 4, at[b][1] + 5, k.soft, 1);
    const u = along(t, 0.45, i * 0.27), p = i % 2 ? u : 1 - u;
    dot(c, at[a][0] + (at[b][0] - at[a][0]) * p, at[a][1] + (at[b][1] - at[a][1]) * p, 3.2 * Math.sin(u * Math.PI), k.b);
  });
  at.forEach(([x, y], i) => {
    const hetero = i === 13 || i === 14, pulse = 0.5 + 0.5 * Math.sin(t * 1.6 - i * 0.7);
    // Electron density around each atom: the quantum descriptors.
    c.globalAlpha = 0.1 + 0.12 * pulse; dot(c, x, y, s * (0.36 + 0.12 * pulse), i % 3 ? k.a : k.c); c.globalAlpha = 1;
    dot(c, x, y, s * (hetero ? 0.2 : 0.13), hetero ? k.c : i === 12 || i === 15 ? k.b : k.line);
  });
};

// Patient records checked against a trial's codes. Those that pass every check form the cohort.
const recruitment: Draw = (c, w, h, t, k) => {
  const rows = 9, gates = [0.36, 0.53, 0.7], names = ['ICD-10', 'CPT', 'LOINC'], sweep = along(t, 0.1);
  gates.forEach((g, i) => { box(c, g * w - w * 0.045, h * 0.15, w * 0.09, h * 0.74, 8, k.soft); text(c, names[i], g * w, h * 0.09, k.line, 14); });
  for (let r = 0; r < rows; r++) {
    const y = h * (0.2 + (r / (rows - 1)) * 0.64), stop = [1, 3, 0, 2, 3, 1, 0, 3, 2][r]; // the check each record fails, or 3 for none
    const end = stop === 3 ? 0.86 : gates[stop], reach = Math.min(end, 0.2 + Math.max(0, sweep * 1.5 - r * 0.045) * 0.9);
    box(c, w * 0.07, y - h * 0.024, w * 0.13, h * 0.048, 4, k.line); line(c, w * 0.09, y, w * 0.15, y, k.soft, 2);
    line(c, w * 0.2, y, w * end, y, k.soft, 0.8);
    line(c, w * 0.2, y, w * reach, y, stop === 3 ? k.a : k.soft, 2.4);
    gates.forEach((g, i) => { if (i < stop && reach >= g) dot(c, g * w, y, 5, k.b); if (i === stop && reach >= g) { c.globalAlpha = 0.9; line(c, g * w - 5, y - 5, g * w + 5, y + 5, k.c, 2); line(c, g * w - 5, y + 5, g * w + 5, y - 5, k.c, 2); c.globalAlpha = 1; } });
    if (stop === 3) { const on = reach >= 0.855; dot(c, w * 0.89, y, h * 0.024, on ? k.b : k.soft); }
  }
  text(c, 'Records', w * 0.135, h * 0.09, k.line, 14); text(c, 'Cohort', w * 0.89, h * 0.09, k.line, 14);
};

// Six agents handing evidence to one another, and to the report.
const researcher: Draw = (c, w, h, t, k) => {
  const names = ['Plan', 'Gather', 'Extract', 'Compare', 'Score', 'Report'], r = Math.min(w * 0.36, h * 0.34);
  const at = names.map((_, i) => { const q = (i / 6) * TAU - Math.PI / 2; return [w / 2 + Math.cos(q) * r * 1.15, h / 2 + Math.sin(q) * r]; });
  at.forEach((p, i) => at.forEach((q, j) => { if (j > i) { c.globalAlpha = 0.35; line(c, p[0], p[1], q[0], q[1], k.soft, 1); c.globalAlpha = 1; } }));
  const step = Math.floor(along(t, 0.07) * 6), u = (along(t, 0.07) * 6) % 1;
  at.forEach((p, i) => {
    const q = at[(i + 1) % 6], on = i === step;
    if (i < 5) line(c, p[0], p[1], q[0], q[1], on ? k.a : k.soft, on ? 2.4 : 1.4);
    if (on && i < 5) for (let j = 0; j < 5; j++) { const v = Math.max(0, u - j * 0.05); dot(c, p[0] + (q[0] - p[0]) * v, p[1] + (q[1] - p[1]) * v, 4.5 - j * 0.7, k.b); }
  });
  at.forEach((p, i) => { const on = i === step; dot(c, p[0], p[1], r * 0.23, k.ground); c.strokeStyle = on ? k.b : k.line; c.lineWidth = on ? 2.4 : 1.4; c.stroke(); text(c, names[i], p[0], p[1], k.line, Math.max(11, r * 0.085)); });
};

// A product description routed to a category, then narrowed twice to one code.
const eccn: Draw = (c, w, h, t, k) => {
  const cols = [[0.1, 1], [0.32, 5], [0.58, 14], [0.8, 5], [0.93, 1]] as const;
  const y = (n: number, i: number) => h * (n === 1 ? 0.5 : 0.12 + (i / (n - 1)) * 0.76);
  const turn = Math.floor(t / 3.2), u = Math.min(1, ((t / 3.2) % 1) * 1.5);
  const category = (turn * 2) % 5, candidate = Math.min(13, Math.max(0, Math.round((category / 4) * 13) + (turn % 3) - 1));
  const path = [0, category, candidate, Math.round((candidate / 13) * 4), 0];
  for (let s = 0; s < 4; s++) {
    const [x1, n1] = cols[s], [x2, n2] = cols[s + 1];
    for (let a = 0; a < n1; a++) for (let b = 0; b < n2; b++) {
      if (s === 1 && Math.abs(a / (n1 - 1) - b / (n2 - 1)) > 0.2) continue;
      if (s === 2 && Math.abs(a / (n1 - 1) - b / (n2 - 1)) > 0.24) continue;
      c.globalAlpha = 0.4; line(c, x1 * w, y(n1, a), x2 * w, y(n2, b), k.soft, 0.9); c.globalAlpha = 1;
    }
    const part = Math.min(1, Math.max(0, u * 4 - s));
    if (part) { const ya = y(n1, path[s]), yb = y(n2, path[s + 1]); line(c, x1 * w, ya, x1 * w + (x2 - x1) * w * part, ya + (yb - ya) * part, k.a, 2.6); }
  }
  cols.forEach(([x, n], col) => { for (let i = 0; i < n; i++) { const on = path[col] === i && u * 4 >= col - 0.05; dot(c, x * w, y(n, i), n === 1 ? 9 : on ? 7 : 4.5, on ? (col === 4 ? k.b : k.a) : k.line); } });
};

// Two rankings of the same passages, by meaning and by keyword, merged into one.
const docqa: Draw = (c, w, h, t, k) => {
  const rows = 6, bw = w * 0.2, bh = h * 0.08, y = (i: number) => h * 0.14 + i * h * 0.145;
  const left = [2, 0, 4, 1, 5, 3], right = [0, 3, 2, 5, 1, 4], merged = [0, 2, 1, 3, 4, 5];
  const step = Math.floor(along(t, 0.09) * rows);
  for (let i = 0; i < rows; i++) {
    const m = merged[i], on = i === step, l = left.indexOf(m), r = right.indexOf(m);
    c.globalAlpha = on ? 1 : 0.4;
    for (const [from, x, color] of [[l, w * 0.08 + bw, k.a], [r, w * 0.92 - bw, k.c]] as const) {
      const to = x < w / 2 ? w * 0.4 : w * 0.6;
      c.strokeStyle = on ? color : k.soft; c.lineWidth = on ? 2.4 : 1;
      c.beginPath(); c.moveTo(x, y(from) + bh / 2); c.bezierCurveTo((x + to) / 2, y(from) + bh / 2, (x + to) / 2, y(i) + bh / 2, to, y(i) + bh / 2); c.stroke();
    }
    c.globalAlpha = 1;
    box(c, w * 0.4, y(i), bw, bh, 5, on ? k.b : k.line, on ? k.b : undefined);
    box(c, w * 0.08, y(l), bw, bh, 5, on ? k.a : k.soft); box(c, w * 0.92 - bw, y(r), bw, bh, 5, on ? k.c : k.soft);
  }
  text(c, 'Vector', w * 0.18, h * 0.055, k.line, 13); text(c, 'Merged', w * 0.5, h * 0.055, k.line, 13); text(c, 'BM25', w * 0.82, h * 0.055, k.line, 13);
};

// Large frozen weights held in 4 bits, with the small adapters that are trained.
const biobert: Draw = (c, w, h, t, k) => {
  const cols = 16, rows = 7, s = Math.min(w * 0.84 / cols, h * 0.8 / rows), x0 = (w - s * cols) / 2, y0 = (h - s * rows) / 2;
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
    const adapter = r === 2 || r === 4, level = Math.floor((Math.sin(q * 12.9 + r * 78.2) * 0.5 + 0.5) * 4) / 4;
    const wave = adapter ? 0.5 + 0.5 * Math.sin(t * 2.2 - q * 0.55 + r) : 0;
    c.globalAlpha = adapter ? 0.35 + wave * 0.65 : 0.16 + level * 0.5;
    const pad = s * (adapter ? 0.3 - wave * 0.12 : 0.12);
    box(c, x0 + q * s + pad, y0 + r * s + pad, s - pad * 2, s - pad * 2, 3, undefined, adapter ? (r === 2 ? k.a : k.b) : k.line);
  }
  c.globalAlpha = 1;
};

// One outline tried against several layouts until the best fit is found.
const slides: Draw = (c, w, h, t, k) => {
  const sw = Math.min(w * 0.23, h * 0.5), sh = sw * 0.62, pick = Math.floor(t / 1.6) % 6;
  for (let i = 0; i < 6; i++) {
    const x = w / 2 + ((i % 3) - 1) * (sw + w * 0.05) - sw / 2, y = h / 2 + (Math.floor(i / 3) - 0.5) * (sh + h * 0.1) - sh / 2, on = i === pick;
    box(c, x, y, sw, sh, 6, on ? k.b : k.soft, on ? k.a : undefined);
    const ink = on ? '#ffffff' : k.line, p = sw * 0.1;
    box(c, x + p, y + p, sw * [0.5, 0.35, 0.8, 0.6, 0.4, 0.8][i], sh * 0.09, 2, undefined, ink);
    c.globalAlpha = 0.6;
    if (i % 3 === 0) for (let j = 0; j < 3; j++) box(c, x + p, y + sh * (0.45 + j * 0.15), sw * (0.7 - j * 0.14), sh * 0.06, 2, undefined, ink);
    if (i % 3 === 1) { box(c, x + p, y + sh * 0.42, sw * 0.36, sh * 0.4, 3, undefined, ink); box(c, x + sw * 0.54, y + sh * 0.42, sw * 0.36, sh * 0.4, 3, ink); }
    if (i % 3 === 2) for (let j = 0; j < 4; j++) { const tall = sh * [0.2, 0.34, 0.27, 0.42][j]; box(c, x + p + j * sw * 0.21, y + sh * 0.88 - tall, sw * 0.13, tall, 2, undefined, ink); }
    c.globalAlpha = 1;
  }
};

// A chatbot and its evaluator: every reply is read back and marked.
const evaluation: Draw = (c, w, h, t, k) => {
  const rows = 5, live = Math.floor(t / 1.1) % (rows + 2);
  for (let i = 0; i < rows; i++) {
    const y = h * (0.12 + i * 0.165), mine = i % 2 === 0, bw = w * [0.42, 0.34, 0.46, 0.3, 0.4][i], bh = h * 0.1, x = mine ? w * 0.1 : w * 0.74 - bw;
    c.globalAlpha = i <= live ? 1 : 0.25;
    box(c, x, y, bw, bh, bh / 2, mine ? k.soft : k.a, mine ? undefined : k.a);
    c.strokeStyle = i < live ? k.b : k.soft; c.lineWidth = 2; c.beginPath(); c.arc(w * 0.86, y + bh / 2, bh * 0.42, 0, TAU); c.stroke();
    if (i < live) { c.beginPath(); c.moveTo(w * 0.86 - bh * 0.17, y + bh * 0.52); c.lineTo(w * 0.86 - bh * 0.03, y + bh * 0.66); c.lineTo(w * 0.86 + bh * 0.2, y + bh * 0.36); c.stroke(); }
  }
  c.globalAlpha = 1;
};

// One sentence rewoven by two models: the same words, two new orders.
const paraphrase: Draw = (c, w, h, t, k) => {
  const n = 9, x = (i: number) => w * (0.1 + (i / (n - 1)) * 0.8), up = [2, 0, 1, 5, 3, 4, 8, 6, 7], down = [1, 3, 0, 2, 6, 7, 4, 8, 5];
  for (let i = 0; i < n; i++) for (const [order, y, color] of [[up, h * 0.17, k.a], [down, h * 0.83, k.c]] as const) {
    const u = 0.5 + 0.5 * Math.sin(t * 1.1 - i * 0.5);
    c.globalAlpha = 0.35 + u * 0.65; c.strokeStyle = color; c.lineWidth = 1.2 + u * 1.4;
    c.beginPath(); c.moveTo(x(i), h / 2); c.bezierCurveTo(x(i), (h / 2 + y) / 2, x(order[i]), (h / 2 + y) / 2, x(order[i]), y); c.stroke();
    c.globalAlpha = 1; dot(c, x(order[i]), y, 5, color); dot(c, x(i), h / 2, 6, k.line);
  }
  text(c, 'T5', w * 0.045, h * 0.17, k.line, 13); text(c, 'GPT-2', w * 0.045, h * 0.83, k.line, 13);
};

export const VISUALS: Record<string, Draw> = { dealership, recruitment, quantum, researcher, eccn, docqa, biobert, slides, evaluation, paraphrase };

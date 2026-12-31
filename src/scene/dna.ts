// B-form DNA, atom by atom. The positions come from a measured crystal structure, PDB 1BNA, with the backbone averaged over
// its middle six pairs. Each atom is [along the axis, out, across], in ångströms, for the first strand.
// The second strand is the first one after a half turn about the pair's own axis.
export const PER_TURN = 10.5; // base pairs in one full turn, as in solution
export const TWIST = (Math.PI * 2) / PER_TURN; // positive: right-handed
export const RISE = 3.32; // from one pair to the next
export const REPEAT = 21; // the sequence below repeats after exactly two turns, so a long helix can scroll without a seam
export const PER_PAIR = 41; // atoms in any pair, hydrogens left out
/** The backbone's atoms are drawn a little closer to their strand's own line, so that each strand reads as one cord. */
const CORD = 0.62;

type Atom = [number, number, number];
const BACKBONE = [[2.14,0.1,9.3],[2.4,0.76,10.55],[1.19,-1.0,9.34],[1.7,1.18,8.28],[2.52,2.28,8.04],[1.87,3.07,6.99],[1.79,2.24,5.85],[0.47,3.52,7.29],[0.35,4.93,7.19],[-0.37,2.72,6.31],[0.6,2.55,5.17]] as Atom[];
/** Atoms of each base, from the one joined to the sugar (N9 or N1) onwards. */
export const BASE = {
  A: [[0.43,1.48,4.64],[0.21,0.21,5.11],[0.01,-0.69,4.13],[0.1,0.04,3.0],[0.01,-0.31,1.62],[-0.2,-1.59,1.2],[0.15,0.66,0.73],[0.38,1.91,1.14],[0.5,2.37,2.38],[0.34,1.36,3.27]],
  T: [[0.45,1.25,4.07],[0.34,1.36,2.73],[0.45,2.46,2.18],[0.16,0.23,1.99],[0.05,-1.01,2.57],[-0.09,-1.97,1.82],[0.12,-1.1,3.95],[-0.02,-2.43,4.64],[0.34,0.05,4.7]],
  G: [[0.1,1.42,4.66],[-0.24,0.14,5.03],[-0.26,-0.71,3.99],[0.05,0.07,2.94],[0.17,-0.28,1.56],[0.01,-1.37,1.02],[0.46,0.82,0.79],[0.65,2.09,1.23],[0.88,3.06,0.3],[0.57,2.41,2.52],[0.27,1.36,3.31]],
  C: [[-0.01,1.2,4.07],[-0.08,1.39,2.72],[-0.04,2.54,2.29],[-0.15,0.34,1.91],[-0.18,-0.9,2.41],[-0.23,-1.96,1.56],[-0.15,-1.13,3.78],[-0.06,-0.03,4.63]],
} as unknown as Record<'A' | 'T' | 'G' | 'C', Atom[]>;
const ACROSS = { A: 'T', T: 'A', G: 'C', C: 'G' } as const;
const SEQUENCE = 'CGATTGCAATCGGTACTAGCA';

const ICE = [0.40, 0.72, 0.98], STEEL = [0.22, 0.46, 0.80];
const TONE = { A: [0.30, 0.62, 1.0], T: [0.45, 0.86, 1.0], G: [0.36, 0.58, 1.0], C: [0.60, 0.90, 1.0] };

// The strand's line passes through the middle of the backbone and keeps turning with it.
const cord = ([x, y, z]: Atom, k: number): Atom => {
  const along = 1.35 - (k / 10) * RISE, turn = (along / RISE) * TWIST + 0.02, r = 8.3;
  const mid: Atom = [along, r * Math.cos(turn), r * Math.sin(turn)];
  return [mid[0] + (x - mid[0]) * CORD, mid[1] + (y - mid[1]) * CORD, mid[2] + (z - mid[2]) * CORD];
};

export interface Beads { at: Float32Array; size: Float32Array; tone: Float32Array; part: Float32Array; count: number }

/** Atoms of a straight helix along x, centred on 0. part: 0 or 1 for the two backbones, 2 for a base. */
export function helix(pairs: number): Beads {
  const count = pairs * PER_PAIR;
  const out: Beads = { at: new Float32Array(count * 3), size: new Float32Array(count), tone: new Float32Array(count * 3), part: new Float32Array(count), count };
  let n = 0;
  for (let i = 0; i < pairs; i++) {
    const letter = SEQUENCE[i % REPEAT] as keyof typeof ACROSS;
    for (const side of [0, 1]) {
      const s = side ? -1 : 1;
      const base = side ? ACROSS[letter] : letter;
      const put = (a: Atom, size: number, tone: number[], part: number) => {
        const turn = i * TWIST, y = a[1], z = a[2] * s;
        out.at.set([(i - (pairs - 1) / 2) * RISE + a[0] * s, y * Math.cos(turn) - z * Math.sin(turn), y * Math.sin(turn) + z * Math.cos(turn)], n * 3);
        out.size[n] = size;
        out.tone.set(tone, n * 3);
        out.part[n++] = part;
      };
      BACKBONE.forEach((a, k) => put(cord(a, k), k === 0 ? 1.25 : 0.8 + ((k * 7) % 4) * 0.1, k < 3 ? ICE : STEEL, side));
      BASE[base].forEach((a, k) => put(a, 0.62 + ((k * 5) % 3) * 0.13, TONE[base], 2));
    }
  }
  return out;
}

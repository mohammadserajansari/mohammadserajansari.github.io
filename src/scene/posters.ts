import type { ArtKind, Project } from '@/data/portfolio';

const W = 768;
const H = 1024;
const INK = '#0f1719';
const EMBER = '#ff5a1f';

/** Repeatable noise, so every visit draws the same poster. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

type Pen = {
  line: (points: [number, number][], width?: number, color?: string) => void;
  dot: (x: number, y: number, r: number, color?: string, hollow?: boolean) => void;
  ctx: CanvasRenderingContext2D;
  random: () => number;
};

// Each drawing fills roughly x 60..708, y 80..700 and describes how that project works.
const art: Record<ArtKind, (pen: Pen) => void> = {
  voice: ({ line }) => {
    for (let i = 0; i < 41; i++) {
      const x = 64 + i * 16;
      const h = 14 + 270 * Math.abs(Math.sin(i * 0.52) * Math.sin((i / 40) * Math.PI));
      line([[x, 390 - h], [x, 390 + h]], 7, i > 17 && i < 24 ? EMBER : INK);
    }
  },
  cohort: ({ dot }) => {
    const matched = [38, 53, 67, 90];
    for (let i = 0; i < 132; i++) {
      const hit = matched.includes(i);
      dot(80 + (i % 12) * 55, 110 + Math.floor(i / 12) * 55, hit ? 21 : 9, hit ? EMBER : INK, !hit);
    }
  },
  molecule: ({ line, dot }) => {
    const hex = (cx: number, cy: number) =>
      Array.from({ length: 6 }, (_, i): [number, number] => {
        const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
        return [cx + Math.cos(a) * 118, cy + Math.sin(a) * 118];
      });
    const left = hex(270, 330);
    const right = hex(270 + 204, 330);
    for (const ring of [left, right]) line([...ring, ring[0]], 7);
    const arms: [[number, number], [number, number]][] = [
      [left[1], [270, 590]], [right[1], [474, 590]], [left[4], [270, 110]], [right[5], [660, 212]],
    ];
    arms.forEach((arm) => line(arm, 7));
    [...left, ...right].forEach(([x, y]) => dot(x, y, 19));
    arms.forEach(([, [x, y]], i) => dot(x, y, i === 3 ? 38 : 27, i === 3 ? EMBER : INK));
  },
  slices: ({ ctx, dot }) => {
    ctx.lineWidth = 6;
    for (let i = 0; i < 13; i++) {
      const r = Math.sqrt(1 - ((i - 6) / 7) ** 2);
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(384 + side * 132 * r, 130 + i * 44, 122 * r, 38 * r, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#dbe2e4';
        ctx.fill();
        ctx.stroke();
      }
    }
    dot(478, 402, 20, EMBER);
  },
  document: ({ line, random }) => {
    for (let i = 0; i < 15; i++) {
      const hit = i === 5 || i === 9;
      const end = 330 + random() * 370;
      line([[68, 110 + i * 41], [end, 110 + i * 41]], hit ? 22 : 7, hit ? EMBER : INK);
    }
  },
  attention: ({ ctx, dot }) => {
    for (let i = 0; i < 9; i++) {
      for (let j = i + 1; j < 9; j++) {
        const strong = i === 2 && j === 6;
        if ((i * 5 + j * 3) % 4 && !strong) continue;
        const a = 72 + i * 78;
        const b = 72 + j * 78;
        ctx.beginPath();
        ctx.ellipse((a + b) / 2, 610, (b - a) / 2, (b - a) * 0.8, 0, Math.PI, 0);
        ctx.lineWidth = strong ? 16 : 5;
        ctx.strokeStyle = strong ? EMBER : INK;
        ctx.stroke();
      }
    }
    for (let i = 0; i < 9; i++) dot(72 + i * 78, 640, 17);
  },
  agents: ({ line, dot }) => {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const b = ((i + 1) / 6) * Math.PI * 2 - Math.PI / 2;
      const at = (angle: number): [number, number] => [384 + Math.cos(angle) * 250, 390 + Math.sin(angle) * 250];
      line([[384, 390], at(a)], 7);
      line([at(a), at(b)], 3);
      dot(...at(a), 44);
    }
    dot(384, 390, 78, EMBER);
  },
  tree: ({ line, dot }) => {
    const grow = (x: number, y: number, spread: number, depth: number, hot: boolean) => {
      if (depth < 4) {
        for (const side of [-1, 1]) {
          const chosen = hot && side === (depth % 2 ? -1 : 1);
          line([[x, y], [x + side * spread, y + 140]], chosen ? 12 : 5, chosen ? EMBER : INK);
          grow(x + side * spread, y + 140, spread / 2, depth + 1, chosen);
        }
      }
      dot(x, y, 20 - depth * 2.4, hot ? EMBER : INK);
    };
    grow(384, 110, 165, 0, true);
  },
  slides: ({ ctx, line }) => {
    for (let i = 0; i < 6; i++) {
      const x = 66 + (i % 2) * 328;
      const y = 100 + Math.floor(i / 2) * 206;
      ctx.lineWidth = 6;
      ctx.strokeStyle = INK;
      if (i === 3) {
        ctx.fillStyle = EMBER;
        ctx.fillRect(x, y, 308, 174);
      }
      ctx.strokeRect(x, y, 308, 174);
      line([[x + 24, y + 38], [x + 150 + (i % 3) * 40, y + 38]], 12);
      if (i % 3) line([[x + 24, y + 130], [x + 90, y + 84], [x + 160, y + 108], [x + 280, y + 62]], 6);
      else for (let k = 0; k < 3; k++) line([[x + 24, y + 76 + k * 30], [x + 260 - k * 34, y + 76 + k * 30]], 6);
    }
  },
  evaluation: ({ line, dot }) => {
    for (let i = 0; i < 9; i++) {
      const y = 120 + i * 68;
      const x = 180 + ((i * 197) % 460);
      line([[68, y], [700, y]], 4);
      line([[68, y], [x, y]], 12, i === 4 ? EMBER : INK);
      dot(x, y, 22, i === 4 ? EMBER : INK);
    }
  },
  weave: ({ line }) => {
    for (let k = 0; k < 9; k++) {
      const wave = Array.from({ length: 65 }, (_, i): [number, number] => {
        const x = 64 + i * 10;
        return [x, 390 + Math.sin(i / 10 + k * 0.32) * (40 + k * 27) * (k % 2 ? -1 : 1)];
      });
      line(wave, k === 4 ? 14 : 5, k === 4 ? EMBER : INK);
    }
  },
};

export function drawPoster(project: Project, index: number) {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#dbe2e4';
  ctx.fillRect(0, 0, W, H);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;

  art[project.art]({
    ctx,
    random: seeded(index + 7),
    line: (points, width = 6, color = INK) => {
      ctx.beginPath();
      points.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.stroke();
    },
    dot: (x, y, r, color = INK, hollow = false) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = 5;
      if (hollow) ctx.stroke();
      else ctx.fill();
    },
  });

  ctx.fillStyle = INK;
  ctx.textBaseline = 'alphabetic';
  ctx.font = '620 expanded 60px "Archivo Variable", sans-serif';
  const lines: string[] = [''];
  for (const word of project.title.split(' ')) {
    const next = `${lines[lines.length - 1]} ${word}`.trim();
    if (ctx.measureText(next).width > W - 120) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  lines.forEach((text, i) => ctx.fillText(text, 60, H - 60 - (lines.length - 1 - i) * 64));
  return canvas;
}

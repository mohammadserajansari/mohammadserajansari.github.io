import { useEffect, useRef, useState } from 'react';
import { refresh, show, type Axis, type BrainState, type Shown } from '@/scene/views';
import still from '@/assets/brain-still.webp';

const NAMES: Record<Axis, string> = { axial: 'Axial', coronal: 'Coronal', sagittal: 'Sagittal' };
const TELLS: Record<Shown, string> = {
  all: 'Three planes, one point. Drag the brain to turn it, or drag inside a view to move the point where the planes meet.',
  axial: 'Axial: a level cut, seen from above.',
  coronal: 'Coronal: an upright cut, from ear to ear.',
  sagittal: 'Sagittal: an upright cut, from front to back.',
};
/** Turn and tilt that bring each plane round to face the reader. */
const VIEW: Record<Shown, [number, number]> = { all: [-2.2, 0.46], axial: [-2.95, 1.12], coronal: [-2.9, 0.16], sagittal: [-1.8, 0.16] };
const AXES: Axis[] = ['axial', 'coronal', 'sagittal'];
/** Which plane each flat view moves when the reader drags across it, and up or down it. */
const ACROSS: Record<Axis, [Axis, Axis]> = { axial: ['sagittal', 'coronal'], coronal: ['sagittal', 'axial'], sagittal: ['coronal', 'axial'] };

/** A volume, the network that reads it block by block, and the answer it gives. A diagram of the idea, not of one model. */
function Pipeline() {
  const block = (x: number, w: number, h: number, d: number, tone: string, cells = 0) => {
    const y = 46 - h / 2, k = d * 0.5;
    return (
      <g key={x} style={{ color: `var(--${tone})` }}>
        <path d={`M${x} ${y}h${w}v${h}h${-w}zM${x} ${y}l${k} ${-k}h${w}l${-k} ${k}M${x + w} ${y + h}l${k} ${-k}v${-h}`} />
        {Array.from({ length: cells }, (_, i) => ((i + 1) / (cells + 1))).map((q) => <path key={q} className="cell" d={`M${x + w * q} ${y}v${h}M${x} ${y + h * q}h${w}`} />)}
      </g>
    );
  };
  return (
    <figure className="pipeline">
      <svg viewBox="0 0 560 84" role="img" aria-label="A volume passes through three steps of 3D convolution, becomes a list of features, and ends in a class">
        {block(6, 44, 44, 34, 'cyan', 3)}
        {[0, 1, 2].map((i) => block(132 + i * 26, 14, 40, 26, 'cyan'))}
        {[0, 1, 2, 3].map((i) => block(262 + i * 18, 10, 26, 16, 'blue-soft'))}
        {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={404} cy={11 + i * 14} r="3.4" />)}
        {[0, 1].map((i) => <circle key={i} className="class" cx={500} cy={32 + i * 28} r="6" />)}
        {[0, 1, 2, 3, 4, 5].flatMap((i) => [0, 1].map((j) => <path key={`${i}${j}`} className="link" d={`M409 ${11 + i * 14}L493 ${32 + j * 28}`} />))}
        <path className="flow" d="M74 46H126M208 46H256M346 46H396" />
      </svg>
      <figcaption><span>Volume</span><span>Convolution</span><span>Features</span><span>Class</span></figcaption>
    </figure>
  );
}

/** One brain seen four ways: as a volume cut open, and as the three flat views that meet inside it. */
export function BrainExplorer() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const labels = useRef<BrainState['labels']>({});
  const slices = useRef<BrainState['slices']>({});
  const sliders = useRef<Partial<Record<Axis, HTMLInputElement | null>>>({});
  const state = useRef<BrainState>({ shown: 'all', at: { axial: 0.56, coronal: 0.5, sagittal: 0.55 }, roam: true, yaw: VIEW.all[0], pitch: VIEW.all[1], toYaw: VIEW.all[0], toPitch: VIEW.all[1], labels: labels.current, slices: slices.current });
  const [shown, setShown] = useState<Shown>('all');
  const [hover, setHover] = useState<Axis>();

  useEffect(() => {
    const s = state.current;
    s.onHover = setHover;
    s.onMove = (at) => {
      for (const axis of AXES) {
        box.current!.style.setProperty(`--${axis}`, at[axis].toFixed(4));
        if (sliders.current[axis] && document.activeElement !== sliders.current[axis]) sliders.current[axis]!.value = String(s.at[axis]);
      }
    };
    return show({ kind: 'brain', canvas: canvas.current!, state: s });
  }, []);

  const choose = (next: Shown) => {
    const s = state.current;
    s.shown = next;
    [s.toYaw, s.toPitch] = VIEW[next];
    setShown(next);
    refresh();
  };
  const move = (to: Partial<Record<Axis, number>>) => {
    const s = state.current;
    s.roam = false;
    s.at = { ...s.at, ...to };
    refresh();
  };
  const turn = (e: React.PointerEvent) => {
    const s = state.current, r = e.currentTarget.getBoundingClientRect();
    s.pointer = e.pointerType === 'mouse' ? { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: 1 - ((e.clientY - r.top) / r.height) * 2 } : undefined;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      s.toYaw += e.movementX * 0.008;
      s.toPitch = Math.min(1.4, Math.max(-0.5, s.toPitch + e.movementY * 0.006));
    }
    refresh();
  };
  const drag = (axis: Axis) => (e: React.PointerEvent) => {
    if (e.type === 'pointerdown') e.currentTarget.setPointerCapture(e.pointerId);
    else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const r = e.currentTarget.getBoundingClientRect(), [across, up] = ACROSS[axis];
    // A little wider than the picture's middle part, because the outermost slices hold no brain.
    const place = (q: number) => Math.min(1, Math.max(0, (q - 0.5) / 0.85 + 0.5));
    move({ [across]: place((e.clientX - r.left) / r.width), [up]: place(1 - (e.clientY - r.top) / r.height) });
  };

  return (
    <div className="explorer" ref={box}>
      <div className="explorer-view">
        <canvas
          ref={canvas} role="img" aria-label="A modelled human brain, cut open so that its axial, coronal and sagittal planes meet at one point. A small cube of voxels moves across the planes."
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={turn}
          onPointerLeave={() => { state.current.pointer = undefined; refresh(); }}
        />
        <img src={still} alt="A modelled human brain, cut open along its three planes" loading="lazy" />
        {AXES.map((axis) => <span key={axis} ref={(el) => { labels.current[axis] = el; }} data-on={hover === axis || shown === axis || undefined} aria-hidden="true">{NAMES[axis]}</span>)}
      </div>
      <div className="slices">
        {AXES.map((axis) => (
          <div key={axis} data-axis={axis} data-on={hover === axis || shown === axis || undefined}>
            <button type="button" aria-pressed={shown === axis} onClick={() => choose(shown === axis ? 'all' : axis)}>{NAMES[axis]}</button>
            <div className="slice" onPointerDown={drag(axis)} onPointerMove={drag(axis)}>
              <canvas ref={(el) => { slices.current[axis] = el; }} aria-hidden="true" />
              <i data-axis={ACROSS[axis][0]} /><i data-axis={ACROSS[axis][1]} />
            </div>
            <input ref={(el) => { sliders.current[axis] = el; }} type="range" min="0" max="1" step="0.005" defaultValue="0.5" aria-label={`${NAMES[axis]} slice`} onChange={(e) => move({ [axis]: +e.target.value })} />
          </div>
        ))}
      </div>
      <div className="explorer-foot">
        <Pipeline />
        <div>
          <p aria-live="polite">{TELLS[shown]}</p>
          <p className="soft">The moving cube shows how a 3D network reads a volume: a small block of voxels at a time. A conceptual visualization, modelled for this page. It is not a scan, a diagnosis or a result from the thesis.</p>
        </div>
      </div>
    </div>
  );
}

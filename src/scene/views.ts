// Pictures inside the page. The one renderer behind the site draws them too, and copies each into its own canvas.
export type Axis = 'axial' | 'coronal' | 'sagittal';
export type Shown = Axis | 'all';

export interface BrainState {
  shown: Shown;
  /** Where each plane stands, 0 to 1. */
  at: Record<Axis, number>;
  /** Moves the planes by itself until someone takes over. */
  roam: boolean;
  yaw: number;
  pitch: number;
  /** Where it is turning to. */
  toYaw: number;
  toPitch: number;
  pointer?: { x: number; y: number };
  hover?: Axis;
  onHover?: (axis?: Axis) => void;
  labels: Partial<Record<Axis, HTMLElement | null>>;
  /** The flat view of each plane. */
  slices: Partial<Record<Axis, HTMLCanvasElement | null>>;
  /** Called when the planes have moved, with where each stands in the flat views, 0 to 1. */
  onMove?: (at: Record<Axis, number>) => void;
}

export type View =
  | { kind: 'rail'; canvas: HTMLCanvasElement; rail: HTMLElement; marks: () => number[] }
  | { kind: 'strip'; canvas: HTMLCanvasElement }
  | { kind: 'brain'; canvas: HTMLCanvasElement; state: BrainState };

export const views = new Set<View>();
let redraw = () => {};
/** Asks for one new picture. Only needed when motion is reduced; otherwise the pictures run by themselves. */
export const refresh = () => redraw();
export const onRefresh = (f: () => void) => { redraw = f; };

/** How far the held scene of the biography has been scrolled through, 0 to 1. */
export function told(story: Element) {
  const r = story.getBoundingClientRect(), free = r.height - innerHeight;
  return Math.min(1, Math.max(0, free > 40 ? -r.top / free : (innerHeight * 0.5 - r.top) / r.height));
}

export function show(view: View) {
  views.add(view);
  redraw();
  return () => { views.delete(view); };
}

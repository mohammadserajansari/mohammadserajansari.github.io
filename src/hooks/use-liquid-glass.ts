import { useEffect, useId, useRef } from 'react';

const SVG = 'http://www.w3.org/2000/svg';

// Only Chromium can run an SVG filter inside backdrop-filter. Other browsers
// keep the plain frosted style from the .glass class.
const canRefract = () =>
  !!(navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands.some(
    ({ brand }) => brand === 'Chromium',
  );

/** Displacement map of a rounded slab: flat in the middle, bending light at the rim. */
function rimMap(w: number, h: number, radius: number, bevel: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const image = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - w / 2;
      const py = y + 0.5 - h / 2;
      const qx = Math.abs(px) - w / 2 + radius;
      const qy = Math.abs(py) - h / 2 + radius;
      const corner = qx > 0 && qy > 0;
      const length = Math.hypot(qx, qy) || 1;
      const inside = radius - (corner ? length : Math.max(qx, qy));
      const bend = Math.max(0, 1 - Math.max(0, inside) / bevel) ** 2;
      const nx = corner ? qx / length : qx > qy ? 1 : 0;
      const ny = corner ? qy / length : qx > qy ? 0 : 1;
      const i = (y * w + x) * 4;
      image.data[i] = 128 - 127 * bend * nx * Math.sign(px);
      image.data[i + 1] = 128 - 127 * bend * ny * Math.sign(py);
      image.data[i + 2] = 128;
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

/** Makes an element with the .glass class refract whatever is behind its rim. */
export function useLiquidGlass<T extends HTMLElement>(bevel = 20, strength = 60) {
  const ref = useRef<T>(null);
  const id = `glass-${useId().replace(/:/g, '')}`;

  useEffect(() => {
    const el = ref.current;
    if (!el || !canRefract()) return;

    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;width:0;height:0';
    document.body.append(svg);

    const observer = new ResizeObserver(() => {
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      if (!w || !h) return;
      const radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
      svg.innerHTML = `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feImage href="${rimMap(w, h, radius, bevel)}" x="0" y="0" width="${w}" height="${h}" result="map"/>
        <feDisplacementMap in="SourceGraphic" in2="map" scale="${strength}" xChannelSelector="R" yChannelSelector="G"/>
      </filter>`;
      el.style.backdropFilter = `url(#${id}) blur(var(--glass-blur)) saturate(1.5)`;
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      svg.remove();
    };
  }, [id, bevel, strength]);

  return ref;
}

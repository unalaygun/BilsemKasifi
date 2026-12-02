import { nextSvgUid } from '../utils/random';

export interface PaletteColor {
  id: string;
  name: string;
  hex: string;
  dark: string;
  light: string;
}

export const SVG_PALETTE: readonly PaletteColor[] = [
  { id: 'blue', name: 'Mavi', hex: '#2563EB', dark: '#1E3A8A', light: '#BFDBFE' },
  { id: 'yellow', name: 'Sarı', hex: '#FACC15', dark: '#A16207', light: '#FEF08A' },
  { id: 'violet', name: 'Mor', hex: '#8B5CF6', dark: '#5B21B6', light: '#DDD6FE' },
  { id: 'green', name: 'Yeşil', hex: '#10B981', dark: '#065F46', light: '#A7F3D0' },
  { id: 'red', name: 'Kırmızı', hex: '#EF4444', dark: '#991B1B', light: '#FECACA' },
];

export type ShapeKind =
  | 'circle'
  | 'triangle'
  | 'square'
  | 'star'
  | 'hexagon'
  | 'diamond'
  | 'arrow';

export const SHAPE_NAMES_TR: Record<ShapeKind, string> = {
  circle: 'Daire',
  triangle: 'Üçgen',
  square: 'Kare',
  star: 'Yıldız',
  hexagon: 'Altıgen',
  diamond: 'Baklava',
  arrow: 'Ok',
};

export type FillKind = 'solid' | 'outline' | 'striped' | 'dotted';

export const FILL_NAMES_TR: Record<FillKind, string> = {
  solid: 'içi dolu',
  outline: 'içi boş',
  striped: 'çizgili',
  dotted: 'noktalı',
};

export interface ShapeSpec {
  shape: ShapeKind;
  color: PaletteColor;
  fill?: FillKind;
  rotation?: number;
  scale?: number;
}

export function drawShape({
  shape,
  color,
  fill = 'solid',
  rotation = 0,
  scale = 1,
}: ShapeSpec): string {
  let defs = '';
  let fillAttr = color.hex;
  const strokeAttr = color.dark;

  if (fill === 'outline') {
    fillAttr = '#FFFFFF';
  } else if (fill === 'striped') {
    const pid = nextSvgUid('stripe');
    defs = `<defs>
      <pattern id="${pid}" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="10" height="10" fill="#FFFFFF"/>
        <line x1="0" y1="0" x2="0" y2="10" stroke="${color.hex}" stroke-width="5"/>
      </pattern>
    </defs>`;
    fillAttr = `url(#${pid})`;
  } else if (fill === 'dotted') {
    const pid = nextSvgUid('dot');
    defs = `<defs>
      <pattern id="${pid}" width="12" height="12" patternUnits="userSpaceOnUse">
        <rect width="12" height="12" fill="#FFFFFF"/>
        <circle cx="6" cy="6" r="2.6" fill="${color.hex}"/>
      </pattern>
    </defs>`;
    fillAttr = `url(#${pid})`;
  }

  let geom = '';
  if (shape === 'circle') {
    geom = `<circle cx="50" cy="50" r="28" fill="${fillAttr}" stroke="${strokeAttr}" stroke-width="4.5"/>`;
  } else if (shape === 'square') {
    geom = `<rect x="24" y="24" width="52" height="52" rx="6" fill="${fillAttr}" stroke="${strokeAttr}" stroke-width="4.5"/>`;
  } else if (shape === 'triangle') {
    geom = `<polygon points="50,20 80,76 20,76" fill="${fillAttr}" stroke="${strokeAttr}" stroke-width="4.5" stroke-linejoin="round"/>`;
  } else if (shape === 'diamond') {
    geom = `<polygon points="50,18 80,50 50,82 20,50" fill="${fillAttr}" stroke="${strokeAttr}" stroke-width="4.5" stroke-linejoin="round"/>`;
  } else if (shape === 'hexagon') {
    geom = `<polygon points="50,19 77,34 77,66 50,81 23,66 23,34" fill="${fillAttr}" stroke="${strokeAttr}" stroke-width="4.5" stroke-linejoin="round"/>`;
  } else if (shape === 'star') {
    geom = `<polygon points="50,16 59,38 83,39 64,54 71,78 50,64 29,78 36,54 17,39 41,38" fill="${fillAttr}" stroke="${strokeAttr}" stroke-width="4" stroke-linejoin="round"/>`;
  } else if (shape === 'arrow') {
    geom = `<g>
      <rect x="42" y="42" width="16" height="36" rx="3" fill="${fillAttr}" stroke="${strokeAttr}" stroke-width="4"/>
      <polygon points="50,16 74,46 26,46" fill="${fillAttr}" stroke="${strokeAttr}" stroke-width="4" stroke-linejoin="round"/>
    </g>`;
  }

  return `${defs}<g transform="translate(50,50) rotate(${rotation}) scale(${scale}) translate(-50,-50)">${geom}</g>`;
}

export function wrapOptionSvg(inner: string, bg = '#FAFBFD'): string {
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100" rx="12" fill="${bg}"/>${inner}</svg>`;
}

export type SpaceIconKind = 'rocket' | 'planet' | 'star' | 'moon' | 'ufo' | 'comet';

export const SPACE_ICON_LABELS_TR: Record<SpaceIconKind, string> = {
  rocket: 'Roket',
  planet: 'Satürn',
  star: 'Altın Yıldız',
  moon: 'Hilal Ay',
  ufo: 'Uçan Daire',
  comet: 'Kuyruklu Yıldız',
};

export function drawSpaceIcon(
  kind: SpaceIconKind,
  cx = 50,
  cy = 50,
  scale = 1
): string {
  let art = '';
  if (kind === 'rocket') {
    art = `
      <polygon points="0,-34 15,-4 -15,-4" fill="#F43F5E" stroke="#881337" stroke-width="3" stroke-linejoin="round"/>
      <rect x="-12" y="-4" width="24" height="28" rx="4" fill="#E2E8F0" stroke="#1E293B" stroke-width="3"/>
      <circle cx="0" cy="8" r="6" fill="#38BDF8" stroke="#1E293B" stroke-width="2"/>
      <polygon points="-12,14 -24,28 -12,24" fill="#F59E0B" stroke="#92400E" stroke-width="2"/>
      <polygon points="12,14 24,28 12,24" fill="#F59E0B" stroke="#92400E" stroke-width="2"/>
    `;
  } else if (kind === 'planet') {
    art = `
      <circle cx="0" cy="0" r="20" fill="#7C3AED" stroke="#4C1D95" stroke-width="3"/>
      <ellipse cx="0" cy="0" rx="34" ry="9" fill="none" stroke="#F59E0B" stroke-width="4.5" transform="rotate(-22)"/>
    `;
  } else if (kind === 'star') {
    art = `<polygon points="0,-32 9,-10 32,-9 14,5 21,28 0,15 -21,28 -14,5 -32,-9 -9,-10" fill="#FFB800" stroke="#92400E" stroke-width="3" stroke-linejoin="round"/>`;
  } else if (kind === 'moon') {
    art = `<path d="M10,-28 A26,26 0 1,0 10,28 A18,21 0 1,1 10,-28 Z" fill="#00B8D9" stroke="#164E63" stroke-width="3"/>`;
  } else if (kind === 'ufo') {
    art = `
      <ellipse cx="0" cy="-6" rx="16" ry="13" fill="#6EE7B7" stroke="#065F46" stroke-width="3"/>
      <ellipse cx="0" cy="5" rx="32" ry="10" fill="#64748B" stroke="#1E293B" stroke-width="3"/>
      <circle cx="-14" cy="5" r="3" fill="#FDE047"/>
      <circle cx="0" cy="7" r="3" fill="#FDE047"/>
      <circle cx="14" cy="5" r="3" fill="#FDE047"/>
    `;
  } else if (kind === 'comet') {
    art = `
      <path d="M-28,22 L-4,-6 L4,2 L-22,28 Z" fill="#FDE047" stroke="#B45309" stroke-width="2"/>
      <circle cx="10" cy="-10" r="14" fill="#3B82F6" stroke="#1E3A8A" stroke-width="3"/>
      <circle cx="6" cy="-14" r="4" fill="#BFDBFE"/>
    `;
  }

  return `<g transform="translate(${cx},${cy}) scale(${scale})">${art}</g>`;
}

export function drawIsometricCube(
  cx: number,
  cy: number,
  dx: number,
  dy: number,
  dz: number,
  colors = { top: '#93C5FD', left: '#60A5FA', right: '#2563EB', stroke: '#1E3A8A' },
  topLabel?: string
): string {
  const top = `${cx},${cy - dz} ${cx + dx},${cy + dy - dz} ${cx},${cy + 2 * dy - dz} ${cx - dx},${cy + dy - dz}`;
  const left = `${cx - dx},${cy + dy - dz} ${cx},${cy + 2 * dy - dz} ${cx},${cy + 2 * dy} ${cx - dx},${cy + dy}`;
  const right = `${cx},${cy + 2 * dy - dz} ${cx + dx},${cy + dy - dz} ${cx + dx},${cy + dy} ${cx},${cy + 2 * dy}`;
  const lbl = topLabel
    ? `<text x="${cx}" y="${cy + dy - dz + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="#1A2238">${topLabel}</text>`
    : '';

  return `<g>
    <polygon points="${top}" fill="${colors.top}" stroke="${colors.stroke}" stroke-width="2" stroke-linejoin="round"/>
    <polygon points="${left}" fill="${colors.left}" stroke="${colors.stroke}" stroke-width="2" stroke-linejoin="round"/>
    <polygon points="${right}" fill="${colors.right}" stroke="${colors.stroke}" stroke-width="2" stroke-linejoin="round"/>
    ${lbl}
  </g>`;
}

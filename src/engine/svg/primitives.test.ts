import { describe, it, expect } from 'vitest';
import {
  drawIsometricCube,
  drawShape,
  drawSpaceIcon,
  SVG_PALETTE,
  wrapOptionSvg,
  type FillKind,
  type ShapeKind,
  type SpaceIconKind,
} from './primitives';

describe('engine/svg/primitives çizim kütüphanesi', () => {
  it('tüm şekil ve dolgu türleri için geçerli SVG parçaları üretir', () => {
    const shapes: ShapeKind[] = [
      'circle',
      'triangle',
      'square',
      'star',
      'hexagon',
      'diamond',
      'arrow',
    ];
    const fills: FillKind[] = ['solid', 'outline', 'striped', 'dotted'];

    for (const shape of shapes) {
      for (const fill of fills) {
        const frag = drawShape({ shape, color: SVG_PALETTE[0], fill, rotation: 90 });
        expect(frag).toContain('transform="translate(50,50) rotate(90)');
        if (fill === 'striped' || fill === 'dotted') {
          expect(frag).toContain('<pattern id=');
        }
      }
    }
  });

  it('çizgili dolgu pattern ID çakışması yaratmaz', () => {
    const f1 = drawShape({ shape: 'circle', color: SVG_PALETTE[0], fill: 'striped' });
    const f2 = drawShape({ shape: 'square', color: SVG_PALETTE[1], fill: 'striped' });
    const id1 = f1.match(/id="([^"]+)"/)?.[1];
    const id2 = f2.match(/id="([^"]+)"/)?.[1];
    expect(id1).toBeTruthy();
    expect(id2).toBeTruthy();
    expect(id1).not.toBe(id2);
  });

  it('wrapOptionSvg, drawSpaceIcon ve drawIsometricCube geçerli SVG üretir', () => {
    const icons: SpaceIconKind[] = ['rocket', 'planet', 'star', 'moon', 'ufo', 'comet'];
    for (const icon of icons) {
      const wrapped = wrapOptionSvg(drawSpaceIcon(icon));
      expect(wrapped).toContain('<svg viewBox="0 0 100 100"');
    }

    const cube = drawIsometricCube(150, 100, 28, 15, 28, undefined, '3');
    expect(cube).toContain('<polygon');
    expect(cube).toContain('>3</text>');
  });
});

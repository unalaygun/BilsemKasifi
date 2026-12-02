import { describe, it, expect } from 'vitest';
import { nextSvgUid, pickN, randRange, shuffle } from './random';

describe('engine/utils/random yardımcıları', () => {
  it('nextSvgUid benzersiz kimlikler üretir', () => {
    const a = nextSvgUid('test');
    const b = nextSvgUid('test');
    expect(a).not.toBe(b);
  });

  it('pickN ve shuffle diziyi bozmadan istenen sayıda eleman döner', () => {
    const source = [1, 2, 3, 4, 5];
    const picked = pickN(source, 3);
    expect(picked).toHaveLength(3);
    expect(new Set(picked).size).toBe(3);

    const shuffled = shuffle(source);
    expect(shuffled).toHaveLength(5);
    expect([...shuffled].sort()).toEqual(source);
    expect(source).toEqual([1, 2, 3, 4, 5]);
  });

  it('randRange sınırlar içinde kalır', () => {
    for (let i = 0; i < 30; i += 1) {
      const val = randRange(2, 5);
      expect(val).toBeGreaterThanOrEqual(2);
      expect(val).toBeLessThanOrEqual(5);
    }
  });
});

let svgUidCounter = 0;

export function nextSvgUid(prefix = 'bk'): string {
  svgUidCounter += 1;
  return `${prefix}_${svgUidCounter}`;
}

export function randInt(maxExclusive: number): number {
  return Math.floor(Math.random() * maxExclusive);
}

export function randRange(minInclusive: number, maxInclusive: number): number {
  return minInclusive + randInt(maxInclusive - minInclusive + 1);
}

export function pick<T>(items: readonly T[]): T {
  return items[randInt(items.length)];
}

export function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = randInt(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickN<T>(items: readonly T[], count: number): T[] {
  return shuffle(items).slice(0, count);
}

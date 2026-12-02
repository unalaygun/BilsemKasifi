export type LeagueTier = 'bronze' | 'silver' | 'gold' | 'supernova';

export interface LeagueEntry {
  id: string;
  name: string;
  stars: number;
  isPlayer: boolean;
  rank: number;
}

export const LEAGUE_META: Record<
  LeagueTier,
  { name: string; color: string; minStars: number }
> = {
  bronze: { name: 'Bronz Yıldız Ligi', color: '#CD7F32', minStars: 0 },
  silver: { name: 'Gümüş Uydu Ligi', color: '#94A3B8', minStars: 150 },
  gold: { name: 'Altın Gezegen Ligi', color: '#FFB800', minStars: 400 },
  supernova: { name: 'Süpernova Kaptan Ligi', color: '#00B8D9', minStars: 800 },
};

export function getLeagueTier(stars: number): LeagueTier {
  if (stars >= 800) return 'supernova';
  if (stars >= 400) return 'gold';
  if (stars >= 150) return 'silver';
  return 'bronze';
}

const VIRTUAL_RIVALS = [
  'Kaptan Zeynep',
  'Yıldız Kerem',
  'Kozmik Ada',
  'Astro Mert',
  'Nebula Elif',
  'Roket Emir',
];

export function buildWeeklyLeague(
  playerName: string,
  playerStars: number
): { tier: LeagueTier; entries: LeagueEntry[] } {
  const tier = getLeagueTier(playerStars);
  const offsets = [-35, -15, 12, 38, 65, 95];

  const rivals: Omit<LeagueEntry, 'rank'>[] = VIRTUAL_RIVALS.map((name, idx) => ({
    id: `rival_${idx}`,
    name,
    stars: Math.max(10, playerStars + offsets[idx]),
    isPlayer: false,
  }));

  const combined = [
    ...rivals,
    { id: 'player', name: playerName, stars: playerStars, isPlayer: true },
  ].sort((a, b) => b.stars - a.stars);

  const entries: LeagueEntry[] = combined.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }));

  return { tier, entries };
}

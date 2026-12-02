import { type ChestTier } from '../types/profile';
import { pick } from '../engine/utils/random';
import { SHOP_ITEMS, type ShopItem } from './items';

export interface ChestReward {
  tier: ChestTier;
  bonusStars: number;
  bonusCoins: number;
  unlockedItem: ShopItem | null;
}

export const CHEST_META: Record<
  ChestTier,
  { name: string; color: string; accent: string; stars: number; coins: number }
> = {
  meteor: {
    name: 'Meteor Sandığı',
    color: '#64748B',
    accent: '#93C5FD',
    stars: 20,
    coins: 12,
  },
  star: {
    name: 'Yıldız Sandığı',
    color: '#D97706',
    accent: '#FDE68A',
    stars: 35,
    coins: 22,
  },
  galaxy: {
    name: 'Galaksi Sandığı',
    color: '#7C3AED',
    accent: '#DDD6FE',
    stars: 60,
    coins: 40,
  },
};

export function rollChestReward(
  tier: ChestTier,
  alreadyUnlockedIds: readonly string[]
): ChestReward {
  const meta = CHEST_META[tier];
  const lockedPool = SHOP_ITEMS.filter(
    (item) => item.costCoins > 0 && !alreadyUnlockedIds.includes(item.id)
  );

  let unlockedItem: ShopItem | null = null;
  if (lockedPool.length > 0) {
    if (tier === 'galaxy') {
      const epics = lockedPool.filter((i) => i.rarity === 'epic');
      unlockedItem = epics.length > 0 ? pick(epics) : pick(lockedPool);
    } else {
      unlockedItem = pick(lockedPool);
    }
  }

  return {
    tier,
    bonusStars: meta.stars,
    bonusCoins: meta.coins + (unlockedItem ? 0 : 15),
    unlockedItem,
  };
}

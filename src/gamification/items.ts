export type ItemCategory = 'helmet' | 'suit' | 'vehicle' | 'companion';
export type ItemRarity = 'common' | 'rare' | 'epic';

export interface ShopItem {
  id: string;
  name: string;
  category: ItemCategory;
  rarity: ItemRarity;
  costCoins: number;
  description: string;
}

export const SHOP_ITEMS: readonly ShopItem[] = [
  // Helmets
  {
    id: 'helmet-classic',
    name: 'Kaşif Kaskı',
    category: 'helmet',
    rarity: 'common',
    costCoins: 0,
    description: 'Her uzay kaşifinin temel kaskı.',
  },
  {
    id: 'helmet-star',
    name: 'Yıldız Antenli Kask',
    category: 'helmet',
    rarity: 'rare',
    costCoins: 25,
    description: 'Parlayan yıldız anteniyle sinyalleri yakalar.',
  },
  {
    id: 'helmet-galaxy',
    name: 'Galaksi Kaptanı Kaskı',
    category: 'helmet',
    rarity: 'epic',
    costCoins: 50,
    description: 'BİLSEM ustalarına özel altın vizörlü kask.',
  },

  // Suits
  {
    id: 'suit-classic',
    name: 'Standart Uzay Giysisi',
    category: 'suit',
    rarity: 'common',
    costCoins: 0,
    description: 'Rahat ve hafif başlangıç giysisi.',
  },
  {
    id: 'suit-captain',
    name: 'Kaptan Pelerinli Giysi',
    category: 'suit',
    rarity: 'rare',
    costCoins: 30,
    description: 'Arkasında dalgalanan uzay peleriniyle gelir.',
  },
  {
    id: 'suit-nova',
    name: 'Süpernova Zırhı',
    category: 'suit',
    rarity: 'epic',
    costCoins: 60,
    description: 'Yıldız enerjisiyle parlayan özel kaptan zırhı.',
  },

  // Vehicles
  {
    id: 'rocket-starter',
    name: 'Mini Roket',
    category: 'vehicle',
    rarity: 'common',
    costCoins: 0,
    description: 'Hızlı ve çevik başlangıç roketi.',
  },
  {
    id: 'rocket-comet',
    name: 'Kuyruklu Yıldız Gemisi',
    category: 'vehicle',
    rarity: 'rare',
    costCoins: 35,
    description: 'Gezegenler arası süper hızlı gemi.',
  },
  {
    id: 'rocket-nebula',
    name: 'Nebula Kruvazörü',
    category: 'vehicle',
    rarity: 'epic',
    costCoins: 70,
    description: 'Galaksinin en gelişmiş keşif gemisi.',
  },

  // Companions
  {
    id: 'companion-robodog',
    name: 'Robo-Köpek Pati',
    category: 'companion',
    rarity: 'rare',
    costCoins: 40,
    description: 'Görevlerde sana eşlik eden sadık uzay dostu.',
  },
  {
    id: 'companion-ufo',
    name: 'Minik Uydu Piko',
    category: 'companion',
    rarity: 'epic',
    costCoins: 55,
    description: 'Yanında uçan neşeli mini keşif uydusu.',
  },
];

export const RARITY_LABELS_TR: Record<ItemRarity, { label: string; color: string }> = {
  common: { label: 'Temel', color: '#94A3B8' },
  rare: { label: 'Nadir', color: '#00B8D9' },
  epic: { label: 'Efsanevi', color: '#FFB800' },
};

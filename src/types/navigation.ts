export type AppTab = 'galaxy' | 'exam' | 'workshop' | 'league' | 'parent';

export interface NavItem {
  id: AppTab;
  label: string;
  shortLabel: string;
  description: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'galaxy',
    label: 'Galaksi Haritası',
    shortLabel: 'Galaksi',
    description: '10 gezegende oyunlaştırılmış BİLSEM hazırlığı',
  },
  {
    id: 'exam',
    label: 'Sınav Simülatörü',
    shortLabel: 'Sınav',
    description: 'Gerçek MEB tablet sınavı provası',
  },
  {
    id: 'workshop',
    label: 'Astronot Atölyesi',
    shortLabel: 'Atölye',
    description: 'Avatar, aksesuarlar ve sürpriz sandıklar',
  },
  {
    id: 'league',
    label: 'Uzay Ligi & Rozetler',
    shortLabel: 'Lig',
    description: 'Haftalık kaşif sıralaması ve başarı rozetleri',
  },
  {
    id: 'parent',
    label: 'Veli / Öğretmen',
    shortLabel: 'Veli',
    description: 'Gelişim karnesi ve hızlı tahta pratik modu',
  },
];

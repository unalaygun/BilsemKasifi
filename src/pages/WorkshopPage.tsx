import { useState } from 'react';
import { Coins, Gift, Check, Lock } from 'lucide-react';
import { type ChestTier, type ExplorerProfile } from '../types/profile';
import { AstronautAvatar } from '../components/avatar/AstronautAvatar';
import { CaptainPiko } from '../components/theme/CaptainPiko';
import { CHEST_META } from '../gamification/chests';
import {
  RARITY_LABELS_TR,
  SHOP_ITEMS,
  type ItemCategory,
  type ShopItem,
} from '../gamification/items';

interface WorkshopPageProps {
  profile: ExplorerProfile;
  onOpenChest: (index: number, tier: ChestTier) => void;
  onEquipItem: (item: ShopItem) => void;
  onBuyItem: (item: ShopItem) => void;
}

const CATEGORY_TABS: Array<{ id: ItemCategory; label: string }> = [
  { id: 'helmet', label: 'Kasklar' },
  { id: 'suit', label: 'Giysiler' },
  { id: 'vehicle', label: 'Uzay Araçları' },
  { id: 'companion', label: 'Yoldaşlar' },
];

export function WorkshopPage({
  profile,
  onOpenChest,
  onEquipItem,
  onBuyItem,
}: WorkshopPageProps) {
  const [activeCat, setActiveCat] = useState<ItemCategory>('helmet');
  const items = SHOP_ITEMS.filter((i) => i.category === activeCat);

  const isEquipped = (item: ShopItem): boolean => {
    if (item.category === 'helmet') return profile.avatar.helmetId === item.id;
    if (item.category === 'suit') return profile.avatar.suitId === item.id;
    if (item.category === 'vehicle') return profile.avatar.vehicleId === item.id;
    return profile.avatar.companionId === item.id;
  };

  return (
    <div className="space-y-6">
      {/* Avatar Showcase & Chests */}
      <section className="rounded-3xl bg-[#162044]/95 border-2 border-[#283566] p-5 sm:p-7 space-y-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <AstronautAvatar avatar={profile.avatar} name={profile.name} size="lg" />
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#67E8F9]">
                Astronot Atölyesi
              </p>
              <h1 className="text-2xl sm:text-3xl font-black text-[#F4F7FF]">
                {profile.name}
              </h1>
              <p className="text-sm font-extrabold text-[#FFB800] inline-flex items-center gap-1.5 tabular-nums">
                <Coins className="w-4 h-4 text-[#67E8F9]" />
                {profile.coins} Uzay Jetonu
              </p>
            </div>
          </div>
        </div>

        <CaptainPiko
          mood="happy"
          message="Görevlerden kazandığın sandıkları aç veya jetonlarınla yeni uzay ekipmanları al!"
        />

        {/* Pending Chests */}
        <div className="space-y-3">
          <h2 className="text-base sm:text-lg font-black text-[#F4F7FF]">
            Açılmayı Bekleyen Sandıklar ({profile.pendingChests.length})
          </h2>

          {profile.pendingChests.length === 0 ? (
            <p className="rounded-2xl bg-[#0B1026]/65 border border-[#283566] p-4 text-sm font-bold text-[#A5B4DF]">
              Şu an bekleyen sandığın yok. Gezegen görevlerinden 2+ yıldız kazanarak sandık toplayabilirsin!
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {profile.pendingChests.map((tier, idx) => {
                const meta = CHEST_META[tier];
                return (
                  <button
                    key={`${tier}_${idx}`}
                    type="button"
                    onClick={() => onOpenChest(idx, tier)}
                    className="touch-target btn-3d rounded-2xl border-2 border-[#FFB800] bg-[#0B1026]/90 p-4 flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <Gift className="w-7 h-7 text-[#FFB800]" />
                      <div className="text-left">
                        <p className="text-sm font-black text-[#F4F7FF]">{meta.name}</p>
                        <p className="text-xs font-bold text-[#67E8F9]">Açmak için dokun!</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Equipment Shop */}
      <section className="rounded-3xl bg-[#162044]/95 border-2 border-[#283566] p-5 sm:p-7 space-y-5 shadow-xl">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Ekipman Kategorileri">
          {CATEGORY_TABS.map((tab) => {
            const active = activeCat === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCat(tab.id)}
                className={`min-h-[48px] px-4 py-2 rounded-2xl border-2 text-sm font-extrabold cursor-pointer transition ${
                  active
                    ? 'bg-[#00B8D9] border-[#00B8D9] text-[#0B1026]'
                    : 'bg-[#0B1026]/80 border-[#283566] text-[#F4F7FF]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => {
            const unlocked = profile.unlockedItems.includes(item.id) || item.costCoins === 0;
            const equipped = isEquipped(item);
            const canAfford = profile.coins >= item.costCoins;
            const rarity = RARITY_LABELS_TR[item.rarity];

            return (
              <article
                key={item.id}
                className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-4 ${
                  equipped
                    ? 'bg-[#00B8D9]/15 border-[#00B8D9]'
                    : 'bg-[#0B1026]/75 border-[#283566]'
                }`}
              >
                <div className="space-y-1.5">
                  <span
                    className="inline-block text-xs font-black px-2.5 py-0.5 rounded-full bg-[#162044]"
                    style={{ color: rarity.color }}
                  >
                    {rarity.label}
                  </span>
                  <h3 className="text-base sm:text-lg font-black text-[#F4F7FF]">{item.name}</h3>
                  <p className="text-xs sm:text-sm font-bold text-[#A5B4DF]">
                    {item.description}
                  </p>
                </div>

                {unlocked ? (
                  <button
                    type="button"
                    disabled={equipped}
                    onClick={() => onEquipItem(item)}
                    className={`touch-target w-full rounded-xl font-extrabold text-sm inline-flex items-center justify-center gap-1.5 ${
                      equipped
                        ? 'bg-[#16A34A]/25 border border-[#16A34A] text-[#86EFAC] cursor-default'
                        : 'bg-[#00B8D9] text-[#0B1026] cursor-pointer btn-3d'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                    {equipped ? 'Kuşanıldı' : 'Kuşan'}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onBuyItem(item)}
                    className={`touch-target w-full rounded-xl font-extrabold text-sm inline-flex items-center justify-center gap-1.5 tabular-nums ${
                      canAfford
                        ? 'bg-[#FFB800] text-[#1A2238] cursor-pointer btn-3d'
                        : 'bg-[#1E293B] text-[#64748B] cursor-not-allowed'
                    }`}
                  >
                    {canAfford ? <Coins className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                    {item.costCoins} Jeton ile Aç
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

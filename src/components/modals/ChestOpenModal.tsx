import { Sparkles, Star, Coins, Gift } from 'lucide-react';
import { CHEST_META, type ChestReward } from '../../gamification/chests';

interface ChestOpenModalProps {
  reward: ChestReward;
  onClose: () => void;
}

export function ChestOpenModal({ reward, onClose }: ChestOpenModalProps) {
  const meta = CHEST_META[reward.tier];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${meta.name} Ödülü`}
      className="fixed inset-0 z-50 bg-[#0B1026]/85 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md rounded-3xl bg-[#162044] border-2 border-[#FFB800] p-6 sm:p-8 text-center space-y-5 shadow-2xl">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-[#FFB800]/20 border-2 border-[#FFB800] flex items-center justify-center text-[#FFB800] shadow-[0_0_24px_rgba(255,184,0,0.4)] animate-bounce">
          <Gift className="w-10 h-10" />
        </div>

        <div className="space-y-1">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#67E8F9]">
            Sürpriz Keşif Açıldı!
          </p>
          <h2 className="text-2xl font-black text-[#F4F7FF]">{meta.name}</h2>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[#0B1026]/85 border border-[#283566] p-3.5">
            <p className="text-xs font-bold text-[#A5B4DF]">Yıldız Tozu</p>
            <p className="text-xl font-black text-[#FFB800] inline-flex items-center gap-1 tabular-nums">
              <Star className="w-5 h-5 fill-current" />+{reward.bonusStars}
            </p>
          </div>
          <div className="rounded-2xl bg-[#0B1026]/85 border border-[#283566] p-3.5">
            <p className="text-xs font-bold text-[#A5B4DF]">Uzay Jetonu</p>
            <p className="text-xl font-black text-[#67E8F9] inline-flex items-center gap-1 tabular-nums">
              <Coins className="w-5 h-5" />+{reward.bonusCoins}
            </p>
          </div>
        </div>

        {reward.unlockedItem && (
          <div className="rounded-2xl bg-[#00B8D9]/15 border-2 border-[#00B8D9] p-4 space-y-1">
            <p className="text-xs font-black uppercase tracking-wider text-[#67E8F9] inline-flex items-center gap-1">
              <Sparkles className="w-4 h-4" />
              Yeni Ekipman Açıldı!
            </p>
            <p className="text-lg font-black text-[#F4F7FF]">{reward.unlockedItem.name}</p>
            <p className="text-xs font-bold text-[#C7D2FE]">
              {reward.unlockedItem.description}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="touch-target btn-3d w-full py-3.5 rounded-2xl bg-[#FFB800] hover:bg-[#F59E0B] text-[#1A2238] text-lg font-black cursor-pointer"
        >
          Harika, Topla!
        </button>
      </div>
    </div>
  );
}

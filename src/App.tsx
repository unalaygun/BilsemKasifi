import { useState } from 'react';
import { Rocket, ShieldCheck } from 'lucide-react';
import { AppShell } from './components/layout/AppShell';
import { CaptainPiko } from './components/theme/CaptainPiko';
import { SpaceBackdrop } from './components/theme/SpaceBackdrop';
import { type AudioSettings } from './components/theme/AudioControls';
import { ProfileSelectPage } from './pages/ProfileSelectPage';
import { GalaxyMapPage } from './pages/GalaxyMapPage';
import { GamePlayPage, type MissionResult } from './pages/GamePlayPage';
import { WorkshopPage } from './pages/WorkshopPage';
import { LeagueBadgesPage } from './pages/LeagueBadgesPage';
import { ChestOpenModal } from './components/modals/ChestOpenModal';
import { applyDailyActivity } from './gamification/dailyTasks';
import { evaluateNewBadges } from './gamification/badges';
import { rollChestReward, type ChestReward } from './gamification/chests';
import { type ShopItem } from './gamification/items';
import { storageService } from './services/storage/storageService';
import { playSfx } from './services/audio/audioService';
import { type AppTab, NAV_ITEMS } from './types/navigation';
import {
  type AvatarBaseId,
  type ChestTier,
  type DifficultyLevel,
  type QuestionCategory,
  type StorageSnapshot,
} from './types/profile';

export function App() {
  const [snapshot, setSnapshot] = useState<StorageSnapshot>(() => storageService.loadSnapshot());
  const [activeTab, setActiveTab] = useState<AppTab>('galaxy');
  const [isPickingProfile, setIsPickingProfile] = useState<boolean>(
    () => !storageService.getActiveProfile()
  );
  const [selectedMission, setSelectedMission] = useState<{
    category: QuestionCategory;
    difficulty: DifficultyLevel;
  } | null>(null);
  const [openedChestReward, setOpenedChestReward] = useState<ChestReward | null>(null);

  const activeProfile =
    snapshot.profiles.find((p) => p.id === snapshot.activeProfileId) ?? null;

  const refreshSnapshot = () => {
    setSnapshot(storageService.loadSnapshot());
  };

  const handleCreateProfile = (name: string, avatarBaseId: AvatarBaseId) => {
    storageService.createProfile({ name, avatarBaseId });
    playSfx('success', snapshot.preferences.sfxEnabled);
    refreshSnapshot();
    setIsPickingProfile(false);
  };

  const handleSelectProfile = (profileId: string) => {
    storageService.selectProfile(profileId);
    playSfx('click', snapshot.preferences.sfxEnabled);
    refreshSnapshot();
    setIsPickingProfile(false);
  };

  const handleDeleteProfile = (profileId: string) => {
    const next = storageService.deleteProfile(profileId);
    setSnapshot(next);
    if (!next.activeProfileId) {
      setIsPickingProfile(true);
    }
  };

  const updateAudioSettings = (next: AudioSettings) => {
    storageService.savePreferences(next);
    refreshSnapshot();
  };

  const handleTabChange = (tab: AppTab) => {
    playSfx('click', snapshot.preferences.sfxEnabled);
    setSelectedMission(null);
    setActiveTab(tab);
  };

  const handleMissionComplete = (result: MissionResult) => {
    if (!activeProfile) return;
    const correctCount = result.records.filter((r) => r.isCorrect).length;

    storageService.updateProfile(activeProfile.id, (prev) => {
      const catPrev = prev.progress[result.category];
      const nextCat = {
        ...catPrev,
        rookieStars:
          result.difficulty === 'rookie'
            ? Math.max(catPrev.rookieStars, result.starsEarned)
            : catPrev.rookieStars,
        explorerStars:
          result.difficulty === 'explorer'
            ? Math.max(catPrev.explorerStars, result.starsEarned)
            : catPrev.explorerStars,
        captainStars:
          result.difficulty === 'captain'
            ? Math.max(catPrev.captainStars, result.starsEarned)
            : catPrev.captainStars,
        totalAnswered: catPrev.totalAnswered + result.records.length,
        totalCorrect: catPrev.totalCorrect + correctCount,
      };

      const updatedBase = {
        ...prev,
        stars: prev.stars + result.pointsEarned,
        coins: prev.coins + result.coinsEarned,
        pendingChests:
          result.starsEarned >= 2
            ? [...prev.pendingChests, 'meteor' as const]
            : prev.pendingChests,
        progress: {
          ...prev.progress,
          [result.category]: nextCat,
        },
      };
      const withDaily = applyDailyActivity(updatedBase);
      const newBadges = evaluateNewBadges(withDaily);
      return {
        ...withDaily,
        badges: [...withDaily.badges, ...newBadges],
      };
    });
    refreshSnapshot();
  };

  const handleOpenChest = (chestIndex: number, tier: ChestTier) => {
    if (!activeProfile) return;
    const reward = rollChestReward(tier, activeProfile.unlockedItems);
    playSfx('chest', snapshot.preferences.sfxEnabled);

    storageService.updateProfile(activeProfile.id, (prev) => {
      const nextChests = prev.pendingChests.filter((_, i) => i !== chestIndex);
      const nextUnlocked = reward.unlockedItem
        ? [...prev.unlockedItems, reward.unlockedItem.id]
        : prev.unlockedItems;
      const nextProfile = {
        ...prev,
        stars: prev.stars + reward.bonusStars,
        coins: prev.coins + reward.bonusCoins,
        pendingChests: nextChests,
        unlockedItems: nextUnlocked,
      };
      const newBadges = evaluateNewBadges(nextProfile);
      return {
        ...nextProfile,
        badges: [...nextProfile.badges, ...newBadges],
      };
    });
    refreshSnapshot();
    setOpenedChestReward(reward);
  };

  const handleEquipItem = (item: ShopItem) => {
    if (!activeProfile) return;
    playSfx('click', snapshot.preferences.sfxEnabled);
    storageService.updateProfile(activeProfile.id, (prev) => ({
      ...prev,
      avatar: {
        ...prev.avatar,
        helmetId: item.category === 'helmet' ? item.id : prev.avatar.helmetId,
        suitId: item.category === 'suit' ? item.id : prev.avatar.suitId,
        vehicleId: item.category === 'vehicle' ? item.id : prev.avatar.vehicleId,
        companionId: item.category === 'companion' ? item.id : prev.avatar.companionId,
      },
    }));
    refreshSnapshot();
  };

  const handleBuyItem = (item: ShopItem) => {
    if (!activeProfile || activeProfile.coins < item.costCoins) return;
    playSfx('badge', snapshot.preferences.sfxEnabled);
    storageService.updateProfile(activeProfile.id, (prev) => {
      const next = {
        ...prev,
        coins: prev.coins - item.costCoins,
        unlockedItems: [...prev.unlockedItems, item.id],
        avatar: {
          ...prev.avatar,
          helmetId: item.category === 'helmet' ? item.id : prev.avatar.helmetId,
          suitId: item.category === 'suit' ? item.id : prev.avatar.suitId,
          vehicleId: item.category === 'vehicle' ? item.id : prev.avatar.vehicleId,
          companionId: item.category === 'companion' ? item.id : prev.avatar.companionId,
        },
      };
      const newBadges = evaluateNewBadges(next);
      return { ...next, badges: [...next.badges, ...newBadges] };
    });
    refreshSnapshot();
  };

  if (isPickingProfile || !activeProfile) {
    return (
      <div className="relative space-starfield min-h-dvh w-full p-4 sm:p-6 md:p-8">
        <SpaceBackdrop />
        <div className="relative z-10">
          <ProfileSelectPage
            profiles={snapshot.profiles}
            activeProfileId={snapshot.activeProfileId}
            onSelectProfile={handleSelectProfile}
            onCreateProfile={handleCreateProfile}
            onDeleteProfile={handleDeleteProfile}
            onCancel={activeProfile ? () => setIsPickingProfile(false) : undefined}
          />
        </div>
      </div>
    );
  }

  const currentNav = NAV_ITEMS.find((item) => item.id === activeTab) ?? NAV_ITEMS[0];

  return (
    <AppShell
      activeTab={activeTab}
      onTabChange={handleTabChange}
      audioSettings={snapshot.preferences}
      onToggleSfx={() =>
        updateAudioSettings({
          ...snapshot.preferences,
          sfxEnabled: !snapshot.preferences.sfxEnabled,
        })
      }
      onToggleNarration={() =>
        updateAudioSettings({
          ...snapshot.preferences,
          narrationEnabled: !snapshot.preferences.narrationEnabled,
        })
      }
      explorerName={activeProfile.name}
      explorerAvatar={activeProfile.avatar}
      stars={activeProfile.stars}
      coins={activeProfile.coins}
      onOpenProfiles={() => setIsPickingProfile(true)}
    >
      {activeTab === 'galaxy' ? (
        selectedMission ? (
          <GamePlayPage
            category={selectedMission.category}
            difficulty={selectedMission.difficulty}
            audioSettings={snapshot.preferences}
            onComplete={handleMissionComplete}
            onExit={() => setSelectedMission(null)}
          />
        ) : (
          <GalaxyMapPage
            explorerName={activeProfile.name}
            progress={activeProfile.progress}
            streakDays={activeProfile.streakDays}
            dailyTasksDate={activeProfile.dailyTasksDate}
            dailyTasksCompleted={activeProfile.dailyTasksCompleted}
            onStartMission={(category, difficulty) => {
              playSfx('click', snapshot.preferences.sfxEnabled);
              setSelectedMission({ category, difficulty });
            }}
          />
        )
      ) : activeTab === 'workshop' ? (
        <WorkshopPage
          profile={activeProfile}
          onOpenChest={handleOpenChest}
          onEquipItem={handleEquipItem}
          onBuyItem={handleBuyItem}
        />
      ) : activeTab === 'league' ? (
        <LeagueBadgesPage profile={activeProfile} />
      ) : (
        <div className="space-y-6">
          <section className="rounded-3xl bg-[#162044]/95 border-2 border-[#283566] p-5 sm:p-7 space-y-4 shadow-xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-sm font-extrabold bg-[#00B8D9]/20 text-[#67E8F9] border border-[#00B8D9]/40">
              {currentNav.label}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#F4F7FF]">
              {currentNav.label}
            </h1>
            <p className="text-base sm:text-lg text-[#C7D2FE]">{currentNav.description}</p>
            <CaptainPiko
              mood="thinking"
              message="Bu bölüm sıradaki fazlarda aktif olacak!"
            />
          </section>

          <section className="rounded-3xl bg-[#FAFBFD] text-[#1A2238] border-2 border-[#D8E2F3] p-5 sm:p-7 space-y-4 shadow-lg">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#00B8D9]">
              <ShieldCheck className="w-5 h-5" />
              <span>Galaksi Haritasına Dön</span>
            </div>
            <button
              type="button"
              onClick={() => handleTabChange('galaxy')}
              className="touch-target btn-3d inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[#FFB800] hover:bg-[#F59E0B] text-[#1A2238] text-lg font-extrabold cursor-pointer"
            >
              <Rocket className="w-5 h-5" />
              Gezegenlere Git
            </button>
          </section>
        </div>
      )}
      {openedChestReward && (
        <ChestOpenModal
          reward={openedChestReward}
          onClose={() => setOpenedChestReward(null)}
        />
      )}
    </AppShell>
  );
}

export default App;

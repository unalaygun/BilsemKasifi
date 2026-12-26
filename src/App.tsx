import { useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { SpaceBackdrop } from './components/theme/SpaceBackdrop';
import { type AudioSettings } from './components/theme/AudioControls';
import { ProfileSelectPage } from './pages/ProfileSelectPage';
import { GalaxyMapPage } from './pages/GalaxyMapPage';
import { GamePlayPage, type MissionResult } from './pages/GamePlayPage';
import { WorkshopPage } from './pages/WorkshopPage';
import { LeagueBadgesPage } from './pages/LeagueBadgesPage';
import { ExamSimulatorPage } from './pages/ExamSimulatorPage';
import { ParentReportPage } from './pages/ParentReportPage';
import { SpeedArenaPage } from './pages/SpeedArenaPage';
import { DuelPage } from './pages/DuelPage';
import { Stage2HubPage } from './pages/Stage2HubPage';
import { ChestOpenModal } from './components/modals/ChestOpenModal';
import { applyDailyActivity } from './gamification/dailyTasks';
import { graduateProfile } from './gamification/graduation';
import { generateSmartTrainingSet } from './gamification/smartPractice';
import { type Question } from './types/question';
import { evaluateNewBadges } from './gamification/badges';
import { rollChestReward, type ChestReward } from './gamification/chests';
import { type ShopItem } from './gamification/items';
import { storageService } from './services/storage/storageService';
import { playSfx } from './services/audio/audioService';
import { type AppTab } from './types/navigation';
import {
  type AvatarBaseId,
  type ChestTier,
  type DifficultyLevel,
  type ExamRecord,
  type GradeLevel,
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
    customQuestions?: Question[];
    customTitle?: string;
  } | null>(null);
  const [openedChestReward, setOpenedChestReward] = useState<ChestReward | null>(null);
  const [inSpeedArena, setInSpeedArena] = useState(false);
  const [inDuel, setInDuel] = useState(false);
  const [inStage2, setInStage2] = useState(false);

  const activeProfile =
    snapshot.profiles.find((p) => p.id === snapshot.activeProfileId) ?? null;

  const refreshSnapshot = () => {
    setSnapshot(storageService.loadSnapshot());
  };

  const handleCreateProfile = (
    name: string,
    avatarBaseId: AvatarBaseId,
    gradeLevel: GradeLevel = 2
  ) => {
    storageService.createProfile({ name, avatarBaseId, gradeLevel });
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
    setInSpeedArena(false);
    setInDuel(false);
    setInStage2(false);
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

  const handleSaveExamRecord = (record: ExamRecord) => {
    if (!activeProfile) return;
    storageService.updateProfile(activeProfile.id, (prev) => {
      const nextProfile = {
        ...prev,
        stars: prev.stars + record.correctCount * 8,
        coins: prev.coins + record.correctCount * 3,
        examHistory: [record, ...prev.examHistory].slice(0, 20),
      };
      const newBadges = evaluateNewBadges(nextProfile);
      return { ...nextProfile, badges: [...nextProfile.badges, ...newBadges] };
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
            onGraduateProfile={(profileId) => {
              storageService.updateProfile(profileId, graduateProfile);
              playSfx('badge', snapshot.preferences.sfxEnabled);
              refreshSnapshot();
            }}
            onCancel={activeProfile ? () => setIsPickingProfile(false) : undefined}
          />
        </div>
      </div>
    );
  }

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
        inSpeedArena ? (
          <SpeedArenaPage
            audioSettings={snapshot.preferences}
            onFinish={(pts, cns) => {
              storageService.updateProfile(activeProfile.id, (prev) => ({
                ...prev,
                stars: prev.stars + pts,
                coins: prev.coins + cns,
              }));
              refreshSnapshot();
            }}
            onExit={() => setInSpeedArena(false)}
          />
        ) : inDuel ? (
          <DuelPage
            explorerName={activeProfile.name}
            audioSettings={snapshot.preferences}
            onFinish={(pts, cns) => {
              storageService.updateProfile(activeProfile.id, (prev) => ({
                ...prev,
                stars: prev.stars + pts,
                coins: prev.coins + cns,
              }));
              refreshSnapshot();
            }}
            onExit={() => setInDuel(false)}
          />
        ) : inStage2 ? (
          <Stage2HubPage
            audioSettings={snapshot.preferences}
            onReward={(pts, cns) => {
              storageService.updateProfile(activeProfile.id, (prev) => ({
                ...prev,
                stars: prev.stars + pts,
                coins: prev.coins + cns,
              }));
              refreshSnapshot();
            }}
            onExit={() => setInStage2(false)}
          />
        ) : selectedMission ? (
          <GamePlayPage
            category={selectedMission.category}
            difficulty={selectedMission.difficulty}
            gradeLevel={activeProfile.gradeLevel}
            audioSettings={snapshot.preferences}
            customQuestions={selectedMission.customQuestions}
            customTitle={selectedMission.customTitle}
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
            onStartSmartTraining={() => {
              playSfx('click', snapshot.preferences.sfxEnabled);
              const smartQs = generateSmartTrainingSet(activeProfile.progress, 5);
              setSelectedMission({
                category: smartQs[0]?.category ?? 'matrix',
                difficulty: 'explorer',
                customQuestions: smartQs,
                customTitle: 'Özel Antrenman (Zayıf Alanlar)',
              });
            }}
            onStartSpeedArena={() => {
              playSfx('click', snapshot.preferences.sfxEnabled);
              setInSpeedArena(true);
            }}
            onStartDuel={() => {
              playSfx('click', snapshot.preferences.sfxEnabled);
              setInDuel(true);
            }}
            onStartStage2={() => {
              playSfx('click', snapshot.preferences.sfxEnabled);
              setInStage2(true);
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
      ) : activeTab === 'exam' ? (
        <ExamSimulatorPage
          explorerName={activeProfile.name}
          gradeLevel={activeProfile.gradeLevel}
          audioSettings={snapshot.preferences}
          onSaveExamRecord={handleSaveExamRecord}
          onPracticeCategory={(cat) => {
            setActiveTab('galaxy');
            setSelectedMission({ category: cat, difficulty: 'rookie' });
          }}
        />
      ) : (
        <ParentReportPage
          profile={activeProfile}
          audioSettings={snapshot.preferences}
          onPracticeCategory={(cat) => {
            setActiveTab('galaxy');
            setSelectedMission({ category: cat, difficulty: 'rookie' });
          }}
        />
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

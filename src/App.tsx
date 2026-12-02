import { useState } from 'react';
import { Rocket, ShieldCheck, Smartphone, Tablet, Monitor, Volume2 } from 'lucide-react';
import { AppShell } from './components/layout/AppShell';
import { CaptainPiko } from './components/theme/CaptainPiko';
import { SpaceBackdrop } from './components/theme/SpaceBackdrop';
import { type AudioSettings } from './components/theme/AudioControls';
import { ProfileSelectPage } from './pages/ProfileSelectPage';
import { storageService } from './services/storage/storageService';
import { playSfx, speakTurkish } from './services/audio/audioService';
import { type AppTab, NAV_ITEMS } from './types/navigation';
import { type AvatarBaseId, type StorageSnapshot } from './types/profile';

export function App() {
  const [snapshot, setSnapshot] = useState<StorageSnapshot>(() => storageService.loadSnapshot());
  const [activeTab, setActiveTab] = useState<AppTab>('galaxy');
  const [isPickingProfile, setIsPickingProfile] = useState<boolean>(
    () => !storageService.getActiveProfile()
  );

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
    setActiveTab(tab);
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
  const welcomeMessage = `Merhaba ${activeProfile.name}! Yıldız yakıtını toplamak için gezegenleri tek tek keşfetmeye hazır mısın?`;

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
      <div className="space-y-6">
        <section className="rounded-3xl bg-[#162044]/95 border-2 border-[#283566] p-5 sm:p-7 space-y-5 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-sm font-extrabold bg-[#00B8D9]/20 text-[#67E8F9] border border-[#00B8D9]/40">
              {currentNav.label}
            </span>
            <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#A5B4DF]">
              <Smartphone className="w-4 h-4" />
              <Tablet className="w-4 h-4" />
              <Monitor className="w-4 h-4" />
              PWA & Dokunmatik Uyumlu
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#F4F7FF]">
              {currentNav.label}
            </h1>
            <p className="text-base sm:text-lg text-[#C7D2FE] leading-relaxed">
              {currentNav.description}
            </p>
          </div>

          <CaptainPiko mood="happy" message={welcomeMessage} />
        </section>

        <section
          aria-label="Soru Kartı Önizleme"
          className="rounded-3xl bg-[#FAFBFD] text-[#1A2238] border-2 border-[#D8E2F3] p-5 sm:p-7 space-y-4 shadow-lg"
        >
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#00B8D9]">
            <ShieldCheck className="w-5 h-5" />
            <span>Aydınlık Görev Alanı (7–8 Yaş Yüksek Netlik Modu)</span>
          </div>
          <p className="text-lg sm:text-xl font-bold leading-snug">
            Tüm cihazlarda büyük dokunmatik hedeflerle çalışmaya hazırız!
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={() => handleTabChange('exam')}
              className="touch-target btn-3d inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[#FFB800] hover:bg-[#F59E0B] text-[#1A2238] text-lg font-extrabold cursor-pointer"
            >
              <Rocket className="w-5 h-5" />
              Görevi Başlat
            </button>
            <button
              type="button"
              onClick={() => {
                playSfx('success', snapshot.preferences.sfxEnabled);
                speakTurkish(welcomeMessage, {
                  enabled: snapshot.preferences.narrationEnabled,
                });
              }}
              className="touch-target inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl border-2 border-[#D8E2F3] bg-white hover:border-[#00B8D9] text-[#1A2238] text-base font-extrabold cursor-pointer"
            >
              <Volume2 className="w-5 h-5 text-[#00B8D9]" />
              Kaptan Piko’yu Dinle
            </button>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

export default App;

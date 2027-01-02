import { type ReactNode, useEffect, useState } from 'react';
import {
  Compass,
  ClipboardCheck,
  Sparkles,
  Trophy,
  BarChart3,
  Download,
  Rocket,
  Coins,
  Star,
  Users,
} from 'lucide-react';
import { type AppTab, NAV_ITEMS } from '../../types/navigation';
import { type BeforeInstallPromptEvent } from '../../services/pwa/registerSw';
import { SpaceBackdrop } from '../theme/SpaceBackdrop';
import { AudioControls, type AudioSettings } from '../theme/AudioControls';
import { AstronautAvatar } from '../avatar/AstronautAvatar';
import { type AvatarConfig } from '../../types/profile';

interface AppShellProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  audioSettings: AudioSettings;
  onToggleSfx: () => void;
  onToggleNarration: () => void;
  explorerName?: string;
  explorerAvatar?: AvatarConfig;
  stars?: number;
  coins?: number;
  onOpenProfiles?: () => void;
  children: ReactNode;
}

const TAB_ICONS: Record<AppTab, typeof Compass> = {
  galaxy: Compass,
  exam: ClipboardCheck,
  workshop: Sparkles,
  league: Trophy,
  parent: BarChart3,
};

export function AppShell({
  activeTab,
  onTabChange,
  audioSettings,
  onToggleSfx,
  onToggleNarration,
  explorerName = 'Minik Kaşif',
  explorerAvatar = {
    baseId: 'astronaut-cyan',
    helmetId: 'helmet-classic',
    suitId: 'suit-classic',
    vehicleId: 'rocket-starter',
    companionId: null,
  },
  stars = 0,
  coins = 0,
  onOpenProfiles,
  children,
}: AppShellProps) {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  return (
    <div className="relative space-starfield min-h-dvh w-full flex flex-col md:flex-row">
      <SpaceBackdrop />

      {/* Tablet & Desktop Left Cockpit Rail */}
      <aside
        aria-label="Ana Uzay Menüsü"
        className="relative z-10 hidden md:flex md:flex-col md:w-24 lg:w-64 shrink-0 bg-[#162044]/95 border-r-2 border-[#283566] p-3 lg:p-4 justify-between"
      >
        <div className="space-y-6">
          <div className="flex items-center justify-center lg:justify-start gap-3 px-2 py-2">
            <div className="w-11 h-11 rounded-2xl bg-[#FFB800] text-[#1A2238] flex items-center justify-center shrink-0 shadow-md">
              <Rocket className="w-6 h-6" />
            </div>
            <div className="hidden lg:block">
              <p className="text-base font-black leading-tight text-[#F4F7FF]">BİLSEM Kaşifi</p>
              <p className="text-xs font-bold text-[#67E8F9]">2. Sınıf Uzay Üssü</p>
            </div>
          </div>

          <nav className="flex flex-col gap-2.5">
            {NAV_ITEMS.map((item) => {
              const Icon = TAB_ICONS[item.id];
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={item.label}
                  className={`touch-target w-full rounded-2xl px-3 py-3 flex items-center justify-center lg:justify-start gap-3 font-extrabold text-sm lg:text-base transition cursor-pointer border-2 ${
                    isActive
                      ? 'bg-[#00B8D9]/25 border-[#00B8D9] text-[#F4F7FF] shadow-[0_0_16px_rgba(0,184,217,0.3)]'
                      : 'bg-transparent border-transparent text-[#A5B4DF] hover:bg-[#1E2C5E] hover:text-[#F4F7FF]'
                  }`}
                >
                  <Icon
                    className={`w-6 h-6 shrink-0 ${
                      isActive ? 'text-[#FFB800]' : 'text-[#A5B4DF]'
                    }`}
                  />
                  <span className="hidden lg:inline truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block rounded-2xl bg-[#0B1026]/75 border border-[#283566] p-3.5 text-xs text-[#A5B4DF] space-y-1">
          <p className="font-extrabold text-[#F4F7FF]">Tablet • Telefon • Web</p>
          <p className="leading-relaxed">
            Ana ekrana ekleyerek internet olmadan da pratik yapabilirsin.
          </p>
        </div>
      </aside>

      {/* Main Column */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        {/* Top HUD */}
        <header className="safe-top sticky top-0 z-30 h-16 px-4 sm:px-6 bg-[#162044]/90 backdrop-blur-md border-b-2 border-[#283566] flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="md:hidden w-10 h-10 rounded-xl bg-[#FFB800] text-[#1A2238] flex items-center justify-center shrink-0">
              <Rocket className="w-5 h-5" />
            </div>
            {onOpenProfiles ? (
              <button
                type="button"
                onClick={onOpenProfiles}
                aria-label="Kaşif Değiştir"
                className="min-h-[44px] px-2 py-1 rounded-xl hover:bg-[#1E2C5E] border border-transparent hover:border-[#283566] flex items-center gap-2 text-left min-w-0 cursor-pointer transition"
              >
                <AstronautAvatar avatar={explorerAvatar} name={explorerName} size="sm" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm sm:text-base font-black text-[#F4F7FF] truncate">
                      {explorerName}
                    </p>
                    <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[11px] font-black bg-[#FFB800]/20 text-[#FFB800] border border-[#FFB800]/40 tabular-nums">
                      Sv.{Math.floor(stars / 100) + 1}
                    </span>
                  </div>
                  <div className="hidden sm:block w-24 h-1.5 rounded-full bg-[#0B1026] overflow-hidden mt-1">
                    <div
                      className="h-full bg-gradient-to-r from-[#00B8D9] to-[#FFB800]"
                      style={{ width: `${Math.max(8, stars % 100)}%` }}
                    />
                  </div>
                  <p className="text-xs font-bold text-[#67E8F9] truncate md:hidden">
                    {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
                  </p>
                </div>
                <Users className="w-4 h-4 text-[#A5B4DF] shrink-0" />
              </button>
            ) : (
              <div className="min-w-0">
                <p className="text-sm sm:text-base font-black text-[#F4F7FF] truncate">
                  {explorerName}
                </p>
                <p className="text-xs font-bold text-[#67E8F9] truncate md:hidden">
                  {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div
              aria-label="Yıldız Tozu ve Jetonlar"
              className="flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-2xl bg-[#0B1026]/80 border border-[#283566] text-xs sm:text-sm font-extrabold tabular-nums"
            >
              <span className="inline-flex items-center gap-1 text-[#FFB800]">
                <Star className="w-4 h-4 fill-current" />
                {stars}
              </span>
              <span className="text-[#283566]">|</span>
              <span className="inline-flex items-center gap-1 text-[#67E8F9]">
                <Coins className="w-4 h-4" />
                {coins}
              </span>
            </div>

            {installPrompt && (
              <button
                type="button"
                onClick={() => void handleInstallClick()}
                className="touch-target px-3 sm:px-4 rounded-2xl bg-[#00B8D9] text-[#0B1026] font-extrabold text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Uygulamayı Kur</span>
              </button>
            )}

            <AudioControls
              settings={audioSettings}
              onToggleSfx={onToggleSfx}
              onToggleNarration={onToggleNarration}
            />
          </div>
        </header>

        {/* Responsive Content Container */}
        <main className="flex-1 w-full max-w-5xl mx-auto p-4 sm:p-6 md:p-8 pb-24 md:pb-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Thumb Navigation */}
      <nav
        aria-label="Mobil Alt Menü"
        className="md:hidden safe-bottom fixed bottom-0 inset-x-0 z-40 bg-[#162044]/95 backdrop-blur-md border-t-2 border-[#283566] px-2 pt-1.5 grid grid-cols-5 gap-1"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = TAB_ICONS[item.id];
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[56px] rounded-xl px-1 py-1.5 flex flex-col items-center justify-center gap-1 font-extrabold text-xs transition cursor-pointer select-none ${
                isActive ? 'bg-[#00B8D9]/20 text-[#FFB800]' : 'text-[#A5B4DF]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="truncate max-w-full">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

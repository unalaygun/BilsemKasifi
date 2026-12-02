import { Volume2, VolumeX, Mic, MicOff } from 'lucide-react';

export interface AudioSettings {
  sfxEnabled: boolean;
  narrationEnabled: boolean;
}

interface AudioControlsProps {
  settings: AudioSettings;
  onToggleSfx: () => void;
  onToggleNarration: () => void;
}

export function AudioControls({
  settings,
  onToggleSfx,
  onToggleNarration,
}: AudioControlsProps) {
  return (
    <div className="flex items-center gap-2" role="group" aria-label="Ses Kontrolleri">
      <button
        type="button"
        onClick={onToggleNarration}
        aria-pressed={settings.narrationEnabled}
        aria-label={settings.narrationEnabled ? 'Sesli Anlatımı Kapat' : 'Sesli Anlatımı Aç'}
        className={`touch-target px-3 sm:px-3.5 rounded-2xl border-2 inline-flex items-center justify-center gap-1.5 font-extrabold text-xs sm:text-sm cursor-pointer transition ${
          settings.narrationEnabled
            ? 'bg-[#1E2C5E] border-[#FFB800] text-[#F4F7FF]'
            : 'bg-[#0B1026] border-[#283566] text-[#A5B4DF]'
        }`}
      >
        {settings.narrationEnabled ? (
          <Mic className="w-4 h-4 sm:w-5 sm:h-5 text-[#FFB800]" />
        ) : (
          <MicOff className="w-4 h-4 sm:w-5 sm:h-5" />
        )}
        <span className="hidden lg:inline">Anlatım</span>
      </button>

      <button
        type="button"
        onClick={onToggleSfx}
        aria-pressed={settings.sfxEnabled}
        aria-label={settings.sfxEnabled ? 'Efekt Seslerini Kapat' : 'Efekt Seslerini Aç'}
        className={`touch-target px-3 sm:px-3.5 rounded-2xl border-2 inline-flex items-center justify-center gap-1.5 font-extrabold text-xs sm:text-sm cursor-pointer transition ${
          settings.sfxEnabled
            ? 'bg-[#1E2C5E] border-[#00B8D9] text-[#F4F7FF]'
            : 'bg-[#0B1026] border-[#283566] text-[#A5B4DF]'
        }`}
      >
        {settings.sfxEnabled ? (
          <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-[#67E8F9]" />
        ) : (
          <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" />
        )}
        <span className="hidden lg:inline">Efekt</span>
      </button>
    </div>
  );
}

import { type AvatarBaseId, type AvatarConfig } from '../../types/profile';

export const AVATAR_PALETTES: Record<
  AvatarBaseId,
  { label: string; primary: string; secondary: string; visor: string }
> = {
  'astronaut-cyan': {
    label: 'Turkuaz Kaşif',
    primary: '#00B8D9',
    secondary: '#67E8F9',
    visor: '#162044',
  },
  'astronaut-gold': {
    label: 'Yıldız Sarısı',
    primary: '#FFB800',
    secondary: '#FDE68A',
    visor: '#1E293B',
  },
  'astronaut-violet': {
    label: 'Nebula Moru',
    primary: '#8B5CF6',
    secondary: '#DDD6FE',
    visor: '#1E1B4B',
  },
  'astronaut-emerald': {
    label: 'Gezegen Yeşili',
    primary: '#10B981',
    secondary: '#A7F3D0',
    visor: '#064E3B',
  },
};

interface AstronautAvatarProps {
  avatar: Pick<AvatarConfig, 'baseId' | 'helmetId' | 'suitId' | 'companionId'>;
  name?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-10 h-10',
  md: 'w-14 h-14',
  lg: 'w-20 h-20',
};

export function AstronautAvatar({
  avatar,
  name = 'Uzay Kaşifi',
  size = 'md',
}: AstronautAvatarProps) {
  const palette = AVATAR_PALETTES[avatar.baseId] ?? AVATAR_PALETTES['astronaut-cyan'];
  const hasStarHelmet = avatar.helmetId === 'helmet-star' || avatar.helmetId === 'helmet-galaxy';
  const hasCape = avatar.suitId === 'suit-captain' || avatar.suitId === 'suit-nova';

  return (
    <div
      className={`${SIZE_CLASSES[size]} shrink-0 rounded-2xl bg-[#0B1026]/85 border-2 border-[#283566] p-1 flex items-center justify-center overflow-hidden`}
    >
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full"
        role="img"
        aria-label={`${name} astronot avatarı (${palette.label})`}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Optional Cape */}
        {hasCape && (
          <path
            d="M22 68 L12 96 L88 96 L78 68 Z"
            fill={palette.primary}
            opacity="0.85"
          />
        )}

        {/* Antenna */}
        <line
          x1="50"
          y1="18"
          x2="50"
          y2="7"
          stroke={palette.secondary}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="50" cy="7" r={hasStarHelmet ? 5.5 : 4} fill="#FFB800" />

        {/* Helmet */}
        <circle
          cx="50"
          cy="44"
          r="28"
          fill="#FAFBFD"
          stroke="#1A2238"
          strokeWidth="3.5"
        />

        {/* Helmet Ear Pods */}
        <rect
          x="16"
          y="36"
          width="8"
          height="16"
          rx="4"
          fill={palette.primary}
          stroke="#1A2238"
          strokeWidth="2.5"
        />
        <rect
          x="76"
          y="36"
          width="8"
          height="16"
          rx="4"
          fill={palette.primary}
          stroke="#1A2238"
          strokeWidth="2.5"
        />

        {/* Visor */}
        <rect
          x="28"
          y="28"
          width="44"
          height="28"
          rx="12"
          fill={palette.visor}
          stroke={palette.primary}
          strokeWidth="3"
        />

        {/* Friendly Eyes & Smile */}
        <circle cx="40" cy="41" r="3.5" fill={palette.secondary} />
        <circle cx="60" cy="41" r="3.5" fill={palette.secondary} />
        <circle cx="38.8" cy="39.8" r="1.2" fill="#FFFFFF" />
        <circle cx="58.8" cy="39.8" r="1.2" fill="#FFFFFF" />
        <path
          d="M44 49 Q50 54 56 49"
          fill="none"
          stroke="#FAFBFD"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Suit */}
        <path
          d="M26 94 C26 74 74 74 74 94 Z"
          fill="#FAFBFD"
          stroke="#1A2238"
          strokeWidth="3.5"
        />
        <rect x="38" y="79" width="24" height="10" rx="4" fill={palette.primary} />

        {/* Optional Companion Mini Orbit Dot */}
        {avatar.companionId && (
          <circle
            cx="84"
            cy="22"
            r="7"
            fill="#FFB800"
            stroke="#1A2238"
            strokeWidth="2"
          />
        )}
      </svg>
    </div>
  );
}

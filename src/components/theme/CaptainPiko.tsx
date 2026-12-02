export type PikoMood = 'happy' | 'thinking' | 'celebrating';

interface CaptainPikoProps {
  mood?: PikoMood;
  message?: string;
  compact?: boolean;
}

export function CaptainPiko({
  mood = 'happy',
  message,
  compact = false,
}: CaptainPikoProps) {
  const sizeClass = compact ? 'w-16 h-16' : 'w-20 h-20 sm:w-24 sm:h-24';

  return (
    <div className="flex items-center gap-3.5 sm:gap-4">
      <div
        className={`${sizeClass} shrink-0 rounded-2xl bg-[#0B1026]/80 border-2 border-[#283566] p-1.5 flex items-center justify-center shadow-inner`}
      >
        <svg
          viewBox="0 0 120 120"
          className="w-full h-full"
          role="img"
          aria-label="Kaptan Piko uzay kaşifi maskotu"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Antenna */}
          <line
            x1="60"
            y1="20"
            x2="60"
            y2="8"
            stroke="#67E8F9"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="60" cy="8" r="5" fill="#FFB800" />

          {/* Helmet */}
          <circle
            cx="60"
            cy="52"
            r="34"
            fill="#FAFBFD"
            stroke="#1A2238"
            strokeWidth="4"
          />
          {/* Ear pods */}
          <rect
            x="20"
            y="42"
            width="10"
            height="20"
            rx="5"
            fill="#00B8D9"
            stroke="#1A2238"
            strokeWidth="3"
          />
          <rect
            x="90"
            y="42"
            width="10"
            height="20"
            rx="5"
            fill="#00B8D9"
            stroke="#1A2238"
            strokeWidth="3"
          />

          {/* Visor */}
          <rect
            x="33"
            y="32"
            width="54"
            height="36"
            rx="16"
            fill="#162044"
            stroke="#00B8D9"
            strokeWidth="3"
          />

          {/* Eyes by mood */}
          {mood === 'celebrating' ? (
            <>
              <path
                d="M42 49 Q47 43 52 49"
                fill="none"
                stroke="#FFB800"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <path
                d="M68 49 Q73 43 78 49"
                fill="none"
                stroke="#FFB800"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </>
          ) : mood === 'thinking' ? (
            <>
              <circle cx="47" cy="48" r="4.5" fill="#67E8F9" />
              <ellipse cx="73" cy="49" rx="4.5" ry="2.5" fill="#67E8F9" />
            </>
          ) : (
            <>
              <circle cx="47" cy="48" r="4.5" fill="#67E8F9" />
              <circle cx="73" cy="48" r="4.5" fill="#67E8F9" />
              <circle cx="45.5" cy="46.5" r="1.5" fill="#FFFFFF" />
              <circle cx="71.5" cy="46.5" r="1.5" fill="#FFFFFF" />
            </>
          )}

          {/* Smile */}
          <path
            d={mood === 'thinking' ? 'M54 59 L66 58' : 'M52 57 Q60 64 68 57'}
            fill="none"
            stroke="#FAFBFD"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Suit shoulders */}
          <path
            d="M32 108 C32 88 88 88 88 108 Z"
            fill="#FAFBFD"
            stroke="#1A2238"
            strokeWidth="4"
          />
          <polygon
            points="60,90 63,97 70,97 64,102 66,108 60,104 54,108 56,102 50,97 57,97"
            fill="#FFB800"
          />
        </svg>
      </div>

      {message && (
        <div className="flex-1 rounded-2xl bg-[#0B1026]/85 border-2 border-[#283566] px-4 py-3 text-sm sm:text-base font-bold text-[#F4F7FF] leading-snug">
          <span className="block text-xs font-extrabold uppercase tracking-wider text-[#FFB800] mb-0.5">
            Kaptan Piko
          </span>
          {message}
        </div>
      )}
    </div>
  );
}

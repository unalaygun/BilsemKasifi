export function SpaceBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0 select-none"
    >
      {/* Soft nebula glows */}
      <div className="absolute -top-28 -left-28 w-80 h-80 rounded-full bg-[#00B8D9]/12 blur-3xl" />
      <div className="absolute top-1/3 -right-24 w-72 h-72 rounded-full bg-[#8B5CF6]/12 blur-3xl" />
      <div className="absolute -bottom-24 left-1/4 w-80 h-80 rounded-full bg-[#FFB800]/8 blur-3xl" />

      {/* Crisp twinkling SVG stars + distant planet */}
      <svg
        className="w-full h-full opacity-80"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g fill="#F4F7FF">
          <circle cx="95" cy="88" r="2.2" className="star-twinkle" />
          <circle cx="240" cy="145" r="1.6" opacity="0.65" />
          <circle cx="430" cy="72" r="2.5" fill="#FFB800" className="star-twinkle-delay" />
          <circle cx="670" cy="110" r="1.8" opacity="0.7" />
          <circle cx="885" cy="68" r="2.4" fill="#67E8F9" className="star-twinkle" />
          <circle cx="1080" cy="140" r="2" opacity="0.8" />
          <circle cx="160" cy="390" r="1.8" opacity="0.55" />
          <circle cx="1115" cy="430" r="2.5" fill="#FFB800" className="star-twinkle-delay" />
          <circle cx="310" cy="645" r="2" opacity="0.6" />
          <circle cx="760" cy="705" r="2.2" fill="#67E8F9" className="star-twinkle" />
          <circle cx="980" cy="670" r="1.6" opacity="0.7" />
        </g>

        {/* Distant ringed planet (subtle ambient decoration) */}
        <g transform="translate(1070 115) rotate(-18)" opacity="0.22">
          <circle cx="0" cy="0" r="38" fill="#8B5CF6" />
          <ellipse
            cx="0"
            cy="0"
            rx="68"
            ry="16"
            fill="none"
            stroke="#FFB800"
            strokeWidth="5"
          />
        </g>

        {/* Distant crescent moon */}
        <path
          d="M118 680 A26 26 0 1 0 118 730 A19 21 0 1 1 118 680 Z"
          fill="#67E8F9"
          opacity="0.16"
        />
      </svg>
    </div>
  );
}

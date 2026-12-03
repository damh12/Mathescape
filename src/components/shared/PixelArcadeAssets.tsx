import React from 'react';

export const PixelCoin: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="5" y="1" width="6" height="1" fill="#14111d" />
    <rect x="3" y="2" width="2" height="1" fill="#14111d" />
    <rect x="11" y="2" width="2" height="1" fill="#14111d" />
    <rect x="2" y="3" width="1" height="2" fill="#14111d" />
    <rect x="13" y="3" width="1" height="2" fill="#14111d" />
    <rect x="1" y="5" width="1" height="6" fill="#14111d" />
    <rect x="14" y="5" width="1" height="6" fill="#14111d" />
    <rect x="2" y="11" width="1" height="2" fill="#14111d" />
    <rect x="13" y="11" width="1" height="2" fill="#14111d" />
    <rect x="3" y="13" width="2" height="1" fill="#14111d" />
    <rect x="11" y="13" width="2" height="1" fill="#14111d" />
    <rect x="5" y="14" width="6" height="1" fill="#14111d" />

    <rect x="5" y="2" width="6" height="12" fill="#facc15" />
    <rect x="3" y="3" width="10" height="10" fill="#facc15" />
    <rect x="2" y="5" width="12" height="6" fill="#facc15" />

    <rect x="5" y="3" width="4" height="2" fill="#fef08a" />
    <rect x="4" y="5" width="2" height="5" fill="#fef08a" />
    <rect x="7" y="5" width="2" height="6" fill="#ca8a04" />
    <rect x="10" y="10" width="2" height="2" fill="#ca8a04" />
    <rect x="5" y="12" width="6" height="1" fill="#ca8a04" />
  </svg>
);

export const PixelHeart: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 13 12" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="2" y="0" width="3" height="1" fill="#14111d" />
    <rect x="8" y="0" width="3" height="1" fill="#14111d" />
    <rect x="1" y="1" width="1" height="1" fill="#14111d" />
    <rect x="5" y="1" width="1" height="1" fill="#14111d" />
    <rect x="7" y="1" width="1" height="1" fill="#14111d" />
    <rect x="11" y="1" width="1" height="1" fill="#14111d" />
    <rect x="0" y="2" width="1" height="4" fill="#14111d" />
    <rect x="6" y="2" width="1" height="1" fill="#14111d" />
    <rect x="12" y="2" width="1" height="4" fill="#14111d" />
    <rect x="1" y="6" width="1" height="1" fill="#14111d" />
    <rect x="11" y="6" width="1" height="1" fill="#14111d" />
    <rect x="2" y="7" width="1" height="1" fill="#14111d" />
    <rect x="10" y="7" width="1" height="1" fill="#14111d" />
    <rect x="3" y="8" width="1" height="1" fill="#14111d" />
    <rect x="9" y="8" width="1" height="1" fill="#14111d" />
    <rect x="4" y="9" width="1" height="1" fill="#14111d" />
    <rect x="8" y="9" width="1" height="1" fill="#14111d" />
    <rect x="5" y="10" width="1" height="1" fill="#14111d" />
    <rect x="7" y="10" width="1" height="1" fill="#14111d" />
    <rect x="6" y="11" width="1" height="1" fill="#14111d" />

    <rect x="2" y="1" width="3" height="1" fill="#ef4444" />
    <rect x="8" y="1" width="3" height="1" fill="#ef4444" />
    <rect x="1" y="2" width="5" height="4" fill="#ef4444" />
    <rect x="7" y="2" width="5" height="4" fill="#ef4444" />
    <rect x="6" y="3" width="1" height="8" fill="#dc2626" />
    <rect x="2" y="6" width="9" height="1" fill="#ef4444" />
    <rect x="3" y="7" width="7" height="1" fill="#dc2626" />
    <rect x="4" y="8" width="5" height="1" fill="#dc2626" />
    <rect x="5" y="9" width="3" height="1" fill="#dc2626" />
    <rect x="2" y="2" width="2" height="2" fill="#fca5a5" />
  </svg>
);

export const PixelHealthBar: React.FC<{ percent?: number; label?: string }> = ({
  percent = 100,
  label
}) => {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className="flex items-center gap-2">
      <div className="w-24 sm:w-28 h-4 bg-[#14111d] border-2 border-white p-[2px] shadow-[2px_2px_0_#14111d]">
        <div
          className="h-full bg-[#22c55e] transition-all duration-300 relative"
          style={{ width: `${clamped}%` }}
        >
          <div className="h-[2px] w-full bg-[#86efac]/70" />
        </div>
      </div>
      {label && (
        <span className="text-xs font-pixel text-[#fde047] tracking-wide whitespace-nowrap">
          {label}
        </span>
      )}
    </div>
  );
};

export const PixelGirlSprite: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
  <svg viewBox="0 0 16 18" shapeRendering="crispEdges" className={className} aria-hidden="true">
    {/* Hair outline & brown hair */}
    <rect x="5" y="1" width="6" height="1" fill="#14111d" />
    <rect x="4" y="2" width="8" height="1" fill="#6b3e26" />
    <rect x="3" y="3" width="10" height="4" fill="#6b3e26" />
    <rect x="2" y="7" width="3" height="3" fill="#512c19" />
    <rect x="3" y="2" width="1" height="5" fill="#14111d" />
    <rect x="12" y="2" width="1" height="5" fill="#14111d" />
    {/* Face */}
    <rect x="6" y="4" width="5" height="5" fill="#fde2c4" />
    <rect x="9" y="5" width="1" height="2" fill="#14111d" />
    <rect x="10" y="7" width="1" height="1" fill="#fb7185" />
    {/* Uniform body */}
    <rect x="5" y="9" width="6" height="5" fill="#1e293b" />
    <rect x="7" y="9" width="2" height="2" fill="#f8fafc" />
    <rect x="4" y="10" width="1" height="3" fill="#fde2c4" />
    <rect x="11" y="10" width="1" height="3" fill="#fde2c4" />
    {/* Skirt & legs */}
    <rect x="4" y="13" width="8" height="2" fill="#334155" />
    <rect x="5" y="15" width="2" height="2" fill="#fde2c4" />
    <rect x="9" y="15" width="2" height="2" fill="#fde2c4" />
    <rect x="5" y="17" width="2" height="1" fill="#14111d" />
    <rect x="9" y="17" width="3" height="1" fill="#14111d" />
  </svg>
);

export const PixelBoySprite: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
  <svg viewBox="0 0 16 18" shapeRendering="crispEdges" className={className} aria-hidden="true">
    {/* Hair */}
    <rect x="5" y="1" width="6" height="1" fill="#14111d" />
    <rect x="4" y="2" width="8" height="3" fill="#7c4a26" />
    <rect x="11" y="3" width="2" height="3" fill="#5c3317" />
    <rect x="3" y="3" width="1" height="4" fill="#14111d" />
    <rect x="12" y="2" width="1" height="5" fill="#14111d" />
    {/* Face facing left */}
    <rect x="5" y="4" width="5" height="5" fill="#fde2c4" />
    <rect x="6" y="5" width="1" height="2" fill="#14111d" />
    <rect x="5" y="7" width="1" height="1" fill="#fb7185" />
    {/* Blazer */}
    <rect x="5" y="9" width="6" height="5" fill="#1e293b" />
    <rect x="6" y="9" width="2" height="2" fill="#f8fafc" />
    <rect x="4" y="10" width="1" height="3" fill="#fde2c4" />
    <rect x="11" y="10" width="1" height="3" fill="#fde2c4" />
    {/* Pants & shoes */}
    <rect x="5" y="14" width="2" height="3" fill="#0f172a" />
    <rect x="9" y="14" width="2" height="3" fill="#0f172a" />
    <rect x="4" y="17" width="3" height="1" fill="#14111d" />
    <rect x="9" y="17" width="2" height="1" fill="#14111d" />
  </svg>
);

export const PixelGrassGround: React.FC = () => (
  <div className="w-full shrink-0 select-none pointer-events-none">
    {/* Grass top strip */}
    <div
      className="h-3 w-full border-t-2 border-[#14111d]"
      style={{
        backgroundColor: '#22c55e',
        backgroundImage:
          'repeating-linear-gradient(90deg, #22c55e 0 12px, #4ade80 12px 18px, #16a34a 18px 24px)'
      }}
    />
    {/* Dirt block floor */}
    <div
      className="h-5 w-full border-t-2 border-[#14532d]"
      style={{
        backgroundColor: '#7c4a26',
        backgroundImage:
          'repeating-linear-gradient(90deg, #7c4a26 0 16px, #683b1c 16px 24px, #8b552e 24px 32px), repeating-linear-gradient(0deg, transparent 0 8px, rgba(20,17,29,0.22) 8px 10px)'
      }}
    />
  </div>
);

export const ArcadeCabinetDeck: React.FC = () => (
  <div className="no-print w-full max-w-7xl mx-auto px-4 sm:px-10 pt-1.5 pb-1 flex items-end justify-between select-none pointer-events-none">
    {/* Left Joystick */}
    <div className="flex items-end gap-4 sm:gap-7">
      <div className="flex flex-col items-center">
        <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-red-500 border-2 border-[#14111d] shadow-[inset_-3px_-3px_0_#b91c1c,inset_2px_2px_0_#fca5a5]" />
        <div className="w-2 h-3 bg-[#14111d] -mt-0.5" />
        <div className="w-10 sm:w-12 h-2.5 bg-slate-200 border-2 border-[#14111d] shadow-[0_2px_0_#14111d]" />
      </div>
      {/* Left Arcade Buttons */}
      <div className="hidden sm:flex items-end gap-3">
        <div className="flex flex-col items-center">
          <div className="w-9 h-2 bg-[#fde047] border-2 border-b-0 border-[#14111d]" />
          <div className="w-11 h-2.5 bg-white border-2 border-[#14111d]" />
        </div>
        <div className="flex flex-col items-center">
          <div className="w-9 h-2 bg-[#fb923c] border-2 border-b-0 border-[#14111d]" />
          <div className="w-11 h-2.5 bg-white border-2 border-[#14111d]" />
        </div>
      </div>
    </div>

    {/* Center Arcade Plaque */}
    <div className="text-[11px] font-pixel text-white/95 tracking-widest drop-shadow-[1px_1px_0_#14111d] pb-0.5 hidden md:block">
      ARCADE MATH SYSTEM · INSERT COIN
    </div>

    {/* Right Buttons & Joystick */}
    <div className="flex items-end gap-4 sm:gap-7">
      <div className="hidden sm:flex items-end gap-3">
        <div className="flex flex-col items-center">
          <div className="w-9 h-2 bg-[#818cf8] border-2 border-b-0 border-[#14111d]" />
          <div className="w-11 h-2.5 bg-white border-2 border-[#14111d]" />
        </div>
        <div className="flex flex-col items-center">
          <div className="w-9 h-2 bg-[#4ade80] border-2 border-b-0 border-[#14111d]" />
          <div className="w-11 h-2.5 bg-white border-2 border-[#14111d]" />
        </div>
      </div>
      <div className="flex flex-col items-center">
        <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-red-500 border-2 border-[#14111d] shadow-[inset_-3px_-3px_0_#b91c1c,inset_2px_2px_0_#fca5a5]" />
        <div className="w-2 h-3 bg-[#14111d] -mt-0.5" />
        <div className="w-10 sm:w-12 h-2.5 bg-slate-200 border-2 border-[#14111d] shadow-[0_2px_0_#14111d]" />
      </div>
    </div>
  </div>
);

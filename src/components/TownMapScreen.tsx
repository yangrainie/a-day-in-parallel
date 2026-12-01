import { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import {
  getTownLocationById,
  TOWN_LOCATIONS,
  TOWN_MAP_IMAGE_SRC,
} from '../data/townLocations';
import {
  CharacterProfile,
  GameSettings,
  TownLocation,
  TownLocationId,
} from '../types/game';
import { retroAudio } from '../utils/retroAudio';
import { CharacterSprite } from './CharacterSprite';
import { TownHudBar } from './TownHudBar';

interface TownMapScreenProps {
  character: CharacterProfile;
  currentLocationId: TownLocationId | null;
  gameTimeMinutes: number;
  settings: GameSettings;
  onSelectLocation: (locationId: TownLocationId) => void;
  onOpenMenu: () => void;
}

export function TownMapScreen({
  character,
  currentLocationId,
  gameTimeMinutes,
  settings,
  onSelectLocation,
  onOpenMenu,
}: TownMapScreenProps) {
  const [hoveredId, setHoveredId] = useState<TownLocationId | null>(null);
  const [imgError, setImgError] = useState(false);

  const currentLocation = getTownLocationById(currentLocationId);
  const hoveredLocation = getTownLocationById(hoveredId);

  const activeBannerLocation: TownLocation | null =
    hoveredLocation ?? currentLocation;

  // Keyboard shortcuts: 1-5 to enter locations, Escape to open Menu
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        retroAudio.playConfirm();
        onOpenMenu();
        return;
      }
      const num = Number(event.key);
      if (num >= 1 && num <= TOWN_LOCATIONS.length) {
        const target = TOWN_LOCATIONS[num - 1];
        if (target) {
          retroAudio.playConfirm();
          onSelectLocation(target.id);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onOpenMenu, onSelectLocation]);

  const handleHoverEnter = (id: TownLocationId) => {
    if (hoveredId !== id) {
      retroAudio.playHover();
      setHoveredId(id);
    }
  };

  const handleLocationClick = (id: TownLocationId) => {
    retroAudio.playConfirm();
    onSelectLocation(id);
  };

  return (
    <div className="animate-screen-fade relative min-h-[100dvh] w-full overflow-x-hidden flex flex-col justify-between bg-[#2B201A] text-[#F5EFE2]">
      {/* Top Game HUD */}
      <TownHudBar
        character={character}
        locationLabelEn={currentLocation?.nameEn ?? 'Town Square'}
        locationLabelZh={currentLocation?.nameZh ?? '小鎮街道'}
        gameTimeMinutes={gameTimeMinutes}
        onOpenMenu={onOpenMenu}
      />

      {/* Center Stage: WELCOME TO OUR TOWN + Cohesive 16:9 Pixel Art Town Map */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-3 py-3 sm:px-6 sm:py-4">
        {/* Top Map Header */}
        <div className="mb-2.5 sm:mb-3 text-center select-none">
          <div className="inline-flex items-center gap-3">
            <span
              className="hidden sm:block h-[2px] w-10 bg-gradient-to-r from-transparent to-[#E88F4F]"
              aria-hidden="true"
            />
            <h1
              className="font-display font-bold tracking-[0.1em] text-[#FBF7EE] retro-title-shadow"
              style={{ fontSize: 'clamp(1.1rem, 2.2vw, 1.75rem)' }}
            >
              WELCOME TO OUR TOWN
            </h1>
            <span
              className="hidden sm:block h-[2px] w-10 bg-gradient-to-l from-transparent to-[#E88F4F]"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Strict 16:9 Cohesive Pixel Art Town Map Stage */}
        <div
          className="relative aspect-video overflow-hidden border-2 border-[#3B2B22] bg-[#3B2B22] shadow-[0_0_0_2px_#A8896C,0_10px_0_0_rgba(24,16,12,0.6),0_24px_48px_rgba(0,0,0,0.48)]"
          style={{
            width: 'min(100%, 1260px, calc((100dvh - 186px) * 16 / 9))',
          }}
        >
          {/* Cohesive 1996 16-bit Japanese Town Overworld Illustration */}
          {!imgError ? (
            <img
              src={TOWN_MAP_IMAGE_SRC}
              alt="1996 年日系復古小鎮 16-bit 像素全鎮地圖，連接電車站、咖啡廳、便利商店、黑膠唱片行與小鎮公園"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-fill select-none"
              draggable={false}
            />
          ) : (
            /* Resilient Handcrafted 16-bit SVG Town Map Fallback */
            <svg
              viewBox="0 0 1280 720"
              shapeRendering="crispEdges"
              className="pixel-art h-full w-full"
            >
              <rect width="1280" height="720" fill="#D5C0A2" />
              {/* Main connected roads */}
              <polygon points="0,480 960,0 1120,0 0,560" fill="#6E655E" />
              <polygon points="180,0 1280,550 1280,650 60,40" fill="#6E655E" />
              {/* Train Station block (top-left) */}
              <rect x="130" y="36" width="380" height="210" fill="#8C6245" stroke="#3B2B22" strokeWidth="6" />
              <rect x="210" y="130" width="210" height="58" fill="#D97838" stroke="#3B2B22" strokeWidth="4" />
              {/* Park block (top-right) */}
              <rect x="780" y="70" width="420" height="240" fill="#556B4E" stroke="#3B2B22" strokeWidth="6" />
              <circle cx="990" cy="190" r="46" fill="#E6D6BE" stroke="#3B2B22" strokeWidth="5" />
              {/* Convenience Store (center) */}
              <rect x="495" y="245" width="290" height="210" fill="#F5EFE2" stroke="#3B2B22" strokeWidth="6" />
              <rect x="495" y="295" width="290" height="22" fill="#D97838" />
              <rect x="495" y="317" width="290" height="16" fill="#556B4E" />
              {/* Cafe (bottom-left) */}
              <rect x="175" y="375" width="280" height="230" fill="#A8896C" stroke="#3B2B22" strokeWidth="6" />
              <rect x="165" y="460" width="300" height="36" fill="#556B4E" stroke="#3B2B22" strokeWidth="4" />
              {/* Record Shop (bottom-right) */}
              <rect x="855" y="390" width="270" height="240" fill="#8C5A3C" stroke="#3B2B22" strokeWidth="6" />
              <rect x="880" y="425" width="220" height="44" fill="#D97838" stroke="#3B2B22" strokeWidth="4" />
            </svg>
          )}

          {/* Subtle warm 13:00 afternoon light sheen */}
          {!settings.reducedMotion && (
            <div
              className="animate-sunbeam pointer-events-none absolute inset-0 mix-blend-soft-light"
              style={{
                background:
                  'linear-gradient(125deg, rgba(255,228,176,0.34) 0%, rgba(217,120,56,0.08) 45%, rgba(245,239,226,0) 75%)',
              }}
              aria-hidden="true"
            />
          )}

          {/* Optional CRT Scanlines */}
          {settings.crtOverlay && (
            <div
              className="crt-scanlines pointer-events-none absolute inset-0 z-[5]"
              aria-hidden="true"
            />
          )}

          {/* ==================== 5 INTERACTIVE MAP LANDMARKS ==================== */}
          {TOWN_LOCATIONS.map((loc) => {
            const isHovered = hoveredId === loc.id;
            const isCurrent = currentLocationId === loc.id;
            const isTopZone = loc.pin.top < 35;

            return (
              <div key={loc.id}>
                {/* Full-Building Interactive Clickable Hit Zone */}
                <button
                  type="button"
                  aria-label={`前往 ${loc.nameEn}（${loc.nameZh}）`}
                  onMouseEnter={() => handleHoverEnter(loc.id)}
                  onMouseLeave={() =>
                    setHoveredId((prev) => (prev === loc.id ? null : prev))
                  }
                  onFocus={() => handleHoverEnter(loc.id)}
                  onBlur={() =>
                    setHoveredId((prev) => (prev === loc.id ? null : prev))
                  }
                  onClick={() => handleLocationClick(loc.id)}
                  style={{
                    left: `${loc.hitbox.left}%`,
                    top: `${loc.hitbox.top}%`,
                    width: `${loc.hitbox.width}%`,
                    height: `${loc.hitbox.height}%`,
                  }}
                  className={`group absolute z-10 transition-all duration-150 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBF7EE] ${
                    isHovered
                      ? 'bg-[#FBF2DA]/18 border-2 border-[#FBF7EE]/90 shadow-[inset_0_0_22px_rgba(232,143,79,0.45),0_0_20px_rgba(59,43,34,0.45)]'
                      : isCurrent
                      ? 'bg-[#D97838]/10 border-2 border-[#E88F4F]/75'
                      : 'border-2 border-transparent hover:border-[#FBF7EE]/80'
                  }`}
                >
                  <span className="sr-only">
                    進入 {loc.nameEn} {loc.nameZh}
                  </span>
                </button>

                {/* Landmark Pin, Current Player Avatar Token & Hover Nameplate */}
                <div
                  style={{
                    left: `${loc.pin.left}%`,
                    top: `${loc.pin.top}%`,
                  }}
                  className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-transform duration-150 ${
                    isHovered ? 'z-30 scale-105' : isCurrent ? 'z-25' : 'z-20'
                  }`}
                >
                  {/* Hover / Active 16-bit Nameplate Tooltip */}
                  <div
                    className={`absolute left-1/2 -translate-x-1/2 transition-all duration-150 whitespace-nowrap ${
                      isTopZone ? 'top-full mt-2' : 'bottom-full mb-2.5'
                    } ${
                      isHovered
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-0 translate-y-1 pointer-events-none'
                    }`}
                  >
                    <div className="border-2 border-[#3B2B22] bg-[#F5EFE2] px-3 py-1.5 text-center shadow-[0_3px_0_0_#3B2B22,0_8px_18px_rgba(43,32,26,0.45)]">
                      <p className="font-display text-[11px] sm:text-xs font-bold tracking-[0.06em] text-[#3B2B22]">
                        {loc.nameEn}
                      </p>
                      <p className="text-[11px] font-medium text-[#556B4E]">
                        {loc.nameZh} · 點擊進入
                      </p>
                    </div>
                  </div>

                  {/* Marker Visual: Player 16-bit Avatar at Current Location OR Landmark Pin */}
                  {isCurrent ? (
                    <div
                      className={`flex flex-col items-center ${
                        !settings.reducedMotion ? 'animate-character-idle' : ''
                      }`}
                    >
                      <div className="h-10 w-10 sm:h-11 sm:w-11 overflow-hidden border-2 border-[#3B2B22] bg-[#F5EFE2] shadow-[0_0_0_2px_#D97838,0_4px_0_0_rgba(59,43,34,0.65)]">
                        <CharacterSprite
                          profile={character}
                          framing="portrait"
                          className="h-full w-full"
                        />
                      </div>
                      <span className="mt-0.5 border border-[#3B2B22] bg-[#D97838] px-1.5 py-[1px] font-display text-[9px] font-bold tracking-wider text-[#FBF7EE] shadow-[0_2px_0_0_#3B2B22]">
                        HERE
                      </span>
                    </div>
                  ) : (
                    <div
                      className={`flex flex-col items-center transition-transform duration-150 ${
                        isHovered
                          ? '-translate-y-1.5'
                          : !settings.reducedMotion
                          ? 'animate-character-idle'
                          : ''
                      }`}
                    >
                      <div
                        className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center border-2 border-[#3B2B22] shadow-[0_3px_0_0_rgba(59,43,34,0.7)] transition-colors duration-150 ${
                          isHovered
                            ? 'bg-[#D97838] text-[#FBF7EE]'
                            : 'bg-[#F5EFE2]/95 text-[#556B4E]'
                        }`}
                      >
                        <MapPin className="h-4 w-4 stroke-[2.5]" />
                      </div>
                      <span className="mt-1 border border-[#3B2B22] bg-[#F5EFE2]/92 px-1.5 py-[1px] font-display text-[9px] sm:text-[10px] font-bold tracking-[0.04em] text-[#3B2B22] shadow-[0_2px_0_0_rgba(59,43,34,0.55)] whitespace-nowrap">
                        {loc.nameEn}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Bottom Compact Location Status & Accessible Quick-Select Strip */}
      <footer className="relative z-20 border-t border-[#F5EFE2]/15 bg-[#2B201A]/95 px-4 py-2.5 sm:px-8">
        <div className="mx-auto flex max-w-[1260px] flex-col md:flex-row md:items-center justify-between gap-2.5">
          {/* Active / Hovered Location Whisper */}
          <p className="text-xs text-[#F5EFE2]/90 truncate">
            {activeBannerLocation ? (
              <>
                <span className="font-display font-bold text-[#E88F4F] mr-2">
                  {activeBannerLocation.nameEn}
                </span>
                <span>{activeBannerLocation.tagline}</span>
              </>
            ) : (
              <span>
                將滑鼠移至地圖上的五處地點查看名稱，點擊即可進入對應小鎮場景。
              </span>
            )}
          </p>

          {/* Compact Single-Line Accessible Location Bar (Touch & Keyboard friendly) */}
          <nav
            aria-label="快速前往小鎮地點"
            className="flex items-center gap-1.5 overflow-x-auto pb-0.5 md:pb-0 shrink-0"
          >
            {TOWN_LOCATIONS.map((loc, idx) => {
              const isCurrent = currentLocationId === loc.id;
              const isHovered = hoveredId === loc.id;
              return (
                <button
                  key={loc.id}
                  type="button"
                  onMouseEnter={() => handleHoverEnter(loc.id)}
                  onMouseLeave={() =>
                    setHoveredId((prev) => (prev === loc.id ? null : prev))
                  }
                  onClick={() => handleLocationClick(loc.id)}
                  className={`px-2.5 py-1 text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isCurrent
                      ? 'border-[#E88F4F] bg-[#D97838] text-[#FBF7EE]'
                      : isHovered
                      ? 'border-[#F5EFE2] bg-[#556B4E] text-[#FBF7EE]'
                      : 'border-[#6B4E3D] bg-[#3B2B22] text-[#E6D6BE] hover:border-[#E88F4F] hover:text-[#FBF7EE]'
                  }`}
                >
                  <span className="font-mono opacity-75 mr-1">{idx + 1}.</span>
                  <span>{loc.nameEn}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </footer>
    </div>
  );
}

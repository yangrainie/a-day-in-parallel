import { useEffect, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import {
  STATION_HOTSPOTS,
  StationObjectId,
  TRAIN_STATION_PLATFORM_IMAGE_SRC,
  VendingDrink,
} from '../data/trainStationData';
import { formatGameTime } from '../data/townLocations';
import { CharacterProfile, GameSettings } from '../types/game';
import { retroAudio } from '../utils/retroAudio';
import { CharacterSprite } from './CharacterSprite';
import { TownHudBar } from './TownHudBar';
import {
  AnalogStationClockSvg,
  StationObjectModal,
} from './trainStation/StationObjectModals';

interface TrainStationSceneScreenProps {
  character: CharacterProfile;
  gameTimeMinutes: number;
  settings: GameSettings;
  onAdvanceTime: (deltaMinutes: number) => void;
  onBackToMap: () => void;
  onOpenMenu: () => void;
}

export function TrainStationSceneScreen({
  character,
  gameTimeMinutes,
  settings,
  onAdvanceTime,
  onBackToMap,
  onOpenMenu,
}: TrainStationSceneScreenProps) {
  const [hoveredObjectId, setHoveredObjectId] =
    useState<StationObjectId | null>(null);
  const [activeObjectId, setActiveObjectId] = useState<StationObjectId | null>(
    null
  );
  const [restCount, setRestCount] = useState(0);
  const [purchasedDrinkIds, setPurchasedDrinkIds] = useState<string[]>([]);
  const [lastActivityNote, setLastActivityNote] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const hoveredHotspot =
    STATION_HOTSPOTS.find((h) => h.id === hoveredObjectId) ?? null;

  // Keyboard shortcuts: 1-5 to interact with objects, Esc to return to map when no modal open
  useEffect(() => {
    if (activeObjectId !== null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        retroAudio.playCancel();
        onBackToMap();
        return;
      }
      const num = Number(event.key);
      if (num >= 1 && num <= STATION_HOTSPOTS.length) {
        const target = STATION_HOTSPOTS[num - 1];
        if (target) {
          retroAudio.playConfirm();
          setActiveObjectId(target.id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeObjectId, onBackToMap]);

  const handleHoverEnter = (id: StationObjectId) => {
    if (hoveredObjectId !== id) {
      retroAudio.playHover();
      setHoveredObjectId(id);
    }
  };

  const handleOpenObject = (id: StationObjectId) => {
    retroAudio.playConfirm();
    setActiveObjectId(id);
  };

  const handleCloseObject = () => {
    retroAudio.playCancel();
    setActiveObjectId(null);
  };

  const handleRestOnBench = () => {
    const nextTime = formatGameTime(gameTimeMinutes + 15);
    onAdvanceTime(15);
    setRestCount((c) => c + 1);
    setLastActivityNote(
      `${character.name} 在候車椅休息了 15 分鐘（現在時間 ${nextTime}）。`
    );
  };

  const handleBuyDrink = (drink: VendingDrink) => {
    const nextTime = formatGameTime(gameTimeMinutes + 15);
    onAdvanceTime(15);
    setPurchasedDrinkIds((prev) => [...prev, drink.id]);
    setLastActivityNote(
      `${character.name} 買了一罐「${drink.name}」（消耗 15 分鐘，現在時間 ${nextTime}）。`
    );
  };

  return (
    <div className="animate-screen-fade relative min-h-[100dvh] w-full overflow-x-hidden flex flex-col justify-between bg-[#2B201A] text-[#F5EFE2]">
      {/* Top Shared HUD Bar (Synced Player Avatar, Location, Live Time, Back to Map & MENU) */}
      <TownHudBar
        character={character}
        locationLabelEn="Train Station"
        locationLabelZh="小鎮電車站"
        gameTimeMinutes={gameTimeMinutes}
        onOpenMenu={onOpenMenu}
        onBackToMap={onBackToMap}
      />

      {/* Main 16:9 Interactive Train Station Platform Stage */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-3 py-3 sm:px-6 sm:py-4">
        {/* Strict 16:9 Locked Stage so all 5 Object Hotspots + Live Clock align cleanly */}
        <div
          className="relative aspect-video overflow-hidden border-2 border-[#3B2B22] bg-[#3B2B22] shadow-[0_0_0_2px_#A8896C,0_10px_0_0_rgba(24,16,12,0.6),0_24px_48px_rgba(0,0,0,0.5)]"
          style={{
            width: 'min(100%, 1280px, calc((100dvh - 148px) * 16 / 9))',
          }}
        >
          {/* 1996 16-bit Train Station Platform Scene Art */}
          {!imgError ? (
            <img
              src={TRAIN_STATION_PLATFORM_IMAGE_SRC}
              alt="1996 年日系復古小鎮電車站月台 16-bit 場景，包含老式電車、鐵軌、候車椅、電車時刻表、自動販賣機、車站公告欄、月台時鐘與遠方街道"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-fill select-none"
              draggable={false}
            />
          ) : (
            /* Resilient Handcrafted 16-bit SVG Fallback */
            <svg
              viewBox="0 0 1280 720"
              shapeRendering="crispEdges"
              className="pixel-art h-full w-full"
            >
              <rect width="1280" height="720" fill="#E6D6BE" />
              <rect x="0" y="0" width="520" height="440" fill="#A6C8D6" />
              <rect x="60" y="240" width="380" height="190" fill="#D97838" stroke="#3B2B22" strokeWidth="6" />
              <rect x="60" y="240" width="380" height="90" fill="#F5EFE2" stroke="#3B2B22" strokeWidth="6" />
              <rect x="520" y="80" width="760" height="640" fill="#A8896C" />
              {/* Timetable */}
              <rect x="590" y="270" width="120" height="165" fill="#F5EFE2" stroke="#3B2B22" strokeWidth="5" />
              {/* Bench */}
              <rect x="670" y="460" width="400" height="130" fill="#556B4E" stroke="#3B2B22" strokeWidth="5" />
              {/* Notice Board */}
              <rect x="905" y="285" width="180" height="140" fill="#D5C0A2" stroke="#3B2B22" strokeWidth="5" />
              {/* Vending Machine */}
              <rect x="1100" y="245" width="165" height="430" fill="#F5EFE2" stroke="#3B2B22" strokeWidth="5" />
              <rect x="1100" y="530" width="165" height="145" fill="#D97838" />
            </svg>
          )}

          {/* Live-Synced 16-bit Analog Clock Dial Overlaid Precisely on the Hanging Platform Clock */}
          <div
            style={{
              left: '63.3%',
              top: '16.4%',
              width: '8%',
              height: '14.22%',
            }}
            className="pointer-events-none absolute z-[4] flex items-center justify-center"
            aria-hidden="true"
          >
            <AnalogStationClockSvg
              gameTimeMinutes={gameTimeMinutes}
              className="h-full w-full drop-shadow-[0_2px_2px_rgba(43,32,26,0.45)]"
            />
          </div>

          {/* Subtle Warm Afternoon Light & Optional CRT Scanlines */}
          {!settings.reducedMotion && (
            <div
              className="animate-sunbeam pointer-events-none absolute inset-0 z-[5] mix-blend-soft-light"
              style={{
                background:
                  'linear-gradient(120deg, rgba(255,224,170,0.34) 0%, rgba(217,120,56,0.08) 46%, rgba(245,239,226,0) 76%)',
              }}
              aria-hidden="true"
            />
          )}
          {settings.crtOverlay && (
            <div
              className="crt-scanlines pointer-events-none absolute inset-0 z-[6]"
              aria-hidden="true"
            />
          )}

          {/* ==================== PLAYER CHARACTER STANDING PORTRAIT (LEFT SIDE) ==================== */}
          <div
            className="pointer-events-none absolute left-[3%] bottom-[3.5%] z-15 flex flex-col items-center"
            aria-label={`玩家角色 ${character.name}`}
          >
            <div
              className={`${
                !settings.reducedMotion ? 'animate-character-idle' : ''
              } drop-shadow-[0_8px_0_rgba(43,32,26,0.42)]`}
            >
              <CharacterSprite
                profile={character}
                framing="full"
                className="h-[145px] w-[96px] sm:h-[210px] sm:w-[140px] lg:h-[255px] lg:w-[170px]"
              />
            </div>
            {/* Refined 16-bit Character Nameplate */}
            <div className="-mt-1 border-2 border-[#3B2B22] bg-[#F5EFE2]/95 px-2.5 py-0.5 shadow-[0_3px_0_0_rgba(59,43,34,0.75)]">
              <p className="text-[11px] sm:text-xs font-bold tracking-wider text-[#3B2B22] max-w-[140px] truncate">
                {character.name}
              </p>
            </div>
          </div>

          {/* ==================== 5 CLICKABLE INTERACTIVE STATION OBJECTS ==================== */}
          {STATION_HOTSPOTS.map((spot) => {
            const isHovered = hoveredObjectId === spot.id;

            return (
              <div key={spot.id}>
                {/* Clickable Object Hitbox */}
                <button
                  type="button"
                  aria-label={`互動：${spot.nameZh}（${spot.nameEn}）`}
                  onMouseEnter={() => handleHoverEnter(spot.id)}
                  onMouseLeave={() =>
                    setHoveredObjectId((prev) =>
                      prev === spot.id ? null : prev
                    )
                  }
                  onFocus={() => handleHoverEnter(spot.id)}
                  onBlur={() =>
                    setHoveredObjectId((prev) =>
                      prev === spot.id ? null : prev
                    )
                  }
                  onClick={() => handleOpenObject(spot.id)}
                  style={{
                    left: `${spot.hitbox.left}%`,
                    top: `${spot.hitbox.top}%`,
                    width: `${spot.hitbox.width}%`,
                    height: `${spot.hitbox.height}%`,
                  }}
                  className={`absolute z-20 transition-all duration-150 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBF7EE] ${
                    isHovered
                      ? 'bg-[#FBF2DA]/18 border-2 border-[#FBF7EE]/90 shadow-[inset_0_0_18px_rgba(232,143,79,0.45),0_0_18px_rgba(59,43,34,0.45)]'
                      : 'border-2 border-transparent hover:border-[#FBF7EE]/85'
                  }`}
                >
                  <span className="sr-only">
                    點擊查看 {spot.nameZh}（{spot.timeCostNote}）
                  </span>
                </button>

                {/* Hover Indicator Diamond & 16-bit Nameplate Tooltip */}
                <div
                  style={{
                    left: `${spot.pin.left}%`,
                    top: `${spot.pin.top}%`,
                  }}
                  className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-transform duration-150 ${
                    isHovered ? 'z-30 scale-110' : 'z-25'
                  }`}
                >
                  {/* Tooltip Nameplate */}
                  <div
                    className={`absolute left-1/2 -translate-x-1/2 transition-all duration-150 whitespace-nowrap ${
                      spot.tooltipBelow ? 'top-full mt-2' : 'bottom-full mb-2'
                    } ${
                      isHovered
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-0 translate-y-1'
                    }`}
                  >
                    <div className="border-2 border-[#3B2B22] bg-[#F5EFE2] px-3 py-1.5 text-center shadow-[0_3px_0_0_#3B2B22,0_8px_18px_rgba(43,32,26,0.45)]">
                      <p className="text-xs font-bold text-[#3B2B22]">
                        {spot.nameZh}
                        <span className="ml-1.5 font-display text-[10px] text-[#6B4E3D]">
                          {spot.nameEn}
                        </span>
                      </p>
                      <p className="font-mono text-[10px] font-medium text-[#B55B24] tabular-nums">
                        {spot.id === 'clock'
                          ? `現在時間 ${formatGameTime(gameTimeMinutes)}`
                          : spot.timeCostNote}
                      </p>
                    </div>
                  </div>

                  {/* Subtle 16-bit Interactive Spark / Diamond Indicator */}
                  <div
                    className={`flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center border-2 border-[#3B2B22] transition-all duration-150 shadow-[0_2px_0_0_rgba(59,43,34,0.7)] ${
                      isHovered
                        ? 'bg-[#D97838] text-[#FBF7EE] -translate-y-1'
                        : 'bg-[#F5EFE2]/92 text-[#556B4E]'
                    } ${!settings.reducedMotion && !isHovered ? 'animate-character-idle' : ''}`}
                  >
                    <Search className="h-3 w-3 stroke-[2.5]" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Bottom Compact Action & Quick-Interact Bar */}
      <footer className="relative z-20 border-t border-[#F5EFE2]/15 bg-[#2B201A]/95 px-4 py-2.5 sm:px-8">
        <div className="mx-auto flex max-w-[1280px] flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          {/* Live Activity / Hover Description */}
          <p className="text-xs text-[#F5EFE2]/90 truncate">
            {hoveredHotspot ? (
              <>
                <span className="font-bold text-[#E88F4F] mr-2">
                  {hoveredHotspot.nameZh}
                </span>
                <span>
                  {hoveredHotspot.hoverHint}（{hoveredHotspot.timeCostNote}）
                </span>
              </>
            ) : lastActivityNote ? (
              <span className="text-[#F5EFE2]">{lastActivityNote}</span>
            ) : (
              <span>
                點擊月台上的時刻表、候車椅、自動販賣機、公告欄或時鐘進行互動。
              </span>
            )}
          </p>

          {/* Accessible Quick-Interact Buttons + Prominent Back to Town Map */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0 shrink-0">
            {STATION_HOTSPOTS.map((spot, idx) => {
              const isHovered = hoveredObjectId === spot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onMouseEnter={() => handleHoverEnter(spot.id)}
                  onMouseLeave={() =>
                    setHoveredObjectId((prev) =>
                      prev === spot.id ? null : prev
                    )
                  }
                  onClick={() => handleOpenObject(spot.id)}
                  className={`px-2.5 py-1.5 text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isHovered
                      ? 'border-[#FBF7EE] bg-[#556B4E] text-[#FBF7EE]'
                      : 'border-[#6B4E3D] bg-[#3B2B22] text-[#E6D6BE] hover:border-[#E88F4F] hover:text-[#FBF7EE]'
                  }`}
                >
                  <span className="font-mono opacity-75 mr-1">{idx + 1}.</span>
                  <span>{spot.nameZh}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                retroAudio.playCancel();
                onBackToMap();
              }}
              className="ml-1 inline-flex items-center gap-1.5 border-2 border-[#3B2B22] bg-[#D97838] px-3 py-1 text-xs font-bold text-[#FBF7EE] shadow-[0_2px_0_0_#1D1410] transition-colors hover:bg-[#E88F4F] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>返回小鎮地圖</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Active 16-bit Object Interaction Modal */}
      {activeObjectId && (
        <StationObjectModal
          activeObject={activeObjectId}
          characterName={character.name}
          gameTimeMinutes={gameTimeMinutes}
          restCount={restCount}
          purchasedDrinkIds={purchasedDrinkIds}
          onRestOnBench={handleRestOnBench}
          onBuyDrink={handleBuyDrink}
          onClose={handleCloseObject}
        />
      )}
    </div>
  );
}

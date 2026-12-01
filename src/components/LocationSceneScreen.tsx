import { useEffect, useState } from 'react';
import { ArrowLeft, Eye } from 'lucide-react';
import {
  CharacterProfile,
  GameSettings,
  TownLocation,
} from '../types/game';
import { retroAudio } from '../utils/retroAudio';
import { CharacterSprite } from './CharacterSprite';
import { TownHudBar } from './TownHudBar';

interface LocationSceneScreenProps {
  location: TownLocation;
  character: CharacterProfile;
  gameTimeMinutes: number;
  settings: GameSettings;
  onBackToMap: () => void;
  onOpenMenu: () => void;
}

export function LocationSceneScreen({
  location,
  character,
  gameTimeMinutes,
  settings,
  onBackToMap,
  onOpenMenu,
}: LocationSceneScreenProps) {
  const [selectedInspectId, setSelectedInspectId] = useState<string | null>(
    null
  );
  const [imgError, setImgError] = useState(false);

  // Reset inspect selection & fallback state when switching locations
  useEffect(() => {
    setSelectedInspectId(null);
    setImgError(false);
  }, [location.id]);

  // Escape returns to Town Map cleanly
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        retroAudio.playCancel();
        onBackToMap();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onBackToMap]);

  const activeInspect =
    location.inspectPoints.find((pt) => pt.id === selectedInspectId) ?? null;

  const handleInspectClick = (pointId: string) => {
    retroAudio.playHover();
    setSelectedInspectId((prev) => (prev === pointId ? null : pointId));
  };

  return (
    <div className="animate-screen-fade relative min-h-[100dvh] w-full overflow-hidden flex flex-col justify-between bg-[#2B201A]">
      {/* Full-Viewport 16-bit Location Scene Backdrop */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden bg-[#2B201A]"
        aria-hidden="true"
      >
        {!imgError ? (
          <img
            src={location.sceneImageSrc}
            alt={location.sceneImageAlt}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-center"
          />
        ) : (
          /* Resilient 16-bit Fallback Scene */
          <svg
            viewBox="0 0 1280 720"
            preserveAspectRatio="xMidYMid slice"
            className="pixel-art h-full w-full"
          >
            <rect width="1280" height="720" fill="#E6D6BE" />
            <rect x="0" y="420" width="1280" height="300" fill="#A8896C" />
            <rect x="160" y="160" width="960" height="260" fill="#556B4E" />
            <rect x="260" y="210" width="760" height="160" fill="#F5EFE2" />
          </svg>
        )}

        {/* Warm Afternoon Atmosphere Lighting */}
        {!settings.reducedMotion && (
          <div
            className="animate-sunbeam absolute inset-0 mix-blend-soft-light"
            style={{
              background:
                'linear-gradient(120deg, rgba(255,220,165,0.36) 0%, rgba(217,120,56,0.12) 45%, rgba(245,239,226,0) 75%)',
            }}
          />
        )}

        {/* Measured Bottom Contrast Scrim for Narrative Panel */}
        <div className="absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-[#2B201A]/85 via-[#2B201A]/40 to-transparent" />

        {/* Optional CRT Overlay */}
        {settings.crtOverlay && (
          <>
            <div className="crt-scanlines absolute inset-0" />
            <div className="afternoon-vignette absolute inset-0" />
          </>
        )}
      </div>

      {/* Top Game HUD */}
      <TownHudBar
        character={character}
        locationLabelEn={location.nameEn}
        locationLabelZh={location.nameZh}
        gameTimeMinutes={gameTimeMinutes}
        onOpenMenu={onOpenMenu}
        onBackToMap={onBackToMap}
      />

      {/* Middle Breathing Space (Lets the 16-bit Scene Artwork Shine) */}
      <main className="relative z-10 flex flex-1 flex-col justify-end px-4 pb-5 pt-8 sm:px-8 sm:pb-8">
        <div className="mx-auto w-full max-w-[960px] flex flex-col md:flex-row md:items-end gap-4">
          {/* Player Character Full-Body 16-bit Presence Card (Desktop) */}
          <div className="hidden md:flex shrink-0 flex-col items-center border-2 border-[#3B2B22] bg-[#F5EFE2]/92 px-3 pt-2.5 pb-2 shadow-[0_5px_0_0_rgba(59,43,34,0.55)]">
            <div
              className={
                !settings.reducedMotion ? 'animate-character-idle' : ''
              }
            >
              <CharacterSprite
                profile={character}
                framing="full"
                className="h-[136px] w-[92px]"
              />
            </div>
            <p className="mt-1 max-w-[104px] truncate text-xs font-bold text-[#3B2B22]">
              {character.name}
            </p>
          </div>

          {/* 16-bit Location Overview & Extensible Inspect Panel */}
          <section
            aria-label={`${location.nameEn} 場景資訊`}
            className="retro-menu-frame flex-1 p-5 sm:p-6 text-[#3B2B22] backdrop-blur-[2px]"
          >
            {/* Scene Heading Row */}
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#A8896C]/45 pb-3 mb-3.5">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <h1 className="font-display text-base sm:text-lg font-bold tracking-[0.06em] text-[#3B2B22]">
                  {location.nameEn}
                </h1>
                <span className="text-sm font-semibold text-[#556B4E]">
                  {location.nameZh}
                </span>
              </div>
              <span className="font-mono text-xs text-[#6B4E3D]">
                {location.districtLabel}
              </span>
            </div>

            {/* Atmospheric Description / Active Inspect Observation */}
            <div className="min-h-[4.25rem]">
              {activeInspect ? (
                <div className="space-y-1">
                  <p className="text-xs font-bold tracking-wider text-[#B55B24]">
                    觀察細節 · {activeInspect.label}
                  </p>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-[#3B2B22]">
                    {activeInspect.detail}
                  </p>
                </div>
              ) : (
                <p className="text-sm sm:text-[15px] leading-relaxed text-[#3B2B22]">
                  {location.atmosphereDescription}
                </p>
              )}
            </div>

            {/* Bottom Controls: Lightweight Environment Inspect Buttons + Return to Town Map */}
            <div className="mt-4 pt-3.5 border-t border-[#A8896C]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="場景細節觀察"
              >
                {location.inspectPoints.map((pt) => {
                  const isSelected = selectedInspectId === pt.id;
                  return (
                    <button
                      key={pt.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleInspectClick(pt.id)}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 border-2 px-3 py-1 text-xs font-medium transition-all duration-150 active:translate-y-[1px] whitespace-nowrap cursor-pointer ${
                        isSelected
                          ? 'border-[#3B2B22] bg-[#556B4E] text-[#FBF7EE] shadow-[0_2px_0_0_#3B2B22]'
                          : 'border-[#A8896C] bg-[#FBF7EE] text-[#3B2B22] hover:border-[#3B2B22] hover:bg-[#E6D6BE]'
                      }`}
                    >
                      <Eye className="h-3.5 w-3.5 shrink-0" />
                      <span>{pt.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  retroAudio.playCancel();
                  onBackToMap();
                }}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 border-2 border-[#3B2B22] bg-[#D97838] px-5 py-2 font-display text-xs font-bold tracking-[0.06em] text-[#FBF7EE] shadow-[0_3px_0_0_#3B2B22] transition-all duration-150 hover:bg-[#E88F4F] active:translate-y-[2px] whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>返回小鎮地圖</span>
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PROLOGUE_SCENES } from '../data/prologueScenes';
import { formatGameTime } from '../data/townLocations';
import { GameSettings, PrologueMotionStyle } from '../types/game';
import { retroAudio } from '../utils/retroAudio';

interface PrologueScreenProps {
  settings: GameSettings;
  gameTimeMinutes: number;
  initialSceneIndex?: number;
  onReachSceneIndex: (targetIndex: number) => void;
  onToggleSfx: () => void;
  onComplete: () => void;
  onBackToHome: () => void;
}

function getMotionClass(
  style: PrologueMotionStyle,
  reducedMotion: boolean
): string {
  if (reducedMotion) return '';
  switch (style) {
    case 'tracks':
      return 'animate-prologue-tracks';
    case 'arrive':
      return 'animate-prologue-arrive';
    case 'door':
      return 'animate-prologue-door';
    case 'panorama':
      return 'animate-prologue-panorama';
  }
}

export function PrologueScreen({
  settings,
  gameTimeMinutes,
  initialSceneIndex = 0,
  onReachSceneIndex,
  onToggleSfx,
  onComplete,
  onBackToHome,
}: PrologueScreenProps) {
  const [sceneIndex, setSceneIndex] = useState(() =>
    Math.max(0, Math.min(PROLOGUE_SCENES.length - 1, initialSceneIndex))
  );
  const [displayedChars, setDisplayedChars] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [autoProgress, setAutoProgress] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [doorRevealKey, setDoorRevealKey] = useState(0);

  const currentScene = PROLOGUE_SCENES[sceneIndex];
  const isLastScene = sceneIndex === PROLOGUE_SCENES.length - 1;
  const isTypingComplete = displayedChars >= currentScene.caption.length;
  const formattedGlobalTime = `1996 · ${formatGameTime(gameTimeMinutes)}`;

  const autoStartRef = useRef<number>(0);

  const goToSceneIndex = useCallback(
    (targetIndex: number) => {
      const clamped = Math.max(
        0,
        Math.min(PROLOGUE_SCENES.length - 1, targetIndex)
      );
      setSceneIndex(clamped);
      onReachSceneIndex(clamped);
    },
    [onReachSceneIndex]
  );

  // Trigger subtle door-slide reveal key whenever entering Scene 3
  useEffect(() => {
    if (currentScene.motionStyle === 'door') {
      setDoorRevealKey((k) => k + 1);
      retroAudio.playStationChime();
    }
  }, [currentScene.motionStyle]);

  // Typewriter text reveal effect
  useEffect(() => {
    setAutoProgress(0);

    if (settings.reducedMotion) {
      setDisplayedChars(currentScene.caption.length);
      return;
    }

    setDisplayedChars(0);
    let count = 0;
    const total = currentScene.caption.length;
    const intervalId = window.setInterval(() => {
      count += 1;
      setDisplayedChars(count);
      if (count >= total) {
        window.clearInterval(intervalId);
      }
    }, 62);

    return () => window.clearInterval(intervalId);
  }, [sceneIndex, currentScene.caption, settings.reducedMotion]);

  // Auto-advance timer for Scenes 1-3 after caption finishes typing
  useEffect(() => {
    if (!autoPlay || !isTypingComplete || isLastScene) {
      setAutoProgress(0);
      return;
    }

    const duration = currentScene.autoAdvanceMs;
    if (duration <= 0) return;

    autoStartRef.current = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - autoStartRef.current;
      const ratio = Math.min(1, elapsed / duration);
      setAutoProgress(ratio);

      if (ratio >= 1) {
        goToSceneIndex(sceneIndex + 1);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    autoPlay,
    isTypingComplete,
    isLastScene,
    currentScene.autoAdvanceMs,
    sceneIndex,
    goToSceneIndex,
  ]);

  const handleAdvance = useCallback(() => {
    if (!isTypingComplete) {
      setDisplayedChars(currentScene.caption.length);
      retroAudio.playHover();
      return;
    }

    if (!isLastScene) {
      retroAudio.playAdvance();
      goToSceneIndex(sceneIndex + 1);
    }
  }, [
    isTypingComplete,
    currentScene.caption.length,
    isLastScene,
    sceneIndex,
    goToSceneIndex,
  ]);

  const handlePrevScene = useCallback(() => {
    if (sceneIndex <= 0) return;
    retroAudio.playCancel();
    // Moving back does NOT subtract or add game time
    setSceneIndex((prev) => Math.max(0, prev - 1));
  }, [sceneIndex]);

  const handleJumpToScene = (targetIndex: number) => {
    if (targetIndex === sceneIndex) return;
    retroAudio.playHover();
    goToSceneIndex(targetIndex);
  };

  const handleReplay = () => {
    retroAudio.playConfirm();
    // Replaying scenes does NOT subtract or re-add previously counted time
    setSceneIndex(0);
  };

  const handleSkipToModes = () => {
    retroAudio.playConfirm();
    onComplete();
  };

  const handleToggleAuto = () => {
    const next = !autoPlay;
    setAutoPlay(next);
    retroAudio.playToggle(next);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleAdvance();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrevScene();
      } else if (event.key === 'Enter' || event.key === ' ') {
        if (activeTag === 'BUTTON') return;
        event.preventDefault();
        if (isLastScene && isTypingComplete) {
          retroAudio.playConfirm();
          onComplete();
        } else {
          handleAdvance();
        }
      } else if (event.key === 'Escape') {
        event.preventDefault();
        retroAudio.playCancel();
        onBackToHome();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleAdvance, handlePrevScene, isLastScene, isTypingComplete, onComplete, onBackToHome]);

  return (
    <div className="animate-screen-fade relative min-h-[100dvh] w-full overflow-hidden bg-[#2B201A] flex flex-col justify-between select-none">
      {/* Fullscreen Crossfading 16-bit Scene Layers */}
      <div
        className="fixed inset-0 overflow-hidden bg-[#2B201A]"
        onClick={handleAdvance}
        role="button"
        tabIndex={-1}
        aria-label={isLastScene ? '序章最終畫面' : '點擊繼續下一個序章畫面'}
      >
        {PROLOGUE_SCENES.map((scene, idx) => {
          const isActive = idx === sceneIndex;
          const hasError = Boolean(failedImages[scene.id]);

          return (
            <div
              key={scene.id}
              className={`absolute inset-0 transition-opacity duration-700 ease-out will-change-[opacity] ${
                isActive ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <div
                key={isActive ? `${scene.id}-active` : scene.id}
                className={`absolute inset-[-18px] will-change-transform ${
                  isActive
                    ? getMotionClass(scene.motionStyle, settings.reducedMotion)
                    : ''
                }`}
              >
                {!hasError ? (
                  <img
                    src={scene.imageSrc}
                    alt={scene.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [scene.id]: true }))
                    }
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  /* Resilient 16-bit Fallback Artwork */
                  <svg
                    viewBox="0 0 1280 720"
                    preserveAspectRatio="xMidYMid slice"
                    className="h-full w-full"
                  >
                    <rect width="1280" height="720" fill="#E6D6BE" />
                    <rect x="0" y="390" width="1280" height="330" fill="#556B4E" />
                    <rect x="0" y="470" width="1280" height="44" fill="#6B4E3D" />
                    <rect x="420" y="385" width="440" height="90" fill="#D97838" />
                    <rect x="420" y="385" width="440" height="40" fill="#F5EFE2" />
                  </svg>
                )}
              </div>

              {/* Scene-Specific Ambient Overlays (Compositor-only) */}
              {isActive && !settings.reducedMotion && (
                <>
                  {/* Scene 1: Passing afternoon wind light streaks */}
                  {scene.motionStyle === 'tracks' && (
                    <div
                      className="pointer-events-none absolute inset-0 overflow-hidden"
                      aria-hidden="true"
                    >
                      <span
                        className="animate-wind-streak absolute top-[24%] left-0 h-[2px] w-44 bg-gradient-to-r from-transparent via-[#FBF7EE]/70 to-transparent"
                        style={{ animationDelay: '0s', animationDuration: '2.4s' }}
                      />
                      <span
                        className="animate-wind-streak absolute top-[62%] left-0 h-[2px] w-60 bg-gradient-to-r from-transparent via-[#F8D28B]/75 to-transparent"
                        style={{ animationDelay: '1.1s', animationDuration: '2.9s' }}
                      />
                      <span
                        className="animate-wind-streak absolute top-[44%] left-0 h-[1px] w-36 bg-gradient-to-r from-transparent via-[#F5EFE2]/65 to-transparent"
                        style={{ animationDelay: '1.8s', animationDuration: '2.2s' }}
                      />
                    </div>
                  )}

                  {/* Scene 2: Warm station lantern pulse */}
                  {scene.motionStyle === 'arrive' && (
                    <div
                      className="animate-window-glow pointer-events-none absolute right-[12%] bottom-[26%] h-[28%] w-[22%] rounded-full blur-2xl"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(232,143,79,0.45) 0%, rgba(217,120,56,0) 70%)',
                      }}
                      aria-hidden="true"
                    />
                  )}

                  {/* Scene 3: Brief stylized sliding train door reveal */}
                  {scene.motionStyle === 'door' && (
                    <div
                      key={doorRevealKey}
                      className="pointer-events-none absolute inset-0 z-10 flex overflow-hidden"
                      aria-hidden="true"
                    >
                      <div className="animate-door-left h-full w-1/2 border-r-4 border-[#3B2B22] bg-[#46362C]/85" />
                      <div className="animate-door-right h-full w-1/2 border-l-4 border-[#3B2B22] bg-[#46362C]/85" />
                    </div>
                  )}

                  {/* Scene 4: Expansive golden afternoon sunbeam */}
                  {scene.motionStyle === 'panorama' && (
                    <div
                      className="animate-sunbeam pointer-events-none absolute inset-0 mix-blend-soft-light"
                      style={{
                        background:
                          'linear-gradient(125deg, rgba(255,214,153,0.48) 0%, rgba(217,120,56,0.16) 42%, rgba(245,239,226,0) 72%)',
                      }}
                      aria-hidden="true"
                    />
                  )}
                </>
              )}
            </div>
          );
        })}

        {/* Top & Bottom Contrast Scrims */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-28 bg-gradient-to-b from-[#2B201A]/75 via-[#2B201A]/35 to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-64 bg-gradient-to-t from-[#2B201A]/85 via-[#2B201A]/45 to-transparent"
          aria-hidden="true"
        />

        {/* Optional CRT Scanlines & Warm Afternoon Vignette */}
        {settings.crtOverlay && (
          <>
            <div
              className="crt-scanlines pointer-events-none absolute inset-0 z-[3]"
              aria-hidden="true"
            />
            <div
              className="afternoon-vignette pointer-events-none absolute inset-0 z-[3]"
              aria-hidden="true"
            />
          </>
        )}
      </div>

      {/* Top Quiet Utility Bar (3-Zone Balance) */}
      <header className="relative z-20 flex items-center justify-between gap-4 px-4 py-4 sm:px-8 sm:py-5">
        {/* Zone 1: Back to Title */}
        <button
          type="button"
          onClick={() => {
            retroAudio.playCancel();
            onBackToHome();
          }}
          className="inline-flex min-h-[40px] items-center gap-2 border-2 border-[#3B2B22] bg-[#F5EFE2]/92 px-3 py-1.5 text-xs font-medium text-[#3B2B22] shadow-[0_2px_0_0_rgba(59,43,34,0.65)] transition-all duration-150 hover:bg-[#E6D6BE] active:translate-y-[1px] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span className="font-display text-[11px] tracking-wider">TITLE</span>
        </button>

        {/* Zone 2: Unboxed Scene Metadata (Zero-Pill) */}
        <div className="hidden md:flex items-center gap-3 font-mono text-xs tracking-[0.16em] text-[#F5EFE2] tabular-nums retro-subtitle-shadow whitespace-nowrap">
          <span>PROLOGUE</span>
          <span className="text-[#E88F4F]" aria-hidden="true">
            ·
          </span>
          <span>
            {currentScene.stepNumber} / 0{PROLOGUE_SCENES.length}
          </span>
          <span className="text-[#E88F4F]" aria-hidden="true">
            ·
          </span>
          <span>{formattedGlobalTime}</span>
          <span className="text-[#E88F4F]" aria-hidden="true">
            ·
          </span>
          <span className="font-sans tracking-wider">
            {currentScene.locationLabel}
          </span>
        </div>

        {/* Zone 3: Auto-Play, SFX, Skip Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleAuto}
            aria-pressed={autoPlay}
            className={`inline-flex min-h-[40px] items-center gap-1.5 border-2 border-[#3B2B22] px-2.5 sm:px-3 py-1.5 text-xs font-medium shadow-[0_2px_0_0_rgba(59,43,34,0.65)] transition-all duration-150 active:translate-y-[1px] whitespace-nowrap cursor-pointer ${
              autoPlay
                ? 'bg-[#556B4E] text-[#FBF7EE] hover:bg-[#3E5138]'
                : 'bg-[#F5EFE2]/92 text-[#3B2B22] hover:bg-[#E6D6BE]'
            }`}
          >
            {autoPlay ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
            <span className="font-display text-[11px] tracking-wider">
              {autoPlay ? 'AUTO' : 'MANUAL'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleSfx}
            aria-label={settings.sfxEnabled ? '關閉音效' : '開啟音效'}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center border-2 border-[#3B2B22] bg-[#F5EFE2]/92 px-2.5 py-1.5 text-[#3B2B22] shadow-[0_2px_0_0_rgba(59,43,34,0.65)] transition-all duration-150 hover:bg-[#E6D6BE] active:translate-y-[1px] cursor-pointer"
          >
            {settings.sfxEnabled ? (
              <Volume2 className="h-4 w-4 text-[#556B4E]" />
            ) : (
              <VolumeX className="h-4 w-4 text-[#A8896C]" />
            )}
          </button>

          <button
            type="button"
            onClick={handleSkipToModes}
            className="inline-flex min-h-[40px] items-center gap-1.5 border-2 border-[#3B2B22] bg-[#F5EFE2]/92 px-3 py-1.5 text-xs font-medium text-[#3B2B22] shadow-[0_2px_0_0_rgba(59,43,34,0.65)] transition-all duration-150 hover:bg-[#D97838] hover:text-[#FBF7EE] active:translate-y-[1px] whitespace-nowrap cursor-pointer"
          >
            <span className="font-display text-[11px] tracking-wider">SKIP</span>
            <SkipForward className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Bottom 16-bit Narrative Dialogue Stage */}
      <footer className="relative z-20 w-full px-4 pb-6 sm:px-8 sm:pb-9 flex flex-col items-center">
        <div className="w-full max-w-[780px] space-y-4">
          {/* Interactive Scene Progress Segments */}
          <div
            className="flex items-center justify-center gap-2"
            role="tablist"
            aria-label="序章場景進度"
          >
            {PROLOGUE_SCENES.map((scene, idx) => {
              const isActive = idx === sceneIndex;
              const isVisited = idx < sceneIndex;

              return (
                <button
                  key={scene.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`跳至第 ${idx + 1} 幕`}
                  onClick={() => handleJumpToScene(idx)}
                  className={`h-2.5 transition-all duration-200 border border-[#3B2B22] cursor-pointer ${
                    isActive
                      ? 'w-12 bg-[#D97838]'
                      : isVisited
                      ? 'w-6 bg-[#E6D6BE]'
                      : 'w-6 bg-[#F5EFE2]/45 hover:bg-[#F5EFE2]/80'
                  }`}
                />
              );
            })}
          </div>

          {/* 16-bit Narrative Dialogue Window */}
          <div
            onClick={!isLastScene ? handleAdvance : undefined}
            className={`retro-menu-frame relative overflow-hidden px-5 py-5 sm:px-8 sm:py-6 backdrop-blur-[2px] ${
              !isLastScene ? 'cursor-pointer' : ''
            }`}
          >
            {/* Scene Meta Line inside box */}
            <div className="flex items-center justify-between gap-4 border-b border-[#A8896C]/40 pb-2.5 mb-4">
              <p className="font-mono text-xs tracking-[0.14em] text-[#6B4E3D] tabular-nums">
                SCENE {currentScene.stepNumber}
                <span className="mx-2 text-[#A8896C]" aria-hidden="true">
                  /
                </span>
                <span className="font-sans text-[#556B4E] font-medium">
                  {currentScene.locationLabel}
                </span>
              </p>
              <span className="font-mono text-xs text-[#6B4E3D]/85 tabular-nums">
                {formattedGlobalTime}
              </span>
            </div>

            {/* Main Narrative Line with Typewriter Animation */}
            <div className="min-h-[3.5rem] sm:min-h-[3.75rem] flex items-center">
              <p className="font-sans text-lg sm:text-xl md:text-[1.375rem] font-medium tracking-[0.04em] leading-relaxed text-[#3B2B22]">
                {currentScene.caption.slice(0, displayedChars)}
                {!isTypingComplete && (
                  <span
                    className="animate-caret-blink inline-block ml-1 h-[1.1em] w-[2px] align-middle bg-[#D97838]"
                    aria-hidden="true"
                  />
                )}
              </p>
            </div>

            {/* Bottom Controls inside Narrative Box */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-2">
              {isLastScene ? (
                <>
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="inline-flex min-h-[42px] items-center gap-2 px-3 py-2 text-xs sm:text-sm font-medium text-[#6B4E3D] hover:text-[#3B2B22] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>重看序章</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      retroAudio.playConfirm();
                      onComplete();
                    }}
                    className="group inline-flex min-h-[48px] items-center gap-3 border-2 border-[#3B2B22] bg-[#D97838] px-6 py-2.5 font-display text-sm sm:text-[15px] font-bold tracking-[0.08em] text-[#FBF7EE] shadow-[0_4px_0_0_#3B2B22] transition-all duration-150 hover:bg-[#E88F4F] active:translate-y-[2px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B2B22] cursor-pointer whitespace-nowrap"
                  >
                    <span
                      aria-hidden="true"
                      className={
                        !settings.reducedMotion ? 'animate-cursor-nudge' : ''
                      }
                    >
                      <svg
                        width="9"
                        height="11"
                        viewBox="0 0 10 12"
                        className="pixel-art"
                      >
                        <polygon points="0,0 10,6 0,12" fill="#FBF7EE" />
                      </svg>
                    </span>
                    <span>START JOURNEY</span>
                  </button>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    {sceneIndex > 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePrevScene();
                        }}
                        className="min-h-[38px] px-2.5 py-1 text-xs font-medium text-[#6B4E3D] hover:text-[#3B2B22] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        ← 上一幕
                      </button>
                    )}
                    <span className="text-xs text-[#6B4E3D]/85 hidden sm:inline">
                      點擊畫面或按 Enter 繼續
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAdvance();
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-1.5 font-display text-xs font-bold tracking-[0.06em] text-[#3B2B22] shadow-[0_2px_0_0_#3B2B22] transition-all duration-150 hover:bg-[#D97838] hover:text-[#FBF7EE] active:translate-y-[1px] cursor-pointer whitespace-nowrap"
                  >
                    <span>{isTypingComplete ? 'NEXT' : 'SHOW ALL'}</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>

            {/* Subtle Auto-Play Countdown Bar (Scenes 1-3) */}
            {!isLastScene && autoPlay && isTypingComplete && (
              <div
                className="absolute inset-x-0 bottom-0 h-[4px] bg-[#E6D6BE]"
                aria-hidden="true"
              >
                <div
                  className="h-full bg-[#D97838] origin-left will-change-transform"
                  style={{ transform: `scaleX(${autoProgress})` }}
                />
              </div>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

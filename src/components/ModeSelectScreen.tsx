import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  PencilLine,
  UserPlus,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  GENDER_OPTIONS,
  getOptionLabel,
  HAIR_COLOR_OPTIONS,
  HAIRSTYLE_OPTIONS,
  OUTFIT_OPTIONS,
} from '../data/characterOptions';
import { GAME_MODES } from '../data/prologueScenes';
import { CharacterProfile, GameModeId, GameSettings } from '../types/game';
import { retroAudio } from '../utils/retroAudio';
import { CharacterSprite } from './CharacterSprite';

interface ModeSelectScreenProps {
  character: CharacterProfile | null;
  selectedMode: GameModeId;
  settings: GameSettings;
  onSelectModeChange: (mode: GameModeId) => void;
  onToggleSfx: () => void;
  onOpenCharacterCustomization: () => void;
  onBackToHome: () => void;
  onReplayPrologue: () => void;
}

const MODE_BACKDROP_SRC =
  '/src/assets/images/prologue_station_1996_1796043934841.jpg';

export function ModeSelectScreen({
  character,
  selectedMode,
  settings,
  onSelectModeChange,
  onToggleSfx,
  onOpenCharacterCustomization,
  onBackToHome,
  onReplayPrologue,
}: ModeSelectScreenProps) {
  const [confirmedMode, setConfirmedMode] = useState<GameModeId | null>(null);
  const [imgError, setImgError] = useState(false);

  const activeModeObj =
    GAME_MODES.find((mode) => mode.id === selectedMode) ?? GAME_MODES[0];

  const handleSelectMode = (modeId: GameModeId) => {
    if (modeId !== selectedMode) {
      retroAudio.playHover();
      onSelectModeChange(modeId);
      setConfirmedMode(null);
    }
  };

  const handleConfirmMode = () => {
    if (!character) {
      retroAudio.playConfirm();
      onOpenCharacterCustomization();
      return;
    }
    retroAudio.playConfirm();
    setConfirmedMode(selectedMode);
  };

  // Keyboard horizontal navigation across modes
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const idx = GAME_MODES.findIndex((m) => m.id === selectedMode);
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        const next = GAME_MODES[(idx + 1) % GAME_MODES.length];
        retroAudio.playHover();
        onSelectModeChange(next.id);
        setConfirmedMode(null);
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        const prev =
          GAME_MODES[(idx - 1 + GAME_MODES.length) % GAME_MODES.length];
        retroAudio.playHover();
        onSelectModeChange(prev.id);
        setConfirmedMode(null);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        retroAudio.playCancel();
        onBackToHome();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedMode, onSelectModeChange, onBackToHome]);

  return (
    <div className="animate-screen-fade relative min-h-[100dvh] w-full overflow-x-hidden flex flex-col justify-between bg-[#2B201A]">
      {/* Atmospheric 1996 Station Platform Backdrop */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden="true"
      >
        {!imgError ? (
          <img
            src={MODE_BACKDROP_SRC}
            alt="1996 年日本地方小鎮月台午後陽光背景"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-center scale-[1.02]"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-b from-[#E6D6BE] via-[#A8896C] to-[#3B2B22]" />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(43,32,26,0.72) 0%, rgba(43,32,26,0.58) 50%, rgba(43,32,26,0.78) 100%)',
          }}
        />
        {settings.crtOverlay && (
          <>
            <div className="crt-scanlines absolute inset-0" />
            <div className="afternoon-vignette absolute inset-0" />
          </>
        )}
      </div>

      {/* Top Navigation Bar (Strict 3-Zone Contract) */}
      <header className="relative z-10 flex items-center justify-between gap-8 px-5 py-4 sm:px-10 sm:py-5 border-b border-[#F5EFE2]/15 bg-[#2B201A]/45 backdrop-blur-[2px]">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            retroAudio.playCancel();
            onBackToHome();
          }}
          className="font-display text-sm sm:text-base font-bold tracking-[0.08em] text-[#FBF7EE] hover:text-[#E88F4F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          A DAY IN PARALLEL
        </button>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav
          aria-label="頁面導覽"
          className="flex items-center gap-5 sm:gap-7 text-xs sm:text-sm font-medium text-[#F5EFE2]/90"
        >
          <button
            type="button"
            onClick={() => {
              retroAudio.playCancel();
              onBackToHome();
            }}
            className="hover:text-[#E88F4F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            返回首頁
          </button>
          <button
            type="button"
            onClick={() => {
              retroAudio.playAdvance();
              onReplayPrologue();
            }}
            className="hover:text-[#E88F4F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            重看序章
          </button>
          <button
            type="button"
            onClick={() => {
              retroAudio.playConfirm();
              onOpenCharacterCustomization();
            }}
            className="hover:text-[#E88F4F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {character ? '修改角色' : '建立角色'}
          </button>
        </nav>

        {/* Zone 3: Single Primary Utility Action */}
        <button
          type="button"
          onClick={onToggleSfx}
          aria-label={settings.sfxEnabled ? '關閉按鍵音效' : '開啟按鍵音效'}
          className="inline-flex min-h-[40px] items-center gap-2 border-2 border-[#3B2B22] bg-[#F5EFE2]/92 px-3 py-1.5 text-xs font-medium text-[#3B2B22] shadow-[0_2px_0_0_rgba(59,43,34,0.65)] transition-all duration-150 hover:bg-[#E6D6BE] active:translate-y-[1px] whitespace-nowrap shrink-0 cursor-pointer"
        >
          {settings.sfxEnabled ? (
            <Volume2 className="h-4 w-4 text-[#556B4E]" />
          ) : (
            <VolumeX className="h-4 w-4 text-[#A8896C]" />
          )}
          <span className="font-display text-[11px] tracking-wider hidden sm:inline">
            {settings.sfxEnabled ? 'SFX ON' : 'SFX OFF'}
          </span>
        </button>
      </header>

      {/* Main Mode Selection Workspace */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 py-6 sm:px-10 sm:py-8">
        <div className="w-full max-w-[1080px] space-y-5 sm:space-y-6">
          {/* Page Heading */}
          <div className="text-center space-y-2">
            <p className="font-mono text-xs tracking-[0.2em] text-[#E88F4F] tabular-nums retro-subtitle-shadow">
              1996 · MODE SELECTION
            </p>
            <h1
              className="font-display font-bold tracking-[0.06em] text-[#FBF7EE] retro-title-shadow [text-wrap:balance]"
              style={{ fontSize: 'clamp(1.6rem, 3.2vw, 2.55rem)' }}
            >
              SELECT YOUR JOURNEY
            </h1>
          </div>

          {/* Shared Character Profile Strip (Applies to all 3 game modes) */}
          <section
            aria-label="旅人角色資料"
            className="retro-menu-frame p-4 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            {character ? (
              <>
                <div className="flex items-center gap-4 min-w-0">
                  {/* Miniature Live 16-bit Avatar Portrait */}
                  <div className="h-16 w-16 shrink-0 overflow-hidden border-2 border-[#3B2B22] bg-[#E6D6BE] flex items-center justify-center">
                    <CharacterSprite
                      profile={character}
                      framing="portrait"
                      className="h-16 w-16"
                    />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                      <h2 className="text-base font-bold text-[#3B2B22] truncate">
                        {character.name}
                      </h2>
                      <span className="font-mono text-xs text-[#556B4E]">
                        {getOptionLabel(
                          GENDER_OPTIONS,
                          character.genderPresentation
                        )}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B4E3D] truncate">
                      <span>
                        {getOptionLabel(HAIRSTYLE_OPTIONS, character.hairstyle)}
                        （
                        {getOptionLabel(
                          HAIR_COLOR_OPTIONS,
                          character.hairColor
                        )}
                        ）
                      </span>
                      <span className="mx-1.5 text-[#A8896C]" aria-hidden="true">
                        ·
                      </span>
                      <span>
                        {getOptionLabel(OUTFIT_OPTIONS, character.outfit)}
                      </span>
                      <span className="mx-1.5 text-[#A8896C]" aria-hidden="true">
                        ·
                      </span>
                      <span>三種遊戲模式共用此角色</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    retroAudio.playConfirm();
                    onOpenCharacterCustomization();
                  }}
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-2 font-display text-xs font-bold tracking-[0.06em] text-[#3B2B22] shadow-[0_2px_0_0_#3B2B22] transition-all duration-150 hover:bg-[#556B4E] hover:text-[#FBF7EE] active:translate-y-[1px] whitespace-nowrap cursor-pointer"
                >
                  <PencilLine className="h-3.5 w-3.5" />
                  <span>EDIT CHARACTER</span>
                </button>
              </>
            ) : (
              <>
                <div className="space-y-1 min-w-0">
                  <p className="font-display text-xs font-bold tracking-[0.06em] text-[#556B4E]">
                    CHARACTER PROFILE · 尚未建立角色
                  </p>
                  <p className="text-xs sm:text-sm text-[#3B2B22]">
                    請先建立你的 1996 旅人外觀與名稱，完成後三種遊戲模式將共用同一份角色資料。
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    retroAudio.playConfirm();
                    onOpenCharacterCustomization();
                  }}
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 border-2 border-[#3B2B22] bg-[#556B4E] px-5 py-2 font-display text-xs font-bold tracking-[0.06em] text-[#FBF7EE] shadow-[0_3px_0_0_#3B2B22] transition-all duration-150 hover:bg-[#3E5138] active:translate-y-[2px] whitespace-nowrap cursor-pointer"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>CREATE CHARACTER</span>
                </button>
              </>
            )}
          </section>

          {/* 3-Column Mode Grid */}
          <div
            className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch"
            role="radiogroup"
            aria-label="遊戲模式選擇"
          >
            {GAME_MODES.map((mode) => {
              const isSelected = selectedMode === mode.id;

              return (
                <button
                  key={mode.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleSelectMode(mode.id)}
                  className={`group flex flex-col justify-between text-left p-5 sm:p-6 border-2 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97838] ${
                    isSelected
                      ? 'bg-[#F5EFE2] border-[#3B2B22] shadow-[inset_0_0_0_2px_#FBF7EE,inset_0_0_0_4px_#D97838,0_6px_0_0_rgba(59,43,34,0.65)] -translate-y-0.5'
                      : 'bg-[#F5EFE2]/88 border-[#3B2B22] shadow-[inset_0_0_0_2px_#FBF7EE,0_4px_0_0_rgba(59,43,34,0.45)] hover:bg-[#F5EFE2] hover:-translate-y-0.5'
                  }`}
                >
                  <div className="space-y-3.5">
                    {/* Top Index & Quiet Unboxed Metadata */}
                    <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#6B4E3D]">
                      <span className="font-medium text-[#556B4E]">
                        {mode.indexLabel} {mode.statusLabel}
                      </span>
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 font-display text-[11px] text-[#D97838]">
                          <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                          SELECTED
                        </span>
                      )}
                    </div>

                    {/* Titles */}
                    <div className="space-y-1">
                      <h2 className="font-display text-base sm:text-[17px] font-bold tracking-[0.06em] text-[#3B2B22]">
                        {mode.titleEn}
                      </h2>
                      <p className="text-sm font-semibold text-[#556B4E]">
                        {mode.titleZh}
                      </p>
                    </div>

                    {/* Summary */}
                    <p className="text-[13px] sm:text-sm leading-relaxed text-[#3B2B22]/90">
                      {mode.summary}
                    </p>
                  </div>

                  {/* Bottom Roadmap Footnote */}
                  <div className="mt-5 pt-3.5 border-t border-[#A8896C]/40">
                    <p className="text-xs leading-relaxed text-[#6B4E3D]">
                      {mode.detailNote}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bottom Confirmation Strip */}
          <div className="retro-menu-frame p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <p className="font-mono text-xs text-[#6B4E3D] tracking-wider">
                目前選擇 · {activeModeObj.titleEn}（{activeModeObj.titleZh}）
                {character ? ` · 旅人：${character.name}` : ''}
              </p>
              {!character ? (
                <p className="text-xs sm:text-sm text-[#3B2B22]">
                  尚未建立角色：點擊右側按鈕將先前往角色設定介面。
                </p>
              ) : confirmedMode === activeModeObj.id ? (
                <p className="text-xs sm:text-sm font-medium text-[#3E5138]">
                  已由「{character.name}」鎖定「{activeModeObj.titleZh}」— 角色資料已同步保留供三種模式共用，完整玩法將於後續版本接續啟用。
                </p>
              ) : (
                <p className="text-xs sm:text-sm text-[#3B2B22]">
                  角色「{character.name}」已就緒，可隨時切換上方模式或點擊確認鎖定。
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleConfirmMode}
              className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 border-2 border-[#3B2B22] bg-[#D97838] px-6 py-2 font-display text-xs sm:text-sm font-bold tracking-[0.07em] text-[#FBF7EE] shadow-[0_3px_0_0_#3B2B22] transition-all duration-150 hover:bg-[#E88F4F] active:translate-y-[2px] cursor-pointer whitespace-nowrap"
            >
              <span>
                {!character
                  ? 'CREATE CHARACTER'
                  : confirmedMode === activeModeObj.id
                  ? 'MODE READY'
                  : 'CONFIRM MODE'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </main>

      {/* Quiet Bottom Bar */}
      <footer className="relative z-10 flex items-center justify-between gap-4 px-5 py-4 sm:px-10 text-xs text-[#F5EFE2]/85 retro-subtitle-shadow">
        <p className="font-mono tracking-[0.12em] tabular-nums">
          © 1996 A DAY IN PARALLEL
        </p>
        <p className="hidden sm:block font-mono tracking-[0.08em] text-[#F5EFE2]/75">
          ←→ SWITCH MODE · ESC TITLE
        </p>
      </footer>
    </div>
  );
}

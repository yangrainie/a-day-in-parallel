import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Dices,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ACCESSORY_OPTIONS,
  createRandomCharacter,
  DEFAULT_CHARACTER_DRAFT,
  GENDER_OPTIONS,
  getOptionLabel,
  HAIR_COLOR_OPTIONS,
  HAIRSTYLE_OPTIONS,
  OUTFIT_OPTIONS,
  SHOE_OPTIONS,
} from '../data/characterOptions';
import { AccessoryId, CharacterProfile, GameSettings } from '../types/game';
import { retroAudio } from '../utils/retroAudio';
import { CharacterSprite } from './CharacterSprite';

interface CharacterCustomizationScreenProps {
  initialCharacter: CharacterProfile | null;
  settings: GameSettings;
  onToggleSfx: () => void;
  onConfirmCharacter: (profile: CharacterProfile) => void;
  onBackToModeSelect: () => void;
  onBackToHome: () => void;
}

const BACKDROP_SRC =
  '/src/assets/images/prologue_station_1996_1796043934841.jpg';

export function CharacterCustomizationScreen({
  initialCharacter,
  settings,
  onToggleSfx,
  onConfirmCharacter,
  onBackToModeSelect,
  onBackToHome,
}: CharacterCustomizationScreenProps) {
  const [draft, setDraft] = useState<CharacterProfile>(() =>
    initialCharacter
      ? {
          ...initialCharacter,
          accessories: [...initialCharacter.accessories],
        }
      : {
          ...DEFAULT_CHARACTER_DRAFT,
          accessories: [...DEFAULT_CHARACTER_DRAFT.accessories],
        }
  );
  const [framing, setFraming] = useState<'full' | 'portrait'>('full');
  const [nameError, setNameError] = useState(false);
  const [imgError, setImgError] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);

  const isEditing = initialCharacter !== null;

  // Escape key returns to Mode Select cleanly
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        retroAudio.playCancel();
        onBackToModeSelect();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onBackToModeSelect]);

  const updateField = <K extends keyof CharacterProfile>(
    key: K,
    value: CharacterProfile[K]
  ) => {
    retroAudio.playHover();
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const toggleAccessory = (accId: AccessoryId) => {
    setDraft((prev) => {
      const exists = prev.accessories.includes(accId);
      retroAudio.playToggle(!exists);
      return {
        ...prev,
        accessories: exists
          ? prev.accessories.filter((id) => id !== accId)
          : [...prev.accessories, accId],
      };
    });
  };

  const handleRandomize = () => {
    retroAudio.playAdvance();
    setDraft((prev) => createRandomCharacter(prev.name));
  };

  const handleReset = () => {
    retroAudio.playCancel();
    setDraft(
      initialCharacter
        ? {
            ...initialCharacter,
            accessories: [...initialCharacter.accessories],
          }
        : {
            ...DEFAULT_CHARACTER_DRAFT,
            accessories: [...DEFAULT_CHARACTER_DRAFT.accessories],
          }
    );
    setNameError(false);
  };

  const handleConfirm = () => {
    const trimmed = draft.name.trim();
    if (!trimmed) {
      retroAudio.playCancel();
      setNameError(true);
      nameInputRef.current?.focus();
      return;
    }

    retroAudio.playStationChime();
    onConfirmCharacter({
      ...draft,
      name: trimmed,
    });
  };

  const accessorySummary =
    draft.accessories.length > 0
      ? draft.accessories
          .map((id) => getOptionLabel(ACCESSORY_OPTIONS, id))
          .join(' / ')
      : '無配戴配件';

  return (
    <div className="animate-screen-fade relative min-h-[100dvh] w-full overflow-x-hidden flex flex-col justify-between bg-[#2B201A]">
      {/* Subtle 1996 Town Atmospheric Backdrop */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden="true"
      >
        {!imgError ? (
          <img
            src={BACKDROP_SRC}
            alt="1996 年日本地方小鎮午後氛圍背景"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-center scale-[1.03]"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-b from-[#E6D6BE] via-[#A8896C] to-[#3B2B22]" />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(43,32,26,0.78) 0%, rgba(43,32,26,0.68) 50%, rgba(43,32,26,0.84) 100%)',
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
      <header className="relative z-10 flex items-center justify-between gap-8 px-5 py-3.5 sm:px-10 border-b border-[#F5EFE2]/15 bg-[#2B201A]/50 backdrop-blur-[2px]">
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

        <nav
          aria-label="頁面導覽"
          className="flex items-center gap-5 sm:gap-7 text-xs sm:text-sm font-medium text-[#F5EFE2]/90"
        >
          <button
            type="button"
            onClick={() => {
              retroAudio.playCancel();
              onBackToModeSelect();
            }}
            className="hover:text-[#E88F4F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            返回模式選擇
          </button>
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
        </nav>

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

      {/* Main 16:9 Character Customization Workspace */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-5 sm:px-8 sm:py-6">
        <div className="w-full max-w-[1200px] space-y-4">
          {/* Compact Page Heading */}
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-xs tracking-[0.2em] text-[#E88F4F] tabular-nums retro-subtitle-shadow">
                1996 · {isEditing ? 'EDIT CHARACTER' : 'NEW TRAVELER'}
              </p>
              <h1
                className="font-display font-bold tracking-[0.05em] text-[#FBF7EE] retro-title-shadow leading-tight"
                style={{ fontSize: 'clamp(1.35rem, 2.5vw, 2rem)' }}
              >
                CHARACTER CUSTOMIZATION
              </h1>
            </div>
            <p className="text-xs sm:text-[13px] text-[#F5EFE2]/85 retro-subtitle-shadow">
              完成後將套用於全部三種遊戲模式，日後隨時可回來修改外觀。
            </p>
          </div>

          {/* 2-Column Split: Left Live Preview / Right Customization Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* ==================== LEFT: LIVE 16-BIT PREVIEW ==================== */}
            <section
              aria-label="角色即時預覽"
              className="retro-panel lg:col-span-5 flex flex-col justify-between p-4 sm:p-5 text-[#3B2B22]"
            >
              {/* Preview Top Row: Framing Toggle & Randomize */}
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#A8896C]/40">
                <div
                  className="inline-flex border-2 border-[#3B2B22] bg-[#E6D6BE]"
                  role="group"
                  aria-label="預覽鏡頭切換"
                >
                  <button
                    type="button"
                    onClick={() => {
                      retroAudio.playHover();
                      setFraming('full');
                    }}
                    className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      framing === 'full'
                        ? 'bg-[#556B4E] text-[#FBF7EE]'
                        : 'text-[#3B2B22] hover:bg-[#D5C0A2]'
                    }`}
                  >
                    全身預覽
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      retroAudio.playHover();
                      setFraming('portrait');
                    }}
                    className={`px-3 py-1.5 text-xs font-medium border-l-2 border-[#3B2B22] transition-colors whitespace-nowrap cursor-pointer ${
                      framing === 'portrait'
                        ? 'bg-[#556B4E] text-[#FBF7EE]'
                        : 'text-[#3B2B22] hover:bg-[#D5C0A2]'
                    }`}
                  >
                    臉部特寫
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleRandomize}
                    title="隨機搭配外觀"
                    className="inline-flex min-h-[34px] items-center gap-1.5 border-2 border-[#3B2B22] bg-[#FBF7EE] px-2.5 py-1 text-xs font-medium text-[#3B2B22] transition-all duration-150 hover:bg-[#E6D6BE] active:translate-y-[1px] whitespace-nowrap cursor-pointer"
                  >
                    <Dices className="h-3.5 w-3.5 text-[#D97838]" />
                    <span>隨機搭配</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    title="恢復初始設定"
                    aria-label="恢復初始設定"
                    className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center border-2 border-[#3B2B22] bg-[#FBF7EE] text-[#6B4E3D] transition-all duration-150 hover:bg-[#E6D6BE] hover:text-[#3B2B22] active:translate-y-[1px] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* 16-bit Japanese Sunlit Room Preview Stage */}
              <div className="relative my-4 flex-1 min-h-[300px] sm:min-h-[350px] overflow-hidden border-2 border-[#3B2B22] bg-[#E6D6BE] flex items-center justify-center">
                {/* Handcrafted 16-bit 1996 Japanese Wooden Room Interior Backdrop */}
                <svg
                  viewBox="0 0 160 180"
                  preserveAspectRatio="xMidYMid slice"
                  shapeRendering="crispEdges"
                  className="pixel-art pointer-events-none absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  {/* Warm cream plaster wall */}
                  <rect width="160" height="132" fill="#F2E7D3" />
                  {/* Subtle wall panel trim */}
                  <rect x="0" y="100" width="160" height="3" fill="#D5C0A2" />
                  <rect x="0" y="103" width="160" height="29" fill="#E6D6BE" />
                  {/* Afternoon sunlit window on left */}
                  <rect x="14" y="18" width="46" height="58" fill="#6B4E3D" />
                  <rect x="17" y="21" width="40" height="52" fill="#F7D9A8" />
                  {/* Distant olive hill through window */}
                  <rect x="17" y="54" width="40" height="19" fill="#7D9473" />
                  <rect x="17" y="62" width="40" height="11" fill="#556B4E" />
                  {/* Window mullions */}
                  <rect x="36" y="21" width="2" height="52" fill="#6B4E3D" />
                  <rect x="17" y="45" width="40" height="2" fill="#6B4E3D" />
                  {/* Potted plant on windowsill */}
                  <rect x="22" y="67" width="8" height="6" fill="#D97838" />
                  <rect x="24" y="62" width="4" height="5" fill="#556B4E" />
                  <rect x="21" y="64" width="3" height="3" fill="#6D8664" />
                  <rect x="28" y="63" width="3" height="3" fill="#6D8664" />
                  {/* Framed vintage poster on right wall */}
                  <rect x="114" y="24" width="30" height="38" fill="#6B4E3D" />
                  <rect x="116" y="26" width="26" height="34" fill="#FBF7EE" />
                  <rect x="119" y="30" width="20" height="15" fill="#E88F4F" />
                  <rect x="119" y="45" width="20" height="7" fill="#556B4E" />
                  <rect x="122" y="54" width="14" height="2" fill="#A8896C" />
                  {/* Warm diagonal afternoon sunbeam */}
                  <polygon
                    points="17,21 57,21 124,132 54,132"
                    fill="#FBF2DA"
                    opacity="0.34"
                  />
                  {/* Wooden Tatami / Floorboards */}
                  <rect x="0" y="132" width="160" height="3" fill="#6B4E3D" />
                  <rect x="0" y="135" width="160" height="45" fill="#C4A482" />
                  <rect x="0" y="146" width="160" height="2" fill="#A8896C" />
                  <rect x="0" y="159" width="160" height="2" fill="#A8896C" />
                  <rect x="0" y="172" width="160" height="2" fill="#A8896C" />
                  {/* Woven olive floor mat under character */}
                  <rect x="34" y="148" width="92" height="22" fill="#556B4E" />
                  <rect x="37" y="151" width="86" height="16" fill="#688060" />
                </svg>

                {/* Live 16-bit Pixel Art Character */}
                <div
                  className={`relative z-10 flex items-center justify-center ${
                    !settings.reducedMotion ? 'animate-character-idle' : ''
                  }`}
                >
                  <CharacterSprite
                    profile={draft}
                    framing={framing}
                    className={
                      framing === 'full'
                        ? 'h-[272px] w-[182px] sm:h-[316px] sm:w-[210px] drop-shadow-[0_6px_0_rgba(59,43,34,0.22)]'
                        : 'h-[250px] w-[250px] sm:h-[280px] sm:w-[280px] drop-shadow-[0_6px_0_rgba(59,43,34,0.22)]'
                    }
                  />
                </div>
              </div>

              {/* Unboxed Live Character Spec Sheet (Zero-Pill) */}
              <div className="space-y-2 border-t border-[#A8896C]/45 pt-3.5">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-base sm:text-lg font-bold text-[#3B2B22] truncate">
                    {draft.name.trim() || '未命名旅人'}
                  </p>
                  <span className="font-mono text-xs text-[#556B4E] whitespace-nowrap shrink-0">
                    {getOptionLabel(GENDER_OPTIONS, draft.genderPresentation)}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#6B4E3D]">
                  <span>
                    {getOptionLabel(HAIRSTYLE_OPTIONS, draft.hairstyle)}（
                    {getOptionLabel(HAIR_COLOR_OPTIONS, draft.hairColor)}）
                  </span>
                  <span className="mx-1.5 text-[#A8896C]" aria-hidden="true">
                    ·
                  </span>
                  <span>{getOptionLabel(OUTFIT_OPTIONS, draft.outfit)}</span>
                  <span className="mx-1.5 text-[#A8896C]" aria-hidden="true">
                    ·
                  </span>
                  <span>{getOptionLabel(SHOE_OPTIONS, draft.shoes)}</span>
                  <span className="mx-1.5 text-[#A8896C]" aria-hidden="true">
                    ·
                  </span>
                  <span>{accessorySummary}</span>
                </p>
              </div>
            </section>

            {/* ==================== RIGHT: CUSTOMIZATION CONTROLS ==================== */}
            <section
              aria-label="角色外觀選項"
              className="retro-panel lg:col-span-7 flex flex-col justify-between p-4 sm:p-6 text-[#3B2B22]"
            >
              <div className="space-y-4">
                {/* Row 1: Character Name + Gender Presentation */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pb-4 border-b border-[#A8896C]/40">
                  {/* 1. Character Name */}
                  <div className="sm:col-span-7 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="character-name-input"
                        className="font-display text-xs font-bold tracking-[0.06em] text-[#3B2B22]"
                      >
                        01. CHARACTER NAME
                      </label>
                      <span className="font-mono text-[11px] text-[#6B4E3D] tabular-nums">
                        {draft.name.length} / 20
                      </span>
                    </div>
                    <input
                      ref={nameInputRef}
                      id="character-name-input"
                      type="text"
                      maxLength={20}
                      value={draft.name}
                      onChange={(e) => {
                        setDraft((prev) => ({ ...prev, name: e.target.value }));
                        if (nameError && e.target.value.trim().length > 0) {
                          setNameError(false);
                        }
                      }}
                      placeholder="輸入角色名稱（例如：遙 / Haruka）"
                      className={`w-full min-h-[42px] border-2 bg-[#FBF7EE] px-3 py-2 text-sm text-[#3B2B22] placeholder:text-[#A8896C] focus:outline-none transition-colors ${
                        nameError
                          ? 'border-[#D97838] bg-[#FFF5EC]'
                          : 'border-[#3B2B22] focus:border-[#D97838]'
                      }`}
                    />
                    {nameError && (
                      <p className="text-xs font-medium text-[#B55B24]">
                        請先輸入角色名稱再確認建立。
                      </p>
                    )}
                  </div>

                  {/* 2. Gender Presentation */}
                  <div className="sm:col-span-5 space-y-1.5">
                    <p className="font-display text-xs font-bold tracking-[0.06em] text-[#3B2B22]">
                      02. PRESENTATION
                    </p>
                    <div
                      className="grid grid-cols-2 gap-2"
                      role="radiogroup"
                      aria-label="Gender Presentation"
                    >
                      {GENDER_OPTIONS.map((opt) => {
                        const active = draft.genderPresentation === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() =>
                              updateField('genderPresentation', opt.id)
                            }
                            className={`min-h-[42px] px-2.5 py-1.5 border-2 text-center transition-all duration-150 cursor-pointer active:translate-y-[1px] ${
                              active
                                ? 'bg-[#556B4E] text-[#FBF7EE] border-[#3B2B22] shadow-[0_2px_0_0_#3B2B22]'
                                : 'bg-[#FBF7EE] text-[#3B2B22] border-[#A8896C] hover:border-[#3B2B22] hover:bg-[#E6D6BE]'
                            }`}
                          >
                            <span className="block text-xs font-semibold whitespace-nowrap">
                              {opt.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Row 2: Hairstyle + Hair Color */}
                <div className="space-y-3.5 pb-4 border-b border-[#A8896C]/40">
                  {/* 3. Hairstyle */}
                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-display text-xs font-bold tracking-[0.06em] text-[#3B2B22]">
                        03. HAIRSTYLE
                      </p>
                      <span className="text-xs text-[#6B4E3D]">
                        {getOptionLabel(HAIRSTYLE_OPTIONS, draft.hairstyle)}
                      </span>
                    </div>
                    <div
                      className="grid grid-cols-2 sm:grid-cols-3 gap-2"
                      role="radiogroup"
                      aria-label="髮型選擇"
                    >
                      {HAIRSTYLE_OPTIONS.map((opt) => {
                        const active = draft.hairstyle === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => updateField('hairstyle', opt.id)}
                            className={`min-h-[40px] px-3 py-1.5 border-2 text-left transition-all duration-150 cursor-pointer active:translate-y-[1px] ${
                              active
                                ? 'bg-[#D97838] text-[#FBF7EE] border-[#3B2B22] shadow-[0_2px_0_0_#3B2B22]'
                                : 'bg-[#FBF7EE] text-[#3B2B22] border-[#A8896C] hover:border-[#3B2B22] hover:bg-[#E6D6BE]'
                            }`}
                          >
                            <span className="block text-xs font-medium whitespace-nowrap truncate">
                              {opt.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 4. Hair Color */}
                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-display text-xs font-bold tracking-[0.06em] text-[#3B2B22]">
                        04. HAIR COLOR
                      </p>
                      <span className="text-xs text-[#6B4E3D]">
                        {getOptionLabel(HAIR_COLOR_OPTIONS, draft.hairColor)}
                      </span>
                    </div>
                    <div
                      className="grid grid-cols-5 gap-2"
                      role="radiogroup"
                      aria-label="髮色選擇"
                    >
                      {HAIR_COLOR_OPTIONS.map((color) => {
                        const active = draft.hairColor === color.id;
                        return (
                          <button
                            key={color.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => updateField('hairColor', color.id)}
                            className={`flex min-h-[40px] items-center justify-center gap-1.5 px-2 py-1.5 border-2 transition-all duration-150 cursor-pointer active:translate-y-[1px] ${
                              active
                                ? 'bg-[#E6D6BE] text-[#3B2B22] border-[#3B2B22] shadow-[inset_0_0_0_2px_#D97838,0_2px_0_0_#3B2B22]'
                                : 'bg-[#FBF7EE] text-[#3B2B22] border-[#A8896C] hover:border-[#3B2B22] hover:bg-[#E6D6BE]/70'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className="h-3.5 w-3.5 shrink-0 border border-[#3B2B22]"
                              style={{ backgroundColor: color.base }}
                            />
                            <span className="text-xs font-medium whitespace-nowrap">
                              {color.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Row 3: Outfit + Shoes */}
                <div className="space-y-3.5 pb-4 border-b border-[#A8896C]/40">
                  {/* 5. Outfit */}
                  <div className="space-y-1.5">
                    <p className="font-display text-xs font-bold tracking-[0.06em] text-[#3B2B22]">
                      05. OUTFIT
                    </p>
                    <div
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                      role="radiogroup"
                      aria-label="服裝風格選擇"
                    >
                      {OUTFIT_OPTIONS.map((opt) => {
                        const active = draft.outfit === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => updateField('outfit', opt.id)}
                            className={`flex items-center justify-between gap-2 min-h-[46px] px-3 py-2 border-2 text-left transition-all duration-150 cursor-pointer active:translate-y-[1px] ${
                              active
                                ? 'bg-[#556B4E] text-[#FBF7EE] border-[#3B2B22] shadow-[0_2px_0_0_#3B2B22]'
                                : 'bg-[#FBF7EE] text-[#3B2B22] border-[#A8896C] hover:border-[#3B2B22] hover:bg-[#E6D6BE]'
                            }`}
                          >
                            <span className="min-w-0">
                              <span className="block text-xs font-semibold whitespace-nowrap">
                                {opt.label}
                              </span>
                              <span
                                className={`block text-[11px] truncate ${
                                  active
                                    ? 'text-[#F5EFE2]/85'
                                    : 'text-[#6B4E3D]'
                                }`}
                              >
                                {opt.sublabel}
                              </span>
                            </span>
                            {active && (
                              <Check className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 6. Shoes */}
                  <div className="space-y-1.5">
                    <p className="font-display text-xs font-bold tracking-[0.06em] text-[#3B2B22]">
                      06. SHOES
                    </p>
                    <div
                      className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                      role="radiogroup"
                      aria-label="鞋款選擇"
                    >
                      {SHOE_OPTIONS.map((opt) => {
                        const active = draft.shoes === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => updateField('shoes', opt.id)}
                            className={`min-h-[40px] px-2.5 py-1.5 border-2 text-center transition-all duration-150 cursor-pointer active:translate-y-[1px] ${
                              active
                                ? 'bg-[#D97838] text-[#FBF7EE] border-[#3B2B22] shadow-[0_2px_0_0_#3B2B22]'
                                : 'bg-[#FBF7EE] text-[#3B2B22] border-[#A8896C] hover:border-[#3B2B22] hover:bg-[#E6D6BE]'
                            }`}
                          >
                            <span className="text-xs font-medium whitespace-nowrap">
                              {opt.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Row 4: 7. Accessories (Multi-select toggles) */}
                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-display text-xs font-bold tracking-[0.06em] text-[#3B2B22]">
                      07. ACCESSORIES
                    </p>
                    <span className="text-xs text-[#6B4E3D]">
                      可複選搭配（已選 {draft.accessories.length} 項）
                    </span>
                  </div>
                  <div
                    className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                    role="group"
                    aria-label="隨身配件多選"
                  >
                    {ACCESSORY_OPTIONS.map((opt) => {
                      const active = draft.accessories.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleAccessory(opt.id)}
                          className={`flex min-h-[42px] items-center justify-between gap-1.5 px-2.5 py-1.5 border-2 text-left transition-all duration-150 cursor-pointer active:translate-y-[1px] ${
                            active
                              ? 'bg-[#E6D6BE] text-[#3B2B22] border-[#3B2B22] shadow-[inset_0_0_0_2px_#556B4E,0_2px_0_0_#3B2B22]'
                              : 'bg-[#FBF7EE] text-[#6B4E3D] border-[#A8896C] hover:border-[#3B2B22] hover:text-[#3B2B22]'
                          }`}
                        >
                          <span className="text-xs font-medium whitespace-nowrap truncate">
                            {opt.label}
                          </span>
                          <span
                            className={`font-mono text-[10px] font-bold shrink-0 ${
                              active ? 'text-[#556B4E]' : 'text-[#A8896C]'
                            }`}
                          >
                            {active ? 'ON' : 'OFF'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Bottom Action Row */}
              <div className="mt-5 pt-4 border-t-2 border-[#3B2B22]/20 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    retroAudio.playCancel();
                    onBackToModeSelect();
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-2 text-xs sm:text-sm font-medium text-[#3B2B22] transition-all duration-150 hover:bg-[#D5C0A2] active:translate-y-[1px] whitespace-nowrap cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>返回</span>
                </button>

                <button
                  type="button"
                  onClick={handleConfirm}
                  className="inline-flex min-h-[46px] items-center gap-2.5 border-2 border-[#3B2B22] bg-[#D97838] px-6 py-2 font-display text-xs sm:text-sm font-bold tracking-[0.07em] text-[#FBF7EE] shadow-[0_3px_0_0_#3B2B22] transition-all duration-150 hover:bg-[#E88F4F] active:translate-y-[2px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B2B22] whitespace-nowrap cursor-pointer"
                >
                  <Check className="h-4 w-4 stroke-[2.5]" />
                  <span>CONFIRM CHARACTER</span>
                </button>
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 flex items-center justify-between gap-4 px-5 py-3.5 sm:px-10 text-xs text-[#F5EFE2]/80 retro-subtitle-shadow">
        <p className="font-mono tracking-[0.12em] tabular-nums">
          © 1996 A DAY IN PARALLEL
        </p>
        <p className="hidden sm:block font-mono tracking-[0.08em] text-[#F5EFE2]/75">
          ESC BACK TO MODES
        </p>
      </footer>
    </div>
  );
}

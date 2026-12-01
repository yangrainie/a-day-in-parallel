import { ArrowLeft, Menu } from 'lucide-react';
import { CharacterProfile } from '../types/game';
import { formatGameTime } from '../data/townLocations';
import { retroAudio } from '../utils/retroAudio';
import { CharacterSprite } from './CharacterSprite';

interface TownHudBarProps {
  character: CharacterProfile;
  locationLabelEn: string;
  locationLabelZh: string;
  gameTimeMinutes: number;
  onOpenMenu: () => void;
  onBackToMap?: () => void;
}

export function TownHudBar({
  character,
  locationLabelEn,
  locationLabelZh,
  gameTimeMinutes,
  onOpenMenu,
  onBackToMap,
}: TownHudBarProps) {
  const formattedTime = formatGameTime(gameTimeMinutes);

  return (
    <header className="relative z-20 flex items-center justify-between gap-4 px-4 py-3 sm:px-8 border-b-2 border-[#3B2B22] bg-[#F5EFE2]/95 text-[#3B2B22] shadow-[0_3px_0_0_rgba(43,32,26,0.45)]">
      {/* Left Zone: Player 16-bit Avatar & Name */}
      <div className="flex items-center gap-3 min-w-0 shrink-0">
        <div className="h-10 w-10 sm:h-11 sm:w-11 shrink-0 overflow-hidden border-2 border-[#3B2B22] bg-[#E6D6BE] flex items-center justify-center shadow-[0_2px_0_0_rgba(59,43,34,0.35)]">
          <CharacterSprite
            profile={character}
            framing="portrait"
            className="h-10 w-10 sm:h-11 sm:w-11"
          />
        </div>
        <div className="min-w-0 leading-tight">
          <p className="text-xs sm:text-sm font-bold text-[#3B2B22] truncate max-w-[120px] sm:max-w-[180px]">
            {character.name}
          </p>
          <p className="font-mono text-[11px] text-[#556B4E] whitespace-nowrap">
            1996 TRAVELER
          </p>
        </div>
      </div>

      {/* Center Zone: Unboxed Current Location & Game Time (Zero-Pill, Tabular Numerals) */}
      <div className="flex items-center gap-2.5 sm:gap-4 text-xs sm:text-sm min-w-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="hidden md:inline text-xs text-[#6B4E3D] whitespace-nowrap">
            目前位置
          </span>
          <span className="font-display text-xs sm:text-[13px] font-bold tracking-[0.04em] text-[#3B2B22] truncate">
            {locationLabelEn}
          </span>
          <span className="hidden lg:inline text-xs font-medium text-[#556B4E] whitespace-nowrap">
            {locationLabelZh}
          </span>
        </div>

        <span className="text-[#A8896C]" aria-hidden="true">
          ·
        </span>

        <div
          className="flex items-center gap-1.5 font-mono text-xs sm:text-sm font-medium text-[#B55B24] tabular-nums whitespace-nowrap shrink-0"
          aria-label={`遊戲時間 ${formattedTime}`}
        >
          <span className="hidden sm:inline text-[11px] text-[#6B4E3D]">
            TIME
          </span>
          <span className="font-bold tracking-wider text-[#3B2B22]">
            {formattedTime}
          </span>
        </div>
      </div>

      {/* Right Zone: Back to Map (in scene) + MENU */}
      <div className="flex items-center gap-2 shrink-0">
        {onBackToMap && (
          <button
            type="button"
            onClick={() => {
              retroAudio.playCancel();
              onBackToMap();
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 border-2 border-[#3B2B22] bg-[#E6D6BE] px-3 py-1.5 text-xs font-medium text-[#3B2B22] shadow-[0_2px_0_0_#3B2B22] transition-all duration-150 hover:bg-[#556B4E] hover:text-[#FBF7EE] active:translate-y-[1px] whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline font-display text-[11px] tracking-wider">
              TOWN MAP
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            retroAudio.playConfirm();
            onOpenMenu();
          }}
          className="inline-flex min-h-[38px] items-center gap-1.5 border-2 border-[#3B2B22] bg-[#D97838] px-3.5 py-1.5 font-display text-[11px] sm:text-xs font-bold tracking-[0.08em] text-[#FBF7EE] shadow-[0_2px_0_0_#3B2B22] transition-all duration-150 hover:bg-[#E88F4F] active:translate-y-[1px] whitespace-nowrap cursor-pointer"
        >
          <Menu className="h-3.5 w-3.5 stroke-[2.5]" />
          <span>MENU</span>
        </button>
      </div>
    </header>
  );
}

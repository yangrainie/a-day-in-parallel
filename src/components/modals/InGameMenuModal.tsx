import {
  Compass,
  Home,
  PencilLine,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import {
  GENDER_OPTIONS,
  getOptionLabel,
  OUTFIT_OPTIONS,
} from '../../data/characterOptions';
import { GAME_MODES } from '../../data/prologueScenes';
import { formatGameTime } from '../../data/townLocations';
import { CharacterProfile, GameModeId } from '../../types/game';
import { retroAudio } from '../../utils/retroAudio';
import { CharacterSprite } from '../CharacterSprite';
import { RetroModal } from '../RetroModal';

interface InGameMenuModalProps {
  character: CharacterProfile;
  selectedMode: GameModeId;
  locationLabel: string;
  gameTimeMinutes: number;
  onClose: () => void;
  onOpenSettings: () => void;
  onEditCharacter: () => void;
  onGoToModeSelect: () => void;
  onGoToHome: () => void;
}

export function InGameMenuModal({
  character,
  selectedMode,
  locationLabel,
  gameTimeMinutes,
  onClose,
  onOpenSettings,
  onEditCharacter,
  onGoToModeSelect,
  onGoToHome,
}: InGameMenuModalProps) {
  const modeMeta =
    GAME_MODES.find((m) => m.id === selectedMode) ?? GAME_MODES[0];

  return (
    <RetroModal
      titleEn="GAME MENU"
      titleZh="小鎮探索選單"
      onClose={onClose}
      maxWidthClass="max-w-[500px]"
    >
      <div className="space-y-5">
        {/* Current Traveler Summary Strip */}
        <div className="flex items-center gap-4 border-2 border-[#3B2B22] bg-[#E6D6BE]/70 p-3.5">
          <div className="h-16 w-16 shrink-0 overflow-hidden border-2 border-[#3B2B22] bg-[#F5EFE2] flex items-center justify-center">
            <CharacterSprite
              profile={character}
              framing="portrait"
              className="h-16 w-16"
            />
          </div>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-baseline gap-x-2.5">
              <p className="text-base font-bold text-[#3B2B22] truncate">
                {character.name}
              </p>
              <span className="font-mono text-xs text-[#556B4E]">
                {getOptionLabel(GENDER_OPTIONS, character.genderPresentation)}
              </span>
            </div>
            <p className="text-xs text-[#6B4E3D] truncate">
              {getOptionLabel(OUTFIT_OPTIONS, character.outfit)} ·{' '}
              {modeMeta.titleZh}
            </p>
            <p className="font-mono text-xs text-[#3B2B22] tabular-nums">
              {formatGameTime(gameTimeMinutes)} · {locationLabel}
            </p>
          </div>
        </div>

        {/* Menu Actions */}
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => {
              retroAudio.playConfirm();
              onClose();
            }}
            className="flex min-h-[46px] w-full items-center justify-between gap-3 border-2 border-[#3B2B22] bg-[#D97838] px-4 py-2 text-left text-[#FBF7EE] shadow-[0_3px_0_0_#3B2B22] transition-all duration-150 hover:bg-[#E88F4F] active:translate-y-[2px] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 font-display text-xs sm:text-sm font-bold tracking-[0.06em]">
              <Play className="h-4 w-4" />
              RESUME
            </span>
            <span className="text-xs text-[#FBF7EE]/90">繼續探索</span>
          </button>

          <button
            type="button"
            onClick={() => {
              retroAudio.playConfirm();
              onEditCharacter();
            }}
            className="flex min-h-[44px] w-full items-center justify-between gap-3 border-2 border-[#3B2B22] bg-[#FBF7EE] px-4 py-2 text-left text-[#3B2B22] transition-all duration-150 hover:bg-[#E6D6BE] active:translate-y-[1px] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 font-display text-xs font-bold tracking-[0.06em]">
              <PencilLine className="h-4 w-4 text-[#556B4E]" />
              EDIT CHARACTER
            </span>
            <span className="text-xs text-[#6B4E3D]">修改角色外觀</span>
          </button>

          <button
            type="button"
            onClick={() => {
              retroAudio.playConfirm();
              onOpenSettings();
            }}
            className="flex min-h-[44px] w-full items-center justify-between gap-3 border-2 border-[#3B2B22] bg-[#FBF7EE] px-4 py-2 text-left text-[#3B2B22] transition-all duration-150 hover:bg-[#E6D6BE] active:translate-y-[1px] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 font-display text-xs font-bold tracking-[0.06em]">
              <SlidersHorizontal className="h-4 w-4 text-[#556B4E]" />
              SETTINGS
            </span>
            <span className="text-xs text-[#6B4E3D]">音效與顯示設定</span>
          </button>

          <button
            type="button"
            onClick={() => {
              retroAudio.playCancel();
              onGoToModeSelect();
            }}
            className="flex min-h-[44px] w-full items-center justify-between gap-3 border-2 border-[#3B2B22] bg-[#FBF7EE] px-4 py-2 text-left text-[#3B2B22] transition-all duration-150 hover:bg-[#E6D6BE] active:translate-y-[1px] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 font-display text-xs font-bold tracking-[0.06em]">
              <Compass className="h-4 w-4 text-[#6B4E3D]" />
              SELECT MODE
            </span>
            <span className="text-xs text-[#6B4E3D]">切換遊戲模式</span>
          </button>

          <button
            type="button"
            onClick={() => {
              retroAudio.playCancel();
              onGoToHome();
            }}
            className="flex min-h-[44px] w-full items-center justify-between gap-3 border-2 border-[#A8896C] bg-[#E6D6BE]/55 px-4 py-2 text-left text-[#6B4E3D] transition-all duration-150 hover:border-[#3B2B22] hover:text-[#3B2B22] active:translate-y-[1px] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 font-display text-xs font-bold tracking-[0.06em]">
              <Home className="h-4 w-4" />
              TITLE SCREEN
            </span>
            <span className="text-xs">返回遊戲首頁</span>
          </button>
        </div>
      </div>
    </RetroModal>
  );
}

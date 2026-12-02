import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, MessageSquare, Search } from 'lucide-react';
import {
  LARGE_TREE_OBSERVATIONS,
  LargeTreeObservation,
  PARK_BULLETIN_NOTICES,
  PARK_HOTSPOTS,
  PARK_SCENE_IMAGE_SRC,
  ParkNoticeItem,
  ParkObjectId,
  SwingPaceOption,
} from '../data/parkData';
import { formatGameTime } from '../data/townLocations';
import { END_GAME_TIME_MINUTES } from '../hooks/useGlobalGameTime';
import {
  CharacterProfile,
  ExplorationActionType,
  GameSettings,
  NpcEmotion,
  StationMasterStoryState,
} from '../types/game';
import { retroAudio } from '../utils/retroAudio';
import { CharacterSprite } from './CharacterSprite';
import { ParkResidentSprite } from './ParkResidentSprite';
import { TownHudBar } from './TownHudBar';
import { ParkResidentChatModal } from './modals/ParkResidentChatModal';
import { ParkObjectModal } from './park/ParkObjectModals';
import {
  ParkBulletinBoardSvg,
  ParkPondRipplesSvg,
  ParkSwingSetSvg,
} from './park/ParkScenePropsSvg';

interface ParkSceneScreenProps {
  character: CharacterProfile;
  gameTimeMinutes: number;
  isJourneyEnded: boolean;
  settings: GameSettings;
  storyState: StationMasterStoryState;
  hasDiaryEntry: boolean;
  onUpdateStoryState: (next: StationMasterStoryState) => void;
  onUnlockHiddenStory: () => boolean;
  onRecordObjectInteraction: (params: {
    targetId: string;
    targetName: string;
    action: string;
    actionType: Extract<
      ExplorationActionType,
      'inspect_object' | 'read_notice' | 'rest' | 'purchase'
    >;
    details: string;
    dedupePerVisit?: boolean;
  }) => void;
  onRecordNpcChatStart: () => void;
  onRecordNpcDialogue: (entry: {
    playerMessage: string;
    npcReply: string;
    emotion: NpcEmotion;
  }) => void;
  onOpenDiary: () => void;
  onAdvanceTime: (deltaMinutes: number) => void;
  onBackToMap: () => void;
  onOpenMenu: () => void;
}

export function ParkSceneScreen({
  character,
  gameTimeMinutes,
  isJourneyEnded,
  settings,
  storyState,
  hasDiaryEntry,
  onUpdateStoryState,
  onUnlockHiddenStory,
  onRecordObjectInteraction,
  onRecordNpcChatStart,
  onRecordNpcDialogue,
  onOpenDiary,
  onAdvanceTime,
  onBackToMap,
  onOpenMenu,
}: ParkSceneScreenProps) {
  const [hoveredObjectId, setHoveredObjectId] = useState<ParkObjectId | null>(
    null
  );
  const [isNpcHovered, setIsNpcHovered] = useState(false);
  const [activeObjectId, setActiveObjectId] = useState<ParkObjectId | null>(
    null
  );
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [benchRestCount, setBenchRestCount] = useState(0);
  const [pondRestCount, setPondRestCount] = useState(0);
  const [lastActivityNote, setLastActivityNote] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const hoveredHotspot =
    PARK_HOTSPOTS.find((h) => h.id === hoveredObjectId) ?? null;

  const handleOpenObject = useCallback(
    (id: ParkObjectId) => {
      retroAudio.playConfirm();
      setIsChatOpen(false);
      setActiveObjectId(id);

      // Direct observation/reading interactions record immediately (deduplicated per visit).
      // Sitting on Park Bench, lingering at Pond, and riding Swing record ONLY when executed!
      if (id === 'pond') {
        onRecordObjectInteraction({
          targetId: 'park-pond-inspect',
          targetName: '池塘',
          action: '觀察公園池塘',
          actionType: 'inspect_object',
          details: `在池塘邊觀察 ${formatGameTime(gameTimeMinutes)} 的水面與池中魚群。`,
          dedupePerVisit: true,
        });
      } else if (id === 'bulletinBoard') {
        const firstNotice = PARK_BULLETIN_NOTICES[0];
        onRecordObjectInteraction({
          targetId: `park-notice-${firstNotice.id}`,
          targetName: '公告欄',
          action: '查看小鎮公園公告',
          actionType: 'read_notice',
          details: `在公園公告欄閱讀「${firstNotice.title}」（${firstNotice.issuer}）。`,
          dedupePerVisit: true,
        });
      } else if (id === 'largeTree') {
        const firstTree = LARGE_TREE_OBSERVATIONS[0];
        onRecordObjectInteraction({
          targetId: `park-tree-${firstTree.id}`,
          targetName: '大樹',
          action: '觀察公園大樹',
          actionType: 'inspect_object',
          details: `在公園大樹下觀察「${firstTree.title}」。`,
          dedupePerVisit: true,
        });
      }
    },
    [gameTimeMinutes, onRecordObjectInteraction]
  );

  const handleOpenNpcChat = useCallback(() => {
    retroAudio.playConfirm();
    setActiveObjectId(null);
    setIsChatOpen(true);
    onRecordNpcChatStart();
  }, [onRecordNpcChatStart]);

  // Keyboard shortcuts: 1-5 park objects, 6 Park Resident chat, Esc back to map when no modal open
  useEffect(() => {
    if (activeObjectId !== null || isChatOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        retroAudio.playCancel();
        onBackToMap();
        return;
      }
      if (event.key === '6') {
        handleOpenNpcChat();
        return;
      }
      const num = Number(event.key);
      if (num >= 1 && num <= PARK_HOTSPOTS.length) {
        const target = PARK_HOTSPOTS[num - 1];
        if (target) {
          handleOpenObject(target.id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeObjectId,
    isChatOpen,
    onBackToMap,
    handleOpenNpcChat,
    handleOpenObject,
  ]);

  const handleHoverEnter = (id: ParkObjectId) => {
    if (hoveredObjectId !== id) {
      retroAudio.playHover();
      setHoveredObjectId(id);
      setIsNpcHovered(false);
    }
  };

  const handleNpcHoverEnter = () => {
    if (!isNpcHovered) {
      retroAudio.playHover();
      setIsNpcHovered(true);
      setHoveredObjectId(null);
    }
  };

  const handleCloseObject = () => {
    retroAudio.playCancel();
    setActiveObjectId(null);
  };

  const isTimeLocked = isJourneyEnded || gameTimeMinutes >= END_GAME_TIME_MINUTES;

  const handleRestOnBench = (_reflection: string) => {
    if (isTimeLocked) {
      setLastActivityNote('今日探索已結束，無法再進行會推進時間的互動。');
      return;
    }
    const nextMinutes = Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 15);
    const nextTime = formatGameTime(nextMinutes);
    onRecordObjectInteraction({
      targetId: 'park-bench-rest',
      targetName: '公園長椅',
      action: '在公園長椅休息 15 分鐘',
      actionType: 'rest',
      details: `在公園長椅坐下休息 15 分鐘（至 ${nextTime}），觀察周邊經過的人。`,
    });
    onAdvanceTime(15);
    setBenchRestCount((c) => c + 1);
    setLastActivityNote(
      `${character.name} 在公園長椅休息了 15 分鐘（現在時間 ${nextTime}）。`
    );
  };

  const handleLingerByPond = (_reflection: string) => {
    if (isTimeLocked) {
      setLastActivityNote('今日探索已結束，無法再進行會推進時間的互動。');
      return;
    }
    const nextMinutes = Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 10);
    const nextTime = formatGameTime(nextMinutes);
    onRecordObjectInteraction({
      targetId: 'park-pond-rest',
      targetName: '池塘',
      action: '在池塘邊停留 10 分鐘',
      actionType: 'rest',
      details: `在公園池塘邊停留 10 分鐘（至 ${nextTime}），觀察水面與池中魚群。`,
    });
    onAdvanceTime(10);
    setPondRestCount((c) => c + 1);
    setLastActivityNote(
      `${character.name} 在池塘邊靜靜看魚度過了 10 分鐘（現在時間 ${nextTime}）。`
    );
  };

  const handleReadNotice = (notice: ParkNoticeItem) => {
    onRecordObjectInteraction({
      targetId: `park-notice-${notice.id}`,
      targetName: '公告欄',
      action: '查看小鎮公園公告',
      actionType: 'read_notice',
      details: `在公園公告欄閱讀「${notice.title}」（${notice.issuer}）。`,
      dedupePerVisit: true,
    });
  };

  const handleInspectTreeDetail = (detail: LargeTreeObservation) => {
    onRecordObjectInteraction({
      targetId: `park-tree-${detail.id}`,
      targetName: '大樹',
      action: '觀察公園大樹',
      actionType: 'inspect_object',
      details: `觀察公園大樹的「${detail.label}」——${detail.title}。`,
      dedupePerVisit: true,
    });
  };

  const handleRideSwing = (option: SwingPaceOption) => {
    if (isTimeLocked) {
      setLastActivityNote('今日探索已結束，無法再進行會推進時間的互動。');
      return;
    }
    const nextMinutes = Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 10);
    const nextTime = formatGameTime(nextMinutes);
    onRecordObjectInteraction({
      targetId: `park-swing-${option.id}`,
      targetName: '鞦韆',
      action: '使用公園鞦韆 10 分鐘',
      actionType: 'rest',
      details: `坐在公園鞦韆選擇「${option.label}」，消耗 10 分鐘至 ${nextTime}。`,
    });
    onAdvanceTime(10);
    setLastActivityNote(
      `${character.name} 在鞦韆上悠閒吹風 10 分鐘（現在時間 ${nextTime}）。`
    );
  };

  return (
    <div className="animate-screen-fade relative min-h-[100dvh] w-full overflow-x-hidden flex flex-col justify-between bg-[#2B201A] text-[#F5EFE2]">
      {/* Top Shared HUD Bar */}
      <TownHudBar
        character={character}
        locationLabelEn="Park"
        locationLabelZh="小鎮公園"
        gameTimeMinutes={gameTimeMinutes}
        onOpenMenu={onOpenMenu}
        onBackToMap={onBackToMap}
      />

      {/* Main 16:9 Interactive Park Stage */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-3 py-3 sm:px-6 sm:py-4">
        <div
          className="relative aspect-video overflow-hidden border-2 border-[#3B2B22] bg-[#3B2B22] shadow-[0_0_0_2px_#A8896C,0_10px_0_0_rgba(24,16,12,0.6),0_24px_48px_rgba(0,0,0,0.5)]"
          style={{
            width: 'min(100%, 1280px, calc((100dvh - 148px) * 16 / 9))',
          }}
        >
          {/* Existing 1996 16-bit Town Park Scene Art */}
          {!imgError ? (
            <img
              src={PARK_SCENE_IMAGE_SRC}
              alt="1996 年日本小鎮公園 16-bit 場景，包含樹蔭長椅、中央池塘與噴水池、公告欄、高大老樹與懷舊鞦韆"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-fill select-none"
              draggable={false}
            />
          ) : (
            <svg
              viewBox="0 0 1280 720"
              shapeRendering="crispEdges"
              className="pixel-art h-full w-full"
            >
              <rect width="1280" height="720" fill="#A9CCD8" />
              <rect x="0" y="400" width="1280" height="320" fill="#D5C0A2" />
              <rect x="0" y="0" width="320" height="460" fill="#556B4E" />
              <rect x="920" y="0" width="360" height="460" fill="#556B4E" />
            </svg>
          )}

          {/* Seamless 16-bit Scene Prop Overlays: Bulletin Board, Swing Set, Pond Fish Sparkles */}
          <div
            style={{
              left: '14.4%',
              top: '46.8%',
              width: '12.2%',
              height: '23.2%',
            }}
            className={`pointer-events-none absolute z-[4] transition-transform duration-150 ${
              hoveredObjectId === 'bulletinBoard'
                ? 'scale-[1.04] brightness-110'
                : ''
            }`}
            aria-hidden="true"
          >
            <ParkBulletinBoardSvg />
          </div>

          <div
            style={{
              left: '56.8%',
              top: '39.0%',
              width: '14.6%',
              height: '22.8%',
            }}
            className={`pointer-events-none absolute z-[4] transition-transform duration-150 ${
              hoveredObjectId === 'swing' ? 'scale-[1.04] brightness-110' : ''
            }`}
            aria-hidden="true"
          >
            <ParkSwingSetSvg gentleSway={!settings.reducedMotion} />
          </div>

          <div
            style={{
              left: '33.0%',
              top: '61.2%',
              width: '16.8%',
              height: '5.5%',
            }}
            className={`pointer-events-none absolute z-[4] ${
              !settings.reducedMotion ? 'animate-character-idle' : ''
            }`}
            aria-hidden="true"
          >
            <ParkPondRipplesSvg />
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
            className="pointer-events-none absolute left-[1.8%] bottom-[3.0%] z-15 flex flex-col items-center"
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
                className="h-[138px] w-[92px] sm:h-[196px] sm:w-[130px] lg:h-[234px] lg:w-[156px]"
              />
            </div>
            <div className="-mt-1 border-2 border-[#3B2B22] bg-[#F5EFE2]/95 px-2.5 py-0.5 shadow-[0_3px_0_0_rgba(59,43,34,0.75)]">
              <p className="text-[11px] sm:text-xs font-bold tracking-wider text-[#3B2B22] max-w-[140px] truncate">
                {character.name}
              </p>
            </div>
          </div>

          {/* ==================== CLICKABLE NPC: PARK RESIDENT (CENTRAL WALKWAY, CLEAR OF SWING & ALL 5 OBJECTS) ==================== */}
          <button
            type="button"
            aria-label="與午後散步的居民（Park Resident）自由對話"
            onMouseEnter={handleNpcHoverEnter}
            onMouseLeave={() => setIsNpcHovered(false)}
            onFocus={handleNpcHoverEnter}
            onBlur={() => setIsNpcHovered(false)}
            onClick={handleOpenNpcChat}
            className="group absolute left-[43.0%] bottom-[5.8%] z-25 flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FBF7EE]"
          >
            {/* Hover Tooltip Nameplate */}
            <div
              className={`pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap transition-all duration-150 ${
                isNpcHovered
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-1'
              }`}
            >
              <div className="border-2 border-[#3B2B22] bg-[#F5EFE2] px-3 py-1.5 text-center shadow-[0_3px_0_0_#3B2B22,0_8px_18px_rgba(43,32,26,0.45)]">
                <p className="text-xs font-bold text-[#3B2B22]">
                  午後散步的居民
                  <span className="ml-1.5 font-display text-[10px] text-[#6B4E3D]">
                    Park Resident
                  </span>
                </p>
                <p className="font-mono text-[10px] font-medium text-[#556B4E]">
                  點擊自由對話（不消耗時間）
                </p>
              </div>
            </div>

            {/* Subtle 16-bit Chat Indicator */}
            <div
              className={`mb-1 flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center border-2 border-[#3B2B22] transition-all duration-150 shadow-[0_2px_0_0_rgba(59,43,34,0.7)] ${
                isNpcHovered
                  ? 'bg-[#D97838] text-[#FBF7EE] -translate-y-1'
                  : 'bg-[#F5EFE2]/95 text-[#556B4E]'
              } ${!settings.reducedMotion && !isNpcHovered ? 'animate-character-idle' : ''}`}
            >
              <MessageSquare className="h-3 w-3 stroke-[2.5]" />
            </div>

            {/* Park Resident Standing 16-bit Pixel Sprite */}
            <div
              className={`transition-transform duration-150 ${
                isNpcHovered
                  ? '-translate-y-1 drop-shadow-[0_8px_0_rgba(43,32,26,0.5)]'
                  : 'drop-shadow-[0_6px_0_rgba(43,32,26,0.42)]'
              } ${!settings.reducedMotion ? 'animate-character-idle' : ''}`}
            >
              <ParkResidentSprite
                emotion={isNpcHovered ? 'Happy' : 'Calm'}
                framing="full"
                className="h-[118px] w-[78px] sm:h-[160px] sm:w-[106px] lg:h-[192px] lg:w-[128px]"
              />
            </div>

            {/* NPC Nameplate */}
            <div
              className={`-mt-1 border-2 border-[#3B2B22] px-2 py-0.5 shadow-[0_3px_0_0_rgba(59,43,34,0.75)] transition-colors ${
                isNpcHovered
                  ? 'bg-[#556B4E] text-[#FBF7EE]'
                  : 'bg-[#F5EFE2]/95 text-[#3B2B22]'
              }`}
            >
              <p className="text-[10px] sm:text-[11px] font-bold tracking-wider whitespace-nowrap">
                午後散步的居民
              </p>
            </div>
          </button>

          {/* ==================== 5 CLICKABLE INTERACTIVE PARK OBJECTS ==================== */}
          {PARK_HOTSPOTS.map((spot) => {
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
                    點擊互動 {spot.nameZh}（{spot.timeCostNote}）
                  </span>
                </button>

                {/* Hover Indicator Pin & 16-bit Nameplate Tooltip */}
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
                        {spot.timeCostNote}
                      </p>
                    </div>
                  </div>

                  {/* Subtle 16-bit Interactive Magnifier Pin */}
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
            {isNpcHovered ? (
              <>
                <span className="font-bold text-[#E88F4F] mr-2">
                  午後散步的居民
                </span>
                <span>
                  每天下午來公園散步的溫和居民，喜歡細看小鎮光影，點擊可自由聊天（不消耗時間）
                </span>
              </>
            ) : hoveredHotspot ? (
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
                點擊公園物件靜靜探索，或點擊「午後散步的居民」開啟自由對話。
              </span>
            )}
          </p>

          {/* Accessible Quick-Interact Buttons + Prominent Back to Town Map */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0 shrink-0">
            {PARK_HOTSPOTS.map((spot, idx) => {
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
              onMouseEnter={handleNpcHoverEnter}
              onMouseLeave={() => setIsNpcHovered(false)}
              onClick={handleOpenNpcChat}
              className={`px-2.5 py-1.5 text-[11px] font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isNpcHovered
                  ? 'border-[#FBF7EE] bg-[#556B4E] text-[#FBF7EE]'
                  : 'border-[#556B4E] bg-[#364431] text-[#F5EFE2] hover:border-[#FBF7EE] hover:bg-[#556B4E]'
              }`}
            >
              <span className="font-mono opacity-80 mr-1">6.</span>
              <span>午後散步的居民</span>
            </button>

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

      {/* Active 16-bit Park Object Interaction Modal */}
      {activeObjectId && (
        <ParkObjectModal
          activeObject={activeObjectId}
          characterName={character.name}
          gameTimeMinutes={gameTimeMinutes}
          isJourneyEnded={isJourneyEnded}
          benchRestCount={benchRestCount}
          pondRestCount={pondRestCount}
          onRestOnBench={handleRestOnBench}
          onLingerByPond={handleLingerByPond}
          onReadNotice={handleReadNotice}
          onInspectTreeDetail={handleInspectTreeDetail}
          onRideSwing={handleRideSwing}
          onClose={handleCloseObject}
        />
      )}

      {/* Park Resident AI Free-Form Chat Modal (Zero time consumption) */}
      {isChatOpen && (
        <ParkResidentChatModal
          playerName={character.name}
          gameTime={formatGameTime(gameTimeMinutes)}
          storyState={storyState}
          hasDiaryEntry={hasDiaryEntry}
          onUpdateStoryState={onUpdateStoryState}
          onRecordNpcDialogue={onRecordNpcDialogue}
          onUnlockHiddenStory={onUnlockHiddenStory}
          onOpenDiary={() => {
            setIsChatOpen(false);
            onOpenDiary();
          }}
          onClose={() => setIsChatOpen(false)}
        />
      )}
    </div>
  );
}

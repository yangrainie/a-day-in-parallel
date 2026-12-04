import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, MessageSquare, Search } from 'lucide-react';
import {
  CAFE_BOOKSHELF_ITEMS,
  CAFE_HOTSPOTS,
  CAFE_SCENE_IMAGE_SRC,
  CAFE_VINYL_TRACKS,
  CafeBookItem,
  CafeCounterDrink,
  CafeMenuItem,
  CafeObjectId,
  CafeVinylTrack,
} from '../data/cafeData';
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
import { CafeOwnerSprite } from './CafeOwnerSprite';
import { TownHudBar } from './TownHudBar';
import { CafeOwnerChatModal } from './modals/CafeOwnerChatModal';
import { CafeObjectModal } from './cafe/CafeObjectModals';
import {
  CafeBookshelfSvg,
  CafeMenuBoardSvg,
  CafeRecordPlayerSvg,
} from './cafe/CafeScenePropsSvg';

interface CafeSceneScreenProps {
  character: CharacterProfile;
  gameTimeMinutes: number;
  isJourneyEnded: boolean;
  settings: GameSettings;
  storyState: StationMasterStoryState;
  onUpdateStoryState: (next: StationMasterStoryState) => void;
  onUnlockHiddenStory: () => void;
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
  onAdvanceTime: (deltaMinutes: number) => void;
  onBackToMap: () => void;
  onOpenMenu: () => void;
}

export function CafeSceneScreen({
  character,
  gameTimeMinutes,
  isJourneyEnded,
  settings,
  storyState,
  onUpdateStoryState,
  onUnlockHiddenStory,
  onRecordObjectInteraction,
  onRecordNpcChatStart,
  onRecordNpcDialogue,
  onAdvanceTime,
  onBackToMap,
  onOpenMenu,
}: CafeSceneScreenProps) {
  const [hoveredObjectId, setHoveredObjectId] = useState<CafeObjectId | null>(
    null
  );
  const [isNpcHovered, setIsNpcHovered] = useState(false);
  const [activeObjectId, setActiveObjectId] = useState<CafeObjectId | null>(
    null
  );
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [windowSitCount, setWindowSitCount] = useState(0);
  const [activeVinylId, setActiveVinylId] = useState<string>(
    CAFE_VINYL_TRACKS[0].id
  );
  const [orderedMenuItemIds, setOrderedMenuItemIds] = useState<string[]>([]);
  const [orderedDrinkIds, setOrderedDrinkIds] = useState<string[]>([]);
  const [lastActivityNote, setLastActivityNote] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const hoveredHotspot =
    CAFE_HOTSPOTS.find((h) => h.id === hoveredObjectId) ?? null;
  const activeVinyl =
    CAFE_VINYL_TRACKS.find((t) => t.id === activeVinylId) ??
    CAFE_VINYL_TRACKS[0];

  const handleOpenObject = useCallback(
    (id: CafeObjectId) => {
      retroAudio.playConfirm();
      setIsChatOpen(false);
      setActiveObjectId(id);

      // Record immediately ONLY for direct observation/reading interactions.
      // Window seat sitting, vinyl full-track listening, and ordering drinks are recorded
      // ONLY when the player actually executes those actions inside the modal.
      if (id === 'menuBoard') {
        onRecordObjectInteraction({
          targetId: 'cafe-menu-board',
          targetName: '黑板菜單',
          action: '查看黑板菜單',
          actionType: 'inspect_object',
          details: '查看黑板菜單上的今日推薦咖啡與甜點項目。',
          dedupePerVisit: true,
        });
      } else if (id === 'recordPlayer') {
        onRecordObjectInteraction({
          targetId: `cafe-vinyl-${activeVinyl.id}`,
          targetName: '唱片播放器',
          action: '查看唱片播放器',
          actionType: 'inspect_object',
          details: `查看唱片播放器，當時播放曲目為《${activeVinyl.title}》（${activeVinyl.genreLabel}）。`,
          dedupePerVisit: true,
        });
      } else if (id === 'bookshelf') {
        const firstBook = CAFE_BOOKSHELF_ITEMS[0];
        onRecordObjectInteraction({
          targetId: `cafe-book-${firstBook.id}`,
          targetName: '舊書架',
          action: '翻閱舊書與雜誌',
          actionType: 'read_notice',
          details: `在咖啡廳舊書架翻閱${firstBook.title}（${firstBook.issueLabel}）。`,
          dedupePerVisit: true,
        });
      } else if (id === 'counter') {
        onRecordObjectInteraction({
          targetId: 'cafe-counter-inspect',
          targetName: '咖啡廳櫃檯',
          action: '觀察咖啡廳櫃檯',
          actionType: 'inspect_object',
          details: '觀察咖啡廳櫃檯的玻璃虹吸壺、咖啡豆罐與店內擺設。',
          dedupePerVisit: true,
        });
      }
    },
    [activeVinyl, onRecordObjectInteraction]
  );

  const handleOpenNpcChat = useCallback(() => {
    retroAudio.playConfirm();
    setActiveObjectId(null);
    setIsChatOpen(true);
    onRecordNpcChatStart();
  }, [onRecordNpcChatStart]);

  // Keyboard shortcuts: 1-5 cafe objects, 6 Cafe Owner chat, Esc returns to map when no modal open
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
      if (num >= 1 && num <= CAFE_HOTSPOTS.length) {
        const target = CAFE_HOTSPOTS[num - 1];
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

  const handleHoverEnter = (id: CafeObjectId) => {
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

  const handleSitByWindow = (_reflection: string) => {
    if (isTimeLocked) {
      setLastActivityNote('今日探索已結束，無法再進行會推進時間的互動。');
      return;
    }
    const nextMinutes = Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 15);
    const nextTime = formatGameTime(nextMinutes);
    onRecordObjectInteraction({
      targetId: 'cafe-window-seat',
      targetName: '窗邊座位',
      action: '坐在窗邊休息 15 分鐘',
      actionType: 'rest',
      details: `坐在窗邊座位休息 15 分鐘（至 ${nextTime}），查看窗外小鎮街景。`,
    });
    onAdvanceTime(15);
    setWindowSitCount((c) => c + 1);
    setLastActivityNote(
      `${character.name} 在窗邊座位靜靜休息了 15 分鐘（現在時間 ${nextTime}）。`
    );
  };

  const handleSelectVinyl = (track: CafeVinylTrack) => {
    setActiveVinylId(track.id);
    onRecordObjectInteraction({
      targetId: `cafe-vinyl-${track.id}`,
      targetName: '唱片播放器',
      action: '更換店內黑膠唱片',
      actionType: 'inspect_object',
      details: `在唱片播放器切換播放《${track.title}》（${track.artist}・${track.genreLabel}）。`,
      dedupePerVisit: true,
    });
    setLastActivityNote(`店內唱盤正緩緩播放《${track.title}》。`);
  };

  const handleListenVinyl = (track: CafeVinylTrack) => {
    if (isTimeLocked) {
      setLastActivityNote('今日探索已結束，無法再進行會推進時間的互動。');
      return;
    }
    const nextMinutes = Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 10);
    const nextTime = formatGameTime(nextMinutes);
    onRecordObjectInteraction({
      targetId: `cafe-vinyl-listen-${track.id}`,
      targetName: '唱片播放器',
      action: '聆聽黑膠 10 分鐘',
      actionType: 'rest',
      details: `在唱片播放器聆聽黑膠《${track.title}》（${track.artist}），消耗 10 分鐘至 ${nextTime}。`,
    });
    onAdvanceTime(10);
    setLastActivityNote(
      `${character.name} 靜靜聽完《${track.title}》（消耗 10 分鐘，現在時間 ${nextTime}）。`
    );
  };

  const handleReadBook = (book: CafeBookItem) => {
    onRecordObjectInteraction({
      targetId: `cafe-book-${book.id}`,
      targetName: '舊書架',
      action: '翻閱舊書與雜誌',
      actionType: 'read_notice',
      details: `在咖啡廳舊書架翻閱${book.title}（${book.issueLabel}）。`,
      dedupePerVisit: true,
    });
  };

  const handleOrderMenuItem = (item: CafeMenuItem) => {
    if (isTimeLocked) {
      setLastActivityNote('今日探索已結束，無法再進行會推進時間的互動。');
      return;
    }
    const nextMinutes = Math.min(
      END_GAME_TIME_MINUTES,
      gameTimeMinutes + item.timeCostMinutes
    );
    const nextTime = formatGameTime(nextMinutes);
    const isDrink = item.category === 'coffee';
    onRecordObjectInteraction({
      targetId: `cafe-menu-${item.id}`,
      targetName: '黑板菜單',
      action: isDrink ? '點選黑板飲料' : '點選黑板餐點',
      actionType: 'purchase',
      details: `在咖啡廳黑板菜單點了「${item.name}」（¥${item.priceYen}・${item.tag}），消耗 ${item.timeCostMinutes} 分鐘至 ${nextTime}。`,
    });
    onAdvanceTime(item.timeCostMinutes);
    setOrderedMenuItemIds((prev) => [...prev, item.id]);
    setLastActivityNote(
      `${character.name} 在咖啡廳享用了「${item.name}」（消耗 ${item.timeCostMinutes} 分鐘，現在時間 ${nextTime}）。`
    );
  };

  const handleOrderDrink = (drink: CafeCounterDrink) => {
    if (isTimeLocked) {
      setLastActivityNote('今日探索已結束，無法再進行會推進時間的互動。');
      return;
    }
    const nextMinutes = Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 15);
    const nextTime = formatGameTime(nextMinutes);
    onRecordObjectInteraction({
      targetId: `cafe-drink-${drink.id}`,
      targetName: '咖啡廳櫃檯',
      action: '點一杯飲品',
      actionType: 'purchase',
      details: `在咖啡廳櫃檯點了一杯「${drink.name}」（¥${drink.priceYen}・${drink.tempLabel}），消耗 15 分鐘至 ${nextTime}。`,
    });
    onAdvanceTime(15);
    setOrderedDrinkIds((prev) => [...prev, drink.id]);
    setLastActivityNote(
      `${character.name} 在吧台享用了一杯「${drink.name}」（消耗 15 分鐘，現在時間 ${nextTime}）。`
    );
  };

  return (
    <div className="animate-screen-fade relative min-h-[100dvh] w-full overflow-x-hidden flex flex-col justify-between bg-[#2B201A] text-[#F5EFE2]">
      {/* Top Shared HUD Bar (Synced Player Avatar, Location, Live Time, Back to Map & MENU) */}
      <TownHudBar
        character={character}
        locationLabelEn="Café"
        locationLabelZh="復古咖啡廳"
        gameTimeMinutes={gameTimeMinutes}
        onOpenMenu={onOpenMenu}
        onBackToMap={onBackToMap}
      />

      {/* Main 16:9 Interactive Café Stage (Matching Train Station Layout & Scale) */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-3 py-3 sm:px-6 sm:py-4">
        <div
          className="relative aspect-video overflow-hidden border-2 border-[#3B2B22] bg-[#3B2B22] shadow-[0_0_0_2px_#A8896C,0_10px_0_0_rgba(24,16,12,0.6),0_24px_48px_rgba(0,0,0,0.5)]"
          style={{
            width: 'min(100%, 1280px, calc((100dvh - 148px) * 16 / 9))',
          }}
        >
          {/* Existing 1996 16-bit Café Interior Scene Art */}
          {!imgError ? (
            <img
              src={CAFE_SCENE_IMAGE_SRC}
              alt="1996 年日系復古咖啡廳內部 16-bit 場景，包含陽光窗邊座位、黑板菜單、老式唱片播放器、舊書架與虹吸咖啡吧台"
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
              <rect width="1280" height="720" fill="#E6D6BE" />
              <rect x="0" y="0" width="520" height="520" fill="#F5EFE2" />
              <rect x="640" y="220" width="640" height="500" fill="#6B4E3D" />
              <rect x="700" y="280" width="520" height="160" fill="#3B2B22" />
            </svg>
          )}

          {/* Seamless 16-bit Interactive Scene Prop Overlays (Menu Board, Record Player, Bookshelf) */}
          <div
            style={{
              left: '47.4%',
              top: '29.4%',
              width: '10.6%',
              height: '16.0%',
            }}
            className={`pointer-events-none absolute z-[4] transition-transform duration-150 ${
              hoveredObjectId === 'menuBoard' ? 'scale-[1.04] brightness-110' : ''
            }`}
            aria-hidden="true"
          >
            <CafeMenuBoardSvg />
          </div>

          <div
            style={{
              left: '55.0%',
              top: '47.2%',
              width: '10.2%',
              height: '12.2%',
            }}
            className={`pointer-events-none absolute z-[4] transition-transform duration-150 ${
              hoveredObjectId === 'recordPlayer'
                ? 'scale-[1.05] brightness-110'
                : ''
            }`}
            aria-hidden="true"
          >
            <CafeRecordPlayerSvg isSpinning={!settings.reducedMotion} />
          </div>

          <div
            style={{
              left: '42.4%',
              top: '58.6%',
              width: '11.4%',
              height: '23.8%',
            }}
            className={`pointer-events-none absolute z-[4] transition-transform duration-150 ${
              hoveredObjectId === 'bookshelf'
                ? 'scale-[1.04] brightness-110'
                : ''
            }`}
            aria-hidden="true"
          >
            <CafeBookshelfSvg />
          </div>

          {/* Subtle Warm Afternoon Light & Optional CRT Scanlines */}
          {!settings.reducedMotion && (
            <div
              className="animate-sunbeam pointer-events-none absolute inset-0 z-[5] mix-blend-soft-light"
              style={{
                background:
                  'linear-gradient(120deg, rgba(255,220,165,0.32) 0%, rgba(217,120,56,0.08) 46%, rgba(245,239,226,0) 76%)',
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
            className="pointer-events-none absolute left-[1.8%] bottom-[3.2%] z-15 flex flex-col items-center"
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
                className="h-[140px] w-[93px] sm:h-[200px] sm:w-[134px] lg:h-[240px] lg:w-[160px]"
              />
            </div>
            <div className="-mt-1 border-2 border-[#3B2B22] bg-[#F5EFE2]/95 px-2.5 py-0.5 shadow-[0_3px_0_0_rgba(59,43,34,0.75)]">
              <p className="text-[11px] sm:text-xs font-bold tracking-wider text-[#3B2B22] max-w-[140px] truncate">
                {character.name}
              </p>
            </div>
          </div>

          {/* ==================== CLICKABLE NPC: CAFE OWNER (LOWER-RIGHT BY TABLES, CLEAR OF ALL 5 OBJECTS) ==================== */}
          <button
            type="button"
            aria-label="與咖啡廳老闆（Cafe Owner）自由對話"
            onMouseEnter={handleNpcHoverEnter}
            onMouseLeave={() => setIsNpcHovered(false)}
            onFocus={handleNpcHoverEnter}
            onBlur={() => setIsNpcHovered(false)}
            onClick={handleOpenNpcChat}
            className="group absolute left-[70%] bottom-[4.2%] z-25 flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FBF7EE]"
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
                  咖啡廳老闆
                  <span className="ml-1.5 font-display text-[10px] text-[#6B4E3D]">
                    Cafe Owner
                  </span>
                </p>
                <p className="font-mono text-[10px] font-medium text-[#556B4E]">
                  點擊自由對話（每則訊息 +5 分鐘）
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

            {/* Cafe Owner Standing 16-bit Pixel Sprite */}
            <div
              className={`transition-transform duration-150 ${
                isNpcHovered
                  ? '-translate-y-1 drop-shadow-[0_8px_0_rgba(43,32,26,0.5)]'
                  : 'drop-shadow-[0_6px_0_rgba(43,32,26,0.42)]'
              } ${!settings.reducedMotion ? 'animate-character-idle' : ''}`}
            >
              <CafeOwnerSprite
                emotion={isNpcHovered ? 'Happy' : 'Calm'}
                framing="full"
                className="h-[122px] w-[82px] sm:h-[168px] sm:w-[112px] lg:h-[200px] lg:w-[134px]"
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
                咖啡廳老闆
              </p>
            </div>
          </button>

          {/* ==================== 5 CLICKABLE INTERACTIVE CAFÉ OBJECTS ==================== */}
          {CAFE_HOTSPOTS.map((spot) => {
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
                        {spot.id === 'recordPlayer'
                          ? `播放中：${activeVinyl.title}`
                          : spot.timeCostNote}
                      </p>
                    </div>
                  </div>

                  {/* Subtle 16-bit Interactive Magnifier Indicator */}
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

      {/* Bottom Compact Action & Quick-Interact Bar (Matching Train Station) */}
      <footer className="relative z-20 border-t border-[#F5EFE2]/15 bg-[#2B201A]/95 px-4 py-2.5 sm:px-8">
        <div className="mx-auto flex max-w-[1280px] flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          {/* Live Activity / Hover Description */}
          <p className="text-xs text-[#F5EFE2]/90 truncate">
            {isNpcHovered ? (
              <>
                <span className="font-bold text-[#E88F4F] mr-2">
                  咖啡廳老闆
                </span>
                <span>
                  經營這間老喫茶店多年的親切老闆，點擊可與她自由聊天（每則訊息 +5 分鐘）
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
                點擊店內物件互動探索，或點擊「咖啡廳老闆」開啟自由對話。
              </span>
            )}
          </p>

          {/* Accessible Quick-Interact Buttons + Prominent Back to Town Map */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0 shrink-0">
            {CAFE_HOTSPOTS.map((spot, idx) => {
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
              <span>咖啡廳老闆</span>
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

      {/* Active 16-bit Café Object Interaction Modal (Clearly distinct from NPC Chat) */}
      {activeObjectId && (
        <CafeObjectModal
          activeObject={activeObjectId}
          characterName={character.name}
          gameTimeMinutes={gameTimeMinutes}
          isJourneyEnded={isJourneyEnded}
          reducedMotion={settings.reducedMotion}
          windowSitCount={windowSitCount}
          activeVinylId={activeVinylId}
          orderedMenuItemIds={orderedMenuItemIds}
          orderedDrinkIds={orderedDrinkIds}
          onSitByWindow={handleSitByWindow}
          onOrderMenuItem={handleOrderMenuItem}
          onSelectVinyl={handleSelectVinyl}
          onListenVinyl={handleListenVinyl}
          onReadBook={handleReadBook}
          onOrderDrink={handleOrderDrink}
          onClose={handleCloseObject}
        />
      )}

      {/* Cafe Owner AI Free-Form Chat Modal (+5 minutes per message) */}
      {isChatOpen && (
        <CafeOwnerChatModal
          playerName={character.name}
          gameTime={formatGameTime(gameTimeMinutes)}
          storyState={storyState}
          onUpdateStoryState={onUpdateStoryState}
          onRecordNpcDialogue={onRecordNpcDialogue}
          onUnlockHiddenStory={onUnlockHiddenStory}
          onAdvanceTime={onAdvanceTime}
          onClose={() => setIsChatOpen(false)}
        />
      )}
    </div>
  );
}

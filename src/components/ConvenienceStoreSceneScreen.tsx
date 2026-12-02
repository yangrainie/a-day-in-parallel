import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, MessageSquare, Search } from 'lucide-react';
import {
  CHECKOUT_COUNTER_DETAILS,
  CONVENIENCE_STORE_HOTSPOTS,
  CONVENIENCE_STORE_IMAGE_SRC,
  CheckoutDetailItem,
  ConvenienceStoreObjectId,
  KONBINI_MAGAZINES,
  KonbiniDrinkItem,
  KonbiniFoodItem,
  KonbiniMagazineItem,
} from '../data/convenienceStoreData';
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
import { ConvenienceStoreClerkSprite } from './ConvenienceStoreClerkSprite';
import { TownHudBar } from './TownHudBar';
import { ConvenienceStoreClerkChatModal } from './modals/ConvenienceStoreClerkChatModal';
import { ConvenienceStoreObjectModal } from './convenienceStore/ConvenienceStoreObjectModals';
import { CheckoutCounterPropSvg } from './convenienceStore/ConvenienceStorePropsSvg';

interface ConvenienceStoreSceneScreenProps {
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

export function ConvenienceStoreSceneScreen({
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
}: ConvenienceStoreSceneScreenProps) {
  const [hoveredObjectId, setHoveredObjectId] =
    useState<ConvenienceStoreObjectId | null>(null);
  const [isNpcHovered, setIsNpcHovered] = useState(false);
  const [activeObjectId, setActiveObjectId] =
    useState<ConvenienceStoreObjectId | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [purchasedDrinkIds, setPurchasedDrinkIds] = useState<string[]>([]);
  const [purchasedFoodIds, setPurchasedFoodIds] = useState<string[]>([]);
  const [mailboxRestCount, setMailboxRestCount] = useState(0);
  const [lastActivityNote, setLastActivityNote] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const hoveredHotspot =
    CONVENIENCE_STORE_HOTSPOTS.find((h) => h.id === hoveredObjectId) ?? null;

  const handleOpenObject = useCallback(
    (id: ConvenienceStoreObjectId) => {
      retroAudio.playConfirm();
      setIsChatOpen(false);
      setActiveObjectId(id);

      // Direct observation/reading actions are recorded immediately (deduplicated per visit).
      // Purchases (drink fridge, food shelf) and mailbox street rest are recorded ONLY when executed!
      if (id === 'magazineRack') {
        const firstMag = KONBINI_MAGAZINES[0];
        onRecordObjectInteraction({
          targetId: `konbini-mag-${firstMag.id}`,
          targetName: '雜誌架',
          action: '翻閱 1996 雜誌',
          actionType: 'read_notice',
          details: `在雜誌架翻閱${firstMag.title}（${firstMag.category}）。`,
          dedupePerVisit: true,
        });
      } else if (id === 'checkoutCounter') {
        const firstDetail = CHECKOUT_COUNTER_DETAILS[0];
        onRecordObjectInteraction({
          targetId: `konbini-checkout-${firstDetail.id}`,
          targetName: '收銀台',
          action: '觀察收銀台與店內擺設',
          actionType: 'inspect_object',
          details: `在收銀台觀察「${firstDetail.title}」。`,
          dedupePerVisit: true,
        });
      } else if (id === 'mailbox') {
        onRecordObjectInteraction({
          targetId: 'konbini-mailbox-inspect',
          targetName: '店外郵筒',
          action: '查看店外郵筒',
          actionType: 'inspect_object',
          details: `查看便利商店門外郵筒與 ${formatGameTime(gameTimeMinutes)} 十字路口街景。`,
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

  // Keyboard shortcuts: 1-5 objects, 6 Clerk chat, Esc back to map when no modal open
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
      if (num >= 1 && num <= CONVENIENCE_STORE_HOTSPOTS.length) {
        const target = CONVENIENCE_STORE_HOTSPOTS[num - 1];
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

  const handleHoverEnter = (id: ConvenienceStoreObjectId) => {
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

  const handleBuyDrink = (drink: KonbiniDrinkItem) => {
    if (isTimeLocked) {
      setLastActivityNote('今日探索已結束，無法再進行會推進時間的互動。');
      return;
    }
    const nextMinutes = Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 10);
    const nextTime = formatGameTime(nextMinutes);
    onRecordObjectInteraction({
      targetId: `konbini-drink-${drink.id}`,
      targetName: '飲料冰箱',
      action: '購買飲料',
      actionType: 'purchase',
      details: `在飲料冰箱選購「${drink.name}」（¥${drink.priceYen}・${drink.containerLabel}），消耗 10 分鐘至 ${nextTime}。`,
    });
    onAdvanceTime(10);
    setPurchasedDrinkIds((prev) => [...prev, drink.id]);
    setLastActivityNote(
      `${character.name} 買了一瓶「${drink.name}」（消耗 10 分鐘，現在時間 ${nextTime}）。`
    );
  };

  const handleReadMagazine = (mag: KonbiniMagazineItem) => {
    onRecordObjectInteraction({
      targetId: `konbini-mag-${mag.id}`,
      targetName: '雜誌架',
      action: '翻閱 1996 雜誌',
      actionType: 'read_notice',
      details: `在雜誌架翻閱${mag.title}（${mag.category}）。`,
      dedupePerVisit: true,
    });
  };

  const handleInspectCheckoutDetail = (detail: CheckoutDetailItem) => {
    onRecordObjectInteraction({
      targetId: `konbini-checkout-${detail.id}`,
      targetName: '收銀台',
      action: '觀察收銀台與店內擺設',
      actionType: 'inspect_object',
      details: `在收銀台觀察「${detail.title}」。`,
      dedupePerVisit: true,
    });
  };

  const handleBuyFood = (food: KonbiniFoodItem) => {
    if (isTimeLocked) {
      setLastActivityNote('今日探索已結束，無法再進行會推進時間的互動。');
      return;
    }
    const nextMinutes = Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 15);
    const nextTime = formatGameTime(nextMinutes);
    onRecordObjectInteraction({
      targetId: `konbini-food-${food.id}`,
      targetName: '便當與飯糰區',
      action: '購買便當或飯糰',
      actionType: 'purchase',
      details: `在便當與飯糰區選購「${food.name}」（¥${food.priceYen}・${food.categoryLabel}），消耗 15 分鐘至 ${nextTime}。`,
    });
    onAdvanceTime(15);
    setPurchasedFoodIds((prev) => [...prev, food.id]);
    setLastActivityNote(
      `${character.name} 享用了「${food.name}」（消耗 15 分鐘，現在時間 ${nextTime}）。`
    );
  };

  const handleLingerByMailbox = (_reflection: string) => {
    if (isTimeLocked) {
      setLastActivityNote('今日探索已結束，無法再進行會推進時間的互動。');
      return;
    }
    const nextMinutes = Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 10);
    const nextTime = formatGameTime(nextMinutes);
    onRecordObjectInteraction({
      targetId: 'konbini-mailbox-rest',
      targetName: '店外郵筒',
      action: '在店外郵筒旁停留 10 分鐘',
      actionType: 'rest',
      details: `在店外郵筒旁停留 10 分鐘（至 ${nextTime}），觀察十字路口街景。`,
    });
    onAdvanceTime(10);
    setMailboxRestCount((c) => c + 1);
    setLastActivityNote(
      `${character.name} 在店外郵筒旁吹風停留了 10 分鐘（現在時間 ${nextTime}）。`
    );
  };

  return (
    <div className="animate-screen-fade relative min-h-[100dvh] w-full overflow-x-hidden flex flex-col justify-between bg-[#2B201A] text-[#F5EFE2]">
      {/* Top Shared HUD Bar */}
      <TownHudBar
        character={character}
        locationLabelEn="Convenience Store"
        locationLabelZh="日式便利商店"
        gameTimeMinutes={gameTimeMinutes}
        onOpenMenu={onOpenMenu}
        onBackToMap={onBackToMap}
      />

      {/* Main 16:9 Interactive Convenience Store Stage */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-3 py-3 sm:px-6 sm:py-4">
        <div
          className="relative aspect-video overflow-hidden border-2 border-[#3B2B22] bg-[#3B2B22] shadow-[0_0_0_2px_#A8896C,0_10px_0_0_rgba(24,16,12,0.6),0_24px_48px_rgba(0,0,0,0.5)]"
          style={{
            width: 'min(100%, 1280px, calc((100dvh - 148px) * 16 / 9))',
          }}
        >
          {/* Existing 1996 16-bit Convenience Store Artwork */}
          {!imgError ? (
            <img
              src={CONVENIENCE_STORE_IMAGE_SRC}
              alt="1996 年日式街角便利商店 16-bit 場景，包含飲料冰箱、窗邊雜誌架、收銀台、便當與飯糰區及店外橘紅郵筒"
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
              <rect x="0" y="0" width="1280" height="190" fill="#556B4E" />
              <rect x="0" y="130" width="1280" height="60" fill="#D97838" />
              <rect x="240" y="210" width="800" height="440" fill="#F5EFE2" />
            </svg>
          )}

          {/* Crisp 16-bit Checkout Counter Prop Overlay inside Right Window Service Area */}
          <div
            style={{
              left: '60.8%',
              top: '57.2%',
              width: '9.0%',
              height: '23.8%',
            }}
            className={`pointer-events-none absolute z-[4] transition-transform duration-150 ${
              hoveredObjectId === 'checkoutCounter'
                ? 'scale-[1.04] brightness-110'
                : ''
            }`}
            aria-hidden="true"
          >
            <CheckoutCounterPropSvg />
          </div>

          {/* Subtle Warm Afternoon Light & Optional CRT Scanlines */}
          {!settings.reducedMotion && (
            <div
              className="animate-sunbeam pointer-events-none absolute inset-0 z-[5] mix-blend-soft-light"
              style={{
                background:
                  'linear-gradient(120deg, rgba(255,222,168,0.3) 0%, rgba(217,120,56,0.08) 46%, rgba(245,239,226,0) 76%)',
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

          {/* ==================== PLAYER CHARACTER STANDING PORTRAIT (RIGHT SIDEWALK, CLEAR OF MAILBOX) ==================== */}
          <div
            className="pointer-events-none absolute right-[1.8%] bottom-[3%] z-15 flex flex-col items-center"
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

          {/* ==================== CLICKABLE NPC: CONVENIENCE STORE CLERK (OPEN DOORWAY, CLEAR OF ALL 5 OBJECTS) ==================== */}
          <button
            type="button"
            aria-label="與年輕店員（Convenience Store Clerk）自由對話"
            onMouseEnter={handleNpcHoverEnter}
            onMouseLeave={() => setIsNpcHovered(false)}
            onFocus={handleNpcHoverEnter}
            onBlur={() => setIsNpcHovered(false)}
            onClick={handleOpenNpcChat}
            className="group absolute left-[37.4%] bottom-[5.2%] z-25 flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FBF7EE]"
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
                  年輕店員
                  <span className="ml-1.5 font-display text-[10px] text-[#6B4E3D]">
                    Store Clerk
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

            {/* Store Clerk Standing 16-bit Pixel Sprite */}
            <div
              className={`transition-transform duration-150 ${
                isNpcHovered
                  ? '-translate-y-1 drop-shadow-[0_8px_0_rgba(43,32,26,0.5)]'
                  : 'drop-shadow-[0_6px_0_rgba(43,32,26,0.42)]'
              } ${!settings.reducedMotion ? 'animate-character-idle' : ''}`}
            >
              <ConvenienceStoreClerkSprite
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
                年輕店員
              </p>
            </div>
          </button>

          {/* ==================== 5 CLICKABLE INTERACTIVE CONVENIENCE STORE OBJECTS ==================== */}
          {CONVENIENCE_STORE_HOTSPOTS.map((spot) => {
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
                <span className="font-bold text-[#E88F4F] mr-2">年輕店員</span>
                <span>
                  親切好奇的街角超商店員，熟悉附近居民與日常消息，點擊可自由聊天（不消耗時間）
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
                點擊便利商店物件探索互動，或點擊「年輕店員」開啟自由對話。
              </span>
            )}
          </p>

          {/* Accessible Quick-Interact Buttons + Prominent Back to Town Map */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0 shrink-0">
            {CONVENIENCE_STORE_HOTSPOTS.map((spot, idx) => {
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
              <span>年輕店員</span>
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

      {/* Active 16-bit Object Interaction Modal */}
      {activeObjectId && (
        <ConvenienceStoreObjectModal
          activeObject={activeObjectId}
          characterName={character.name}
          gameTimeMinutes={gameTimeMinutes}
          isJourneyEnded={isJourneyEnded}
          purchasedDrinkIds={purchasedDrinkIds}
          purchasedFoodIds={purchasedFoodIds}
          mailboxRestCount={mailboxRestCount}
          onBuyDrink={handleBuyDrink}
          onReadMagazine={handleReadMagazine}
          onInspectCheckoutDetail={handleInspectCheckoutDetail}
          onBuyFood={handleBuyFood}
          onLingerByMailbox={handleLingerByMailbox}
          onClose={handleCloseObject}
        />
      )}

      {/* Convenience Store Clerk AI Free-Form Chat Modal (Zero time consumption) */}
      {isChatOpen && (
        <ConvenienceStoreClerkChatModal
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

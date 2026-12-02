import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, MessageSquare, Search } from 'lucide-react';
import {
  CounterDetailItem,
  ListeningTrackItem,
  MusicPosterItem,
  RECORD_SHOP_HOTSPOTS,
  RECORD_SHOP_SCENE_IMAGE_SRC,
  RecordShopObjectId,
  SHOP_COUNTER_ITEMS,
  SecondhandRecordItem,
  ShelfVinylItem,
} from '../data/recordShopData';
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
import { RecordShopOwnerSprite } from './RecordShopOwnerSprite';
import { TownHudBar } from './TownHudBar';
import { RecordShopOwnerChatModal } from './modals/RecordShopOwnerChatModal';
import { RecordShopObjectModal } from './recordShop/RecordShopObjectModals';
import { SecondhandCrateTabSvg } from './recordShop/RecordShopPropsSvg';

interface RecordShopSceneScreenProps {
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
  onRecordStoryClue: (params: {
    targetId: string;
    targetName: string;
    title: string;
    summary: string;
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

export function RecordShopSceneScreen({
  character,
  gameTimeMinutes,
  isJourneyEnded,
  settings,
  storyState,
  hasDiaryEntry,
  onUpdateStoryState,
  onUnlockHiddenStory,
  onRecordObjectInteraction,
  onRecordStoryClue,
  onRecordNpcChatStart,
  onRecordNpcDialogue,
  onOpenDiary,
  onAdvanceTime,
  onBackToMap,
  onOpenMenu,
}: RecordShopSceneScreenProps) {
  const [hoveredObjectId, setHoveredObjectId] =
    useState<RecordShopObjectId | null>(null);
  const [isNpcHovered, setIsNpcHovered] = useState(false);
  const [activeObjectId, setActiveObjectId] =
    useState<RecordShopObjectId | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const [browsedShelfIds, setBrowsedShelfIds] = useState<string[]>([]);
  const [listenedTrackIds, setListenedTrackIds] = useState<string[]>([]);
  const [viewedPosterIds, setViewedPosterIds] = useState<string[]>([]);
  const [checkedSecondhandIds, setCheckedSecondhandIds] = useState<string[]>(
    []
  );
  const [lastActivityNote, setLastActivityNote] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const hoveredHotspot =
    RECORD_SHOP_HOTSPOTS.find((h) => h.id === hoveredObjectId) ?? null;

  const handleOpenObject = useCallback(
    (id: RecordShopObjectId) => {
      retroAudio.playConfirm();
      setIsChatOpen(false);
      setActiveObjectId(id);

      // Only the 0-minute shop counter inspection logs immediately (deduplicated per visit).
      // Time-consuming actions (Record Shelves +5m, Listening Station +10m, Music Posters +3m,
      // Secondhand Records +5m) log ONLY when the player confirms that action inside the modal.
      if (id === 'shopCounter') {
        const firstDetail = SHOP_COUNTER_ITEMS[0];
        onRecordObjectInteraction({
          targetId: `record-counter-${firstDetail.id}`,
          targetName: '店內櫃檯',
          action: '查看店內櫃檯擺設',
          actionType: 'inspect_object',
          details: `在店內櫃檯觀察「${firstDetail.title}」。`,
          dedupePerVisit: true,
        });
      }
    },
    [onRecordObjectInteraction]
  );

  const handleOpenNpcChat = useCallback(() => {
    retroAudio.playConfirm();
    setActiveObjectId(null);
    setIsChatOpen(true);
    onRecordNpcChatStart();
  }, [onRecordNpcChatStart]);

  // Keyboard shortcuts: 1-5 objects, 6 Record Shop Owner chat, Esc back to map when no modal open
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
      if (num >= 1 && num <= RECORD_SHOP_HOTSPOTS.length) {
        const target = RECORD_SHOP_HOTSPOTS[num - 1];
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

  const handleHoverEnter = (id: RecordShopObjectId) => {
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

  const handleBrowseShelfRecord = (record: ShelfVinylItem) => {
    if (isTimeLocked) {
      setLastActivityNote('今日探索已結束，無法再進行會推進時間的互動。');
      return;
    }
    const nextMinutes = Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 5);
    const nextTime = formatGameTime(nextMinutes);
    onRecordObjectInteraction({
      targetId: record.id,
      targetName: '黑膠唱片架',
      action: '瀏覽黑膠唱片架（5 分鐘）',
      actionType: 'inspect_object',
      details: `在黑膠唱片架翻閱 ${record.era} 年 ${record.genre} 專輯${record.title}（${record.artist}），消耗 5 分鐘至 ${nextTime}。`,
      dedupePerVisit: true,
    });
    onAdvanceTime(5);
    setBrowsedShelfIds((prev) =>
      prev.includes(record.id) ? prev : [...prev, record.id]
    );
    setLastActivityNote(
      `${character.name} 在黑膠唱片架瀏覽了${record.title}（+5 分鐘，現在時間 ${nextTime}）。`
    );
  };

  const handleListenTrack = (track: ListeningTrackItem) => {
    if (isTimeLocked) {
      setLastActivityNote('今日探索已結束，無法再進行會推進時間的互動。');
      return;
    }
    const nextMinutes = Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 10);
    const nextTime = formatGameTime(nextMinutes);
    onRecordObjectInteraction({
      targetId: track.id,
      targetName: '試聽設備',
      action: '在試聽設備試聽黑膠（10 分鐘）',
      actionType: 'rest',
      details: `在試聽設備試聽${track.title}（${track.artist}・${track.styleTag}），消耗 10 分鐘至 ${nextTime}。`,
    });
    onAdvanceTime(10);
    setListenedTrackIds((prev) =>
      prev.includes(track.id) ? prev : [...prev, track.id]
    );
    setLastActivityNote(
      `${character.name} 戴上耳機試聽了${track.title}（+10 分鐘，現在時間 ${nextTime}）。`
    );
  };

  const handleViewPoster = (poster: MusicPosterItem) => {
    if (isTimeLocked) {
      setLastActivityNote('今日探索已結束，無法再進行會推進時間的互動。');
      return;
    }
    const nextMinutes = Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 3);
    const nextTime = formatGameTime(nextMinutes);
    onRecordObjectInteraction({
      targetId: poster.id,
      targetName: '音樂海報',
      action: '查看店內音樂海報（3 分鐘）',
      actionType: 'inspect_object',
      details: `查看 ${poster.year} 年「${poster.title}」音樂海報，消耗 3 分鐘至 ${nextTime}。`,
      dedupePerVisit: true,
    });
    onAdvanceTime(3);
    setViewedPosterIds((prev) =>
      prev.includes(poster.id) ? prev : [...prev, poster.id]
    );
    setLastActivityNote(
      `${character.name} 查看了「${poster.title}」海報（+3 分鐘，現在時間 ${nextTime}）。`
    );
  };

  const handleInspectSecondhandRecord = (record: SecondhandRecordItem) => {
    if (isTimeLocked) {
      setLastActivityNote('今日探索已結束，無法再進行會推進時間的互動。');
      return;
    }
    const nextMinutes = Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 5);
    const nextTime = formatGameTime(nextMinutes);
    onRecordObjectInteraction({
      targetId: record.id,
      targetName: '二手唱片區',
      action: '翻找二手唱片區（5 分鐘）',
      actionType: 'inspect_object',
      details: record.isStoryClue
        ? `在二手唱片區查看 1984 年試壓盤${record.title}（標註展示用・不出售，附手寫便條），消耗 5 分鐘至 ${nextTime}。`
        : `在二手唱片區查看 ${record.year} 年${record.title}（${record.condition}），消耗 5 分鐘至 ${nextTime}。`,
      dedupePerVisit: true,
    });
    if (record.isStoryClue) {
      onRecordStoryClue({
        targetId: record.id,
        targetName: '二手唱片區',
        title: `發現非賣品試壓盤${record.title}`,
        summary: `在黑膠唱片行二手唱片區發現 ${record.year} 年試壓盤${record.title}，唱片標註「展示用・不出售」，封套內附有一張手寫便條。`,
      });
    }
    onAdvanceTime(5);
    setCheckedSecondhandIds((prev) =>
      prev.includes(record.id) ? prev : [...prev, record.id]
    );
    setLastActivityNote(
      record.isStoryClue
        ? `${character.name} 在二手唱片區發現一張標註「不出售」的 1984 年黑膠（+5 分鐘，現在時間 ${nextTime}）。`
        : `${character.name} 在二手唱片區翻看了${record.title}（+5 分鐘，現在時間 ${nextTime}）。`
    );
  };

  const handleInspectCounterDetail = (detail: CounterDetailItem) => {
    onRecordObjectInteraction({
      targetId: `record-counter-${detail.id}`,
      targetName: '店內櫃檯',
      action: '查看店內櫃檯擺設',
      actionType: 'inspect_object',
      details: `在店內櫃檯觀察「${detail.label}」——${detail.title}。`,
      dedupePerVisit: true,
    });
  };

  return (
    <div className="animate-screen-fade relative min-h-[100dvh] w-full overflow-x-hidden flex flex-col justify-between bg-[#2B201A] text-[#F5EFE2]">
      {/* Top Shared HUD Bar */}
      <TownHudBar
        character={character}
        locationLabelEn="Record Shop"
        locationLabelZh="黑膠唱片行"
        gameTimeMinutes={gameTimeMinutes}
        onOpenMenu={onOpenMenu}
        onBackToMap={onBackToMap}
      />

      {/* Main 16:9 Interactive Record Shop Stage */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-3 py-3 sm:px-6 sm:py-4">
        <div
          className="relative aspect-video overflow-hidden border-2 border-[#3B2B22] bg-[#3B2B22] shadow-[0_0_0_2px_#A8896C,0_10px_0_0_rgba(24,16,12,0.6),0_24px_48px_rgba(0,0,0,0.5)]"
          style={{
            width: 'min(100%, 1280px, calc((100dvh - 148px) * 16 / 9))',
          }}
        >
          {/* 1996 16-bit Retro Japanese Record Shop Artwork */}
          {!imgError ? (
            <img
              src={RECORD_SHOP_SCENE_IMAGE_SRC}
              alt="1996 年日本小鎮復古黑膠唱片行 16-bit 像素場景，包含窗邊黑膠唱片架、試聽唱盤桌、復古音樂海報牆、二手唱片木箱與木質櫃檯"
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
              <rect x="0" y="420" width="1280" height="300" fill="#8C5B38" />
              <rect x="40" y="60" width="320" height="360" fill="#556B4E" />
              <rect x="960" y="280" width="300" height="400" fill="#6B4E3D" />
            </svg>
          )}

          {/* Subtle 16-bit Handwritten Divider Sign on Secondhand Vinyl Crate */}
          <div
            style={{
              left: '65.5%',
              top: '80.5%',
              width: '7.5%',
              height: '6.2%',
            }}
            className={`pointer-events-none absolute z-[4] transition-transform duration-150 ${
              hoveredObjectId === 'secondhandRecords'
                ? 'scale-[1.06] brightness-110'
                : ''
            }`}
            aria-hidden="true"
          >
            <SecondhandCrateTabSvg />
          </div>

          {/* Warm Afternoon Sunbeam & Optional CRT Overlay */}
          {!settings.reducedMotion && (
            <div
              className="animate-sunbeam pointer-events-none absolute inset-0 z-[5] mix-blend-soft-light"
              style={{
                background:
                  'linear-gradient(115deg, rgba(255,218,162,0.34) 0%, rgba(217,120,56,0.1) 48%, rgba(245,239,226,0) 78%)',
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
              } drop-shadow-[0_8px_0_rgba(43,32,26,0.45)]`}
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

          {/* ==================== CLICKABLE NPC: RECORD SHOP OWNER (SUNLIT AISLE, CLEAR OF ALL 5 OBJECTS) ==================== */}
          <button
            type="button"
            aria-label="與唱片行老闆（Record Shop Owner）自由對話"
            onMouseEnter={handleNpcHoverEnter}
            onMouseLeave={() => setIsNpcHovered(false)}
            onFocus={handleNpcHoverEnter}
            onBlur={() => setIsNpcHovered(false)}
            onClick={handleOpenNpcChat}
            className="group absolute left-[41.5%] bottom-[23.5%] z-25 flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FBF7EE]"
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
                  唱片行老闆
                  <span className="ml-1.5 font-display text-[10px] text-[#6B4E3D]">
                    Record Shop Owner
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

            {/* Record Shop Owner Standing 16-bit Pixel Sprite */}
            <div
              className={`transition-transform duration-150 ${
                isNpcHovered
                  ? '-translate-y-1 drop-shadow-[0_8px_0_rgba(43,32,26,0.5)]'
                  : 'drop-shadow-[0_6px_0_rgba(43,32,26,0.42)]'
              } ${!settings.reducedMotion ? 'animate-character-idle' : ''}`}
            >
              <RecordShopOwnerSprite
                emotion={isNpcHovered ? 'Happy' : 'Calm'}
                framing="full"
                className="h-[112px] w-[74px] sm:h-[152px] sm:w-[100px] lg:h-[182px] lg:w-[120px]"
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
                唱片行老闆
              </p>
            </div>
          </button>

          {/* ==================== 5 CLICKABLE INTERACTIVE RECORD SHOP OBJECTS ==================== */}
          {RECORD_SHOP_HOTSPOTS.map((spot) => {
            const isHovered = hoveredObjectId === spot.id;

            return (
              <div key={spot.id}>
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
          <p className="text-xs text-[#F5EFE2]/90 truncate">
            {isNpcHovered ? (
              <>
                <span className="font-bold text-[#E88F4F] mr-2">
                  唱片行老闆
                </span>
                <span>
                  安靜溫和、熱愛黑膠唱片的店主，聊到音樂就會露出笑意，點擊可自由對話（不消耗時間）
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
                點擊唱片行內的物件慢慢翻找黑膠或試聽，也可以點擊「唱片行老闆」聊聊音樂。
              </span>
            )}
          </p>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0 shrink-0">
            {RECORD_SHOP_HOTSPOTS.map((spot, idx) => {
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
              <span>唱片行老闆</span>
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

      {/* Active 16-bit Record Shop Object Modal */}
      {activeObjectId && (
        <RecordShopObjectModal
          activeObject={activeObjectId}
          characterName={character.name}
          gameTimeMinutes={gameTimeMinutes}
          isJourneyEnded={isJourneyEnded}
          browsedShelfIds={browsedShelfIds}
          listenedTrackIds={listenedTrackIds}
          viewedPosterIds={viewedPosterIds}
          checkedSecondhandIds={checkedSecondhandIds}
          onBrowseShelfRecord={handleBrowseShelfRecord}
          onListenTrack={handleListenTrack}
          onViewPoster={handleViewPoster}
          onInspectSecondhandRecord={handleInspectSecondhandRecord}
          onInspectCounterDetail={handleInspectCounterDetail}
          onAskOwnerAtCounter={handleOpenNpcChat}
          onClose={handleCloseObject}
        />
      )}

      {/* Record Shop Owner AI Free-Form Chat Modal (Zero time consumption) */}
      {isChatOpen && (
        <RecordShopOwnerChatModal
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

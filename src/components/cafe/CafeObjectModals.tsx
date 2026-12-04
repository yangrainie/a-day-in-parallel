import { useState } from 'react';
import {
  BookOpen,
  Check,
  Coffee,
  Disc3,
  Sparkles,
  Sun,
  UtensilsCrossed,
} from 'lucide-react';
import {
  CAFE_BOOKSHELF_ITEMS,
  CAFE_COUNTER_DRINKS,
  CAFE_COUNTER_EQUIPMENT,
  CAFE_MENU_ITEMS,
  CAFE_VINYL_TRACKS,
  CafeBookItem,
  CafeCounterDrink,
  CafeMenuItem,
  CafeObjectId,
  CafeVinylTrack,
  WINDOW_SEAT_REFLECTIONS,
  getWindowStreetView,
} from '../../data/cafeData';
import { formatGameTime } from '../../data/townLocations';
import { END_GAME_TIME_MINUTES } from '../../hooks/useGlobalGameTime';
import { retroAudio } from '../../utils/retroAudio';
import { RetroModal } from '../RetroModal';
import { PixelCafeCupSvg, PixelVinylDiscSvg } from './CafeScenePropsSvg';

interface CafeObjectModalProps {
  activeObject: CafeObjectId;
  characterName: string;
  gameTimeMinutes: number;
  isJourneyEnded?: boolean;
  reducedMotion: boolean;
  windowSitCount: number;
  activeVinylId: string;
  orderedMenuItemIds: string[];
  orderedDrinkIds: string[];
  onSitByWindow: (reflection: string) => void;
  onOrderMenuItem: (item: CafeMenuItem) => void;
  onSelectVinyl: (track: CafeVinylTrack) => void;
  onListenVinyl: (track: CafeVinylTrack) => void;
  onReadBook: (book: CafeBookItem) => void;
  onOrderDrink: (drink: CafeCounterDrink) => void;
  onClose: () => void;
}

export function CafeObjectModal({
  activeObject,
  characterName,
  gameTimeMinutes,
  isJourneyEnded = false,
  reducedMotion,
  windowSitCount,
  activeVinylId,
  orderedMenuItemIds,
  orderedDrinkIds,
  onSitByWindow,
  onOrderMenuItem,
  onSelectVinyl,
  onListenVinyl,
  onReadBook,
  onOrderDrink,
  onClose,
}: CafeObjectModalProps) {
  const isTimeLocked = isJourneyEnded || gameTimeMinutes >= END_GAME_TIME_MINUTES;
  // Local interaction states per modal view
  const [justSatInfo, setJustSatInfo] = useState<{
    beforeTime: string;
    afterTime: string;
    reflection: string;
  } | null>(null);
  const [menuCategory, setMenuCategory] = useState<'coffee' | 'dessert'>(
    'coffee'
  );
  const [selectedMenuItemId, setSelectedMenuItemId] = useState<string>(
    CAFE_MENU_ITEMS[0].id
  );
  const [justOrderedMenuInfo, setJustOrderedMenuInfo] = useState<{
    item: CafeMenuItem;
    beforeTime: string;
    afterTime: string;
  } | null>(null);
  const [justListenedInfo, setJustListenedInfo] = useState<{
    track: CafeVinylTrack;
    beforeTime: string;
    afterTime: string;
  } | null>(null);
  const [selectedBookId, setSelectedBookId] = useState<string>(
    CAFE_BOOKSHELF_ITEMS[0].id
  );
  const [selectedDrinkId, setSelectedDrinkId] = useState<string>(
    CAFE_COUNTER_DRINKS[0].id
  );
  const [justOrderedInfo, setJustOrderedInfo] = useState<{
    drink: CafeCounterDrink;
    beforeTime: string;
    afterTime: string;
  } | null>(null);

  // ==================== 1. WINDOW SEAT ====================
  if (activeObject === 'windowSeat') {
    const streetView = getWindowStreetView(gameTimeMinutes);
    const nextTimePreview = formatGameTime(
      Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 15)
    );

    const handleConfirmSit = () => {
      if (isTimeLocked) return;
      const beforeTime = formatGameTime(gameTimeMinutes);
      const afterTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 15));
      const reflection =
        WINDOW_SEAT_REFLECTIONS[
          windowSitCount % WINDOW_SEAT_REFLECTIONS.length
        ];
      retroAudio.playStationChime();
      onSitByWindow(reflection);
      setJustSatInfo({ beforeTime, afterTime, reflection });
    };

    return (
      <RetroModal
        titleEn="WINDOW SEAT"
        titleZh="窗邊座位"
        onClose={onClose}
        maxWidthClass="max-w-[560px]"
      >
        <div className="space-y-4">
          {/* Street View Atmosphere Card */}
          <div className="border-2 border-[#3B2B22] bg-[#FBF7EE] p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#A8896C]/45 pb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B55B24]">
                <Sun className="h-3.5 w-3.5" />
                <span>窗外街景 · {streetView.periodLabel}</span>
              </span>
              <span className="font-mono text-xs text-[#6B4E3D] tabular-nums">
                {formatGameTime(gameTimeMinutes)}
              </span>
            </div>
            <p className="text-sm sm:text-[15px] leading-relaxed text-[#3B2B22]">
              {streetView.streetScene}
            </p>
          </div>

          {justSatInfo ? (
            <>
              <div className="border-2 border-[#556B4E] bg-[#E6D6BE]/70 p-4 space-y-2">
                <p className="font-mono text-xs font-bold text-[#3E5138] tabular-nums">
                  已於窗邊靜坐 15 分鐘 · {justSatInfo.beforeTime} →{' '}
                  {justSatInfo.afterTime}
                </p>
                <p className="text-sm sm:text-[15px] leading-relaxed text-[#3B2B22]">
                  {justSatInfo.reflection}
                </p>
              </div>
              <p className="text-xs text-[#6B4E3D]">
                {characterName} 在陽光灑落的窗邊享受了片刻獨處。要再多看一會兒街景，或起身逛逛店裡？
              </p>
            </>
          ) : (
            <div className="border-y border-[#A8896C]/45 py-3 flex items-center justify-between gap-4 text-xs sm:text-sm">
              <span className="text-[#6B4E3D]">坐在圓木凳小憩將消耗時間</span>
              <span className="font-mono font-bold text-[#B55B24] tabular-nums">
                {formatGameTime(gameTimeMinutes)} → {nextTimePreview}（+15 分鐘）
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-2 text-xs sm:text-sm font-medium text-[#3B2B22] hover:bg-[#D5C0A2] active:translate-y-[1px] cursor-pointer whitespace-nowrap"
            >
              {justSatInfo ? '起身離開' : '先不坐下'}
            </button>
            <button
              type="button"
              disabled={isTimeLocked}
              onClick={handleConfirmSit}
              className={`inline-flex min-h-[42px] items-center gap-2 border-2 border-[#3B2B22] px-5 py-2 font-display text-xs font-bold tracking-[0.06em] whitespace-nowrap ${
                isTimeLocked
                  ? 'bg-[#A8896C] text-[#F5EFE2]/80 cursor-not-allowed opacity-70'
                  : 'bg-[#D97838] text-[#FBF7EE] shadow-[0_3px_0_0_#3B2B22] hover:bg-[#E88F4F] active:translate-y-[2px] cursor-pointer'
              }`}
            >
              <Sparkles className="h-4 w-4" />
              <span>
                {isTimeLocked
                  ? '今日探索已結束'
                  : justSatInfo
                  ? '再多坐 15 分鐘'
                  : '坐在窗邊休息 15 分鐘'}
              </span>
            </button>
          </div>
        </div>
      </RetroModal>
    );
  }

  // ==================== 2. MENU BOARD ====================
  if (activeObject === 'menuBoard') {
    const items = CAFE_MENU_ITEMS.filter(
      (item) => item.category === menuCategory
    );
    const selectedItem =
      items.find((item) => item.id === selectedMenuItemId) ?? items[0];
    const nextMenuTime = formatGameTime(
      Math.min(
        END_GAME_TIME_MINUTES,
        gameTimeMinutes + selectedItem.timeCostMinutes
      )
    );

    const handleSwitchCategory = (nextCategory: 'coffee' | 'dessert') => {
      retroAudio.playHover();
      setMenuCategory(nextCategory);
      setJustOrderedMenuInfo(null);
      const firstInCategory = CAFE_MENU_ITEMS.find(
        (item) => item.category === nextCategory
      );
      if (firstInCategory) {
        setSelectedMenuItemId(firstInCategory.id);
      }
    };

    const handleConfirmMenuOrder = () => {
      if (isTimeLocked) return;
      const beforeTime = formatGameTime(gameTimeMinutes);
      const afterTime = formatGameTime(
        Math.min(
          END_GAME_TIME_MINUTES,
          gameTimeMinutes + selectedItem.timeCostMinutes
        )
      );
      retroAudio.playStationChime();
      onOrderMenuItem(selectedItem);
      setJustOrderedMenuInfo({
        item: selectedItem,
        beforeTime,
        afterTime,
      });
    };

    return (
      <RetroModal
        titleEn="MENU BOARD"
        titleZh="黑板菜單"
        onClose={onClose}
        maxWidthClass="max-w-[640px]"
      >
        <div className="space-y-4">
          {/* Chalkboard Header Strip */}
          <div className="border-2 border-[#3B2B22] bg-[#2F3A2E] px-4 py-3 text-[#F5EFE2] flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-display text-xs tracking-[0.14em] text-[#E88F4F]">
                TODAY&apos;S HANDWRITTEN MENU · 1996
              </p>
              <p className="text-xs text-[#E6D6BE] mt-0.5">
                自家小批烘焙虹吸咖啡・每日午後手作餐點與甜點
              </p>
            </div>
            <span className="font-mono text-[11px] text-[#E6D6BE]/90 border border-[#E6D6BE]/35 px-2 py-0.5 tabular-nums">
              點餐享用 +15 分鐘
            </span>
          </div>

          {/* Category Tabs */}
          <div
            className="flex items-center justify-between gap-2 flex-wrap"
            role="tablist"
            aria-label="黑板菜單分類"
          >
            <div className="flex items-center gap-2">
              <button
                type="button"
                role="tab"
                aria-selected={menuCategory === 'coffee'}
                onClick={() => handleSwitchCategory('coffee')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium border-2 transition-colors whitespace-nowrap cursor-pointer ${
                  menuCategory === 'coffee'
                    ? 'bg-[#556B4E] text-[#FBF7EE] border-[#3B2B22] shadow-[0_2px_0_0_#3B2B22]'
                    : 'bg-[#E6D6BE]/70 text-[#3B2B22] border-[#A8896C] hover:border-[#3B2B22]'
                }`}
              >
                <Coffee className="h-3.5 w-3.5" />
                <span>今日飲料</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={menuCategory === 'dessert'}
                onClick={() => handleSwitchCategory('dessert')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium border-2 transition-colors whitespace-nowrap cursor-pointer ${
                  menuCategory === 'dessert'
                    ? 'bg-[#556B4E] text-[#FBF7EE] border-[#3B2B22] shadow-[0_2px_0_0_#3B2B22]'
                    : 'bg-[#E6D6BE]/70 text-[#3B2B22] border-[#A8896C] hover:border-[#3B2B22]'
                }`}
              >
                <UtensilsCrossed className="h-3.5 w-3.5" />
                <span>手作餐點與甜點</span>
              </button>
            </div>
            <span className="font-mono text-xs text-[#6B4E3D] tabular-nums">
              現在時間 {formatGameTime(gameTimeMinutes)}
            </span>
          </div>

          {/* Selectable Menu Items List */}
          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
            role="radiogroup"
            aria-label="選擇黑板菜單品項"
          >
            {items.map((item) => {
              const isSelected = item.id === selectedItem.id;
              const orderedCount = orderedMenuItemIds.filter(
                (id) => id === item.id
              ).length;

              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    retroAudio.playHover();
                    setSelectedMenuItemId(item.id);
                    setJustOrderedMenuInfo(null);
                  }}
                  className={`p-3 border-2 text-left transition-all duration-150 cursor-pointer space-y-1 ${
                    isSelected
                      ? 'bg-[#E6D6BE] border-[#3B2B22] shadow-[inset_0_0_0_2px_#D97838,0_2px_0_0_#3B2B22]'
                      : 'bg-[#FBF7EE] border-[#A8896C] hover:border-[#3B2B22]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-xs sm:text-[13px] font-bold text-[#3B2B22] leading-snug">
                        {item.name}
                      </h3>
                      <p className="font-mono text-[11px] text-[#556B4E] font-semibold mt-0.5 tabular-nums">
                        [{item.tag}]
                        {orderedCount > 0 ? ` · 已點 ${orderedCount} 份` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-mono text-xs sm:text-sm font-bold text-[#B55B24] tabular-nums">
                        ¥{item.priceYen}
                      </span>
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 text-[#D97838] stroke-[2.5]" />
                      )}
                    </div>
                  </div>
                  <p className="text-[11px] sm:text-xs leading-relaxed text-[#6B4E3D]">
                    {item.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Post-Order Feedback OR Time Preview */}
          {justOrderedMenuInfo ? (
            <div className="border-2 border-[#556B4E] bg-[#E6D6BE]/75 p-4 space-y-1.5">
              <p className="font-mono text-xs font-bold text-[#3E5138] tabular-nums">
                已享用「{justOrderedMenuInfo.item.name}」 · 時間更新{' '}
                {justOrderedMenuInfo.beforeTime} →{' '}
                {justOrderedMenuInfo.afterTime}
              </p>
              <p className="text-sm leading-relaxed text-[#3B2B22]">
                {justOrderedMenuInfo.item.feedbackText}
              </p>
            </div>
          ) : (
            <div className="border-t border-[#A8896C]/45 pt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#6B4E3D]">
                粉筆字角落畫著一杯冒著熱氣的小咖啡，寫著「午後請慢慢坐」。
              </span>
              <span className="font-mono font-bold text-[#B55B24] tabular-nums shrink-0">
                {formatGameTime(gameTimeMinutes)} → {nextMenuTime}（+
                {selectedItem.timeCostMinutes} 分鐘）
              </span>
            </div>
          )}

          {/* Modal Actions */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-2 text-xs sm:text-sm font-medium text-[#3B2B22] hover:bg-[#D5C0A2] cursor-pointer whitespace-nowrap"
            >
              關閉菜單
            </button>
            <button
              type="button"
              disabled={isTimeLocked}
              onClick={handleConfirmMenuOrder}
              className={`inline-flex min-h-[42px] items-center gap-2 border-2 border-[#3B2B22] px-5 py-2 font-display text-xs font-bold tracking-[0.05em] whitespace-nowrap ${
                isTimeLocked
                  ? 'bg-[#A8896C] text-[#F5EFE2]/80 cursor-not-allowed opacity-70'
                  : 'bg-[#D97838] text-[#FBF7EE] shadow-[0_3px_0_0_#3B2B22] hover:bg-[#E88F4F] active:translate-y-[2px] cursor-pointer'
              }`}
            >
              {selectedItem.category === 'coffee' ? (
                <Coffee className="h-4 w-4" />
              ) : (
                <UtensilsCrossed className="h-4 w-4" />
              )}
              <span>
                {isTimeLocked
                  ? '今日探索已結束'
                  : `${selectedItem.category === 'coffee' ? '點這杯飲料' : '點這份餐點'}（¥${selectedItem.priceYen} · +${selectedItem.timeCostMinutes}m）`}
              </span>
            </button>
          </div>
        </div>
      </RetroModal>
    );
  }

  // ==================== 3. RECORD PLAYER ====================
  if (activeObject === 'recordPlayer') {
    const activeTrack =
      CAFE_VINYL_TRACKS.find((t) => t.id === activeVinylId) ??
      CAFE_VINYL_TRACKS[0];
    const nextTimePreview = formatGameTime(
      Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 10)
    );

    const handleConfirmListen = () => {
      if (isTimeLocked) return;
      const beforeTime = formatGameTime(gameTimeMinutes);
      const afterTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 10));
      retroAudio.playStationChime();
      onListenVinyl(activeTrack);
      setJustListenedInfo({ track: activeTrack, beforeTime, afterTime });
    };

    return (
      <RetroModal
        titleEn="RECORD PLAYER"
        titleZh="老式唱片播放器"
        onClose={onClose}
        maxWidthClass="max-w-[600px]"
      >
        <div className="space-y-4">
          {/* Now Playing Vinyl Deck Display */}
          <div className="flex flex-col sm:flex-row items-center gap-4 border-2 border-[#3B2B22] bg-[#FBF7EE] p-4">
            <PixelVinylDiscSvg
              labelColor={activeTrack.labelColor}
              accentColor={activeTrack.accentColor}
              isSpinning={!reducedMotion}
              className="h-24 w-24 shrink-0"
            />
            <div className="space-y-1.5 text-center sm:text-left min-w-0 flex-1">
              <p className="font-mono text-[11px] tracking-[0.14em] text-[#556B4E] font-bold">
                NOW SPINNING · 33 RPM VINYL
              </p>
              <h3 className="text-base font-bold text-[#3B2B22]">
                {activeTrack.title}
              </h3>
              <p className="text-xs text-[#6B4E3D]">
                {activeTrack.artist} · {activeTrack.year} ·{' '}
                <span className="text-[#B55B24] font-semibold">
                  {activeTrack.genreLabel}
                </span>
              </p>
            </div>
          </div>

          {/* Situational Music Atmosphere Description */}
          <p className="text-sm sm:text-[15px] leading-relaxed text-[#3B2B22]">
            {activeTrack.atmosphereText}
          </p>

          {/* Select Another Vinyl from the Counter Stack (0 min) */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-[#6B4E3D]">
              吧台旁的黑膠唱片架（切換唱片不消耗時間）：
            </p>
            <div
              className="grid grid-cols-1 sm:grid-cols-3 gap-2"
              role="radiogroup"
              aria-label="選擇黑膠唱片"
            >
              {CAFE_VINYL_TRACKS.map((track) => {
                const isSelected = track.id === activeTrack.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => {
                      retroAudio.playHover();
                      setJustListenedInfo(null);
                      onSelectVinyl(track);
                    }}
                    className={`p-2.5 border-2 text-left transition-all duration-150 cursor-pointer ${
                      isSelected
                        ? 'bg-[#E6D6BE] border-[#3B2B22] shadow-[inset_0_0_0_2px_#556B4E,0_2px_0_0_#3B2B22]'
                        : 'bg-[#FBF7EE] border-[#A8896C] hover:border-[#3B2B22]'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#3B2B22] truncate">
                      {track.title}
                    </p>
                    <p className="font-mono text-[10px] text-[#6B4E3D] mt-0.5 truncate">
                      {track.genreLabel}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Listening Reflection Feedback (if player chose to linger & listen) */}
          {justListenedInfo ? (
            <div className="border-2 border-[#556B4E] bg-[#E6D6BE]/70 p-3.5 space-y-1.5">
              <p className="font-mono text-xs font-bold text-[#3E5138] tabular-nums">
                靜靜聆聽《{justListenedInfo.track.title}》 ·{' '}
                {justListenedInfo.beforeTime} → {justListenedInfo.afterTime}
              </p>
              <p className="text-sm leading-relaxed text-[#3B2B22]">
                {justListenedInfo.track.listeningReflection}
              </p>
            </div>
          ) : (
            <div className="border-t border-[#A8896C]/45 pt-2.5 flex items-center justify-between gap-3 text-xs">
              <span className="text-[#6B4E3D]">
                若想靜靜聽完這首黑膠，將消耗 10 分鐘
              </span>
              <span className="font-mono font-bold text-[#B55B24] tabular-nums shrink-0">
                {formatGameTime(gameTimeMinutes)} → {nextTimePreview}
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-2 text-xs sm:text-sm font-medium text-[#3B2B22] hover:bg-[#D5C0A2] cursor-pointer whitespace-nowrap"
            >
              離開唱盤
            </button>
            <button
              type="button"
              disabled={isTimeLocked}
              onClick={handleConfirmListen}
              className={`inline-flex min-h-[42px] items-center gap-2 border-2 border-[#3B2B22] px-4 py-2 font-display text-xs font-bold tracking-[0.05em] whitespace-nowrap ${
                isTimeLocked
                  ? 'bg-[#A8896C] text-[#F5EFE2]/80 cursor-not-allowed opacity-70'
                  : 'bg-[#556B4E] text-[#FBF7EE] shadow-[0_3px_0_0_#3B2B22] hover:bg-[#3E5138] active:translate-y-[2px] cursor-pointer'
              }`}
            >
              <Disc3 className="h-4 w-4" />
              <span>{isTimeLocked ? '今日探索已結束' : '靜靜聽完這首（+10m）'}</span>
            </button>
          </div>
        </div>
      </RetroModal>
    );
  }

  // ==================== 4. OLD BOOKSHELF ====================
  if (activeObject === 'bookshelf') {
    const activeBook =
      CAFE_BOOKSHELF_ITEMS.find((b) => b.id === selectedBookId) ??
      CAFE_BOOKSHELF_ITEMS[0];

    return (
      <RetroModal
        titleEn="OLD BOOKSHELF"
        titleZh="舊書架（不消耗時間）"
        onClose={onClose}
        maxWidthClass="max-w-[620px]"
      >
        <div className="space-y-4">
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="店內舊書與雜誌清單"
          >
            {CAFE_BOOKSHELF_ITEMS.map((book) => {
              const isSelected = book.id === activeBook.id;
              return (
                <button
                  key={book.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    retroAudio.playHover();
                    setSelectedBookId(book.id);
                    onReadBook(book);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium border-2 transition-colors whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'bg-[#D97838] text-[#FBF7EE] border-[#3B2B22] shadow-[0_2px_0_0_#3B2B22]'
                      : 'bg-[#FBF7EE] text-[#3B2B22] border-[#A8896C] hover:border-[#3B2B22]'
                  }`}
                >
                  {book.category} · {book.title.replace(/[《》]/g, '')}
                </button>
              );
            })}
          </div>

          <article className="border-2 border-[#3B2B22] bg-[#FBF7EE] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#A8896C]/45 pb-2.5">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#556B4E] shrink-0" />
                <h3 className="text-base font-bold text-[#3B2B22]">
                  {activeBook.title}
                </h3>
              </div>
              <span className="font-mono text-xs text-[#6B4E3D] tabular-nums">
                {activeBook.issueLabel}
              </span>
            </div>
            <p className="text-sm sm:text-[15px] leading-relaxed text-[#3B2B22] whitespace-pre-line">
              {activeBook.excerpt}
            </p>
            <div className="border-t border-dashed border-[#A8896C]/60 pt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#556B4E] font-medium">
                {activeBook.marginNote}
              </span>
              <span className="text-[#6B4E3D]">{activeBook.authorNote}</span>
            </div>
          </article>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] border-2 border-[#3B2B22] bg-[#556B4E] px-5 py-1.5 text-xs sm:text-sm font-medium text-[#FBF7EE] shadow-[0_2px_0_0_#3B2B22] hover:bg-[#3E5138] cursor-pointer whitespace-nowrap"
            >
              放回書架
            </button>
          </div>
        </div>
      </RetroModal>
    );
  }

  // ==================== 5. COFFEE COUNTER ====================
  const selectedDrink =
    CAFE_COUNTER_DRINKS.find((d) => d.id === selectedDrinkId) ??
    CAFE_COUNTER_DRINKS[0];
  const nextCounterTime = formatGameTime(
    Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 15)
  );

  const handleConfirmOrder = () => {
    if (isTimeLocked) return;
    const beforeTime = formatGameTime(gameTimeMinutes);
    const afterTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 15));
    retroAudio.playStationChime();
    onOrderDrink(selectedDrink);
    setJustOrderedInfo({
      drink: selectedDrink,
      beforeTime,
      afterTime,
    });
  };

  return (
    <RetroModal
      titleEn="COFFEE COUNTER"
      titleZh="咖啡廳櫃檯"
      onClose={onClose}
      maxWidthClass="max-w-[640px]"
    >
      <div className="space-y-4">
        {/* Counter Equipment & Interior Observation Strip */}
        <div className="border-2 border-[#3B2B22] bg-[#FBF7EE] p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#556B4E]">
              吧台咖啡器具與店內擺設（觀察不消耗時間）
            </p>
            <span className="font-mono text-[11px] text-[#6B4E3D] tabular-nums">
              {formatGameTime(gameTimeMinutes)}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {CAFE_COUNTER_EQUIPMENT.map((eq) => (
              <div
                key={eq.id}
                className="border border-[#A8896C]/65 bg-[#F5EFE2]/80 p-2.5 space-y-1"
              >
                <p className="text-xs font-bold text-[#3B2B22]">{eq.title}</p>
                <p className="text-[11px] leading-relaxed text-[#6B4E3D]">
                  {eq.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Order Drink Selector Grid */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#3B2B22]">
            向吧台點一杯現做飲品（享用將消耗 15 分鐘）：
          </p>
          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
            role="radiogroup"
            aria-label="選擇咖啡廳櫃檯飲品"
          >
            {CAFE_COUNTER_DRINKS.map((drink) => {
              const isSelected = drink.id === selectedDrink.id;
              const orderedCount = orderedDrinkIds.filter(
                (id) => id === drink.id
              ).length;

              return (
                <button
                  key={drink.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    retroAudio.playHover();
                    setSelectedDrinkId(drink.id);
                    setJustOrderedInfo(null);
                  }}
                  className={`flex items-center gap-3 p-3 border-2 text-left transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-[#E6D6BE] border-[#3B2B22] shadow-[inset_0_0_0_2px_#D97838,0_2px_0_0_#3B2B22]'
                      : 'bg-[#FBF7EE] border-[#A8896C] hover:border-[#3B2B22]'
                  }`}
                >
                  <PixelCafeCupSvg
                    cupColor={drink.cupColor}
                    liquidColor={drink.liquidColor}
                    accentColor={drink.accentColor}
                    isIced={drink.tempLabel === '冰飲'}
                  />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-[13px] font-bold text-[#3B2B22] truncate">
                        {drink.name}
                      </span>
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#D97838] stroke-[2.5]" />
                      )}
                    </div>
                    <p className="font-mono text-[11px] text-[#6B4E3D] tabular-nums">
                      ¥{drink.priceYen} · {drink.tempLabel}
                      {orderedCount > 0 ? ` · 已點 ${orderedCount} 杯` : ''}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Drink Description OR Post-Order Feedback */}
        {justOrderedInfo ? (
          <div className="border-2 border-[#556B4E] bg-[#E6D6BE]/75 p-4 space-y-1.5">
            <p className="font-mono text-xs font-bold text-[#3E5138] tabular-nums">
              已享用「{justOrderedInfo.drink.name}」 · 時間更新{' '}
              {justOrderedInfo.beforeTime} → {justOrderedInfo.afterTime}
            </p>
            <p className="text-sm leading-relaxed text-[#3B2B22]">
              {justOrderedInfo.drink.feedbackText}
            </p>
          </div>
        ) : (
          <div className="border-t border-[#A8896C]/45 pt-3 space-y-1">
            <p className="text-xs sm:text-sm text-[#3B2B22]">
              {selectedDrink.description}
            </p>
            <p className="font-mono text-xs text-[#B55B24] tabular-nums">
              預計時間變化：{formatGameTime(gameTimeMinutes)} →{' '}
              {nextCounterTime}（消耗 15 分鐘）
            </p>
          </div>
        )}

        {/* Modal Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-2 text-xs sm:text-sm font-medium text-[#3B2B22] hover:bg-[#D5C0A2] cursor-pointer whitespace-nowrap"
          >
            離開櫃檯
          </button>
          <button
            type="button"
            disabled={isTimeLocked}
            onClick={handleConfirmOrder}
            className={`inline-flex min-h-[42px] items-center gap-2 border-2 border-[#3B2B22] px-5 py-2 font-display text-xs font-bold tracking-[0.05em] whitespace-nowrap ${
              isTimeLocked
                ? 'bg-[#A8896C] text-[#F5EFE2]/80 cursor-not-allowed opacity-70'
                : 'bg-[#D97838] text-[#FBF7EE] shadow-[0_3px_0_0_#3B2B22] hover:bg-[#E88F4F] active:translate-y-[2px] cursor-pointer'
            }`}
          >
            <Coffee className="h-4 w-4" />
            <span>
              {isTimeLocked
                ? '今日探索已結束'
                : `點這杯飲品（¥${selectedDrink.priceYen} · +15m）`}
            </span>
          </button>
        </div>
      </div>
    </RetroModal>
  );
}

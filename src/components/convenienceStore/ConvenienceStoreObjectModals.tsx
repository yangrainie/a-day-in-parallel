import { useState } from 'react';
import {
  BookOpen,
  Check,
  Coffee,
  Mail,
  ShoppingBag,
  Sparkles,
  Store,
} from 'lucide-react';
import {
  CHECKOUT_COUNTER_DETAILS,
  CheckoutDetailItem,
  ConvenienceStoreObjectId,
  KONBINI_DRINKS,
  KONBINI_FOOD_ITEMS,
  KONBINI_MAGAZINES,
  KonbiniDrinkItem,
  KonbiniFoodItem,
  KonbiniMagazineItem,
  MAILBOX_SOLITUDE_REFLECTIONS,
  getMailboxStreetScene,
} from '../../data/convenienceStoreData';
import { formatGameTime } from '../../data/townLocations';
import { END_GAME_TIME_MINUTES } from '../../hooks/useGlobalGameTime';
import { retroAudio } from '../../utils/retroAudio';
import { RetroModal } from '../RetroModal';
import {
  PixelKonbiniDrinkSvg,
  PixelKonbiniFoodSvg,
  PixelPostboxSvg,
} from './ConvenienceStorePropsSvg';

interface ConvenienceStoreObjectModalProps {
  activeObject: ConvenienceStoreObjectId;
  characterName: string;
  gameTimeMinutes: number;
  isJourneyEnded?: boolean;
  purchasedDrinkIds: string[];
  purchasedFoodIds: string[];
  mailboxRestCount: number;
  onBuyDrink: (drink: KonbiniDrinkItem) => void;
  onReadMagazine: (magazine: KonbiniMagazineItem) => void;
  onInspectCheckoutDetail: (detail: CheckoutDetailItem) => void;
  onBuyFood: (food: KonbiniFoodItem) => void;
  onLingerByMailbox: (reflection: string) => void;
  onClose: () => void;
}

export function ConvenienceStoreObjectModal({
  activeObject,
  characterName,
  gameTimeMinutes,
  isJourneyEnded = false,
  purchasedDrinkIds,
  purchasedFoodIds,
  mailboxRestCount,
  onBuyDrink,
  onReadMagazine,
  onInspectCheckoutDetail,
  onBuyFood,
  onLingerByMailbox,
  onClose,
}: ConvenienceStoreObjectModalProps) {
  const isTimeLocked = isJourneyEnded || gameTimeMinutes >= END_GAME_TIME_MINUTES;
  const [selectedDrinkId, setSelectedDrinkId] = useState<string>(
    KONBINI_DRINKS[0].id
  );
  const [justBoughtDrinkInfo, setJustBoughtDrinkInfo] = useState<{
    drink: KonbiniDrinkItem;
    beforeTime: string;
    afterTime: string;
  } | null>(null);

  const [selectedMagazineId, setSelectedMagazineId] = useState<string>(
    KONBINI_MAGAZINES[0].id
  );
  const [selectedCheckoutId, setSelectedCheckoutId] = useState<string>(
    CHECKOUT_COUNTER_DETAILS[0].id
  );

  const [selectedFoodId, setSelectedFoodId] = useState<string>(
    KONBINI_FOOD_ITEMS[0].id
  );
  const [justBoughtFoodInfo, setJustBoughtFoodInfo] = useState<{
    food: KonbiniFoodItem;
    beforeTime: string;
    afterTime: string;
  } | null>(null);

  const [justLingeredInfo, setJustLingeredInfo] = useState<{
    beforeTime: string;
    afterTime: string;
    reflection: string;
  } | null>(null);

  // ==================== 1. DRINK REFRIGERATOR ====================
  if (activeObject === 'drinkFridge') {
    const selectedDrink =
      KONBINI_DRINKS.find((d) => d.id === selectedDrinkId) ?? KONBINI_DRINKS[0];
    const nextTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 10));

    const handleConfirmDrink = () => {
      if (isTimeLocked) return;
      const beforeTime = formatGameTime(gameTimeMinutes);
      const afterTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 10));
      retroAudio.playStationChime();
      onBuyDrink(selectedDrink);
      setJustBoughtDrinkInfo({
        drink: selectedDrink,
        beforeTime,
        afterTime,
      });
    };

    return (
      <RetroModal
        titleEn="DRINK REFRIGERATOR"
        titleZh="冰涼飲料冰箱"
        onClose={onClose}
        maxWidthClass="max-w-[630px]"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B4E3D]">
            <span>
              透明玻璃冰櫃透著涼爽白光，挑選一瓶飲品結帳並享用將消耗 10 分鐘。
            </span>
            <span className="font-mono tabular-nums shrink-0">
              {formatGameTime(gameTimeMinutes)}
            </span>
          </div>

          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
            role="radiogroup"
            aria-label="選擇飲料冰箱飲品"
          >
            {KONBINI_DRINKS.map((drink) => {
              const isSelected = drink.id === selectedDrink.id;
              const boughtCount = purchasedDrinkIds.filter(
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
                    setJustBoughtDrinkInfo(null);
                  }}
                  className={`flex items-center gap-3 p-3 border-2 text-left transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-[#E6D6BE] border-[#3B2B22] shadow-[inset_0_0_0_2px_#D97838,0_2px_0_0_#3B2B22]'
                      : 'bg-[#FBF7EE] border-[#A8896C] hover:border-[#3B2B22]'
                  }`}
                >
                  <PixelKonbiniDrinkSvg drink={drink} />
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
                      ¥{drink.priceYen} · {drink.containerLabel}
                      {boughtCount > 0 ? ` · 已買 ${boughtCount} 瓶` : ''}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {justBoughtDrinkInfo ? (
            <div className="border-2 border-[#556B4E] bg-[#E6D6BE]/75 p-4 space-y-1.5">
              <p className="font-mono text-xs font-bold text-[#3E5138] tabular-nums">
                已購買「{justBoughtDrinkInfo.drink.name}」 · 時間更新{' '}
                {justBoughtDrinkInfo.beforeTime} →{' '}
                {justBoughtDrinkInfo.afterTime}
              </p>
              <p className="text-sm leading-relaxed text-[#3B2B22]">
                {justBoughtDrinkInfo.drink.feedbackText}
              </p>
            </div>
          ) : (
            <div className="border-t border-[#A8896C]/45 pt-3 space-y-1">
              <p className="text-xs sm:text-sm text-[#3B2B22]">
                {selectedDrink.description}
              </p>
              <p className="font-mono text-xs text-[#B55B24] tabular-nums">
                預計時間變化：{formatGameTime(gameTimeMinutes)} → {nextTime}
                （消耗 10 分鐘）
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-2 text-xs sm:text-sm font-medium text-[#3B2B22] hover:bg-[#D5C0A2] cursor-pointer whitespace-nowrap"
            >
              關上冰櫃門
            </button>
            <button
              type="button"
              disabled={isTimeLocked}
              onClick={handleConfirmDrink}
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
                  : `拿這瓶結帳（¥${selectedDrink.priceYen} · +10m）`}
              </span>
            </button>
          </div>
        </div>
      </RetroModal>
    );
  }

  // ==================== 2. MAGAZINE RACK ====================
  if (activeObject === 'magazineRack') {
    const activeMag =
      KONBINI_MAGAZINES.find((m) => m.id === selectedMagazineId) ??
      KONBINI_MAGAZINES[0];

    return (
      <RetroModal
        titleEn="MAGAZINE RACK"
        titleZh="1996 窗邊雜誌架（不消耗時間）"
        onClose={onClose}
        maxWidthClass="max-w-[620px]"
      >
        <div className="space-y-4">
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="1996 便利商店雜誌清單"
          >
            {KONBINI_MAGAZINES.map((mag) => {
              const isSelected = mag.id === activeMag.id;
              return (
                <button
                  key={mag.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    retroAudio.playHover();
                    setSelectedMagazineId(mag.id);
                    onReadMagazine(mag);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium border-2 transition-colors whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'bg-[#D97838] text-[#FBF7EE] border-[#3B2B22] shadow-[0_2px_0_0_#3B2B22]'
                      : 'bg-[#FBF7EE] text-[#3B2B22] border-[#A8896C] hover:border-[#3B2B22]'
                  }`}
                >
                  {mag.category} · {mag.title.replace(/[《》]/g, '')}
                </button>
              );
            })}
          </div>

          <article className="border-2 border-[#3B2B22] bg-[#FBF7EE] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#A8896C]/45 pb-2.5">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#556B4E] shrink-0" />
                <h3 className="text-base font-bold text-[#3B2B22]">
                  {activeMag.title}
                </h3>
              </div>
              <span className="font-mono text-xs text-[#6B4E3D] tabular-nums">
                {activeMag.issueLabel} · ¥{activeMag.priceYen}
              </span>
            </div>

            <p className="text-xs font-bold text-[#B55B24] bg-[#E6D6BE]/55 border-l-4 border-[#D97838] px-3 py-1.5">
              {activeMag.highlightLine}
            </p>

            <p className="text-sm sm:text-[15px] leading-relaxed text-[#3B2B22]">
              {activeMag.body}
            </p>

            <p className="text-xs text-[#556B4E] font-medium pt-1 border-t border-dashed border-[#A8896C]/60">
              {activeMag.footNote}
            </p>
          </article>

          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-[#6B4E3D]">
              站在窗邊翻閱當期雜誌，是 1996 年日本街角超商再熟悉不過的日常。
            </p>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] border-2 border-[#3B2B22] bg-[#556B4E] px-5 py-1.5 text-xs sm:text-sm font-medium text-[#FBF7EE] shadow-[0_2px_0_0_#3B2B22] hover:bg-[#3E5138] cursor-pointer whitespace-nowrap"
            >
              放回雜誌架
            </button>
          </div>
        </div>
      </RetroModal>
    );
  }

  // ==================== 3. CHECKOUT COUNTER ====================
  if (activeObject === 'checkoutCounter') {
    const activeDetail =
      CHECKOUT_COUNTER_DETAILS.find((d) => d.id === selectedCheckoutId) ??
      CHECKOUT_COUNTER_DETAILS[0];

    return (
      <RetroModal
        titleEn="CHECKOUT COUNTER"
        titleZh="收銀台日常觀察（不消耗時間）"
        onClose={onClose}
        maxWidthClass="max-w-[600px]"
      >
        <div className="space-y-4">
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="收銀台觀察細節"
          >
            {CHECKOUT_COUNTER_DETAILS.map((item) => {
              const isSelected = item.id === activeDetail.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    retroAudio.playHover();
                    setSelectedCheckoutId(item.id);
                    onInspectCheckoutDetail(item);
                  }}
                  className={`px-3.5 py-1.5 text-xs font-medium border-2 transition-colors whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'bg-[#556B4E] text-[#FBF7EE] border-[#3B2B22] shadow-[0_2px_0_0_#3B2B22]'
                      : 'bg-[#E6D6BE]/70 text-[#3B2B22] border-[#A8896C] hover:border-[#3B2B22]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="border-2 border-[#3B2B22] bg-[#FBF7EE] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-[#A8896C]/45 pb-2">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-[#3B2B22]">
                <Store className="h-4 w-4 text-[#D97838] shrink-0" />
                <span>{activeDetail.title}</span>
              </span>
              <span className="font-mono text-xs text-[#6B4E3D] tabular-nums shrink-0">
                {formatGameTime(gameTimeMinutes)}
              </span>
            </div>

            <p className="text-sm sm:text-[15px] leading-relaxed text-[#3B2B22]">
              {activeDetail.description}
            </p>

            <div className="border-l-4 border-[#556B4E] bg-[#E6D6BE]/45 px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#3E5138]">
              {activeDetail.atmosphereDetail}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <p className="text-xs text-[#6B4E3D]">
              若想聽更多店裡與常客的趣事，也可以直接點擊年輕店員聊天。
            </p>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-1.5 text-xs font-medium text-[#3B2B22] hover:bg-[#D5C0A2] cursor-pointer whitespace-nowrap"
            >
              離開收銀台
            </button>
          </div>
        </div>
      </RetroModal>
    );
  }

  // ==================== 4. FOOD SHELF (BENTO & ONIGIRI) ====================
  if (activeObject === 'foodShelf') {
    const selectedFood =
      KONBINI_FOOD_ITEMS.find((f) => f.id === selectedFoodId) ??
      KONBINI_FOOD_ITEMS[0];
    const nextTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 15));

    const handleConfirmFood = () => {
      if (isTimeLocked) return;
      const beforeTime = formatGameTime(gameTimeMinutes);
      const afterTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 15));
      retroAudio.playStationChime();
      onBuyFood(selectedFood);
      setJustBoughtFoodInfo({
        food: selectedFood,
        beforeTime,
        afterTime,
      });
    };

    return (
      <RetroModal
        titleEn="BENTO & ONIGIRI SHELF"
        titleZh="便當與飯糰區"
        onClose={onClose}
        maxWidthClass="max-w-[630px]"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B4E3D]">
            <span>
              當日新鮮配送的飯糰、便當與麵包整齊陳列，選購並慢慢品嘗將消耗 15 分鐘。
            </span>
            <span className="font-mono tabular-nums shrink-0">
              {formatGameTime(gameTimeMinutes)}
            </span>
          </div>

          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
            role="radiogroup"
            aria-label="選擇便當或飯糰"
          >
            {KONBINI_FOOD_ITEMS.map((food) => {
              const isSelected = food.id === selectedFood.id;
              const boughtCount = purchasedFoodIds.filter(
                (id) => id === food.id
              ).length;

              return (
                <button
                  key={food.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    retroAudio.playHover();
                    setSelectedFoodId(food.id);
                    setJustBoughtFoodInfo(null);
                  }}
                  className={`flex items-center gap-3 p-3 border-2 text-left transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-[#E6D6BE] border-[#3B2B22] shadow-[inset_0_0_0_2px_#D97838,0_2px_0_0_#3B2B22]'
                      : 'bg-[#FBF7EE] border-[#A8896C] hover:border-[#3B2B22]'
                  }`}
                >
                  <PixelKonbiniFoodSvg food={food} />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-[13px] font-bold text-[#3B2B22] truncate">
                        {food.name}
                      </span>
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#D97838] stroke-[2.5]" />
                      )}
                    </div>
                    <p className="font-mono text-[11px] text-[#6B4E3D] tabular-nums">
                      ¥{food.priceYen} · {food.categoryLabel}
                      {boughtCount > 0 ? ` · 已買 ${boughtCount} 份` : ''}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {justBoughtFoodInfo ? (
            <div className="border-2 border-[#556B4E] bg-[#E6D6BE]/75 p-4 space-y-1.5">
              <p className="font-mono text-xs font-bold text-[#3E5138] tabular-nums">
                已享用「{justBoughtFoodInfo.food.name}」 · 時間更新{' '}
                {justBoughtFoodInfo.beforeTime} → {justBoughtFoodInfo.afterTime}
              </p>
              <p className="text-sm leading-relaxed text-[#3B2B22]">
                {justBoughtFoodInfo.food.feedbackText}
              </p>
            </div>
          ) : (
            <div className="border-t border-[#A8896C]/45 pt-3 space-y-1">
              <p className="text-xs sm:text-sm text-[#3B2B22]">
                {selectedFood.description}
              </p>
              <p className="font-mono text-xs text-[#B55B24] tabular-nums">
                預計時間變化：{formatGameTime(gameTimeMinutes)} → {nextTime}
                （消耗 15 分鐘）
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-2 text-xs sm:text-sm font-medium text-[#3B2B22] hover:bg-[#D5C0A2] cursor-pointer whitespace-nowrap"
            >
              先不購買
            </button>
            <button
              type="button"
              disabled={isTimeLocked}
              onClick={handleConfirmFood}
              className={`inline-flex min-h-[42px] items-center gap-2 border-2 border-[#3B2B22] px-5 py-2 font-display text-xs font-bold tracking-[0.05em] whitespace-nowrap ${
                isTimeLocked
                  ? 'bg-[#A8896C] text-[#F5EFE2]/80 cursor-not-allowed opacity-70'
                  : 'bg-[#D97838] text-[#FBF7EE] shadow-[0_3px_0_0_#3B2B22] hover:bg-[#E88F4F] active:translate-y-[2px] cursor-pointer'
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
              <span>
                {isTimeLocked
                  ? '今日探索已結束'
                  : `購買並享用（¥${selectedFood.priceYen} · +15m）`}
              </span>
            </button>
          </div>
        </div>
      </RetroModal>
    );
  }

  // ==================== 5. STREET MAILBOX ====================
  const streetInfo = getMailboxStreetScene(gameTimeMinutes);
  const nextMailboxTime = formatGameTime(
    Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 10)
  );

  const handleConfirmLinger = () => {
    if (isTimeLocked) return;
    const beforeTime = formatGameTime(gameTimeMinutes);
    const afterTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 10));
    const reflection =
      MAILBOX_SOLITUDE_REFLECTIONS[
        mailboxRestCount % MAILBOX_SOLITUDE_REFLECTIONS.length
      ];
    retroAudio.playStationChime();
    onLingerByMailbox(reflection);
    setJustLingeredInfo({ beforeTime, afterTime, reflection });
  };

  return (
    <RetroModal
      titleEn="STREET MAILBOX"
      titleZh="店外復古郵筒"
      onClose={onClose}
      maxWidthClass="max-w-[580px]"
    >
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-4 border-2 border-[#3B2B22] bg-[#FBF7EE] p-4">
          <PixelPostboxSvg className="h-24 w-20" />
          <div className="space-y-2 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B55B24]">
                <Mail className="h-3.5 w-3.5" />
                <span>{streetInfo.periodLabel}</span>
              </span>
              <span className="font-mono text-[11px] text-[#556B4E] font-semibold">
                {streetInfo.collectionNote}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-[#3B2B22]">
              {streetInfo.streetScene}
            </p>
          </div>
        </div>

        {justLingeredInfo ? (
          <>
            <div className="border-2 border-[#556B4E] bg-[#E6D6BE]/70 p-4 space-y-2">
              <p className="font-mono text-xs font-bold text-[#3E5138] tabular-nums">
                在郵筒旁吹風停留 10 分鐘 · {justLingeredInfo.beforeTime} →{' '}
                {justLingeredInfo.afterTime}
              </p>
              <p className="text-sm leading-relaxed text-[#3B2B22]">
                {justLingeredInfo.reflection}
              </p>
            </div>
            <p className="text-xs text-[#6B4E3D]">
              {characterName} 在街角感受了一會兒微風與 1996 年的街道氣息。
            </p>
          </>
        ) : (
          <div className="border-y border-[#A8896C]/45 py-3 flex items-center justify-between gap-4 text-xs sm:text-sm">
            <span className="text-[#6B4E3D]">
              站在店外郵筒旁吹風看街景將消耗 10 分鐘
            </span>
            <span className="font-mono font-bold text-[#B55B24] tabular-nums shrink-0">
              {formatGameTime(gameTimeMinutes)} → {nextMailboxTime}
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-2 text-xs sm:text-sm font-medium text-[#3B2B22] hover:bg-[#D5C0A2] cursor-pointer whitespace-nowrap"
          >
            回到店門口
          </button>
          <button
            type="button"
            disabled={isTimeLocked}
            onClick={handleConfirmLinger}
            className={`inline-flex min-h-[42px] items-center gap-2 border-2 border-[#3B2B22] px-5 py-2 font-display text-xs font-bold tracking-[0.05em] whitespace-nowrap ${
              isTimeLocked
                ? 'bg-[#A8896C] text-[#F5EFE2]/80 cursor-not-allowed opacity-70'
                : 'bg-[#556B4E] text-[#FBF7EE] shadow-[0_3px_0_0_#3B2B22] hover:bg-[#3E5138] active:translate-y-[2px] cursor-pointer'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {isTimeLocked
                ? '今日探索已結束'
                : justLingeredInfo
                ? '再吹風看 10 分鐘'
                : '在郵筒旁吹風看街景（+10m）'}
            </span>
          </button>
        </div>
      </div>
    </RetroModal>
  );
}

import { useState } from 'react';
import { Check, Clock, Coffee, Sparkles } from 'lucide-react';
import {
  BENCH_REST_REFLECTIONS,
  STATION_NOTICES,
  StationNotice,
  StationObjectId,
  TRAIN_SCHEDULES,
  VENDING_DRINKS,
  VendingDrink,
} from '../../data/trainStationData';
import { formatGameTime } from '../../data/townLocations';
import { END_GAME_TIME_MINUTES } from '../../hooks/useGlobalGameTime';
import { retroAudio } from '../../utils/retroAudio';
import { RetroModal } from '../RetroModal';

interface StationObjectModalProps {
  activeObject: StationObjectId;
  characterName: string;
  gameTimeMinutes: number;
  isJourneyEnded?: boolean;
  restCount: number;
  purchasedDrinkIds: string[];
  onRestOnBench: (reflection: string) => void;
  onBuyDrink: (drink: VendingDrink) => void;
  onReadNotice?: (notice: StationNotice) => void;
  onClose: () => void;
}

/** Inline 16-bit Pixel Art Can Icon for Vending Machine drinks */
function PixelDrinkCan({ drink }: { drink: VendingDrink }) {
  return (
    <svg
      width="28"
      height="38"
      viewBox="0 0 14 19"
      shapeRendering="crispEdges"
      className="pixel-art shrink-0"
      aria-hidden="true"
    >
      <rect x="2" y="1" width="10" height="17" fill="#3B2B22" />
      <rect x="3" y="2" width="8" height="2" fill="#E6D6BE" />
      <rect x="3" y="4" width="8" height="12" fill={drink.canPrimary} />
      <rect x="3" y="7" width="8" height="5" fill={drink.canAccent} />
      <rect x="5" y="9" width="4" height="2" fill={drink.canLabelColor} />
      <rect x="4" y="4" width="1" height="11" fill="#FBF7EE" opacity="0.45" />
      <rect x="3" y="16" width="8" height="1" fill="#A8896C" />
    </svg>
  );
}

/** Crisp 16-bit Live Analog Station Clock SVG matching gameTimeMinutes */
export function AnalogStationClockSvg({
  gameTimeMinutes,
  className = 'h-32 w-32',
}: {
  gameTimeMinutes: number;
  className?: string;
}) {
  const normalized = ((gameTimeMinutes % (12 * 60)) + 12 * 60) % (12 * 60);
  const hours = normalized / 60;
  const minutes = gameTimeMinutes % 60;
  const hourAngle = hours * 30; // 360 / 12
  const minuteAngle = minutes * 6; // 360 / 60

  return (
    <svg
      viewBox="0 0 64 64"
      className={`select-none ${className}`}
      role="img"
      aria-label={`月台時鐘顯示 ${formatGameTime(gameTimeMinutes)}`}
    >
      {/* Outer Wooden Rim */}
      <circle
        cx="32"
        cy="32"
        r="30"
        fill="#6B4E3D"
        stroke="#3B2B22"
        strokeWidth="3"
      />
      {/* Cream Dial */}
      <circle
        cx="32"
        cy="32"
        r="25"
        fill="#F5EFE2"
        stroke="#3B2B22"
        strokeWidth="2"
      />
      {/* 12 Hour Ticks */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i * 30 * Math.PI) / 180;
        const isMajor = i % 3 === 0;
        const rInner = isMajor ? 18 : 20.5;
        const rOuter = 23;
        const x1 = 32 + Math.sin(angle) * rInner;
        const y1 = 32 - Math.cos(angle) * rInner;
        const x2 = 32 + Math.sin(angle) * rOuter;
        const y2 = 32 - Math.cos(angle) * rOuter;
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#3B2B22"
            strokeWidth={isMajor ? 2.4 : 1.4}
            strokeLinecap="square"
          />
        );
      })}
      {/* Hour Hand */}
      <line
        x1="32"
        y1="32"
        x2="32"
        y2="17"
        stroke="#3B2B22"
        strokeWidth="3.2"
        strokeLinecap="square"
        transform={`rotate(${hourAngle} 32 32)`}
      />
      {/* Minute Hand */}
      <line
        x1="32"
        y1="32"
        x2="32"
        y2="12"
        stroke="#D97838"
        strokeWidth="2.4"
        strokeLinecap="square"
        transform={`rotate(${minuteAngle} 32 32)`}
      />
      {/* Center Pin */}
      <circle cx="32" cy="32" r="2.8" fill="#3B2B22" />
      <circle cx="32" cy="32" r="1.2" fill="#FBF7EE" />
    </svg>
  );
}

function getAfternoonMood(gameTimeMinutes: number): {
  periodLabel: string;
  atmosphereNote: string;
} {
  if (gameTimeMinutes < 14 * 60) {
    return {
      periodLabel: '初午後・晴朗微風',
      atmosphereNote:
        '一點鐘左右的陽光正落在月台邊緣，車站四周安靜清澈，適合慢慢規劃今天的路線。',
    };
  }
  if (gameTimeMinutes < 15 * 60 + 30) {
    return {
      periodLabel: '午後漫步時段',
      atmosphereNote:
        '氣溫帶著夏日的暖意，木造屋簷下投出柔和陰影，小鎮各處正是最悠閒的時刻。',
    };
  }
  return {
    periodLabel: '晚午後・金黃斜陽',
    atmosphereNote:
      '日光逐漸染上奶茶與暖橘色調，再過不久就能看見夕色映在鐵軌與遠方屋瓦上。',
  };
}

export function StationObjectModal({
  activeObject,
  characterName,
  gameTimeMinutes,
  isJourneyEnded = false,
  restCount,
  purchasedDrinkIds,
  onRestOnBench,
  onBuyDrink,
  onReadNotice,
  onClose,
}: StationObjectModalProps) {
  const isTimeLocked = isJourneyEnded || gameTimeMinutes >= END_GAME_TIME_MINUTES;
  // Local state per modal interaction
  const [direction, setDirection] = useState<'north' | 'south'>('north');
  const [justRestedInfo, setJustRestedInfo] = useState<{
    beforeTime: string;
    afterTime: string;
    reflection: string;
  } | null>(null);
  const [selectedDrinkId, setSelectedDrinkId] = useState<string>(
    VENDING_DRINKS[0].id
  );
  const [justPurchasedInfo, setJustPurchasedInfo] = useState<{
    drink: VendingDrink;
    beforeTime: string;
    afterTime: string;
  } | null>(null);
  const [selectedNoticeId, setSelectedNoticeId] = useState<string>(
    STATION_NOTICES[0].id
  );

  // ==================== 1. TIMETABLE ====================
  if (activeObject === 'timetable') {
    const filtered = TRAIN_SCHEDULES.filter((t) => t.direction === direction);
    const nextTrainId =
      filtered.find((t) => t.timeMinutes >= gameTimeMinutes)?.id ?? null;

    return (
      <RetroModal
        titleEn="TRAIN TIMETABLE"
        titleZh="電車時刻表（不消耗時間）"
        onClose={onClose}
        maxWidthClass="max-w-[600px]"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="flex items-center gap-2"
              role="tablist"
              aria-label="行駛方向篩選"
            >
              <button
                type="button"
                role="tab"
                aria-selected={direction === 'north'}
                onClick={() => {
                  retroAudio.playHover();
                  setDirection('north');
                }}
                className={`px-3.5 py-1.5 text-xs font-medium border-2 transition-colors whitespace-nowrap cursor-pointer ${
                  direction === 'north'
                    ? 'bg-[#556B4E] text-[#FBF7EE] border-[#3B2B22] shadow-[0_2px_0_0_#3B2B22]'
                    : 'bg-[#E6D6BE]/70 text-[#3B2B22] border-[#A8896C] hover:border-[#3B2B22]'
                }`}
              >
                上行 · 往市區方向
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={direction === 'south'}
                onClick={() => {
                  retroAudio.playHover();
                  setDirection('south');
                }}
                className={`px-3.5 py-1.5 text-xs font-medium border-2 transition-colors whitespace-nowrap cursor-pointer ${
                  direction === 'south'
                    ? 'bg-[#556B4E] text-[#FBF7EE] border-[#3B2B22] shadow-[0_2px_0_0_#3B2B22]'
                    : 'bg-[#E6D6BE]/70 text-[#3B2B22] border-[#A8896C] hover:border-[#3B2B22]'
                }`}
              >
                下行 · 往海濱方向
              </button>
            </div>

            <p className="font-mono text-xs text-[#6B4E3D] tabular-nums">
              現在時間 {formatGameTime(gameTimeMinutes)}
            </p>
          </div>

          {/* Schedule Table */}
          <div className="border-2 border-[#3B2B22] bg-[#FBF7EE] overflow-hidden">
            <div className="grid grid-cols-12 gap-2 border-b-2 border-[#3B2B22] bg-[#E6D6BE] px-3.5 py-2 text-[11px] font-bold text-[#3B2B22]">
              <span className="col-span-3">發車時間</span>
              <span className="col-span-3">車種</span>
              <span className="col-span-3">開往</span>
              <span className="col-span-3 text-right">狀態</span>
            </div>
            <div className="divide-y divide-[#A8896C]/35">
              {filtered.map((train) => {
                const isPast = train.timeMinutes < gameTimeMinutes;
                const isNext = train.id === nextTrainId;
                const diffMins = train.timeMinutes - gameTimeMinutes;

                return (
                  <div
                    key={train.id}
                    className={`grid grid-cols-12 gap-2 px-3.5 py-2.5 text-xs sm:text-[13px] items-center ${
                      isNext
                        ? 'bg-[#D97838]/14 font-semibold text-[#3B2B22]'
                        : isPast
                        ? 'text-[#A8896C]'
                        : 'text-[#3B2B22]'
                    }`}
                  >
                    <span className="col-span-3 font-mono tabular-nums font-bold">
                      {formatGameTime(train.timeMinutes)}
                    </span>
                    <span className="col-span-3 truncate">{train.trainType}</span>
                    <span className="col-span-3 truncate">
                      {train.destination}
                    </span>
                    <span className="col-span-3 text-right font-mono text-[11px] tabular-nums whitespace-nowrap">
                      {isPast ? (
                        '已發車'
                      ) : isNext ? (
                        <span className="text-[#B55B24] font-bold">
                          下班 · {diffMins} 分後
                        </span>
                      ) : (
                        <span className="text-[#556B4E]">{train.platform}</span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <p className="text-xs text-[#6B4E3D]">
              時刻表會隨目前遊戲時間即時更新班次狀態。
            </p>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-1.5 text-xs font-medium text-[#3B2B22] hover:bg-[#D5C0A2] cursor-pointer whitespace-nowrap"
            >
              關閉時刻表
            </button>
          </div>
        </div>
      </RetroModal>
    );
  }

  // ==================== 2. WAITING BENCH ====================
  if (activeObject === 'bench') {
    const handleConfirmRest = () => {
      if (isTimeLocked) return;
      const beforeTime = formatGameTime(gameTimeMinutes);
      const afterTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 15));
      const reflection =
        BENCH_REST_REFLECTIONS[restCount % BENCH_REST_REFLECTIONS.length];
      retroAudio.playStationChime();
      onRestOnBench(reflection);
      setJustRestedInfo({ beforeTime, afterTime, reflection });
    };

    return (
      <RetroModal
        titleEn="WAITING BENCH"
        titleZh="月台候車椅"
        onClose={onClose}
        maxWidthClass="max-w-[540px]"
      >
        <div className="space-y-4">
          {justRestedInfo ? (
            <>
              <div className="border-2 border-[#556B4E] bg-[#E6D6BE]/65 p-4 space-y-2.5">
                <p className="font-mono text-xs font-bold text-[#3E5138] tabular-nums">
                  已小憩 15 分鐘 · {justRestedInfo.beforeTime} →{' '}
                  {justRestedInfo.afterTime}
                </p>
                <p className="text-sm sm:text-[15px] leading-relaxed text-[#3B2B22]">
                  {justRestedInfo.reflection}
                </p>
              </div>
              <p className="text-xs text-[#6B4E3D]">
                {characterName} 感到精神放鬆了許多。想再多坐一會兒，或起身繼續逛逛月台？
              </p>
            </>
          ) : (
            <>
              <p className="text-sm sm:text-[15px] leading-relaxed text-[#3B2B22]">
                漆著橄欖綠漆面的木質候車椅靜靜擺在月台屋簷下，一半浸在陽光裡、一半落在陰涼處。
              </p>
              <div className="border-y border-[#A8896C]/45 py-3 flex items-center justify-between gap-4 text-xs sm:text-sm">
                <span className="text-[#6B4E3D]">
                  {isTimeLocked ? '今日探索已結束，無法再推進時間' : '坐下休息將消耗時間'}
                </span>
                <span className="font-mono font-bold text-[#B55B24] tabular-nums">
                  {formatGameTime(gameTimeMinutes)} →{' '}
                  {formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 15))}（+15 分鐘）
                </span>
              </div>
            </>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-2 text-xs sm:text-sm font-medium text-[#3B2B22] hover:bg-[#D5C0A2] active:translate-y-[1px] cursor-pointer whitespace-nowrap"
            >
              {justRestedInfo ? '起身離開' : '先不休息'}
            </button>
            <button
              type="button"
              disabled={isTimeLocked}
              onClick={handleConfirmRest}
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
                  : justRestedInfo
                  ? '再休息 15 分鐘'
                  : '坐下休息 15 分鐘'}
              </span>
            </button>
          </div>
        </div>
      </RetroModal>
    );
  }

  // ==================== 3. VENDING MACHINE ====================
  if (activeObject === 'vendingMachine') {
    const selectedDrink =
      VENDING_DRINKS.find((d) => d.id === selectedDrinkId) ?? VENDING_DRINKS[0];

    const handlePurchase = () => {
      if (isTimeLocked) return;
      const beforeTime = formatGameTime(gameTimeMinutes);
      const afterTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 15));
      retroAudio.playStationChime();
      onBuyDrink(selectedDrink);
      setJustPurchasedInfo({
        drink: selectedDrink,
        beforeTime,
        afterTime,
      });
    };

    return (
      <RetroModal
        titleEn="VENDING MACHINE"
        titleZh="1996 自動販賣機"
        onClose={onClose}
        maxWidthClass="max-w-[620px]"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 text-xs text-[#6B4E3D]">
            <span>點選櫥窗內的復古罐裝飲料，購買並享用將消耗 15 分鐘。</span>
            <span className="font-mono tabular-nums shrink-0">
              {formatGameTime(gameTimeMinutes)}
            </span>
          </div>

          {/* 4-Drink Grid */}
          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
            role="radiogroup"
            aria-label="選擇自動販賣機飲料"
          >
            {VENDING_DRINKS.map((drink) => {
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
                    setJustPurchasedInfo(null);
                  }}
                  className={`flex items-center gap-3 p-3 border-2 text-left transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-[#E6D6BE] border-[#3B2B22] shadow-[inset_0_0_0_2px_#D97838,0_2px_0_0_#3B2B22]'
                      : 'bg-[#FBF7EE] border-[#A8896C] hover:border-[#3B2B22]'
                  }`}
                >
                  <PixelDrinkCan drink={drink} />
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
                      {boughtCount > 0 ? ` · 已買 ${boughtCount} 罐` : ''}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Drink Description or Purchase Feedback */}
          {justPurchasedInfo ? (
            <div className="border-2 border-[#556B4E] bg-[#E6D6BE]/75 p-4 space-y-1.5">
              <p className="font-mono text-xs font-bold text-[#3E5138] tabular-nums">
                已購買「{justPurchasedInfo.drink.name}」 · 時間更新{' '}
                {justPurchasedInfo.beforeTime} → {justPurchasedInfo.afterTime}
              </p>
              <p className="text-sm leading-relaxed text-[#3B2B22]">
                {justPurchasedInfo.drink.feedbackText}
              </p>
            </div>
          ) : (
            <div className="border-t border-[#A8896C]/45 pt-3 space-y-1">
              <p className="text-xs sm:text-sm text-[#3B2B22]">
                {selectedDrink.description}
              </p>
              <p className="font-mono text-xs text-[#B55B24] tabular-nums">
                {isTimeLocked
                  ? '今日探索已結束，無法再進行會推進時間的購買互動。'
                  : `預計時間變化：${formatGameTime(gameTimeMinutes)} → ${formatGameTime(
                      Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 15)
                    )}（消耗 15 分鐘）`}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-2 text-xs sm:text-sm font-medium text-[#3B2B22] hover:bg-[#D5C0A2] cursor-pointer whitespace-nowrap"
            >
              關閉販賣機
            </button>
            <button
              type="button"
              disabled={isTimeLocked}
              onClick={handlePurchase}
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
                  : `購買飲料（¥${selectedDrink.priceYen} · +15m）`}
              </span>
            </button>
          </div>
        </div>
      </RetroModal>
    );
  }

  // ==================== 4. NOTICE BOARD ====================
  if (activeObject === 'noticeBoard') {
    const activeNotice =
      STATION_NOTICES.find((n) => n.id === selectedNoticeId) ??
      STATION_NOTICES[0];

    return (
      <RetroModal
        titleEn="NOTICE BOARD"
        titleZh="車站公告欄（不消耗時間）"
        onClose={onClose}
        maxWidthClass="max-w-[600px]"
      >
        <div className="space-y-4">
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="小鎮公告清單"
          >
            {STATION_NOTICES.map((notice) => {
              const isSelected = notice.id === activeNotice.id;
              return (
                <button
                  key={notice.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    retroAudio.playHover();
                    setSelectedNoticeId(notice.id);
                    onReadNotice?.(notice);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium border-2 transition-colors whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'bg-[#D97838] text-[#FBF7EE] border-[#3B2B22] shadow-[0_2px_0_0_#3B2B22]'
                      : 'bg-[#FBF7EE] text-[#3B2B22] border-[#A8896C] hover:border-[#3B2B22]'
                  }`}
                >
                  {notice.category} · {notice.title}
                </button>
              );
            })}
          </div>

          <article className="border-2 border-[#3B2B22] bg-[#FBF7EE] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#A8896C]/45 pb-2.5">
              <h3 className="text-base font-bold text-[#3B2B22]">
                {activeNotice.title}
              </h3>
              <span className="font-mono text-xs text-[#6B4E3D] tabular-nums">
                {activeNotice.date}
              </span>
            </div>
            <p className="text-sm sm:text-[15px] leading-relaxed text-[#3B2B22]">
              {activeNotice.body}
            </p>
            <p className="text-xs text-[#556B4E] font-medium pt-1">
              張貼單位：{activeNotice.issuer}
            </p>
          </article>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] border-2 border-[#3B2B22] bg-[#556B4E] px-5 py-1.5 text-xs sm:text-sm font-medium text-[#FBF7EE] shadow-[0_2px_0_0_#3B2B22] hover:bg-[#3E5138] cursor-pointer whitespace-nowrap"
            >
              收起公告
            </button>
          </div>
        </div>
      </RetroModal>
    );
  }

  // ==================== 5. PLATFORM CLOCK ====================
  const mood = getAfternoonMood(gameTimeMinutes);
  const elapsedMins = Math.max(0, gameTimeMinutes - 13 * 60);

  return (
    <RetroModal
      titleEn="PLATFORM CLOCK"
      titleZh="月台時鐘（不消耗時間）"
      onClose={onClose}
      maxWidthClass="max-w-[520px]"
    >
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row items-center gap-5 border-2 border-[#3B2B22] bg-[#FBF7EE] p-5">
          <AnalogStationClockSvg
            gameTimeMinutes={gameTimeMinutes}
            className="h-32 w-32 shrink-0"
          />
          <div className="space-y-2 text-center sm:text-left">
            <p className="font-mono text-xs tracking-[0.16em] text-[#556B4E]">
              1996.08.24 · STATION TIME
            </p>
            <p className="font-display text-3xl sm:text-4xl font-bold tracking-[0.08em] text-[#3B2B22] tabular-nums">
              {formatGameTime(gameTimeMinutes)}
            </p>
            <p className="text-xs font-semibold text-[#B55B24]">
              {mood.periodLabel}
            </p>
            <p className="font-mono text-[11px] text-[#6B4E3D] tabular-nums">
              {elapsedMins > 0
                ? `距離 13:00 已度過 ${elapsedMins} 分鐘`
                : '剛抵達小鎮的初始午後時刻'}
            </p>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[#3B2B22]">
          {mood.atmosphereNote}
        </p>

        <div className="flex items-center justify-between gap-3 pt-1">
          <span className="inline-flex items-center gap-1.5 text-xs text-[#6B4E3D]">
            <Clock className="h-3.5 w-3.5 text-[#556B4E]" />
            <span>休息或購買飲料皆會推進 15 分鐘</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-1.5 text-xs font-medium text-[#3B2B22] hover:bg-[#D5C0A2] cursor-pointer whitespace-nowrap"
          >
            關閉時鐘
          </button>
        </div>
      </div>
    </RetroModal>
  );
}

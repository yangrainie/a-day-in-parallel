import { useState } from 'react';
import {
  Check,
  ClipboardList,
  Sparkles,
  Sun,
  Trees,
  Waves,
  Wind,
} from 'lucide-react';
import {
  LARGE_TREE_OBSERVATIONS,
  LargeTreeObservation,
  PARK_BENCH_REFLECTIONS,
  PARK_BULLETIN_NOTICES,
  ParkNoticeItem,
  ParkObjectId,
  POND_SOLITUDE_REFLECTIONS,
  SWING_PACE_OPTIONS,
  SwingPaceOption,
  getParkBenchAtmosphere,
  getPondAtmosphere,
} from '../../data/parkData';
import { formatGameTime } from '../../data/townLocations';
import { END_GAME_TIME_MINUTES } from '../../hooks/useGlobalGameTime';
import { retroAudio } from '../../utils/retroAudio';
import { RetroModal } from '../RetroModal';
import { PixelPondViewSvg, PixelSwingViewSvg } from './ParkScenePropsSvg';

interface ParkObjectModalProps {
  activeObject: ParkObjectId;
  characterName: string;
  gameTimeMinutes: number;
  isJourneyEnded?: boolean;
  benchRestCount: number;
  pondRestCount: number;
  onRestOnBench: (reflection: string) => void;
  onLingerByPond: (reflection: string) => void;
  onReadNotice: (notice: ParkNoticeItem) => void;
  onInspectTreeDetail: (detail: LargeTreeObservation) => void;
  onRideSwing: (option: SwingPaceOption) => void;
  onClose: () => void;
}

export function ParkObjectModal({
  activeObject,
  characterName,
  gameTimeMinutes,
  isJourneyEnded = false,
  benchRestCount,
  pondRestCount,
  onRestOnBench,
  onLingerByPond,
  onReadNotice,
  onInspectTreeDetail,
  onRideSwing,
  onClose,
}: ParkObjectModalProps) {
  const isTimeLocked = isJourneyEnded || gameTimeMinutes >= END_GAME_TIME_MINUTES;
  const [justRestedBench, setJustRestedBench] = useState<{
    beforeTime: string;
    afterTime: string;
    reflection: string;
  } | null>(null);

  const [justLingeredPond, setJustLingeredPond] = useState<{
    beforeTime: string;
    afterTime: string;
    reflection: string;
  } | null>(null);

  const [selectedNoticeId, setSelectedNoticeId] = useState<string>(
    PARK_BULLETIN_NOTICES[0].id
  );

  const [selectedTreeId, setSelectedTreeId] = useState<string>(
    LARGE_TREE_OBSERVATIONS[0].id
  );

  const [selectedSwingId, setSelectedSwingId] = useState<string>(
    SWING_PACE_OPTIONS[0].id
  );
  const [justSwungInfo, setJustSwungInfo] = useState<{
    option: SwingPaceOption;
    beforeTime: string;
    afterTime: string;
  } | null>(null);

  // ==================== 1. PARK BENCH ====================
  if (activeObject === 'parkBench') {
    const atmosphere = getParkBenchAtmosphere(gameTimeMinutes);
    const nextTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 15));

    const handleConfirmBenchRest = () => {
      if (isTimeLocked) return;
      const beforeTime = formatGameTime(gameTimeMinutes);
      const afterTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 15));
      const reflection =
        PARK_BENCH_REFLECTIONS[benchRestCount % PARK_BENCH_REFLECTIONS.length];
      retroAudio.playStationChime();
      onRestOnBench(reflection);
      setJustRestedBench({ beforeTime, afterTime, reflection });
    };

    return (
      <RetroModal
        titleEn="PARK BENCH"
        titleZh="公園樹蔭長椅"
        onClose={onClose}
        maxWidthClass="max-w-[560px]"
      >
        <div className="space-y-4">
          <div className="border-2 border-[#3B2B22] bg-[#FBF7EE] p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#A8896C]/45 pb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#556B4E]">
                <Sun className="h-3.5 w-3.5 text-[#D97838]" />
                <span>午後觀察 · {atmosphere.periodLabel}</span>
              </span>
              <span className="font-mono text-xs text-[#6B4E3D] tabular-nums">
                {formatGameTime(gameTimeMinutes)}
              </span>
            </div>
            <p className="text-sm sm:text-[15px] leading-relaxed text-[#3B2B22]">
              {atmosphere.passersbyScene}
            </p>
          </div>

          {justRestedBench ? (
            <>
              <div className="border-2 border-[#556B4E] bg-[#E6D6BE]/70 p-4 space-y-2">
                <p className="font-mono text-xs font-bold text-[#3E5138] tabular-nums">
                  已在樹蔭長椅休息 15 分鐘 · {justRestedBench.beforeTime} →{' '}
                  {justRestedBench.afterTime}
                </p>
                <p className="text-sm sm:text-[15px] leading-relaxed text-[#3B2B22]">
                  {justRestedBench.reflection}
                </p>
              </div>
              <p className="text-xs text-[#6B4E3D]">
                {characterName} 在樹蔭下稍作喘息。要再坐一會兒看著路過的人們，或起身繼續逛逛公園？
              </p>
            </>
          ) : (
            <div className="border-y border-[#A8896C]/45 py-3 flex items-center justify-between gap-4 text-xs sm:text-sm">
              <span className="text-[#6B4E3D]">坐下休息並觀察路人將消耗時間</span>
              <span className="font-mono font-bold text-[#B55B24] tabular-nums shrink-0">
                {formatGameTime(gameTimeMinutes)} → {nextTime}（+15 分鐘）
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-2 text-xs sm:text-sm font-medium text-[#3B2B22] hover:bg-[#D5C0A2] cursor-pointer whitespace-nowrap"
            >
              {justRestedBench ? '起身離開' : '先不休息'}
            </button>
            <button
              type="button"
              disabled={isTimeLocked}
              onClick={handleConfirmBenchRest}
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
                  : justRestedBench
                  ? '再休息 15 分鐘'
                  : '坐下休息 15 分鐘'}
              </span>
            </button>
          </div>
        </div>
      </RetroModal>
    );
  }

  // ==================== 2. POND ====================
  if (activeObject === 'pond') {
    const pondMood = getPondAtmosphere(gameTimeMinutes);
    const nextTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 10));

    const handleConfirmPondLinger = () => {
      if (isTimeLocked) return;
      const beforeTime = formatGameTime(gameTimeMinutes);
      const afterTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 10));
      const reflection =
        POND_SOLITUDE_REFLECTIONS[
          pondRestCount % POND_SOLITUDE_REFLECTIONS.length
        ];
      retroAudio.playStationChime();
      onLingerByPond(reflection);
      setJustLingeredPond({ beforeTime, afterTime, reflection });
    };

    return (
      <RetroModal
        titleEn="PARK POND"
        titleZh="公園池塘"
        onClose={onClose}
        maxWidthClass="max-w-[590px]"
      >
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center gap-4 border-2 border-[#3B2B22] bg-[#FBF7EE] p-4">
            <PixelPondViewSvg className="h-24 w-28" />
            <div className="space-y-2 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#556B4E]">
                  <Waves className="h-3.5 w-3.5 text-[#6D97A6]" />
                  <span>{pondMood.lightLabel}</span>
                </span>
                <span className="font-mono text-xs text-[#6B4E3D] tabular-nums">
                  {formatGameTime(gameTimeMinutes)}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-[#3B2B22]">
                {pondMood.waterDescription}
              </p>
            </div>
          </div>

          {justLingeredPond ? (
            <div className="border-2 border-[#556B4E] bg-[#E6D6BE]/70 p-4 space-y-2">
              <p className="font-mono text-xs font-bold text-[#3E5138] tabular-nums">
                在池畔靜靜看魚 10 分鐘 · {justLingeredPond.beforeTime} →{' '}
                {justLingeredPond.afterTime}
              </p>
              <p className="text-sm leading-relaxed text-[#3B2B22]">
                {justLingeredPond.reflection}
              </p>
            </div>
          ) : (
            <div className="border-y border-[#A8896C]/45 py-3 flex items-center justify-between gap-4 text-xs sm:text-sm">
              <span className="text-[#6B4E3D]">
                在池塘邊安靜看著水面與魚群發呆將消耗 10 分鐘
              </span>
              <span className="font-mono font-bold text-[#B55B24] tabular-nums shrink-0">
                {formatGameTime(gameTimeMinutes)} → {nextTime}
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-2 text-xs sm:text-sm font-medium text-[#3B2B22] hover:bg-[#D5C0A2] cursor-pointer whitespace-nowrap"
            >
              離開池畔
            </button>
            <button
              type="button"
              disabled={isTimeLocked}
              onClick={handleConfirmPondLinger}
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
                  : justLingeredPond
                  ? '再看一會兒（+10m）'
                  : '在池畔靜靜發呆（+10m）'}
              </span>
            </button>
          </div>
        </div>
      </RetroModal>
    );
  }

  // ==================== 3. BULLETIN BOARD ====================
  if (activeObject === 'bulletinBoard') {
    const activeNotice =
      PARK_BULLETIN_NOTICES.find((n) => n.id === selectedNoticeId) ??
      PARK_BULLETIN_NOTICES[0];

    return (
      <RetroModal
        titleEn="BULLETIN BOARD"
        titleZh="公園公告欄（不消耗時間）"
        onClose={onClose}
        maxWidthClass="max-w-[620px]"
      >
        <div className="space-y-4">
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="1996 公園小鎮公告清單"
          >
            {PARK_BULLETIN_NOTICES.map((notice) => {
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
                    onReadNotice(notice);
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
              <div className="flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-[#556B4E] shrink-0" />
                <h3 className="text-base font-bold text-[#3B2B22]">
                  {activeNotice.title}
                </h3>
              </div>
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

  // ==================== 4. LARGE TREE ====================
  if (activeObject === 'largeTree') {
    const activeDetail =
      LARGE_TREE_OBSERVATIONS.find((t) => t.id === selectedTreeId) ??
      LARGE_TREE_OBSERVATIONS[0];

    return (
      <RetroModal
        titleEn="LARGE PARK TREE"
        titleZh="公園大樹觀察（不消耗時間）"
        onClose={onClose}
        maxWidthClass="max-w-[590px]"
      >
        <div className="space-y-4">
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="大樹環境細節觀察"
          >
            {LARGE_TREE_OBSERVATIONS.map((item) => {
              const isSelected = item.id === activeDetail.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    retroAudio.playHover();
                    setSelectedTreeId(item.id);
                    onInspectTreeDetail(item);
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
                <Trees className="h-4 w-4 text-[#556B4E] shrink-0" />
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
              {activeDetail.sensoryNote}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <p className="text-xs text-[#6B4E3D]">
              站在濃密樹蔭底下，光影與微風都顯得格外柔和。
            </p>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-1.5 text-xs font-medium text-[#3B2B22] hover:bg-[#D5C0A2] cursor-pointer whitespace-nowrap"
            >
              移開視線
            </button>
          </div>
        </div>
      </RetroModal>
    );
  }

  // ==================== 5. PARK SWING ====================
  const selectedSwing =
    SWING_PACE_OPTIONS.find((opt) => opt.id === selectedSwingId) ??
    SWING_PACE_OPTIONS[0];
  const nextSwingTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 10));

  const handleConfirmSwing = () => {
    if (isTimeLocked) return;
    const beforeTime = formatGameTime(gameTimeMinutes);
    const afterTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 10));
    retroAudio.playStationChime();
    onRideSwing(selectedSwing);
    setJustSwungInfo({
      option: selectedSwing,
      beforeTime,
      afterTime,
    });
  };

  return (
    <RetroModal
      titleEn="PARK SWING"
      titleZh="公園懷舊鞦韆"
      onClose={onClose}
      maxWidthClass="max-w-[590px]"
    >
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-4 border-2 border-[#3B2B22] bg-[#FBF7EE] p-4">
          <PixelSwingViewSvg className="h-24 w-24" />
          <div className="space-y-1.5 text-center sm:text-left">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B55B24]">
              <Wind className="h-3.5 w-3.5" />
              <span>陽光草地旁的橄欖綠鐵架鞦韆</span>
            </p>
            <p className="text-sm leading-relaxed text-[#3B2B22]">
              兩張刷著暖橘漆面的木頭鞦韆靜靜垂掛在鐵鍊下。此時沒有小朋友排隊，正是大人也能悄悄坐上去吹風的午後空檔。
            </p>
          </div>
        </div>

        {/* Choose Swing Pace */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#3B2B22]">
            選擇擺盪的節奏（坐上鞦韆將消耗 10 分鐘）：
          </p>
          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
            role="radiogroup"
            aria-label="選擇鞦韆擺盪方式"
          >
            {SWING_PACE_OPTIONS.map((opt) => {
              const isSelected = opt.id === selectedSwing.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    retroAudio.playHover();
                    setSelectedSwingId(opt.id);
                    setJustSwungInfo(null);
                  }}
                  className={`p-3 border-2 text-left transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-[#E6D6BE] border-[#3B2B22] shadow-[inset_0_0_0_2px_#D97838,0_2px_0_0_#3B2B22]'
                      : 'bg-[#FBF7EE] border-[#A8896C] hover:border-[#3B2B22]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-[13px] font-bold text-[#3B2B22]">
                      {opt.label}
                    </span>
                    {isSelected && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#D97838] stroke-[2.5]" />
                    )}
                  </div>
                  <p className="text-[11px] text-[#6B4E3D] mt-0.5">
                    {opt.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {justSwungInfo ? (
          <div className="border-2 border-[#556B4E] bg-[#E6D6BE]/75 p-4 space-y-1.5">
            <p className="font-mono text-xs font-bold text-[#3E5138] tabular-nums">
              已盪鞦韆 10 分鐘（{justSwungInfo.option.label}） ·{' '}
              {justSwungInfo.beforeTime} → {justSwungInfo.afterTime}
            </p>
            <p className="text-sm leading-relaxed text-[#3B2B22]">
              {justSwungInfo.option.reflection}
            </p>
          </div>
        ) : (
          <div className="border-t border-[#A8896C]/45 pt-2.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#6B4E3D]">
              坐上鞦韆享受悠閒午後將推進 10 分鐘
            </span>
            <span className="font-mono font-bold text-[#B55B24] tabular-nums shrink-0">
              {formatGameTime(gameTimeMinutes)} → {nextSwingTime}
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-2 text-xs sm:text-sm font-medium text-[#3B2B22] hover:bg-[#D5C0A2] cursor-pointer whitespace-nowrap"
          >
            {justSwungInfo ? '停下來離開' : '先不坐上去'}
          </button>
          <button
            type="button"
            disabled={isTimeLocked}
            onClick={handleConfirmSwing}
            className={`inline-flex min-h-[42px] items-center gap-2 border-2 border-[#3B2B22] px-5 py-2 font-display text-xs font-bold tracking-[0.05em] whitespace-nowrap ${
              isTimeLocked
                ? 'bg-[#A8896C] text-[#F5EFE2]/80 cursor-not-allowed opacity-70'
                : 'bg-[#D97838] text-[#FBF7EE] shadow-[0_3px_0_0_#3B2B22] hover:bg-[#E88F4F] active:translate-y-[2px] cursor-pointer'
            }`}
          >
            <Wind className="h-4 w-4" />
            <span>
              {isTimeLocked
                ? '今日探索已結束'
                : justSwungInfo
                ? '再盪一會兒（+10m）'
                : '坐上鞦韆（+10m）'}
            </span>
          </button>
        </div>
      </div>
    </RetroModal>
  );
}

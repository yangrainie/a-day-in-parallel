import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Calendar,
  Clock,
  Compass,
  Feather,
  Home,
  Loader2,
  MapPin,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { TOWN_LOCATIONS, formatGameTime } from '../data/townLocations';
import {
  AiPersonalizedDiaryRecord,
  CharacterProfile,
  ExplorationLogState,
  GameSettings,
} from '../types/game';
import { retroAudio } from '../utils/retroAudio';
import { CharacterSprite } from './CharacterSprite';

interface AiDiaryScreenProps {
  character: CharacterProfile;
  settings: GameSettings;
  currentGameTimeMinutes: number;
  activeJourney: ExplorationLogState;
  playerJourneys: ExplorationLogState[];
  selectedJourneyId: string;
  diariesByJourneyId: Record<string, AiPersonalizedDiaryRecord>;
  generatingJourneyId: string | null;
  errorByJourneyId: Record<string, string | null>;
  canReturnToGameplay: boolean;
  onSelectJourneyId: (journeyId: string) => void;
  onGenerateDiary: (journey: ExplorationLogState) => void;
  onOpenExplorationLog: () => void;
  onOpenTravelerDiary: () => void;
  onReturnToGameplay: () => void;
  onEndActiveExploration: () => void;
  onRestartAfternoon: () => void;
  onGoToHome: () => void;
}

const LOCATION_ZH_MAP = new Map(
  TOWN_LOCATIONS.map((loc) => [loc.id, loc.nameZh])
);

function getEndReasonLabel(
  status: ExplorationLogState['status'],
  endReason: ExplorationLogState['endReason']
): string {
  if (status === 'active') return '探索進行中';
  if (endReason === 'player_ended_early') return '提前結束探索';
  if (endReason === 'restarted_afternoon') return '封存後重新開始';
  return '17:30 午後結束';
}

function formatGeneratedTimestamp(iso: string): string {
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return '';
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    const hh = String(dt.getHours()).padStart(2, '0');
    const min = String(dt.getMinutes()).padStart(2, '0');
    return `${mm}/${dd} ${hh}:${min}`;
  } catch {
    return '';
  }
}

export function AiDiaryScreen({
  character,
  settings,
  currentGameTimeMinutes,
  activeJourney,
  playerJourneys,
  selectedJourneyId,
  diariesByJourneyId,
  generatingJourneyId,
  errorByJourneyId,
  canReturnToGameplay,
  onSelectJourneyId,
  onGenerateDiary,
  onOpenExplorationLog,
  onOpenTravelerDiary,
  onReturnToGameplay,
  onEndActiveExploration,
  onRestartAfternoon,
  onGoToHome,
}: AiDiaryScreenProps) {
  const orderedJourneys = useMemo(() => {
    const map = new Map<string, ExplorationLogState>();
    for (const j of playerJourneys) {
      map.set(j.journeyId, j);
    }
    if (!map.has(activeJourney.journeyId)) {
      map.set(activeJourney.journeyId, activeJourney);
    }
    return Array.from(map.values()).sort(
      (a, b) => b.journeyNumber - a.journeyNumber
    );
  }, [playerJourneys, activeJourney]);

  const selectedJourney = useMemo(() => {
    return (
      orderedJourneys.find((j) => j.journeyId === selectedJourneyId) ??
      orderedJourneys[0] ??
      activeJourney
    );
  }, [orderedJourneys, selectedJourneyId, activeJourney]);

  const selectedDiary = useMemo(() => {
    const rec = diariesByJourneyId[selectedJourney.journeyId];
    if (!rec || rec.playerId !== selectedJourney.playerId) return null;
    return rec;
  }, [diariesByJourneyId, selectedJourney]);

  const isGeneratingSelected =
    generatingJourneyId === selectedJourney.journeyId;
  const isGeneratingAny = generatingJourneyId !== null;
  const selectedError = errorByJourneyId[selectedJourney.journeyId] ?? null;

  const savedDiaryCount = useMemo(() => {
    return orderedJourneys.filter((j) => {
      const rec = diariesByJourneyId[j.journeyId];
      return Boolean(rec && rec.playerId === j.playerId);
    }).length;
  }, [orderedJourneys, diariesByJourneyId]);

  const selectedTimeEnd =
    selectedJourney.endedGameTime ??
    (selectedJourney.journeyId === activeJourney.journeyId
      ? formatGameTime(currentGameTimeMinutes)
      : (selectedJourney.actions[selectedJourney.actions.length - 1]
          ?.gameTime ?? '17:30'));

  const selectedVisitedNames = selectedJourney.visitedLocations.map(
    (id) => LOCATION_ZH_MAP.get(id) ?? id
  );

  const isActiveJourneyEnded = activeJourney.status === 'ended';

  return (
    <div className="relative min-h-screen w-full bg-[#E6D6BE] text-[#3B2B22] flex flex-col">
      {/* Subtle analog desk paper grain backdrop */}
      <div
        className="pointer-events-none fixed inset-0 opacity-35"
        style={{
          backgroundImage:
            'radial-gradient(rgba(107, 78, 61, 0.14) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
        aria-hidden="true"
      />
      {settings.crtOverlay && (
        <div
          className="crt-scanlines pointer-events-none fixed inset-0 z-30 opacity-45"
          aria-hidden="true"
        />
      )}

      {/* Top Navigation Bar — clean 3-zone contract */}
      <header className="relative z-20 w-full border-b-2 border-[#3B2B22] bg-[#F5EFE2]">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 py-3.5">
          <div className="font-display text-sm sm:text-base font-bold tracking-[0.06em] text-[#3B2B22] whitespace-nowrap shrink-0">
            A DAY IN PARALLEL
          </div>

          <nav
            aria-label="手帳相關檢視"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#6B4E3D]"
          >
            <button
              type="button"
              onClick={() => {
                retroAudio.playConfirm();
                onOpenExplorationLog();
              }}
              className="hover:text-[#3B2B22] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              探索紀錄
            </button>
            <button
              type="button"
              onClick={() => {
                retroAudio.playConfirm();
                onOpenTravelerDiary();
              }}
              className="hover:text-[#3B2B22] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              旅人日記
            </button>
            <button
              type="button"
              onClick={() => {
                retroAudio.playCancel();
                onGoToHome();
              }}
              className="hover:text-[#3B2B22] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              返回首頁
            </button>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {canReturnToGameplay && !isActiveJourneyEnded ? (
              <button
                type="button"
                onClick={() => {
                  retroAudio.playCancel();
                  onReturnToGameplay();
                }}
                className="inline-flex min-h-[40px] items-center gap-2 border-2 border-[#3B2B22] bg-[#3B2B22] px-4 py-2 text-xs font-bold tracking-wider text-[#FBF7EE] transition-colors hover:bg-[#556B4E] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>返回小鎮探索</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onRestartAfternoon}
                className="inline-flex min-h-[40px] items-center gap-2 border-2 border-[#3B2B22] bg-[#D97838] px-4 py-2 text-xs font-bold tracking-wider text-[#FBF7EE] shadow-[0_2px_0_0_#3B2B22] transition-colors hover:bg-[#E88F4F] active:translate-y-[1px] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>重新開始 13:00 午後</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area — 1996 Retro Analog Notebook Two-Column Spread */}
      <main className="relative z-10 mx-auto w-full max-w-[1200px] flex-1 px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] gap-6 lg:gap-8 items-start">
          {/* Left Column: Traveler Notebook Index & Historical Journeys Archive */}
          <aside className="border-2 border-[#3B2B22] bg-[#F5EFE2] shadow-[0_4px_0_0_rgba(59,43,34,0.32)]">
            {/* Traveler Identity Header */}
            <div className="flex items-center gap-3.5 border-b-2 border-[#3B2B22] bg-[#E6D6BE]/80 p-4">
              <div className="h-14 w-14 shrink-0 overflow-hidden border-2 border-[#3B2B22] bg-[#FBF7EE] flex items-center justify-center">
                <CharacterSprite
                  profile={character}
                  framing="portrait"
                  className="h-14 w-14"
                />
              </div>
              <div className="min-w-0">
                <p className="text-base font-bold text-[#3B2B22] truncate">
                  {character.name} 的手帳
                </p>
                <p className="mt-0.5 text-xs text-[#6B4E3D] tabular-nums">
                  共 {orderedJourneys.length} 趟旅程 · 已寫日記{' '}
                  {savedDiaryCount} 篇
                </p>
              </div>
            </div>

            {/* Journey Archive List */}
            <div className="p-4 space-y-3">
              <div className="flex items-baseline justify-between border-b border-[#A8896C]/45 pb-2">
                <h2 className="text-xs font-bold tracking-wider text-[#6B4E3D]">
                  午後旅程目錄
                </h2>
                <span className="font-mono text-[11px] text-[#6B4E3D] tabular-nums">
                  1996.08
                </span>
              </div>

              <div
                className="space-y-2 max-h-[360px] lg:max-h-[440px] overflow-y-auto pr-0.5"
                role="listbox"
                aria-label="選擇要檢視的旅程日記"
              >
                {orderedJourneys.map((journey) => {
                  const isSelected =
                    journey.journeyId === selectedJourney.journeyId;
                  const cached = diariesByJourneyId[journey.journeyId];
                  const hasDiary = Boolean(
                    cached && cached.playerId === journey.playerId
                  );
                  const endTime =
                    journey.endedGameTime ??
                    (journey.journeyId === activeJourney.journeyId
                      ? formatGameTime(currentGameTimeMinutes)
                      : (journey.actions[journey.actions.length - 1]
                          ?.gameTime ?? '17:30'));

                  return (
                    <button
                      key={journey.journeyId}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        retroAudio.playHover();
                        onSelectJourneyId(journey.journeyId);
                      }}
                      className={`w-full text-left border-2 p-3 transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#3B2B22] bg-[#FBF7EE] shadow-[0_2px_0_0_#3B2B22]'
                          : 'border-[#A8896C]/55 bg-[#F5EFE2] hover:border-[#3B2B22] hover:bg-[#FBF7EE]/70'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-bold text-[#3B2B22] truncate">
                          第 {journey.journeyNumber} 趟午後
                        </span>
                        <span className="font-mono text-[11px] text-[#6B4E3D] tabular-nums shrink-0">
                          {journey.startedGameTime || '13:00'}–{endTime}
                        </span>
                      </div>

                      {hasDiary && cached ? (
                        <p className="mt-1 text-xs font-medium text-[#556B4E] truncate">
                          {cached.title}
                        </p>
                      ) : (
                        <p className="mt-1 text-xs text-[#6B4E3D] truncate">
                          {journey.status === 'active'
                            ? '目前探索中'
                            : '尚未撰寫生活日記'}
                        </p>
                      )}

                      <p className="mt-1.5 text-[11px] text-[#6B4E3D]/90 tabular-nums">
                        造訪 {journey.visitedLocations.length} 處 · 紀錄{' '}
                        {journey.actions.length} 筆 · 對話{' '}
                        {journey.npcDialogues.length} 輪
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Mobile / Quick Navigation Links inside sidebar */}
              <div className="pt-3 border-t border-[#A8896C]/45 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    retroAudio.playConfirm();
                    onOpenExplorationLog();
                  }}
                  className="flex min-h-[40px] w-full items-center justify-between border-2 border-[#3B2B22] bg-[#FBF7EE] px-3.5 py-2 text-xs font-bold text-[#3B2B22] transition-colors hover:bg-[#E6D6BE] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <Compass className="h-3.5 w-3.5 text-[#556B4E]" />
                    檢視完整探索紀錄
                  </span>
                  <span className="font-mono text-[11px] text-[#6B4E3D] tabular-nums">
                    {selectedJourney.actions.length} 筆
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    retroAudio.playConfirm();
                    onOpenTravelerDiary();
                  }}
                  className="flex min-h-[40px] w-full items-center justify-between border-2 border-[#3B2B22] bg-[#FBF7EE] px-3.5 py-2 text-xs font-bold text-[#3B2B22] transition-colors hover:bg-[#E6D6BE] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <BookOpen className="h-3.5 w-3.5 text-[#556B4E]" />
                    旅人日記（NPC 故事）
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    retroAudio.playCancel();
                    onGoToHome();
                  }}
                  className="md:hidden flex min-h-[40px] w-full items-center justify-between border-2 border-[#A8896C] bg-[#E6D6BE]/60 px-3.5 py-2 text-xs font-bold text-[#6B4E3D] transition-colors hover:border-[#3B2B22] hover:text-[#3B2B22] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <Home className="h-3.5 w-3.5" />
                    返回遊戲首頁
                  </span>
                </button>
              </div>
            </div>
          </aside>

          {/* Right Column: Main 1996 Retro Paper Notebook Sheet (Dominant Focal Anchor) */}
          <section
            aria-label="AI 專屬生活日記紙頁"
            className="border-2 border-[#3B2B22] bg-[#FBF7EE] shadow-[0_6px_0_0_rgba(59,43,34,0.36)]"
          >
            {/* Notebook Paper Top Margin Strip */}
            <div className="border-b-2 border-[#3B2B22] bg-[#F5EFE2] px-5 sm:px-8 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B4E3D]">
                <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#3B2B22] tabular-nums">
                  <Calendar className="h-3.5 w-3.5 text-[#556B4E]" />
                  <span>1996.08.24 · 第 {selectedJourney.journeyNumber} 趟午後</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                  <Clock className="h-3.5 w-3.5 text-[#D97838]" />
                  <span>
                    {selectedJourney.startedGameTime || '13:00'} —{' '}
                    {selectedTimeEnd}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {getEndReasonLabel(
                      selectedJourney.status,
                      selectedJourney.endReason
                    )}
                  </span>
                </span>
              </div>
            </div>

            {/* Ruled Paper Body */}
            <div
              className="px-6 sm:px-10 md:px-12 py-8 sm:py-10"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(to bottom, transparent 0px, transparent 35px, rgba(168, 137, 108, 0.17) 36px)',
              }}
            >
              {/* STATE 1: Cached AI Diary Available — Comfortable First-Person Reading View */}
              {selectedDiary ? (
                <article className="mx-auto max-w-[65ch] space-y-8">
                  <header className="space-y-3 border-b border-[#A8896C]/55 pb-5">
                    <p className="text-xs font-medium tracking-wide text-[#556B4E]">
                      {selectedDiary.weatherMood}
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-bold leading-snug text-[#3B2B22] text-balance">
                      {selectedDiary.title}
                    </h1>
                    <p className="text-xs text-[#6B4E3D] tabular-nums">
                      執筆者：{selectedDiary.playerName}
                      <span aria-hidden="true"> · </span>
                      探索時段：{selectedDiary.timeRange.start} —{' '}
                      {selectedDiary.timeRange.end}
                      {selectedDiary.visitedLocationNames.length > 0 && (
                        <>
                          <span aria-hidden="true"> · </span>
                          足跡：{selectedDiary.visitedLocationNames.join('、')}
                        </>
                      )}
                    </p>
                  </header>

                  {/* First-person diary paragraphs */}
                  <div className="space-y-6">
                    {selectedDiary.paragraphs.map((paragraph, idx) => (
                      <p
                        key={idx}
                        className="text-[15.5px] sm:text-[16.5px] leading-[2.0] tracking-[0.01em] text-[#3B2B22] whitespace-pre-line"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>

                  {/* Real Memorable Moments */}
                  {selectedDiary.memorableMoments.length > 0 && (
                    <section className="pt-6 border-t border-[#A8896C]/55 space-y-4">
                      <h2 className="text-sm font-bold tracking-wider text-[#556B4E]">
                        午後停下腳步的片刻
                      </h2>
                      <ul className="space-y-3">
                        {selectedDiary.memorableMoments.map((moment, idx) => (
                          <li
                            key={`${moment.time}-${idx}`}
                            className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 text-sm leading-relaxed text-[#3B2B22]"
                          >
                            <span className="font-mono text-xs font-semibold text-[#B55B24] tabular-nums whitespace-nowrap shrink-0">
                              {moment.time} · {moment.location}
                            </span>
                            <span>{moment.note}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {/* Closing Reflection */}
                  {selectedDiary.closingReflection && (
                    <section className="pt-6 border-t border-[#A8896C]/55 space-y-2">
                      <h2 className="text-sm font-bold tracking-wider text-[#556B4E]">
                        今日生活小記
                      </h2>
                      <p className="text-sm sm:text-[15px] leading-[1.9] text-[#6B4E3D]">
                        {selectedDiary.closingReflection}
                      </p>
                    </section>
                  )}

                  {/* Quiet Analog Footer */}
                  <footer className="pt-6 border-t border-[#A8896C]/45 flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B4E3D]">
                    <span>
                      已保存於本機手帳
                      {formatGeneratedTimestamp(selectedDiary.generatedAt)
                        ? ` · ${formatGeneratedTimestamp(selectedDiary.generatedAt)} 寫成`
                        : ''}
                    </span>
                    <span className="font-mono tabular-nums">
                      紀錄 {selectedDiary.actionCount} 筆 · 對話{' '}
                      {selectedDiary.conversationCount} 輪
                    </span>
                  </footer>
                </article>
              ) : selectedJourney.status === 'active' ? (
                /* STATE 2: Selected Journey Is Still Active */
                <div className="mx-auto max-w-[540px] py-10 text-center space-y-6">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center border-2 border-[#3B2B22] bg-[#F5EFE2]">
                    <Feather className="h-5 w-5 text-[#556B4E]" />
                  </div>
                  <div className="space-y-2.5">
                    <h1 className="text-xl sm:text-2xl font-bold text-[#3B2B22]">
                      第 {selectedJourney.journeyNumber} 趟午後仍在進行中
                    </h1>
                    <p className="text-sm leading-relaxed text-[#6B4E3D]">
                      這趟午後探索目前停留在 {selectedTimeEnd}
                      。你可以先在左側目錄回顧過去已寫好的歷史日記，繼續回到小鎮散步，或現在提前結束探索並撰寫今天的專屬生活日記。
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    {canReturnToGameplay && (
                      <button
                        type="button"
                        onClick={() => {
                          retroAudio.playConfirm();
                          onReturnToGameplay();
                        }}
                        className="inline-flex min-h-[44px] items-center gap-2 border-2 border-[#3B2B22] bg-[#3B2B22] px-5 py-2 text-xs font-bold tracking-wider text-[#FBF7EE] transition-colors hover:bg-[#556B4E] cursor-pointer"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        <span>回到小鎮繼續探索</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onEndActiveExploration}
                      className="inline-flex min-h-[44px] items-center gap-2 border-2 border-[#3B2B22] bg-[#D97838] px-5 py-2 text-xs font-bold tracking-wider text-[#FBF7EE] shadow-[0_3px_0_0_#3B2B22] transition-colors hover:bg-[#E88F4F] active:translate-y-[1px] cursor-pointer"
                    >
                      <Feather className="h-4 w-4" />
                      <span>提前結束探索以撰寫日記</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* STATE 3: Journey Ended, Ready to Generate (Explicit User Click Required) */
                <div className="mx-auto max-w-[580px] py-6 sm:py-10 space-y-7">
                  <div className="space-y-3 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center border-2 border-[#3B2B22] bg-[#F5EFE2]">
                      <Feather className="h-5 w-5 text-[#D97838]" />
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#3B2B22] text-balance">
                      今日的午後旅程已經封存
                    </h1>
                    <p className="text-sm leading-relaxed text-[#6B4E3D]">
                      {selectedJourney.endReason === 'player_ended_early'
                        ? `${character.name}於 ${selectedTimeEnd} 結束了第 ${selectedJourney.journeyNumber} 趟午後探索。翻開空白日記頁，讓 AI 依據你剛剛真實走過的足跡與對話，為你寫下這一天專屬的第一人稱生活日記。`
                        : `傍晚五點半的鐘聲響起，橘紅色的晚霞落在 1996 年的小鎮街道上。這趟午後走過的風景、停留的片刻與對話都已完整記錄，點擊下方按鈕即可撰寫今天的專屬生活日記。`}
                    </p>
                  </div>

                  {/* Real Journey Summary Strip (clean unboxed grid, single-level) */}
                  <div className="border-y border-[#A8896C]/55 py-4 space-y-3">
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <p className="font-mono text-xl font-bold text-[#556B4E] tabular-nums">
                          {selectedJourney.visitedLocations.length} / 5
                        </p>
                        <p className="mt-0.5 text-xs text-[#6B4E3D]">
                          造訪地點
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-xl font-bold text-[#D97838] tabular-nums">
                          {selectedJourney.actions.length}
                        </p>
                        <p className="mt-0.5 text-xs text-[#6B4E3D]">
                          探索紀錄
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-xl font-bold text-[#3B2B22] tabular-nums">
                          {selectedJourney.npcDialogues.length}
                        </p>
                        <p className="mt-0.5 text-xs text-[#6B4E3D]">
                          NPC 對話輪數
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start justify-center gap-1.5 text-xs text-[#6B4E3D] pt-1">
                      <MapPin className="h-3.5 w-3.5 text-[#556B4E] mt-0.5 shrink-0" />
                      <span>
                        {selectedVisitedNames.length > 0
                          ? `走訪足跡：${selectedVisitedNames.join(' · ')}`
                          : '這趟午後尚未踏入五個主要地點，日記將如實記錄你短暫停留的時刻。'}
                      </span>
                    </div>
                  </div>

                  {/* Error State (No fake diary fallback; clear retry button) */}
                  {selectedError && (
                    <div
                      role="alert"
                      className="border-2 border-[#B55B24] bg-[#F5EFE2] p-4 space-y-2.5 text-left"
                    >
                      <div className="flex items-start gap-2.5">
                        <AlertTriangle className="h-4 w-4 text-[#B55B24] mt-0.5 shrink-0" />
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-[#B55B24]">
                            無法完成日記撰寫
                          </p>
                          <p className="text-xs leading-relaxed text-[#3B2B22]">
                            {selectedError}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Primary Action: Explicit Generate / Retry CTA */}
                  <div className="flex flex-col items-center gap-3">
                    <button
                      type="button"
                      disabled={isGeneratingAny}
                      onClick={() => {
                        retroAudio.playConfirm();
                        onGenerateDiary(selectedJourney);
                      }}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2.5 border-2 border-[#3B2B22] bg-[#D97838] px-7 py-2.5 text-sm font-bold tracking-wider text-[#FBF7EE] shadow-[0_4px_0_0_#3B2B22] transition-all hover:bg-[#E88F4F] active:translate-y-[2px] disabled:opacity-65 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {isGeneratingSelected ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>正在整理午後足跡並撰寫日記…</span>
                        </>
                      ) : selectedError ? (
                        <>
                          <RefreshCw className="h-4 w-4" />
                          <span>重新嘗試生成日記</span>
                        </>
                      ) : (
                        <>
                          <Feather className="h-4 w-4" />
                          <span>撰寫本趟旅程的 AI 生活日記</span>
                        </>
                      )}
                    </button>

                    <p className="text-xs text-[#6B4E3D] text-center">
                      {isGeneratingSelected
                        ? '正在透過 Gemini AI 將真實的探索與對話寫成第一人稱手帳，請稍候片刻。'
                        : '每趟旅程僅會呼叫一次 AI 生成日記，寫成後將自動保存於本機供隨時回顧。'}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Paper Action Bar */}
            <div className="border-t-2 border-[#3B2B22] bg-[#F5EFE2] px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[#6B4E3D]">
                {isActiveJourneyEnded
                  ? '想要體驗不一樣的午後路線？重新開始後，過往的日記皆會完整保留。'
                  : '可以隨時切換左側目錄回顧過去每一趟午後的生活日記。'}
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {isActiveJourneyEnded && (
                  <button
                    type="button"
                    onClick={onRestartAfternoon}
                    className="inline-flex min-h-[40px] items-center gap-2 border-2 border-[#3B2B22] bg-[#3B2B22] px-4 py-2 text-xs font-bold tracking-wider text-[#FBF7EE] transition-colors hover:bg-[#556B4E] whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>重新開始 13:00 午後</span>
                  </button>
                )}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

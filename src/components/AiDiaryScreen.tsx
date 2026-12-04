import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Clock,
  Compass,
  Home,
  Loader2,
  MapPin,
  MessageCircle,
  RefreshCw,
  RotateCcw,
  Sparkles,
  User,
} from 'lucide-react';
import { TOWN_LOCATIONS, formatGameTime } from '../data/townLocations';
import {
  CharacterProfile,
  ExplorationBehaviorEvidence,
  ExplorationLogState,
  ExplorationPersonalityAnalysisRecord,
  GameSettings,
  PersonalityTendency,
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
  analysesByJourneyId: Record<string, ExplorationPersonalityAnalysisRecord>;
  analyzingJourneyId: string | null;
  errorByJourneyId: Record<string, string | null>;
  canReturnToGameplay: boolean;
  onSelectJourneyId: (journeyId: string) => void;
  onAnalyzeJourney: (journey: ExplorationLogState) => void;
  onOpenExplorationLog: () => void;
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

function getTendencyDisplay(tendency: PersonalityTendency): {
  labelZh: string;
  codeLabel: string;
  badgeClass: string;
  sidebarTextClass: string;
} {
  if (tendency === 'I') {
    return {
      labelZh: 'I 人傾向',
      codeLabel: 'INTROVERSION · 靜謐獨處探索',
      badgeClass: 'border-[#3B2B22] bg-[#556B4E] text-[#FBF7EE]',
      sidebarTextClass: 'text-[#556B4E]',
    };
  }
  if (tendency === 'E') {
    return {
      labelZh: 'E 人傾向',
      codeLabel: 'EXTRAVERSION · 互動交流探索',
      badgeClass: 'border-[#3B2B22] bg-[#D97838] text-[#FBF7EE]',
      sidebarTextClass: 'text-[#B55B24]',
    };
  }
  return {
    labelZh: 'I/E 傾向不明顯',
    codeLabel: 'BALANCED · 均衡或資料尚精簡',
    badgeClass: 'border-[#3B2B22] bg-[#E6D6BE] text-[#3B2B22]',
    sidebarTextClass: 'text-[#6B4E3D]',
  };
}

function getEvidenceCategoryMeta(
  category: ExplorationBehaviorEvidence['category']
): { label: string; styleClass: string } {
  if (category === 'Solitude') {
    return {
      label: '獨處活動',
      styleClass: 'border-[#556B4E] bg-[#556B4E]/12 text-[#3F5239]',
    };
  }
  if (category === 'Social') {
    return {
      label: '社交互動',
      styleClass: 'border-[#B55B24] bg-[#D97838]/12 text-[#9B4A1B]',
    };
  }
  return {
    label: '探索節奏',
    styleClass: 'border-[#A8896C] bg-[#E6D6BE]/70 text-[#5C4434]',
  };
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
  analysesByJourneyId,
  analyzingJourneyId,
  errorByJourneyId,
  canReturnToGameplay,
  onSelectJourneyId,
  onAnalyzeJourney,
  onOpenExplorationLog,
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

  const selectedAnalysis = useMemo(() => {
    const rec = analysesByJourneyId[selectedJourney.journeyId];
    if (!rec || rec.playerId !== selectedJourney.playerId) return null;
    return rec;
  }, [analysesByJourneyId, selectedJourney]);

  const isAnalyzingSelected = analyzingJourneyId === selectedJourney.journeyId;
  const isAnalyzingAny = analyzingJourneyId !== null;
  const selectedError = errorByJourneyId[selectedJourney.journeyId] ?? null;

  const savedAnalysisCount = useMemo(() => {
    return orderedJourneys.filter((j) => {
      const rec = analysesByJourneyId[j.journeyId];
      return Boolean(rec && rec.playerId === j.playerId);
    }).length;
  }, [orderedJourneys, analysesByJourneyId]);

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

  const analysisParagraphs = useMemo(() => {
    if (!selectedAnalysis) return [];
    return selectedAnalysis.analysis
      .split(/\n+/)
      .map((p) => p.trim())
      .filter((p) => p.length > 0);
  }, [selectedAnalysis]);

  const tendencyMeta = selectedAnalysis
    ? getTendencyDisplay(selectedAnalysis.personalityTendency)
    : null;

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

      {/* Top Navigation Bar */}
      <header className="relative z-20 w-full border-b-2 border-[#3B2B22] bg-[#F5EFE2]">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 py-3.5">
          <div className="font-display text-sm sm:text-base font-bold tracking-[0.06em] text-[#3B2B22] whitespace-nowrap shrink-0">
            A DAY IN PARALLEL
          </div>

          <nav
            aria-label="探索相關檢視"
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
          {/* Left Column: Traveler Profile & Journey History Archive */}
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
                  {character.name} 的探索檔案
                </p>
                <p className="mt-0.5 text-xs text-[#6B4E3D] tabular-nums">
                  共 {orderedJourneys.length} 趟旅程 · 已完成分析{' '}
                  {savedAnalysisCount} 筆
                </p>
              </div>
            </div>

            {/* Journey History List */}
            <div className="p-4 space-y-3">
              <div className="flex items-baseline justify-between border-b border-[#A8896C]/45 pb-2">
                <h2 className="text-xs font-bold tracking-wider text-[#6B4E3D]">
                  歷次探索紀錄（Journey History）
                </h2>
                <span className="font-mono text-[11px] text-[#6B4E3D] tabular-nums">
                  1996.08
                </span>
              </div>

              <div
                className="space-y-2 max-h-[360px] lg:max-h-[440px] overflow-y-auto pr-0.5"
                role="listbox"
                aria-label="選擇要檢視的旅程探索傾向分析"
              >
                {orderedJourneys.map((journey) => {
                  const isSelected =
                    journey.journeyId === selectedJourney.journeyId;
                  const cached = analysesByJourneyId[journey.journeyId];
                  const hasAnalysis = Boolean(
                    cached && cached.playerId === journey.playerId
                  );
                  const cachedMeta =
                    hasAnalysis && cached
                      ? getTendencyDisplay(cached.personalityTendency)
                      : null;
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

                      {hasAnalysis && cached && cachedMeta ? (
                        <div className="mt-1 space-y-0.5">
                          <p
                            className={`text-xs font-bold ${cachedMeta.sidebarTextClass}`}
                          >
                            {cachedMeta.labelZh}
                          </p>
                          <p className="text-xs text-[#6B4E3D] truncate">
                            {cached.tendencyTitle}
                          </p>
                        </div>
                      ) : (
                        <p className="mt-1 text-xs text-[#6B4E3D] truncate">
                          {journey.status === 'active'
                            ? '目前探索中'
                            : '尚未進行探索傾向分析'}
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

              {/* Quick Navigation Links inside sidebar */}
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

          {/* Right Column: Main 1996 Retro Paper Sheet — Your Exploration Personality */}
          <section
            aria-label="Your Exploration Personality 探索傾向分析結果頁"
            className="border-2 border-[#3B2B22] bg-[#FBF7EE] shadow-[0_6px_0_0_rgba(59,43,34,0.36)]"
          >
            {/* Paper Top Margin Strip */}
            <div className="border-b-2 border-[#3B2B22] bg-[#F5EFE2] px-5 sm:px-8 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B4E3D]">
                <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#3B2B22] tabular-nums">
                  <Calendar className="h-3.5 w-3.5 text-[#556B4E]" />
                  <span>
                    1996.08.24 · 第 {selectedJourney.journeyNumber} 趟午後
                  </span>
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
              {/* STATE 1: Cached I/E Exploration Personality Result */}
              {selectedAnalysis && tendencyMeta ? (
                <article className="mx-auto max-w-[66ch] space-y-8">
                  {/* Page Header & Section 1: 探索傾向 */}
                  <header className="space-y-4 border-b-2 border-[#3B2B22] pb-6">
                    <div className="space-y-1.5">
                      <p className="font-display text-xs font-bold tracking-[0.14em] uppercase text-[#556B4E]">
                        Your Exploration Personality
                      </p>
                      <h1 className="text-2xl sm:text-3xl font-bold leading-snug text-[#3B2B22] text-balance">
                        {selectedAnalysis.tendencyTitle}
                      </h1>
                      <p className="text-xs text-[#6B4E3D] tabular-nums">
                        旅人：{selectedAnalysis.playerName}
                        <span aria-hidden="true"> · </span>
                        探索時段：{selectedAnalysis.timeRange.start} —{' '}
                        {selectedAnalysis.timeRange.end}
                        {selectedAnalysis.visitedLocationNames.length > 0 && (
                          <>
                            <span aria-hidden="true"> · </span>
                            造訪地點：
                            {selectedAnalysis.visitedLocationNames.join('、')}
                          </>
                        )}
                      </p>
                    </div>

                    {/* Section 1 Box: 探索傾向 */}
                    <div className="border-2 border-[#3B2B22] bg-[#F5EFE2] p-4 sm:p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-1">
                          <p className="text-xs font-bold tracking-wider text-[#6B4E3D]">
                            01 · 探索傾向
                          </p>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span
                              className={`inline-flex items-center border-2 px-3 py-1 text-sm font-bold tracking-wider ${tendencyMeta.badgeClass}`}
                            >
                              {tendencyMeta.labelZh}
                            </span>
                            <span className="font-mono text-[11px] font-semibold tracking-wider text-[#6B4E3D]">
                              {tendencyMeta.codeLabel}
                            </span>
                          </div>
                        </div>

                        {selectedAnalysis.tendencyScore !== null && (
                          <div className="text-left sm:text-right">
                            <p className="text-[11px] text-[#6B4E3D]">
                              遊戲內參考指標
                            </p>
                            <p className="font-mono text-lg font-bold text-[#3B2B22] tabular-nums">
                              {selectedAnalysis.tendencyScore}{' '}
                              <span className="text-xs font-normal text-[#6B4E3D]">
                                / 100
                              </span>
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Optional Reference Spectrum Bar (only when score is non-null) */}
                      {selectedAnalysis.tendencyScore !== null ? (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between font-mono text-[11px] font-semibold text-[#6B4E3D]">
                            <span>I（獨處沉澱）</span>
                            <span>均衡</span>
                            <span>E（互動交流）</span>
                          </div>
                          <div className="relative h-3.5 w-full border-2 border-[#3B2B22] bg-[#FBF7EE]">
                            <div
                              className="absolute inset-y-0 left-1/2 w-[1px] bg-[#A8896C]/70"
                              aria-hidden="true"
                            />
                            <div
                              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-2.5 border-2 border-[#3B2B22] bg-[#D97838]"
                              style={{
                                left: `${Math.max(3, Math.min(97, selectedAnalysis.tendencyScore))}%`,
                              }}
                              aria-label={`參考指標位置 ${selectedAnalysis.tendencyScore}`}
                            />
                          </div>
                          <p className="text-[11px] leading-relaxed text-[#6B4E3D]">
                            本結果與參考指標僅為這趟午後探索行為的遊戲內觀察，並非正式心理測驗或人格診斷。
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs leading-relaxed text-[#6B4E3D] border-t border-[#A8896C]/45 pt-3">
                          本趟旅程的實質互動資料較精簡或 I/E
                          表現無明顯落差，因此不額外計算參考指標。此分析僅供遊戲內探索風格觀察，並非正式心理測驗。
                        </p>
                      )}
                    </div>
                  </header>

                  {/* Section 2: 傾向分析 */}
                  <section className="space-y-3">
                    <h2 className="text-sm font-bold tracking-wider text-[#556B4E]">
                      02 · 傾向分析
                    </h2>
                    <div className="space-y-4">
                      {analysisParagraphs.map((paragraph, idx) => (
                        <p
                          key={idx}
                          className="text-[15px] sm:text-[16px] leading-[1.95] tracking-[0.01em] text-[#3B2B22] whitespace-pre-line"
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </section>

                  {/* Section 3: 行為依據 */}
                  <section className="pt-6 border-t border-[#A8896C]/55 space-y-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h2 className="text-sm font-bold tracking-wider text-[#556B4E]">
                        03 · 行為依據
                      </h2>
                      <span className="font-mono text-[11px] text-[#6B4E3D] tabular-nums">
                        獨處活動 {selectedAnalysis.solitudeCount} 筆 · 社交互動{' '}
                        {selectedAnalysis.socialCount} 筆 · 對話{' '}
                        {selectedAnalysis.conversationCount} 輪
                      </span>
                    </div>

                    {selectedAnalysis.behaviorEvidence.length > 0 ? (
                      <ul className="space-y-3">
                        {selectedAnalysis.behaviorEvidence.map((item, idx) => {
                          const catMeta = getEvidenceCategoryMeta(
                            item.category
                          );
                          return (
                            <li
                              key={`${item.gameTime}-${idx}`}
                              className="border-2 border-[#A8896C]/65 bg-[#F5EFE2]/80 p-4 space-y-2"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span
                                  className={`inline-flex items-center border px-2 py-0.5 text-[11px] font-bold ${catMeta.styleClass}`}
                                >
                                  {catMeta.label}
                                </span>
                                <span className="font-mono text-xs font-semibold text-[#B55B24] tabular-nums">
                                  {item.gameTime} · {item.location}
                                </span>
                              </div>
                              <p className="text-sm font-bold text-[#3B2B22] leading-relaxed">
                                {item.activity}
                              </p>
                              <p className="text-xs sm:text-[13.5px] leading-relaxed text-[#6B4E3D]">
                                {item.supportReason}
                              </p>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <div className="border-2 border-[#A8896C]/55 bg-[#F5EFE2]/70 p-4 text-xs sm:text-sm leading-relaxed text-[#6B4E3D]">
                        這趟午後並未留下明顯的物件觀察、休息或 NPC
                        對話紀錄，因此系統沒有列出額外的行為依據。
                      </div>
                    )}
                  </section>

                  {/* Section 4: 探索特徵 */}
                  {selectedAnalysis.explorationTraits.length > 0 && (
                    <section className="pt-6 border-t border-[#A8896C]/55 space-y-3.5">
                      <h2 className="text-sm font-bold tracking-wider text-[#556B4E]">
                        04 · 探索特徵
                      </h2>
                      <ul className="space-y-2.5">
                        {selectedAnalysis.explorationTraits.map(
                          (trait, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-3 text-sm sm:text-[15px] leading-relaxed text-[#3B2B22]"
                            >
                              <span className="mt-0.5 font-mono text-xs font-bold text-[#D97838] shrink-0">
                                0{idx + 1}.
                              </span>
                              <span>{trait}</span>
                            </li>
                          )
                        )}
                      </ul>
                    </section>
                  )}

                  {/* Section 5: 個人探索總結 */}
                  <section className="pt-6 border-t border-[#A8896C]/55 space-y-2.5">
                    <h2 className="text-sm font-bold tracking-wider text-[#556B4E]">
                      05 · 個人探索總結
                    </h2>
                    <div className="border-l-4 border-[#556B4E] bg-[#F5EFE2]/70 px-4 py-3.5">
                      <p className="text-sm sm:text-[15.5px] leading-[1.9] text-[#3B2B22]">
                        {selectedAnalysis.summary}
                      </p>
                    </div>
                  </section>

                  {/* Quiet Analog Footer */}
                  <footer className="pt-6 border-t border-[#A8896C]/45 flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B4E3D]">
                    <span>
                      已保存於本機旅程紀錄
                      {formatGeneratedTimestamp(selectedAnalysis.generatedAt)
                        ? ` · ${formatGeneratedTimestamp(selectedAnalysis.generatedAt)} 完成分析`
                        : ''}
                    </span>
                    <span className="font-mono tabular-nums">
                      總紀錄 {selectedAnalysis.actionCount} 筆 · 對話{' '}
                      {selectedAnalysis.conversationCount} 輪
                    </span>
                  </footer>
                </article>
              ) : selectedJourney.status === 'active' ? (
                /* STATE 2: Selected Journey Is Still Active */
                <div className="mx-auto max-w-[540px] py-10 text-center space-y-6">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center border-2 border-[#3B2B22] bg-[#F5EFE2]">
                    <Sparkles className="h-5 w-5 text-[#556B4E]" />
                  </div>
                  <div className="space-y-2.5">
                    <p className="font-display text-xs font-bold tracking-[0.14em] uppercase text-[#556B4E]">
                      Your Exploration Personality
                    </p>
                    <h1 className="text-xl sm:text-2xl font-bold text-[#3B2B22]">
                      第 {selectedJourney.journeyNumber} 趟午後仍在進行中
                    </h1>
                    <p className="text-sm leading-relaxed text-[#6B4E3D]">
                      這趟午後探索目前停留在 {selectedTimeEnd}
                      。你可以先在左側歷次探索紀錄回顧過去已保存的 I/E
                      探索傾向分析，繼續回到小鎮散步，或現在提前結束探索並分析這趟旅程的探索傾向。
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
                      <Sparkles className="h-4 w-4" />
                      <span>提前結束探索並進行分析</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* STATE 3: Journey Ended, Ready to Analyze (Explicit User Click Required) */
                <div className="mx-auto max-w-[580px] py-6 sm:py-10 space-y-7">
                  <div className="space-y-3 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center border-2 border-[#3B2B22] bg-[#F5EFE2]">
                      <Sparkles className="h-5 w-5 text-[#D97838]" />
                    </div>
                    <p className="font-display text-xs font-bold tracking-[0.14em] uppercase text-[#556B4E]">
                      Your Exploration Personality
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#3B2B22] text-balance">
                      準備好查看你的探索傾向了嗎？
                    </h1>
                    <p className="text-sm leading-relaxed text-[#6B4E3D]">
                      {selectedJourney.endReason === 'player_ended_early'
                        ? `${character.name}於 ${selectedTimeEnd} 結束了第 ${selectedJourney.journeyNumber} 趟午後探索。系統將僅依據本趟旅程的探索紀錄、獨處活動與 NPC 對話內容，分析你較偏向 I 或 E 的遊戲內探索風格。`
                        : `傍晚五點半的鐘聲響起，第 ${selectedJourney.journeyNumber} 趟午後探索已完整封存。點擊下方按鈕，讓 AI 根據你這個午後的真實探索行為，為你整理專屬的 I/E 探索傾向觀察。`}
                    </p>
                  </div>

                  {/* Real Journey Summary Strip */}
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

                    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-[#6B4E3D] pt-1">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#556B4E] shrink-0" />
                        <span>
                          {selectedVisitedNames.length > 0
                            ? `走訪地點：${selectedVisitedNames.join(' · ')}`
                            : '本趟尚未踏入五個主要地點，若資料不足將誠實標示為 I/E 傾向不明顯。'}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Error State (No fake fallback; clear retry button) */}
                  {selectedError && (
                    <div
                      role="alert"
                      className="border-2 border-[#B55B24] bg-[#F5EFE2] p-4 space-y-2.5 text-left"
                    >
                      <div className="flex items-start gap-2.5">
                        <AlertTriangle className="h-4 w-4 text-[#B55B24] mt-0.5 shrink-0" />
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-[#B55B24]">
                            無法完成探索傾向分析
                          </p>
                          <p className="text-xs leading-relaxed text-[#3B2B22]">
                            {selectedError}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Primary Action: Explicit Analyze / Retry CTA */}
                  <div className="flex flex-col items-center gap-3">
                    <button
                      type="button"
                      disabled={isAnalyzingAny}
                      onClick={() => {
                        retroAudio.playConfirm();
                        onAnalyzeJourney(selectedJourney);
                      }}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2.5 border-2 border-[#3B2B22] bg-[#D97838] px-7 py-2.5 text-sm font-bold tracking-wider text-[#FBF7EE] shadow-[0_4px_0_0_#3B2B22] transition-all hover:bg-[#E88F4F] active:translate-y-[2px] disabled:opacity-65 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {isAnalyzingSelected ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>正在整理探索紀錄並分析 I/E 傾向…</span>
                        </>
                      ) : selectedError ? (
                        <>
                          <RefreshCw className="h-4 w-4" />
                          <span>重新嘗試分析</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" />
                          <span>開始分析本趟旅程的 I/E 探索傾向</span>
                        </>
                      )}
                    </button>

                    <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] text-[#6B4E3D]">
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5 text-[#556B4E]" />
                        獨處觀察與停留
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MessageCircle className="h-3.5 w-3.5 text-[#D97838]" />
                        NPC 主動交流與對話深度
                      </span>
                    </div>

                    <p className="text-xs text-[#6B4E3D] text-center">
                      {isAnalyzingSelected
                        ? '正在透過 Gemini AI 分析本次單趟旅程的真實行為，請稍候片刻。'
                        : '每趟旅程僅會分析一次並獨立保存，日後回顧歷次旅程將直接讀取紀錄，不會重複呼叫 AI。'}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Paper Action Bar */}
            <div className="border-t-2 border-[#3B2B22] bg-[#F5EFE2] px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[#6B4E3D]">
                {isActiveJourneyEnded
                  ? '想要嘗試不同的探索方式？重新開始後，過往每趟旅程的分析結果皆會獨立保留。'
                  : '可以隨時切換左側歷次探索紀錄，回顧過去每一趟午後的探索傾向分析。'}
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

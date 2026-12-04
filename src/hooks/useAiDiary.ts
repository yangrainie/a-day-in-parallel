import { useCallback, useMemo, useRef, useState } from 'react';
import {
  CharacterProfile,
  ExplorationBehaviorEvidence,
  ExplorationLogState,
  ExplorationPersonalityAnalysisRecord,
  ExplorationPersonalityApiResponse,
  PersonalityTendency,
} from '../types/game';
import { buildExplorationAnalysisPayload } from '../utils/explorationDiaryPayload';

const IE_ANALYSIS_STORAGE_KEY = 'a_day_in_parallel_ie_analysis_v1';
const LEGACY_AI_DIARY_STORAGE_KEY = 'a_day_in_parallel_ai_diaries_v1';
const ANALYSIS_REQUEST_TIMEOUT_MS = 48000;

interface ExplorationPersonalityStore {
  version: 1;
  analysesByJourneyId: Record<string, ExplorationPersonalityAnalysisRecord>;
}

const SUBSTANTIVE_SOLITUDE_ACTION_TYPES = new Set([
  'inspect_object',
  'read_notice',
  'rest',
  'purchase',
]);

const SOCIAL_ACTION_TYPES = new Set(['npc_chat_start', 'npc_dialogue']);

function isValidTendency(value: unknown): value is PersonalityTendency {
  return value === 'I' || value === 'E' || value === 'Balanced';
}

function isValidEvidenceItem(
  item: unknown
): item is ExplorationBehaviorEvidence {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Record<string, unknown>;
  const validCat =
    obj.category === 'Solitude' ||
    obj.category === 'Social' ||
    obj.category === 'Exploration';
  return (
    validCat &&
    typeof obj.gameTime === 'string' &&
    typeof obj.location === 'string' &&
    typeof obj.activity === 'string' &&
    typeof obj.supportReason === 'string'
  );
}

function isValidAnalysisRecord(
  item: unknown
): item is ExplorationPersonalityAnalysisRecord {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Record<string, unknown>;
  const timeRange = obj.timeRange as Record<string, unknown> | undefined;
  const validScore =
    obj.tendencyScore === null ||
    (typeof obj.tendencyScore === 'number' &&
      Number.isFinite(obj.tendencyScore));

  return (
    typeof obj.journeyId === 'string' &&
    obj.journeyId.length > 0 &&
    typeof obj.playerId === 'string' &&
    obj.playerId.length > 0 &&
    typeof obj.playerName === 'string' &&
    typeof obj.journeyNumber === 'number' &&
    typeof obj.dateLabel === 'string' &&
    Boolean(timeRange) &&
    typeof timeRange?.start === 'string' &&
    typeof timeRange?.end === 'string' &&
    isValidTendency(obj.personalityTendency) &&
    typeof obj.tendencyTitle === 'string' &&
    obj.tendencyTitle.trim().length > 0 &&
    validScore &&
    typeof obj.analysis === 'string' &&
    obj.analysis.trim().length > 0 &&
    Array.isArray(obj.behaviorEvidence) &&
    obj.behaviorEvidence.every(isValidEvidenceItem) &&
    Array.isArray(obj.explorationTraits) &&
    obj.explorationTraits.every((t) => typeof t === 'string') &&
    typeof obj.summary === 'string' &&
    obj.summary.trim().length > 0 &&
    Array.isArray(obj.visitedLocationNames) &&
    typeof obj.generatedAt === 'string'
  );
}

function loadInitialStore(): ExplorationPersonalityStore {
  if (typeof window === 'undefined') {
    return { version: 1, analysesByJourneyId: {} };
  }
  try {
    const raw = window.localStorage.getItem(IE_ANALYSIS_STORAGE_KEY);
    if (!raw) return { version: 1, analysesByJourneyId: {} };
    const parsed = JSON.parse(raw) as Partial<ExplorationPersonalityStore> | null;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !parsed.analysesByJourneyId ||
      typeof parsed.analysesByJourneyId !== 'object'
    ) {
      return { version: 1, analysesByJourneyId: {} };
    }
    const sanitized: Record<string, ExplorationPersonalityAnalysisRecord> = {};
    for (const [journeyId, rec] of Object.entries(parsed.analysesByJourneyId)) {
      if (isValidAnalysisRecord(rec) && rec.journeyId === journeyId) {
        sanitized[journeyId] = rec;
      }
    }
    return { version: 1, analysesByJourneyId: sanitized };
  } catch {
    return { version: 1, analysesByJourneyId: {} };
  }
}

function persistStore(store: ExplorationPersonalityStore) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(IE_ANALYSIS_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore localStorage quota errors
  }
}

export interface AnalyzeExplorationResult {
  analysis?: ExplorationPersonalityAnalysisRecord;
  fromCache?: boolean;
  error?: string;
}

export function useExplorationPersonality(playerId: string) {
  const [store, setStore] =
    useState<ExplorationPersonalityStore>(loadInitialStore);
  const [analyzingJourneyId, setAnalyzingJourneyId] = useState<string | null>(
    null
  );
  const [errorByJourneyId, setErrorByJourneyId] = useState<
    Record<string, string | null>
  >({});

  const inFlightJourneyRef = useRef<string | null>(null);
  const storeRef = useRef(store);
  storeRef.current = store;

  const playerAnalyses = useMemo(() => {
    return Object.values(store.analysesByJourneyId)
      .filter((record) => record.playerId === playerId)
      .sort((a, b) => {
        if (b.journeyNumber !== a.journeyNumber) {
          return b.journeyNumber - a.journeyNumber;
        }
        return b.generatedAt.localeCompare(a.generatedAt);
      });
  }, [store.analysesByJourneyId, playerId]);

  const getAnalysisForJourney = useCallback(
    (journeyId: string): ExplorationPersonalityAnalysisRecord | null => {
      const found = store.analysesByJourneyId[journeyId];
      if (!found || found.playerId !== playerId) return null;
      return found;
    },
    [store.analysesByJourneyId, playerId]
  );

  const clearErrorForJourney = useCallback((journeyId: string) => {
    setErrorByJourneyId((prev) => {
      if (!prev[journeyId]) return prev;
      const next = { ...prev };
      delete next[journeyId];
      return next;
    });
  }, []);

  /**
   * Analyzes a single ended journey's Exploration Log to produce an in-game I/E exploration tendency analysis.
   * - Returns cached analysis immediately if already saved for this journeyId (0 Gemini API calls).
   * - Never overwrites other journeys; each Journey ID stores an independent record.
   * - Never fabricates a fallback result on error; surfaces real error for retry.
   */
  const analyzeJourney = useCallback(
    async (params: {
      character: CharacterProfile;
      journey: ExplorationLogState;
    }): Promise<AnalyzeExplorationResult> => {
      const { character, journey } = params;
      const targetJourneyId = journey.journeyId;

      // 1. Strict cache check: viewing past journeys reads saved result without re-calling Gemini API
      const existing = storeRef.current.analysesByJourneyId[targetJourneyId];
      if (existing && existing.playerId === journey.playerId) {
        return { analysis: existing, fromCache: true };
      }

      // 2. Prevent duplicate concurrent requests
      if (inFlightJourneyRef.current) {
        return { error: '目前正在分析探索傾向中，請稍候片刻。' };
      }

      inFlightJourneyRef.current = targetJourneyId;
      setAnalyzingJourneyId(targetJourneyId);
      setErrorByJourneyId((prev) => ({ ...prev, [targetJourneyId]: null }));

      const endTimeLabel =
        journey.endedGameTime ??
        journey.actions[journey.actions.length - 1]?.gameTime ??
        '17:30';

      const payload = buildExplorationAnalysisPayload({
        character,
        explorationLog: journey,
        currentGameTime: endTimeLabel,
      });

      const solitudeCount = payload.chronologicalEvents.filter(
        (ev) =>
          SUBSTANTIVE_SOLITUDE_ACTION_TYPES.has(ev.actionType) ||
          (ev.actionType === 'special_event' && ev.lifestyleType === 'Solitude')
      ).length;

      const socialCount = payload.chronologicalEvents.filter(
        (ev) =>
          SOCIAL_ACTION_TYPES.has(ev.actionType) ||
          (ev.actionType === 'special_event' && ev.lifestyleType === 'Social')
      ).length;

      const controller = new AbortController();
      let didTimeout = false;
      const timerId = window.setTimeout(() => {
        didTimeout = true;
        controller.abort();
      }, ANALYSIS_REQUEST_TIMEOUT_MS);

      try {
        const response = await fetch('/api/exploration/analyze', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          signal: controller.signal,
          body: JSON.stringify(payload),
        });

        let data: unknown = null;
        try {
          data = await response.json();
        } catch {
          throw new Error('伺服器回傳的分析格式無法解析，請稍後再試一次。');
        }

        if (!response.ok) {
          const errObj = data as { message?: string } | null;
          throw new Error(
            errObj?.message ||
              '目前無法連線至 Gemini AI 進行探索傾向分析，請稍後再點擊重試。'
          );
        }

        const parsed =
          data as Partial<ExplorationPersonalityApiResponse> | null;
        const personalityTendency = isValidTendency(parsed?.personalityTendency)
          ? parsed.personalityTendency
          : null;
        const tendencyTitle =
          typeof parsed?.tendencyTitle === 'string'
            ? parsed.tendencyTitle.trim()
            : '';
        const tendencyScore =
          parsed?.tendencyScore === null
            ? null
            : typeof parsed?.tendencyScore === 'number' &&
                Number.isFinite(parsed.tendencyScore)
              ? Math.max(0, Math.min(100, Math.round(parsed.tendencyScore)))
              : null;
        const analysis =
          typeof parsed?.analysis === 'string' ? parsed.analysis.trim() : '';
        const behaviorEvidence = Array.isArray(parsed?.behaviorEvidence)
          ? parsed.behaviorEvidence
              .filter(isValidEvidenceItem)
              .map((item) => ({
                category: item.category,
                gameTime: item.gameTime.trim(),
                location: item.location.trim(),
                activity: item.activity.trim(),
                supportReason: item.supportReason.trim(),
              }))
              .filter(
                (item) =>
                  item.activity.length > 0 && item.supportReason.length > 0
              )
          : [];
        const explorationTraits = Array.isArray(parsed?.explorationTraits)
          ? parsed.explorationTraits
              .filter((t): t is string => typeof t === 'string')
              .map((t) => t.trim())
              .filter((t) => t.length > 0)
          : [];
        const summary =
          typeof parsed?.summary === 'string' ? parsed.summary.trim() : '';

        if (!personalityTendency || !tendencyTitle || !analysis || !summary) {
          throw new Error('AI 回傳的探索傾向分析不完整，請點擊重試再分析一次。');
        }

        const newRecord: ExplorationPersonalityAnalysisRecord = {
          journeyId: journey.journeyId,
          playerId: journey.playerId,
          playerName: journey.playerName || character.name,
          journeyNumber: journey.journeyNumber,
          dateLabel: payload.dateLabel,
          timeRange: {
            start: payload.timeRange.start,
            end: payload.timeRange.ended ?? payload.timeRange.current,
          },
          endReason: journey.endReason,
          personalityTendency,
          tendencyTitle,
          tendencyScore,
          analysis,
          behaviorEvidence,
          explorationTraits,
          summary,
          visitedLocationNames: payload.visitedLocations.map(
            (loc) => loc.locationName
          ),
          solitudeCount,
          socialCount,
          actionCount: journey.actions.length,
          conversationCount: journey.npcDialogues.length,
          generatedAt: new Date().toISOString(),
        };

        setStore((prev) => {
          const nextStore: ExplorationPersonalityStore = {
            version: 1,
            analysesByJourneyId: {
              ...prev.analysesByJourneyId,
              [newRecord.journeyId]: newRecord,
            },
          };
          persistStore(nextStore);
          return nextStore;
        });

        setErrorByJourneyId((prev) => {
          const next = { ...prev };
          delete next[targetJourneyId];
          return next;
        });

        return { analysis: newRecord, fromCache: false };
      } catch (err: unknown) {
        const message = didTimeout
          ? '探索傾向分析回應逾時，請稍候再點擊「重新嘗試分析」。'
          : err instanceof Error && err.message
            ? err.message
            : '分析探索傾向時發生未知錯誤，請稍後再試一次。';

        setErrorByJourneyId((prev) => ({
          ...prev,
          [targetJourneyId]: message,
        }));
        return { error: message };
      } finally {
        window.clearTimeout(timerId);
        inFlightJourneyRef.current = null;
        setAnalyzingJourneyId(null);
      }
    },
    []
  );

  const clearAllAnalyses = useCallback(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(IE_ANALYSIS_STORAGE_KEY);
        window.localStorage.removeItem(LEGACY_AI_DIARY_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
    setStore({ version: 1, analysesByJourneyId: {} });
    setErrorByJourneyId({});
  }, []);

  return {
    playerAnalyses,
    analysesByJourneyId: store.analysesByJourneyId,
    analyzingJourneyId,
    errorByJourneyId,
    getAnalysisForJourney,
    clearErrorForJourney,
    analyzeJourney,
    clearAllAnalyses,
  };
}

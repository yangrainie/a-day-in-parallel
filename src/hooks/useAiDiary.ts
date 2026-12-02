import { useCallback, useMemo, useRef, useState } from 'react';
import {
  AiDiaryGenerateApiResponse,
  AiDiaryMemorableMoment,
  AiPersonalizedDiaryRecord,
  CharacterProfile,
  ExplorationLogState,
} from '../types/game';
import { buildAiDiaryInputPayload } from '../utils/explorationDiaryPayload';

const AI_DIARY_STORAGE_KEY = 'a_day_in_parallel_ai_diaries_v1';
const DIARY_REQUEST_TIMEOUT_MS = 48000;

interface AiDiaryStore {
  version: 1;
  diariesByJourneyId: Record<string, AiPersonalizedDiaryRecord>;
}

function isValidMoment(item: unknown): item is AiDiaryMemorableMoment {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Record<string, unknown>;
  return (
    typeof obj.time === 'string' &&
    typeof obj.location === 'string' &&
    typeof obj.note === 'string'
  );
}

function isValidDiaryRecord(item: unknown): item is AiPersonalizedDiaryRecord {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Record<string, unknown>;
  const timeRange = obj.timeRange as Record<string, unknown> | undefined;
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
    typeof obj.title === 'string' &&
    obj.title.trim().length > 0 &&
    typeof obj.weatherMood === 'string' &&
    Array.isArray(obj.paragraphs) &&
    obj.paragraphs.length > 0 &&
    obj.paragraphs.every((p) => typeof p === 'string') &&
    Array.isArray(obj.memorableMoments) &&
    obj.memorableMoments.every(isValidMoment) &&
    typeof obj.closingReflection === 'string' &&
    Array.isArray(obj.visitedLocationNames) &&
    typeof obj.generatedAt === 'string'
  );
}

function loadInitialStore(): AiDiaryStore {
  if (typeof window === 'undefined') {
    return { version: 1, diariesByJourneyId: {} };
  }
  try {
    const raw = window.localStorage.getItem(AI_DIARY_STORAGE_KEY);
    if (!raw) return { version: 1, diariesByJourneyId: {} };
    const parsed = JSON.parse(raw) as Partial<AiDiaryStore> | null;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !parsed.diariesByJourneyId ||
      typeof parsed.diariesByJourneyId !== 'object'
    ) {
      return { version: 1, diariesByJourneyId: {} };
    }
    const sanitized: Record<string, AiPersonalizedDiaryRecord> = {};
    for (const [journeyId, rec] of Object.entries(parsed.diariesByJourneyId)) {
      if (isValidDiaryRecord(rec) && rec.journeyId === journeyId) {
        sanitized[journeyId] = rec;
      }
    }
    return { version: 1, diariesByJourneyId: sanitized };
  } catch {
    return { version: 1, diariesByJourneyId: {} };
  }
}

function persistStore(store: AiDiaryStore) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AI_DIARY_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore localStorage quota errors
  }
}

export interface GenerateDiaryResult {
  diary?: AiPersonalizedDiaryRecord;
  fromCache?: boolean;
  error?: string;
}

export function useAiDiary(playerId: string) {
  const [store, setStore] = useState<AiDiaryStore>(loadInitialStore);
  const [generatingJourneyId, setGeneratingJourneyId] = useState<string | null>(
    null
  );
  const [errorByJourneyId, setErrorByJourneyId] = useState<
    Record<string, string | null>
  >({});

  const inFlightJourneyRef = useRef<string | null>(null);
  const storeRef = useRef(store);
  storeRef.current = store;

  const playerDiaries = useMemo(() => {
    return Object.values(store.diariesByJourneyId)
      .filter((d) => d.playerId === playerId)
      .sort((a, b) => {
        if (b.journeyNumber !== a.journeyNumber) {
          return b.journeyNumber - a.journeyNumber;
        }
        return b.generatedAt.localeCompare(a.generatedAt);
      });
  }, [store.diariesByJourneyId, playerId]);

  const getDiaryForJourney = useCallback(
    (journeyId: string): AiPersonalizedDiaryRecord | null => {
      const found = store.diariesByJourneyId[journeyId];
      if (!found || found.playerId !== playerId) return null;
      return found;
    },
    [store.diariesByJourneyId, playerId]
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
   * Generates a single personalized first-person diary for a specific ended journey.
   * - Returns cached diary immediately if already generated (0 Gemini API calls).
   * - Never generates a fake fallback diary on failure; surfaces real error for retry.
   */
  const generateDiaryForJourney = useCallback(
    async (params: {
      character: CharacterProfile;
      journey: ExplorationLogState;
    }): Promise<GenerateDiaryResult> => {
      const { character, journey } = params;
      const targetJourneyId = journey.journeyId;

      // 1. Strict cache check: never regenerate an already saved journey diary
      const existing = storeRef.current.diariesByJourneyId[targetJourneyId];
      if (existing && existing.playerId === journey.playerId) {
        return { diary: existing, fromCache: true };
      }

      // 2. Prevent duplicate concurrent calls for the same or another journey
      if (inFlightJourneyRef.current) {
        return { error: '目前正在撰寫日記中，請稍候片刻。' };
      }

      inFlightJourneyRef.current = targetJourneyId;
      setGeneratingJourneyId(targetJourneyId);
      setErrorByJourneyId((prev) => ({ ...prev, [targetJourneyId]: null }));

      const endTimeLabel =
        journey.endedGameTime ??
        journey.actions[journey.actions.length - 1]?.gameTime ??
        '17:30';

      const payload = buildAiDiaryInputPayload({
        character,
        explorationLog: journey,
        currentGameTime: endTimeLabel,
      });

      const controller = new AbortController();
      let didTimeout = false;
      const timerId = window.setTimeout(() => {
        didTimeout = true;
        controller.abort();
      }, DIARY_REQUEST_TIMEOUT_MS);

      try {
        const response = await fetch('/api/diary/generate', {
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
          throw new Error('伺服器回傳的日記格式無法解析，請稍後再試一次。');
        }

        if (!response.ok) {
          const errObj = data as { message?: string } | null;
          throw new Error(
            errObj?.message ||
              '目前無法連線至 Gemini AI 撰寫日記，請稍後再點擊重試。'
          );
        }

        const parsed = data as Partial<AiDiaryGenerateApiResponse> | null;
        const title =
          typeof parsed?.title === 'string' ? parsed.title.trim() : '';
        const weatherMood =
          typeof parsed?.weather_mood === 'string'
            ? parsed.weather_mood.trim()
            : '';
        const paragraphs = Array.isArray(parsed?.paragraphs)
          ? parsed.paragraphs
              .filter((p): p is string => typeof p === 'string')
              .map((p) => p.trim())
              .filter((p) => p.length > 0)
          : [];
        const memorableMoments = Array.isArray(parsed?.memorable_moments)
          ? parsed.memorable_moments
              .filter(isValidMoment)
              .map((m) => ({
                time: m.time.trim(),
                location: m.location.trim(),
                note: m.note.trim(),
              }))
              .filter((m) => m.note.length > 0)
          : [];
        const closingReflection =
          typeof parsed?.closing_reflection === 'string'
            ? parsed.closing_reflection.trim()
            : '';

        if (!title || paragraphs.length === 0) {
          throw new Error('AI 產出的日記內容不完整，請點擊重試再生成一次。');
        }

        const newRecord: AiPersonalizedDiaryRecord = {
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
          title,
          weatherMood: weatherMood || '1996 年八月的溫暖午後',
          paragraphs,
          memorableMoments,
          closingReflection,
          visitedLocationNames: payload.visitedLocations.map(
            (loc) => loc.locationName
          ),
          actionCount: journey.actions.length,
          conversationCount: journey.npcDialogues.length,
          generatedAt: new Date().toISOString(),
        };

        setStore((prev) => {
          const nextStore: AiDiaryStore = {
            version: 1,
            diariesByJourneyId: {
              ...prev.diariesByJourneyId,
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

        return { diary: newRecord, fromCache: false };
      } catch (err: unknown) {
        const message = didTimeout
          ? '撰寫日記回應逾時，請稍候再點擊「重新嘗試生成」。'
          : err instanceof Error && err.message
            ? err.message
            : '生成日記時發生未知錯誤，請稍後再試一次。';

        setErrorByJourneyId((prev) => ({
          ...prev,
          [targetJourneyId]: message,
        }));
        return { error: message };
      } finally {
        window.clearTimeout(timerId);
        inFlightJourneyRef.current = null;
        setGeneratingJourneyId(null);
      }
    },
    []
  );

  const clearAllDiaries = useCallback(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(AI_DIARY_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
    setStore({ version: 1, diariesByJourneyId: {} });
    setErrorByJourneyId({});
  }, []);

  return {
    playerDiaries,
    diariesByJourneyId: store.diariesByJourneyId,
    generatingJourneyId,
    errorByJourneyId,
    getDiaryForJourney,
    clearErrorForJourney,
    generateDiaryForJourney,
    clearAllDiaries,
  };
}

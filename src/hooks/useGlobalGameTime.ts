import { useCallback, useEffect, useRef, useState } from 'react';
import { formatGameTime } from '../data/townLocations';

export const INITIAL_GAME_TIME_MINUTES = 13 * 60; // 13:00
export const END_GAME_TIME_MINUTES = 17 * 60 + 30; // 17:30
export const END_GAME_TIME_LABEL = '17:30';
export const PROLOGUE_STEP_MINUTES = 10; // +10 min per newly reached prologue scene

const LEGACY_TIME_STORAGE_KEY = 'a_day_in_parallel_time_v1';
const PLAYER_TIME_STORAGE_PREFIX = 'a_day_in_parallel_time_v2_';

export function clampGameTime(minutes: number): number {
  if (!Number.isFinite(minutes)) return INITIAL_GAME_TIME_MINUTES;
  return Math.max(
    INITIAL_GAME_TIME_MINUTES,
    Math.min(END_GAME_TIME_MINUTES, Math.trunc(minutes))
  );
}

/**
 * Pure helper for advancing global game time with strict 17:30 cap and ended-journey guard.
 */
export function advanceGameTimeValue(
  currentMinutes: number,
  deltaMinutes: number,
  isJourneyEnded: boolean
): { prevMinutes: number; nextMinutes: number; reachedEnd: boolean } {
  const prevMinutes = clampGameTime(currentMinutes);
  if (
    isJourneyEnded ||
    !Number.isFinite(deltaMinutes) ||
    deltaMinutes <= 0 ||
    prevMinutes >= END_GAME_TIME_MINUTES
  ) {
    return { prevMinutes, nextMinutes: prevMinutes, reachedEnd: false };
  }

  const nextMinutes = Math.min(
    END_GAME_TIME_MINUTES,
    prevMinutes + Math.trunc(deltaMinutes)
  );
  const reachedEnd =
    prevMinutes < END_GAME_TIME_MINUTES && nextMinutes >= END_GAME_TIME_MINUTES;

  return { prevMinutes, nextMinutes, reachedEnd };
}

function parseStoredMinutes(raw: string | null): number | null {
  if (!raw) return null;
  const parsed = Number(raw);
  if (
    Number.isFinite(parsed) &&
    parsed >= INITIAL_GAME_TIME_MINUTES &&
    parsed <= 18 * 60
  ) {
    return Math.min(END_GAME_TIME_MINUTES, Math.trunc(parsed));
  }
  return null;
}

export function loadPlayerGameTime(
  playerId: string,
  allowLegacyFallback: boolean
): number {
  if (typeof window === 'undefined') return INITIAL_GAME_TIME_MINUTES;
  try {
    const v2 = parseStoredMinutes(
      window.localStorage.getItem(`${PLAYER_TIME_STORAGE_PREFIX}${playerId}`)
    );
    if (v2 !== null) return v2;

    if (allowLegacyFallback) {
      const legacy = parseStoredMinutes(
        window.localStorage.getItem(LEGACY_TIME_STORAGE_KEY)
      );
      if (legacy !== null) {
        window.localStorage.setItem(
          `${PLAYER_TIME_STORAGE_PREFIX}${playerId}`,
          String(legacy)
        );
        return legacy;
      }
    }
    return INITIAL_GAME_TIME_MINUTES;
  } catch {
    return INITIAL_GAME_TIME_MINUTES;
  }
}

export function persistPlayerGameTime(playerId: string, minutes: number): void {
  if (typeof window === 'undefined') return;
  try {
    const clamped = clampGameTime(minutes);
    window.localStorage.setItem(
      `${PLAYER_TIME_STORAGE_PREFIX}${playerId}`,
      String(clamped)
    );
    window.localStorage.setItem(LEGACY_TIME_STORAGE_KEY, String(clamped));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Single Source of Truth hook for Global Game Time across Prologue, Town Map, and all 5 Scenes.
 * Home screen intentionally does not modify or advance this clock.
 */
export function useGlobalGameTime(playerId: string) {
  const [gameTimeMinutes, setGameTimeMinutes] = useState<number>(() =>
    loadPlayerGameTime(playerId, true)
  );

  // Synchronous ref ensures sequential actions in the same render tick always see the latest clock
  const timeRef = useRef<number>(gameTimeMinutes);
  const playerIdRef = useRef<string>(playerId);

  useEffect(() => {
    playerIdRef.current = playerId;
  }, [playerId]);

  const setAndPersistTime = useCallback(
    (nextMinutes: number, targetPlayerId?: string): number => {
      const clamped = clampGameTime(nextMinutes);
      timeRef.current = clamped;
      setGameTimeMinutes(clamped);
      persistPlayerGameTime(targetPlayerId ?? playerIdRef.current, clamped);
      return clamped;
    },
    []
  );

  const getCurrentGameTimeMinutes = useCallback(() => timeRef.current, []);

  const getCurrentFormattedTime = useCallback(
    () => formatGameTime(timeRef.current),
    []
  );

  const advanceTime = useCallback(
    (
      deltaMinutes: number,
      options?: { isJourneyEnded?: boolean }
    ): { prevMinutes: number; nextMinutes: number; reachedEnd: boolean } => {
      const result = advanceGameTimeValue(
        timeRef.current,
        deltaMinutes,
        Boolean(options?.isJourneyEnded)
      );
      if (result.nextMinutes !== timeRef.current) {
        setAndPersistTime(result.nextMinutes);
      }
      return result;
    },
    [setAndPersistTime]
  );

  const resetTimeForNewJourney = useCallback(
    (targetPlayerId?: string): number => {
      return setAndPersistTime(INITIAL_GAME_TIME_MINUTES, targetPlayerId);
    },
    [setAndPersistTime]
  );

  const switchPlayerTime = useCallback(
    (
      nextPlayerId: string,
      options?: { preserveCurrentTime?: boolean }
    ): number => {
      playerIdRef.current = nextPlayerId;
      if (options?.preserveCurrentTime) {
        return setAndPersistTime(timeRef.current, nextPlayerId);
      }
      const loaded = loadPlayerGameTime(nextPlayerId, false);
      timeRef.current = loaded;
      setGameTimeMinutes(loaded);
      return loaded;
    },
    [setAndPersistTime]
  );

  const clearAllGameTimes = useCallback(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(LEGACY_TIME_STORAGE_KEY);
        const keysToRemove: string[] = [];
        for (let i = 0; i < window.localStorage.length; i += 1) {
          const key = window.localStorage.key(i);
          if (key && key.startsWith(PLAYER_TIME_STORAGE_PREFIX)) {
            keysToRemove.push(key);
          }
        }
        for (const key of keysToRemove) {
          window.localStorage.removeItem(key);
        }
      } catch {
        // Ignore storage errors
      }
    }
    timeRef.current = INITIAL_GAME_TIME_MINUTES;
    setGameTimeMinutes(INITIAL_GAME_TIME_MINUTES);
  }, []);

  return {
    gameTimeMinutes,
    formattedGameTime: formatGameTime(gameTimeMinutes),
    isTimeAtEnd: gameTimeMinutes >= END_GAME_TIME_MINUTES,
    getCurrentGameTimeMinutes,
    getCurrentFormattedTime,
    advanceTime,
    resetTimeForNewJourney,
    switchPlayerTime,
    clearAllGameTimes,
  };
}

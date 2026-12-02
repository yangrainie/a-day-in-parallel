import { useCallback, useRef, useState } from 'react';
import { DiaryEntry } from '../types/game';

const DIARY_STORAGE_KEY = 'a_day_in_parallel_diary_v1';

function loadInitialDiary(): DiaryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(DIARY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is DiaryEntry =>
        Boolean(entry) &&
        typeof entry === 'object' &&
        typeof entry.id === 'string' &&
        typeof entry.storyId === 'string' &&
        typeof entry.npcName === 'string' &&
        typeof entry.locationName === 'string' &&
        typeof entry.gameTime === 'string' &&
        typeof entry.title === 'string' &&
        typeof entry.narrative === 'string'
    );
  } catch {
    return [];
  }
}

export function useDiary() {
  const [entries, setEntries] = useState<DiaryEntry[]>(loadInitialDiary);
  const recordedIdsRef = useRef<Set<string>>(
    new Set(entries.map((e) => e.storyId))
  );

  /**
   * Adds a hidden story entry to the traveler's diary once (deduplicated by storyId).
   * Returns true if newly recorded, false if already recorded earlier.
   */
  const recordStoryEntry = useCallback(
    (newEntry: Omit<DiaryEntry, 'id' | 'recordedAt'>): boolean => {
      if (recordedIdsRef.current.has(newEntry.storyId)) {
        return false;
      }
      recordedIdsRef.current.add(newEntry.storyId);

      setEntries((prev) => {
        if (prev.some((e) => e.storyId === newEntry.storyId)) {
          return prev;
        }
        const entry: DiaryEntry = {
          ...newEntry,
          id: `${newEntry.storyId}-${Date.now()}`,
          recordedAt: new Date().toISOString(),
        };
        const updated = [entry, ...prev];
        try {
          window.localStorage.setItem(
            DIARY_STORAGE_KEY,
            JSON.stringify(updated)
          );
        } catch {
          // Ignore storage quota errors
        }
        return updated;
      });

      return true;
    },
    []
  );

  const hasRecordedStory = useCallback(
    (storyId: string) => entries.some((e) => e.storyId === storyId),
    [entries]
  );

  const clearAllEntries = useCallback(() => {
    recordedIdsRef.current.clear();
    setEntries([]);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(DIARY_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  return {
    entries,
    recordStoryEntry,
    hasRecordedStory,
    clearAllEntries,
  };
}

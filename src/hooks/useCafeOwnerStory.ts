import { useCallback, useState } from 'react';
import { StationMasterStoryState, StoryStage } from '../types/game';

const CAFE_OWNER_STORY_STORAGE_KEY = 'a_day_in_parallel_cafe_owner_story_v1';

const DEFAULT_STORY_STATE: StationMasterStoryState = {
  stage: 0,
  meaningfulTurns: 0,
  stageEnteredAtTurn: 0,
  unlocked: false,
};

function loadInitialCafeStoryState(): StationMasterStoryState {
  if (typeof window === 'undefined') return DEFAULT_STORY_STATE;
  try {
    const raw = window.localStorage.getItem(CAFE_OWNER_STORY_STORAGE_KEY);
    if (!raw) return DEFAULT_STORY_STATE;
    const parsed = JSON.parse(raw) as Partial<StationMasterStoryState>;
    const stage: StoryStage =
      parsed.stage === 1 || parsed.stage === 2 || parsed.stage === 3
        ? parsed.stage
        : 0;
    const unlocked = Boolean(parsed.unlocked) || stage === 3;
    return {
      stage: unlocked ? 3 : stage,
      meaningfulTurns:
        typeof parsed.meaningfulTurns === 'number' &&
        parsed.meaningfulTurns >= 0
          ? Math.trunc(parsed.meaningfulTurns)
          : 0,
      stageEnteredAtTurn:
        typeof parsed.stageEnteredAtTurn === 'number' &&
        parsed.stageEnteredAtTurn >= 0
          ? Math.trunc(parsed.stageEnteredAtTurn)
          : 0,
      unlocked,
    };
  } catch {
    return DEFAULT_STORY_STATE;
  }
}

export function useCafeOwnerStory() {
  const [storyState, setStoryState] = useState<StationMasterStoryState>(
    loadInitialCafeStoryState
  );

  const updateStoryState = useCallback((next: StationMasterStoryState) => {
    setStoryState(next);
    try {
      window.localStorage.setItem(
        CAFE_OWNER_STORY_STORAGE_KEY,
        JSON.stringify(next)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const resetStoryState = useCallback(() => {
    setStoryState(DEFAULT_STORY_STATE);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(CAFE_OWNER_STORY_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  return {
    storyState,
    updateStoryState,
    resetStoryState,
  };
}

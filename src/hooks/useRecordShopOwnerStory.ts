import { useCallback, useState } from 'react';
import { StationMasterStoryState, StoryStage } from '../types/game';

const RECORD_SHOP_OWNER_STORY_STORAGE_KEY =
  'a_day_in_parallel_record_shop_owner_story_v1';

const DEFAULT_STORY_STATE: StationMasterStoryState = {
  stage: 0,
  meaningfulTurns: 0,
  stageEnteredAtTurn: 0,
  unlocked: false,
};

function loadInitialRecordShopOwnerStoryState(): StationMasterStoryState {
  if (typeof window === 'undefined') return DEFAULT_STORY_STATE;
  try {
    const raw = window.localStorage.getItem(
      RECORD_SHOP_OWNER_STORY_STORAGE_KEY
    );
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

export function useRecordShopOwnerStory() {
  const [storyState, setStoryState] = useState<StationMasterStoryState>(
    loadInitialRecordShopOwnerStoryState
  );

  const updateStoryState = useCallback((next: StationMasterStoryState) => {
    setStoryState(next);
    try {
      window.localStorage.setItem(
        RECORD_SHOP_OWNER_STORY_STORAGE_KEY,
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
        window.localStorage.removeItem(RECORD_SHOP_OWNER_STORY_STORAGE_KEY);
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

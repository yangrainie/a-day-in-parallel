import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ExplorationActionRecord,
  ExplorationActionType,
  ExplorationEndReason,
  ExplorationLocationId,
  ExplorationLogState,
  LifestyleCategory,
  NpcDialogueSnapshot,
  NpcEmotion,
  SpecialEventRecord,
  TownLocationId,
} from '../types/game';
import {
  END_GAME_TIME_LABEL,
  END_GAME_TIME_MINUTES,
} from './useGlobalGameTime';

const LEGACY_LOG_STORAGE_KEY = 'a_day_in_parallel_exploration_log_v1';
const EXPLORATION_STORE_STORAGE_KEY = 'a_day_in_parallel_exploration_store_v2';
const MAX_ACTIONS_PER_JOURNEY = 300;
const MAX_DIALOGUES_PER_JOURNEY = 150;
const MAX_DEDUPE_KEYS_PER_JOURNEY = 600;
const RAPID_DEDUPE_WINDOW_MS = 1800;

interface ExplorationStoreState {
  version: 2;
  migratedLegacyV1: boolean;
  activeJourneyIdByPlayer: Record<string, string>;
  journeys: Record<string, ExplorationLogState>;
}

const EMPTY_STORE: ExplorationStoreState = {
  version: 2,
  migratedLegacyV1: false,
  activeJourneyIdByPlayer: {},
  journeys: {},
};

function generateStableId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

function createFreshJourney(params: {
  playerId: string;
  playerName: string;
  journeyNumber: number;
  journeyId?: string;
  startedGameTime?: string;
}): ExplorationLogState {
  return {
    playerId: params.playerId,
    playerName: params.playerName,
    journeyId: params.journeyId ?? generateStableId('journey'),
    journeyNumber: params.journeyNumber,
    status: 'active',
    startedAt: new Date().toISOString(),
    startedGameTime: params.startedGameTime ?? '13:00',
    nextSequence: 1,
    currentVisitId: 0,
    visitedLocations: [],
    actions: [],
    npcDialogues: [],
    specialEvents: [],
    dedupeKeys: [],
  };
}

function normalizeLifestyle(raw: unknown): LifestyleCategory {
  if (raw === 'Social' || raw === 'social') return 'Social';
  return 'Solitude';
}

function normalizeActionType(raw: unknown): ExplorationActionType {
  switch (raw) {
    case 'prologue_start':
      return 'prologue_start';
    case 'prologue_step':
      return 'prologue_step';
    case 'enter_scene':
    case 'visit_location':
      return 'enter_scene';
    case 'leave_scene':
      return 'leave_scene';
    case 'inspect_object':
      return 'inspect_object';
    case 'read_notice':
      return 'read_notice';
    case 'rest':
      return 'rest';
    case 'purchase':
      return 'purchase';
    case 'npc_chat_start':
      return 'npc_chat_start';
    case 'npc_dialogue':
    case 'npc_chat':
      return 'npc_dialogue';
    case 'special_event':
      return 'special_event';
    case 'end_exploration':
      return 'end_exploration';
    default:
      return 'inspect_object';
  }
}

function normalizeLocationId(raw: unknown): ExplorationLocationId {
  switch (raw) {
    case 'trainStation':
    case 'cafe':
    case 'convenienceStore':
    case 'recordShop':
    case 'park':
    case 'town':
    case 'prologue':
      return raw;
    default:
      return 'trainStation';
  }
}

function isTownLocationId(id: ExplorationLocationId): id is TownLocationId {
  return id !== 'town' && id !== 'prologue';
}

function isAtOrPastEndTime(gameTime: string): boolean {
  const parts = gameTime.split(':');
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return false;
  return h * 60 + m >= END_GAME_TIME_MINUTES;
}

function sanitizeJourney(
  raw: unknown,
  fallbackPlayerId: string,
  fallbackPlayerName: string
): ExplorationLogState | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const playerId =
    typeof obj.playerId === 'string' && obj.playerId.trim()
      ? obj.playerId
      : fallbackPlayerId;
  const playerName =
    typeof obj.playerName === 'string' && obj.playerName.trim()
      ? obj.playerName
      : fallbackPlayerName;
  const journeyId =
    typeof obj.journeyId === 'string' && obj.journeyId.trim()
      ? obj.journeyId
      : generateStableId('journey');

  const rawDialogues = Array.isArray(obj.npcDialogues) ? obj.npcDialogues : [];
  const npcDialogues: NpcDialogueSnapshot[] = rawDialogues
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === 'object'
    )
    .map((item, idx) => {
      const dialogueId =
        typeof item.dialogueId === 'string' && item.dialogueId.trim()
          ? item.dialogueId
          : typeof item.id === 'string' && item.id.trim()
            ? item.id
            : `dlg-migrated-${idx + 1}`;
      const locId = normalizeLocationId(item.locationId);
      return {
        id: dialogueId,
        dialogueId,
        playerId,
        journeyId,
        npcId: typeof item.npcId === 'string' ? item.npcId : 'npc',
        npcName: typeof item.npcName === 'string' ? item.npcName : '居民',
        locationId: isTownLocationId(locId) ? locId : 'trainStation',
        locationName:
          typeof item.locationName === 'string' ? item.locationName : '小鎮',
        gameTime: typeof item.gameTime === 'string' ? item.gameTime : '13:00',
        playerMessage:
          typeof item.playerMessage === 'string' ? item.playerMessage : '',
        npcReply: typeof item.npcReply === 'string' ? item.npcReply : '',
        emotion: (item.emotion as NpcEmotion) ?? 'Calm',
        recordedAt:
          typeof item.recordedAt === 'string'
            ? item.recordedAt
            : new Date().toISOString(),
      };
    });

  const rawSpecialEvents = Array.isArray(obj.specialEvents)
    ? obj.specialEvents
    : [];
  const specialEvents: SpecialEventRecord[] = rawSpecialEvents
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === 'object'
    )
    .map((item, idx) => {
      const id =
        typeof item.id === 'string' && item.id.trim()
          ? item.id
          : `special-${idx + 1}`;
      const eventId =
        typeof item.eventId === 'string' && item.eventId.trim()
          ? item.eventId
          : `evt-special-${id}`;
      const locId = normalizeLocationId(item.locationId);
      return {
        id,
        eventId,
        playerId,
        journeyId,
        title: typeof item.title === 'string' ? item.title : '特殊事件',
        locationId: isTownLocationId(locId) ? locId : 'trainStation',
        locationName:
          typeof item.locationName === 'string' ? item.locationName : '小鎮',
        targetId: typeof item.targetId === 'string' ? item.targetId : undefined,
        targetName:
          typeof item.targetName === 'string' ? item.targetName : undefined,
        gameTime: typeof item.gameTime === 'string' ? item.gameTime : '13:00',
        summary: typeof item.summary === 'string' ? item.summary : '',
        recordedAt:
          typeof item.recordedAt === 'string'
            ? item.recordedAt
            : new Date().toISOString(),
      };
    });

  const rawActions = Array.isArray(obj.actions) ? obj.actions : [];
  let dialogueCursor = 0;
  const actions: ExplorationActionRecord[] = rawActions
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === 'object'
    )
    .map((item, idx) => {
      const actionType = normalizeActionType(item.actionType);
      const eventId =
        typeof item.eventId === 'string' && item.eventId.trim()
          ? item.eventId
          : typeof item.id === 'string' && item.id.trim()
            ? item.id
            : `evt-migrated-${idx + 1}`;
      const locationName =
        typeof item.locationName === 'string' ? item.locationName : '小鎮';
      const targetName =
        typeof item.targetName === 'string' ? item.targetName : locationName;
      let dialogueId =
        typeof item.dialogueId === 'string' && item.dialogueId.trim()
          ? item.dialogueId
          : undefined;
      if (actionType === 'npc_dialogue' && !dialogueId) {
        const matched = npcDialogues[dialogueCursor];
        if (matched) {
          dialogueId = matched.dialogueId;
          dialogueCursor += 1;
        }
      }
      return {
        id: eventId,
        eventId,
        playerId,
        journeyId,
        sequence:
          typeof item.sequence === 'number' && Number.isFinite(item.sequence)
            ? item.sequence
            : idx + 1,
        locationId: normalizeLocationId(item.locationId),
        locationName,
        targetId: typeof item.targetId === 'string' ? item.targetId : undefined,
        targetName,
        action:
          typeof item.action === 'string' && item.action.trim()
            ? item.action
            : '場景互動',
        actionType,
        lifestyleType: normalizeLifestyle(item.lifestyleType ?? item.category),
        gameTime: typeof item.gameTime === 'string' ? item.gameTime : '13:00',
        details: typeof item.details === 'string' ? item.details : '',
        dialogueId,
        isSpecialEvent:
          Boolean(item.isSpecialEvent) || actionType === 'special_event',
        specialEventId:
          typeof item.specialEventId === 'string'
            ? item.specialEventId
            : undefined,
        endReason:
          item.endReason === 'time_reached_1800' ||
          item.endReason === 'player_ended_early' ||
          item.endReason === 'restarted_afternoon'
            ? item.endReason
            : undefined,
        recordedAt:
          typeof item.recordedAt === 'string'
            ? item.recordedAt
            : new Date().toISOString(),
      };
    });

  const maxSeq = actions.reduce((acc, a) => Math.max(acc, a.sequence), 0);
  const nextSequence =
    typeof obj.nextSequence === 'number' && obj.nextSequence > maxSeq
      ? Math.trunc(obj.nextSequence)
      : maxSeq + 1;

  const hasEndAction = actions.some((a) => a.actionType === 'end_exploration');
  const status: 'active' | 'ended' =
    obj.status === 'ended' || hasEndAction ? 'ended' : 'active';

  const visitedLocations: TownLocationId[] = Array.isArray(obj.visitedLocations)
    ? Array.from(
        new Set(
          obj.visitedLocations
            .map((loc) => normalizeLocationId(loc))
            .filter(isTownLocationId)
        )
      )
    : [];

  const dedupeKeys = Array.isArray(obj.dedupeKeys)
    ? obj.dedupeKeys.filter((k): k is string => typeof k === 'string')
    : [];

  const enterCount = actions.filter((a) => a.actionType === 'enter_scene').length;
  const currentVisitId =
    typeof obj.currentVisitId === 'number' && Number.isFinite(obj.currentVisitId)
      ? Math.max(enterCount, Math.trunc(obj.currentVisitId))
      : enterCount;

  return {
    playerId,
    playerName,
    journeyId,
    journeyNumber:
      typeof obj.journeyNumber === 'number' && obj.journeyNumber >= 1
        ? Math.trunc(obj.journeyNumber)
        : 1,
    status,
    startedAt:
      typeof obj.startedAt === 'string'
        ? obj.startedAt
        : actions[0]?.recordedAt ?? new Date().toISOString(),
    startedGameTime:
      typeof obj.startedGameTime === 'string' ? obj.startedGameTime : '13:00',
    endedAt: typeof obj.endedAt === 'string' ? obj.endedAt : undefined,
    endedGameTime:
      typeof obj.endedGameTime === 'string' ? obj.endedGameTime : undefined,
    endReason:
      obj.endReason === 'time_reached_1800' ||
      obj.endReason === 'player_ended_early' ||
      obj.endReason === 'restarted_afternoon'
        ? obj.endReason
        : undefined,
    nextSequence,
    currentVisitId,
    visitedLocations,
    actions,
    npcDialogues,
    specialEvents,
    dedupeKeys: dedupeKeys.slice(-MAX_DEDUPE_KEYS_PER_JOURNEY),
  };
}

function loadLegacyV1Journey(
  playerId: string,
  playerName: string
): ExplorationLogState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LEGACY_LOG_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return null;
    const migrated = sanitizeJourney(
      {
        ...parsed,
        playerId,
        playerName,
        journeyId: 'journey-legacy-v1',
        journeyNumber: 1,
      },
      playerId,
      playerName
    );
    if (
      migrated &&
      (migrated.actions.length > 0 ||
        migrated.visitedLocations.length > 0 ||
        migrated.npcDialogues.length > 0)
    ) {
      return migrated;
    }
    return null;
  } catch {
    return null;
  }
}

function persistStore(store: ExplorationStoreState) {
  try {
    window.localStorage.setItem(
      EXPLORATION_STORE_STORAGE_KEY,
      JSON.stringify(store)
    );
  } catch {
    // Ignore storage quota errors
  }
}

function loadInitialStore(
  initialPlayerId: string,
  initialPlayerName: string
): ExplorationStoreState {
  if (typeof window === 'undefined') return EMPTY_STORE;
  try {
    const raw = window.localStorage.getItem(EXPLORATION_STORE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ExplorationStoreState>;
      const journeys: Record<string, ExplorationLogState> = {};
      if (parsed.journeys && typeof parsed.journeys === 'object') {
        for (const [jId, rawJourney] of Object.entries(parsed.journeys)) {
          const clean = sanitizeJourney(
            rawJourney,
            initialPlayerId,
            initialPlayerName
          );
          if (clean) {
            journeys[jId] = clean;
          }
        }
      }
      const activeJourneyIdByPlayer: Record<string, string> = {};
      if (
        parsed.activeJourneyIdByPlayer &&
        typeof parsed.activeJourneyIdByPlayer === 'object'
      ) {
        for (const [pId, jId] of Object.entries(
          parsed.activeJourneyIdByPlayer
        )) {
          if (typeof jId === 'string' && journeys[jId]) {
            activeJourneyIdByPlayer[pId] = jId;
          }
        }
      }
      return {
        version: 2,
        migratedLegacyV1: Boolean(parsed.migratedLegacyV1),
        activeJourneyIdByPlayer,
        journeys,
      };
    }
  } catch {
    // Fall through to legacy migration
  }

  // Migrate legacy v1 data if present so existing player logs are preserved seamlessly
  const legacyJourney = loadLegacyV1Journey(initialPlayerId, initialPlayerName);
  if (legacyJourney) {
    const store: ExplorationStoreState = {
      version: 2,
      migratedLegacyV1: true,
      activeJourneyIdByPlayer: {
        [initialPlayerId]: legacyJourney.journeyId,
      },
      journeys: {
        [legacyJourney.journeyId]: legacyJourney,
      },
    };
    persistStore(store);
    return store;
  }

  return {
    ...EMPTY_STORE,
    migratedLegacyV1: true,
  };
}

function ensurePlayerActiveJourney(
  store: ExplorationStoreState,
  playerId: string,
  playerName: string
): { store: ExplorationStoreState; journey: ExplorationLogState } {
  const activeId = store.activeJourneyIdByPlayer[playerId];
  if (activeId && store.journeys[activeId]) {
    const existing = store.journeys[activeId];
    if (existing.playerName !== playerName) {
      const updated: ExplorationLogState = { ...existing, playerName };
      return {
        store: {
          ...store,
          journeys: { ...store.journeys, [activeId]: updated },
        },
        journey: updated,
      };
    }
    return { store, journey: existing };
  }

  const playerJourneys = Object.values(store.journeys).filter(
    (j) => j.playerId === playerId
  );
  const nextJourneyNum =
    playerJourneys.reduce((max, j) => Math.max(max, j.journeyNumber), 0) + 1;

  const fresh = createFreshJourney({
    playerId,
    playerName,
    journeyNumber: nextJourneyNum,
  });

  const nextStore: ExplorationStoreState = {
    ...store,
    activeJourneyIdByPlayer: {
      ...store.activeJourneyIdByPlayer,
      [playerId]: fresh.journeyId,
    },
    journeys: {
      ...store.journeys,
      [fresh.journeyId]: fresh,
    },
  };

  return { store: nextStore, journey: fresh };
}

function appendDedupeKey(keys: string[], key: string): string[] {
  if (keys.includes(key)) return keys;
  return [...keys.slice(-(MAX_DEDUPE_KEYS_PER_JOURNEY - 1)), key];
}

function buildEndReasonDescription(
  reason: ExplorationEndReason,
  gameTime: string
): string {
  switch (reason) {
    case 'time_reached_1800':
      return `遊戲時間抵達 ${gameTime}，本次午後探索結束。`;
    case 'player_ended_early':
      return `玩家於 ${gameTime} 主動提前結束本次午後探索。`;
    case 'restarted_afternoon':
      return `玩家於 ${gameTime} 結束本段探索並重新開始新的午後旅程。`;
  }
}

export function useExplorationLog(playerId: string, playerName: string) {
  const [store, setStore] = useState<ExplorationStoreState>(() => {
    const initial = loadInitialStore(playerId, playerName);
    const ensured = ensurePlayerActiveJourney(initial, playerId, playerName);
    if (ensured.store !== initial) {
      persistStore(ensured.store);
    }
    return ensured.store;
  });

  // Short-window synchronous rapid-click guard (supplementary to persisted dedupeKeys)
  const rapidTimestampsRef = useRef<Map<string, number>>(new Map());

  const shouldSkipRapidDuplicate = useCallback((rapidKey: string): boolean => {
    const now = Date.now();
    const lastTs = rapidTimestampsRef.current.get(rapidKey);
    if (lastTs !== undefined && now - lastTs < RAPID_DEDUPE_WINDOW_MS) {
      return true;
    }
    rapidTimestampsRef.current.set(rapidKey, now);
    return false;
  }, []);

  // Ensure every playerId always has its own active journey initialized
  useEffect(() => {
    setStore((prev) => {
      const ensured = ensurePlayerActiveJourney(prev, playerId, playerName);
      if (ensured.store !== prev) {
        persistStore(ensured.store);
      }
      return ensured.store;
    });
  }, [playerId, playerName]);

  const updateCurrentJourney = useCallback(
    (
      updater: (journey: ExplorationLogState) => ExplorationLogState | null
    ) => {
      setStore((prev) => {
        const ensured = ensurePlayerActiveJourney(prev, playerId, playerName);
        const updatedJourney = updater(ensured.journey);
        if (!updatedJourney || updatedJourney === ensured.journey) {
          if (ensured.store !== prev) {
            persistStore(ensured.store);
            return ensured.store;
          }
          return prev;
        }
        const nextStore: ExplorationStoreState = {
          ...ensured.store,
          journeys: {
            ...ensured.store.journeys,
            [updatedJourney.journeyId]: updatedJourney,
          },
        };
        persistStore(nextStore);
        return nextStore;
      });
    },
    [playerId, playerName]
  );

  const activeJourney = useMemo(() => {
    const ensured = ensurePlayerActiveJourney(store, playerId, playerName);
    return ensured.journey;
  }, [store, playerId, playerName]);

  const playerJourneys = useMemo(() => {
    return Object.values(store.journeys)
      .filter((j) => j.playerId === playerId)
      .sort((a, b) => b.journeyNumber - a.journeyNumber);
  }, [store, playerId]);

  /**
   * 0. Records Prologue start or forward scene step using the exact Global Game Time.
   * Persisted dedupeKey guarantees going back, replaying, or re-rendering never duplicates events.
   */
  const recordPrologueEvent = useCallback(
    (params: {
      stepIndex: number;
      stepNumber: string;
      locationLabel: string;
      gameTime: string;
      isStart?: boolean;
      deltaMinutes?: number;
    }) => {
      const now = new Date().toISOString();
      const isStart = Boolean(params.isStart);

      updateCurrentJourney((journey) => {
        if (journey.status === 'ended') {
          return null;
        }

        const dedupeKey = isStart
          ? `prologue:start:${journey.journeyId}`
          : `prologue:step:${journey.journeyId}:${params.stepIndex}`;
        if (journey.dedupeKeys.includes(dedupeKey)) {
          return null;
        }

        const actionType: ExplorationActionType = isStart
          ? 'prologue_start'
          : 'prologue_step';
        const eventId = `evt-${journey.journeyId}-${journey.nextSequence}-prologue-${params.stepIndex}`;
        const details = isStart
          ? `開始序幕第 ${params.stepNumber} 幕「${params.locationLabel}」，遊戲時間自 ${params.gameTime} 開始。`
          : params.deltaMinutes && params.deltaMinutes > 0
            ? `切換至序幕第 ${params.stepNumber} 幕「${params.locationLabel}」，時間推進 ${params.deltaMinutes} 分鐘至 ${params.gameTime}。`
            : `切換至序幕第 ${params.stepNumber} 幕「${params.locationLabel}」（${params.gameTime}）。`;

        const record: ExplorationActionRecord = {
          id: eventId,
          eventId,
          playerId: journey.playerId,
          journeyId: journey.journeyId,
          sequence: journey.nextSequence,
          locationId: 'prologue',
          locationName: '序幕',
          targetId: `prologue-scene-${params.stepIndex + 1}`,
          targetName: params.locationLabel,
          action: isStart ? '開始序幕' : `切換序幕第 ${params.stepNumber} 幕`,
          actionType,
          lifestyleType: 'Solitude',
          gameTime: params.gameTime,
          details,
          recordedAt: now,
        };

        return {
          ...journey,
          nextSequence: journey.nextSequence + 1,
          actions: [
            ...journey.actions.slice(-(MAX_ACTIONS_PER_JOURNEY - 1)),
            record,
          ],
          dedupeKeys: appendDedupeKey(journey.dedupeKeys, dedupeKey),
        };
      });
    },
    [updateCurrentJourney]
  );

  /**
   * 1. Records entering a town location scene (Solitude).
   * Persists visitId increment + stable dedupeKey so reloads never lose deduplication.
   */
  const recordLocationVisit = useCallback(
    (
      locationId: TownLocationId,
      locationName: string,
      gameTime: string,
      details?: string
    ) => {
      const rapidKey = `enter:${playerId}:${locationId}:${gameTime}`;
      if (shouldSkipRapidDuplicate(rapidKey)) return;

      const now = new Date().toISOString();

      updateCurrentJourney((journey) => {
        if (journey.status === 'ended' || isAtOrPastEndTime(gameTime)) {
          return null;
        }

        // Prevent duplicate enter_scene if the last scene transition was already entering this same location
        const lastSceneTransition = [...journey.actions]
          .reverse()
          .find(
            (a) =>
              a.actionType === 'enter_scene' || a.actionType === 'leave_scene'
          );
        if (
          lastSceneTransition &&
          lastSceneTransition.actionType === 'enter_scene' &&
          lastSceneTransition.locationId === locationId
        ) {
          return null;
        }

        const nextVisitId = journey.currentVisitId + 1;
        const dedupeKey = `enter:${nextVisitId}:${locationId}:${gameTime}`;
        if (journey.dedupeKeys.includes(dedupeKey)) {
          return null;
        }

        const eventId = `evt-${journey.journeyId}-${journey.nextSequence}-enter-${locationId}`;
        const visitedLocations = journey.visitedLocations.includes(locationId)
          ? journey.visitedLocations
          : [...journey.visitedLocations, locationId];

        const record: ExplorationActionRecord = {
          id: eventId,
          eventId,
          playerId: journey.playerId,
          journeyId: journey.journeyId,
          sequence: journey.nextSequence,
          locationId,
          locationName,
          targetId: locationId,
          targetName: locationName,
          action: '進入場景',
          actionType: 'enter_scene',
          lifestyleType: 'Solitude',
          gameTime,
          details: details || `進入「${locationName}」。`,
          recordedAt: now,
        };

        return {
          ...journey,
          nextSequence: journey.nextSequence + 1,
          currentVisitId: nextVisitId,
          visitedLocations,
          actions: [
            ...journey.actions.slice(-(MAX_ACTIONS_PER_JOURNEY - 1)),
            record,
          ],
          dedupeKeys: appendDedupeKey(journey.dedupeKeys, dedupeKey),
        };
      });
    },
    [playerId, shouldSkipRapidDuplicate, updateCurrentJourney]
  );

  /**
   * 2. Records leaving a town location scene back to the Town Map (Solitude).
   * Persisted per-visit dedupe guarantees at most one leave_scene per scene visit.
   */
  const recordLocationLeave = useCallback(
    (locationId: TownLocationId, locationName: string, gameTime: string) => {
      const rapidKey = `leave:${playerId}:${locationId}:${gameTime}`;
      if (shouldSkipRapidDuplicate(rapidKey)) return;

      const now = new Date().toISOString();

      updateCurrentJourney((journey) => {
        if (journey.status === 'ended' || isAtOrPastEndTime(gameTime)) {
          return null;
        }

        const dedupeKey = `leave:${journey.currentVisitId}:${locationId}`;
        if (journey.dedupeKeys.includes(dedupeKey)) {
          return null;
        }

        const eventId = `evt-${journey.journeyId}-${journey.nextSequence}-leave-${locationId}`;
        const record: ExplorationActionRecord = {
          id: eventId,
          eventId,
          playerId: journey.playerId,
          journeyId: journey.journeyId,
          sequence: journey.nextSequence,
          locationId,
          locationName,
          targetId: locationId,
          targetName: locationName,
          action: '離開場景',
          actionType: 'leave_scene',
          lifestyleType: 'Solitude',
          gameTime,
          details: `離開「${locationName}」，返回小鎮地圖。`,
          recordedAt: now,
        };

        return {
          ...journey,
          nextSequence: journey.nextSequence + 1,
          actions: [
            ...journey.actions.slice(-(MAX_ACTIONS_PER_JOURNEY - 1)),
            record,
          ],
          dedupeKeys: appendDedupeKey(journey.dedupeKeys, dedupeKey),
        };
      });
    },
    [playerId, shouldSkipRapidDuplicate, updateCurrentJourney]
  );

  /**
   * 3. Records interacting with a scene object (inspect, read, rest, purchase).
   * Persisted dedupeKeys ensure repeated clicks or page reloads never create duplicates.
   */
  const recordObjectInteraction = useCallback(
    (params: {
      locationId: TownLocationId;
      locationName: string;
      targetId: string;
      targetName: string;
      action: string;
      actionType: Extract<
        ExplorationActionType,
        'inspect_object' | 'read_notice' | 'rest' | 'purchase'
      >;
      gameTime: string;
      details: string;
      dedupePerVisit?: boolean;
    }) => {
      const rapidKey = `obj:${playerId}:${params.locationId}:${params.actionType}:${params.targetId}:${params.gameTime}`;
      if (shouldSkipRapidDuplicate(rapidKey)) return;

      const now = new Date().toISOString();

      updateCurrentJourney((journey) => {
        if (journey.status === 'ended' || isAtOrPastEndTime(params.gameTime)) {
          return null;
        }

        const visitScope = journey.currentVisitId;
        const dedupeKey = params.dedupePerVisit
          ? `visit:${visitScope}:${params.locationId}:${params.actionType}:${params.targetId}`
          : `act:${visitScope}:${params.locationId}:${params.actionType}:${params.targetId}:${params.gameTime}`;

        if (journey.dedupeKeys.includes(dedupeKey)) {
          return null;
        }

        const eventId = `evt-${journey.journeyId}-${journey.nextSequence}-${params.targetId}`;
        const record: ExplorationActionRecord = {
          id: eventId,
          eventId,
          playerId: journey.playerId,
          journeyId: journey.journeyId,
          sequence: journey.nextSequence,
          locationId: params.locationId,
          locationName: params.locationName,
          targetId: params.targetId,
          targetName: params.targetName,
          action: params.action,
          actionType: params.actionType,
          lifestyleType: 'Solitude',
          gameTime: params.gameTime,
          details: params.details,
          recordedAt: now,
        };

        return {
          ...journey,
          nextSequence: journey.nextSequence + 1,
          actions: [
            ...journey.actions.slice(-(MAX_ACTIONS_PER_JOURNEY - 1)),
            record,
          ],
          dedupeKeys: appendDedupeKey(journey.dedupeKeys, dedupeKey),
        };
      });
    },
    [playerId, shouldSkipRapidDuplicate, updateCurrentJourney]
  );

  /**
   * 4. Records initiating a conversation with an NPC (Social).
   */
  const recordNpcChatStart = useCallback(
    (params: {
      npcId: string;
      npcName: string;
      locationId: TownLocationId;
      locationName: string;
      gameTime: string;
      details?: string;
    }) => {
      const rapidKey = `chat-start:${playerId}:${params.npcId}:${params.gameTime}`;
      if (shouldSkipRapidDuplicate(rapidKey)) return;

      const now = new Date().toISOString();

      updateCurrentJourney((journey) => {
        if (journey.status === 'ended' || isAtOrPastEndTime(params.gameTime)) {
          return null;
        }

        const dedupeKey = `chatStart:${journey.currentVisitId}:${params.npcId}:${params.gameTime}`;
        if (journey.dedupeKeys.includes(dedupeKey)) {
          return null;
        }

        const eventId = `evt-${journey.journeyId}-${journey.nextSequence}-chatstart-${params.npcId}`;
        const record: ExplorationActionRecord = {
          id: eventId,
          eventId,
          playerId: journey.playerId,
          journeyId: journey.journeyId,
          sequence: journey.nextSequence,
          locationId: params.locationId,
          locationName: params.locationName,
          targetId: params.npcId,
          targetName: params.npcName,
          action: '開始聊天',
          actionType: 'npc_chat_start',
          lifestyleType: 'Social',
          gameTime: params.gameTime,
          details:
            params.details ||
            `在「${params.locationName}」向${params.npcName}開啟對話。`,
          recordedAt: now,
        };

        return {
          ...journey,
          nextSequence: journey.nextSequence + 1,
          actions: [
            ...journey.actions.slice(-(MAX_ACTIONS_PER_JOURNEY - 1)),
            record,
          ],
          dedupeKeys: appendDedupeKey(journey.dedupeKeys, dedupeKey),
        };
      });
    },
    [playerId, shouldSkipRapidDuplicate, updateCurrentJourney]
  );

  /**
   * 5. Records an actual completed NPC dialogue exchange (Social).
   * Stores FULL playerMessage & FULL npcReply once in npcDialogues under dialogueId,
   * and links the chronological event via dialogueId without duplicating full text.
   */
  const recordNpcDialogue = useCallback(
    (params: {
      npcId: string;
      npcName: string;
      locationId: TownLocationId;
      locationName: string;
      playerMessage: string;
      npcReply: string;
      emotion: NpcEmotion;
      gameTime: string;
    }) => {
      const cleanPlayerMsg = params.playerMessage.trim();
      const cleanNpcReply = params.npcReply.trim();
      if (!cleanPlayerMsg || !cleanNpcReply) return;

      const rapidKey = `dlg:${playerId}:${params.npcId}:${params.gameTime}:${cleanPlayerMsg}`;
      if (shouldSkipRapidDuplicate(rapidKey)) return;

      const now = new Date().toISOString();

      updateCurrentJourney((journey) => {
        if (journey.status === 'ended' || isAtOrPastEndTime(params.gameTime)) {
          return null;
        }

        const dedupeKey = `dlg:${journey.currentVisitId}:${params.npcId}:${params.gameTime}:${cleanPlayerMsg}:${cleanNpcReply.slice(0, 64)}`;
        if (journey.dedupeKeys.includes(dedupeKey)) {
          return null;
        }

        const dialogueId = `dlg-${journey.journeyId}-${journey.nextSequence}-${params.npcId}`;
        const eventId = `evt-${journey.journeyId}-${journey.nextSequence}-dialogue-${params.npcId}`;

        const dialogue: NpcDialogueSnapshot = {
          id: dialogueId,
          dialogueId,
          playerId: journey.playerId,
          journeyId: journey.journeyId,
          npcId: params.npcId,
          npcName: params.npcName,
          locationId: params.locationId,
          locationName: params.locationName,
          gameTime: params.gameTime,
          playerMessage: cleanPlayerMsg,
          npcReply: cleanNpcReply,
          emotion: params.emotion,
          recordedAt: now,
        };

        const record: ExplorationActionRecord = {
          id: eventId,
          eventId,
          playerId: journey.playerId,
          journeyId: journey.journeyId,
          sequence: journey.nextSequence,
          locationId: params.locationId,
          locationName: params.locationName,
          targetId: params.npcId,
          targetName: params.npcName,
          action: '進行對話',
          actionType: 'npc_dialogue',
          lifestyleType: 'Social',
          gameTime: params.gameTime,
          details: `與${params.npcName}完成一輪對話（${params.emotion}），完整問答保存於對話紀錄 ${dialogueId}。`,
          dialogueId,
          recordedAt: now,
        };

        return {
          ...journey,
          nextSequence: journey.nextSequence + 1,
          npcDialogues: [
            ...journey.npcDialogues.slice(-(MAX_DIALOGUES_PER_JOURNEY - 1)),
            dialogue,
          ],
          actions: [
            ...journey.actions.slice(-(MAX_ACTIONS_PER_JOURNEY - 1)),
            record,
          ],
          dedupeKeys: appendDedupeKey(journey.dedupeKeys, dedupeKey),
        };
      });
    },
    [playerId, shouldSkipRapidDuplicate, updateCurrentJourney]
  );

  /**
   * 6. Records a special story unlock or story clue discovery (strictly once per journey by ID).
   */
  const recordSpecialEvent = useCallback(
    (params: {
      id: string;
      title: string;
      locationId: TownLocationId;
      locationName: string;
      summary: string;
      gameTime: string;
      lifestyleType?: LifestyleCategory;
      targetId?: string;
      targetName?: string;
      npcId?: string;
      npcName?: string;
      actionLabel?: string;
    }) => {
      const now = new Date().toISOString();

      updateCurrentJourney((journey) => {
        if (journey.status === 'ended' || isAtOrPastEndTime(params.gameTime)) {
          return null;
        }

        const dedupeKey = `special:${params.id}`;
        if (
          journey.dedupeKeys.includes(dedupeKey) ||
          journey.specialEvents.some((ev) => ev.id === params.id)
        ) {
          return null;
        }

        const eventId = `evt-${journey.journeyId}-${journey.nextSequence}-special-${params.id}`;
        const resolvedTargetId = params.targetId ?? params.npcId ?? params.id;
        const resolvedTargetName =
          params.targetName ?? params.npcName ?? params.title;

        const eventRecord: SpecialEventRecord = {
          id: params.id,
          eventId,
          playerId: journey.playerId,
          journeyId: journey.journeyId,
          title: params.title,
          locationId: params.locationId,
          locationName: params.locationName,
          targetId: resolvedTargetId,
          targetName: resolvedTargetName,
          gameTime: params.gameTime,
          summary: params.summary,
          recordedAt: now,
        };

        const record: ExplorationActionRecord = {
          id: eventId,
          eventId,
          playerId: journey.playerId,
          journeyId: journey.journeyId,
          sequence: journey.nextSequence,
          locationId: params.locationId,
          locationName: params.locationName,
          targetId: resolvedTargetId,
          targetName: resolvedTargetName,
          action: params.actionLabel ?? `特殊事件「${params.title}」`,
          actionType: 'special_event',
          lifestyleType: params.lifestyleType ?? 'Social',
          gameTime: params.gameTime,
          details: params.summary,
          isSpecialEvent: true,
          specialEventId: params.id,
          recordedAt: now,
        };

        return {
          ...journey,
          nextSequence: journey.nextSequence + 1,
          specialEvents: [...journey.specialEvents, eventRecord],
          actions: [
            ...journey.actions.slice(-(MAX_ACTIONS_PER_JOURNEY - 1)),
            record,
          ],
          dedupeKeys: appendDedupeKey(journey.dedupeKeys, dedupeKey),
        };
      });
    },
    [updateCurrentJourney]
  );

  /**
   * 7. Records ending the current exploration journey (strictly once per journey).
   * Once ended, the journey is locked against further writes.
   */
  const recordExplorationEnd = useCallback(
    (params: {
      gameTime: string;
      reason: ExplorationEndReason;
      locationId?: ExplorationLocationId;
      locationName?: string;
    }) => {
      const now = new Date().toISOString();

      updateCurrentJourney((journey) => {
        const dedupeKey = `end:${journey.journeyId}`;
        if (
          journey.status === 'ended' ||
          journey.dedupeKeys.includes(dedupeKey) ||
          journey.actions.some((a) => a.actionType === 'end_exploration')
        ) {
          return null;
        }

        const locationId: ExplorationLocationId = params.locationId ?? 'town';
        const locationName = params.locationName ?? '小鎮地圖';
        const eventId = `evt-${journey.journeyId}-${journey.nextSequence}-end`;

        const record: ExplorationActionRecord = {
          id: eventId,
          eventId,
          playerId: journey.playerId,
          journeyId: journey.journeyId,
          sequence: journey.nextSequence,
          locationId,
          locationName,
          targetId: journey.journeyId,
          targetName: locationName,
          action: '結束探索',
          actionType: 'end_exploration',
          lifestyleType: 'Solitude',
          gameTime: params.gameTime,
          details: buildEndReasonDescription(params.reason, params.gameTime),
          endReason: params.reason,
          recordedAt: now,
        };

        return {
          ...journey,
          status: 'ended',
          endedAt: now,
          endedGameTime: params.gameTime,
          endReason: params.reason,
          nextSequence: journey.nextSequence + 1,
          actions: [
            ...journey.actions.slice(-(MAX_ACTIONS_PER_JOURNEY - 1)),
            record,
          ],
          dedupeKeys: appendDedupeKey(journey.dedupeKeys, dedupeKey),
        };
      });
    },
    [updateCurrentJourney]
  );

  /**
   * 8. Marks the current journey as ended (if not already) while keeping it preserved,
   * and initializes a brand-new journeyId starting at 13:00 for this player.
   */
  const startNewJourney = useCallback(
    (params?: {
      previousEndGameTime?: string;
      locationId?: ExplorationLocationId;
      locationName?: string;
    }) => {
      const now = new Date().toISOString();
      const endTime = params?.previousEndGameTime ?? END_GAME_TIME_LABEL;
      const endLocId: ExplorationLocationId = params?.locationId ?? 'town';
      const endLocName = params?.locationName ?? '小鎮地圖';

      setStore((prev) => {
        const ensured = ensurePlayerActiveJourney(prev, playerId, playerName);
        let finalizedPrev = ensured.journey;

        if (finalizedPrev.status !== 'ended') {
          const dedupeKey = `end:${finalizedPrev.journeyId}`;
          const hasEndAction = finalizedPrev.actions.some(
            (a) => a.actionType === 'end_exploration'
          );
          if (!hasEndAction) {
            const eventId = `evt-${finalizedPrev.journeyId}-${finalizedPrev.nextSequence}-end`;
            const endRecord: ExplorationActionRecord = {
              id: eventId,
              eventId,
              playerId: finalizedPrev.playerId,
              journeyId: finalizedPrev.journeyId,
              sequence: finalizedPrev.nextSequence,
              locationId: endLocId,
              locationName: endLocName,
              targetId: finalizedPrev.journeyId,
              targetName: endLocName,
              action: '結束探索',
              actionType: 'end_exploration',
              lifestyleType: 'Solitude',
              gameTime: endTime,
              details: buildEndReasonDescription('restarted_afternoon', endTime),
              endReason: 'restarted_afternoon',
              recordedAt: now,
            };
            finalizedPrev = {
              ...finalizedPrev,
              status: 'ended',
              endedAt: now,
              endedGameTime: endTime,
              endReason: 'restarted_afternoon',
              nextSequence: finalizedPrev.nextSequence + 1,
              actions: [
                ...finalizedPrev.actions.slice(-(MAX_ACTIONS_PER_JOURNEY - 1)),
                endRecord,
              ],
              dedupeKeys: appendDedupeKey(finalizedPrev.dedupeKeys, dedupeKey),
            };
          } else {
            finalizedPrev = {
              ...finalizedPrev,
              status: 'ended',
              endedAt: finalizedPrev.endedAt ?? now,
              endedGameTime: finalizedPrev.endedGameTime ?? endTime,
              endReason: finalizedPrev.endReason ?? 'restarted_afternoon',
            };
          }
        }

        const allPlayerJourneys = Object.values(ensured.store.journeys).filter(
          (j) => j.playerId === playerId
        );
        const nextJourneyNumber =
          allPlayerJourneys.reduce(
            (max, j) => Math.max(max, j.journeyNumber),
            0
          ) + 1;

        const nextJourney = createFreshJourney({
          playerId,
          playerName,
          journeyNumber: nextJourneyNumber,
          startedGameTime: '13:00',
        });

        const nextStore: ExplorationStoreState = {
          ...ensured.store,
          activeJourneyIdByPlayer: {
            ...ensured.store.activeJourneyIdByPlayer,
            [playerId]: nextJourney.journeyId,
          },
          journeys: {
            ...ensured.store.journeys,
            [finalizedPrev.journeyId]: finalizedPrev,
            [nextJourney.journeyId]: nextJourney,
          },
        };

        persistStore(nextStore);
        return nextStore;
      });
    },
    [playerId, playerName]
  );

  /**
   * 9. Starts a new journey only if the current active journey already has recorded events or is ended.
   * Reuses a brand-new empty active journey to avoid creating empty orphan entries on first launch.
   */
  const beginFreshJourneyIfNeeded = useCallback(
    (params?: {
      previousEndGameTime?: string;
      locationId?: ExplorationLocationId;
      locationName?: string;
      recordInitialPrologue?: {
        stepNumber: string;
        locationLabel: string;
        gameTime: string;
      };
    }) => {
      const now = new Date().toISOString();
      const endTime = params?.previousEndGameTime ?? END_GAME_TIME_LABEL;
      const endLocId: ExplorationLocationId = params?.locationId ?? 'town';
      const endLocName = params?.locationName ?? '小鎮地圖';

      setStore((prev) => {
        const ensured = ensurePlayerActiveJourney(prev, playerId, playerName);
        let baseStore = ensured.store;
        let targetJourney = ensured.journey;

        const needsNewJourney =
          targetJourney.status === 'ended' ||
          targetJourney.actions.length > 0 ||
          targetJourney.npcDialogues.length > 0 ||
          targetJourney.visitedLocations.length > 0;

        if (needsNewJourney) {
          let finalizedPrev = targetJourney;
          if (finalizedPrev.status !== 'ended') {
            const dedupeKey = `end:${finalizedPrev.journeyId}`;
            const hasEndAction = finalizedPrev.actions.some(
              (a) => a.actionType === 'end_exploration'
            );
            if (!hasEndAction) {
              const eventId = `evt-${finalizedPrev.journeyId}-${finalizedPrev.nextSequence}-end`;
              const endRecord: ExplorationActionRecord = {
                id: eventId,
                eventId,
                playerId: finalizedPrev.playerId,
                journeyId: finalizedPrev.journeyId,
                sequence: finalizedPrev.nextSequence,
                locationId: endLocId,
                locationName: endLocName,
                targetId: finalizedPrev.journeyId,
                targetName: endLocName,
                action: '結束探索',
                actionType: 'end_exploration',
                lifestyleType: 'Solitude',
                gameTime: endTime,
                details: buildEndReasonDescription(
                  'restarted_afternoon',
                  endTime
                ),
                endReason: 'restarted_afternoon',
                recordedAt: now,
              };
              finalizedPrev = {
                ...finalizedPrev,
                status: 'ended',
                endedAt: now,
                endedGameTime: endTime,
                endReason: 'restarted_afternoon',
                nextSequence: finalizedPrev.nextSequence + 1,
                actions: [
                  ...finalizedPrev.actions.slice(-(MAX_ACTIONS_PER_JOURNEY - 1)),
                  endRecord,
                ],
                dedupeKeys: appendDedupeKey(finalizedPrev.dedupeKeys, dedupeKey),
              };
            } else {
              finalizedPrev = {
                ...finalizedPrev,
                status: 'ended',
                endedAt: finalizedPrev.endedAt ?? now,
                endedGameTime: finalizedPrev.endedGameTime ?? endTime,
                endReason: finalizedPrev.endReason ?? 'restarted_afternoon',
              };
            }
          }

          const allPlayerJourneys = Object.values(baseStore.journeys).filter(
            (j) => j.playerId === playerId
          );
          const nextJourneyNumber =
            allPlayerJourneys.reduce(
              (max, j) => Math.max(max, j.journeyNumber),
              0
            ) + 1;

          targetJourney = createFreshJourney({
            playerId,
            playerName,
            journeyNumber: nextJourneyNumber,
            startedGameTime: '13:00',
          });

          baseStore = {
            ...baseStore,
            activeJourneyIdByPlayer: {
              ...baseStore.activeJourneyIdByPlayer,
              [playerId]: targetJourney.journeyId,
            },
            journeys: {
              ...baseStore.journeys,
              [finalizedPrev.journeyId]: finalizedPrev,
              [targetJourney.journeyId]: targetJourney,
            },
          };
        }

        if (params?.recordInitialPrologue) {
          const init = params.recordInitialPrologue;
          const dedupeKey = `prologue:start:${targetJourney.journeyId}`;
          if (!targetJourney.dedupeKeys.includes(dedupeKey)) {
            const eventId = `evt-${targetJourney.journeyId}-${targetJourney.nextSequence}-prologue-0`;
            const startRecord: ExplorationActionRecord = {
              id: eventId,
              eventId,
              playerId: targetJourney.playerId,
              journeyId: targetJourney.journeyId,
              sequence: targetJourney.nextSequence,
              locationId: 'prologue',
              locationName: '序幕',
              targetId: 'prologue-scene-1',
              targetName: init.locationLabel,
              action: '開始序幕',
              actionType: 'prologue_start',
              lifestyleType: 'Solitude',
              gameTime: init.gameTime,
              details: `開始序幕第 ${init.stepNumber} 幕「${init.locationLabel}」，遊戲時間自 ${init.gameTime} 開始。`,
              recordedAt: now,
            };
            targetJourney = {
              ...targetJourney,
              startedGameTime: init.gameTime,
              nextSequence: targetJourney.nextSequence + 1,
              actions: [
                ...targetJourney.actions.slice(-(MAX_ACTIONS_PER_JOURNEY - 1)),
                startRecord,
              ],
              dedupeKeys: appendDedupeKey(targetJourney.dedupeKeys, dedupeKey),
            };
            baseStore = {
              ...baseStore,
              journeys: {
                ...baseStore.journeys,
                [targetJourney.journeyId]: targetJourney,
              },
            };
          }
        }

        persistStore(baseStore);
        return baseStore;
      });
    },
    [playerId, playerName]
  );

  /**
   * 10. Transfers an in-progress Prologue journey (keeping the exact same journeyId & prologue logs)
   * to a newly named player right after Character Customization from Prologue.
   */
  const claimActiveJourneyForPlayer = useCallback(
    (fromPlayerId: string, toPlayerId: string, toPlayerName: string) => {
      if (fromPlayerId === toPlayerId) return;
      setStore((prev) => {
        const sourceJourneyId = prev.activeJourneyIdByPlayer[fromPlayerId];
        if (!sourceJourneyId) return prev;
        const sourceJourney = prev.journeys[sourceJourneyId];
        if (!sourceJourney) return prev;

        const targetExistingJourneys = Object.values(prev.journeys).filter(
          (j) => j.playerId === toPlayerId && j.journeyId !== sourceJourneyId
        );
        const nextJourneyNumber =
          targetExistingJourneys.reduce(
            (max, j) => Math.max(max, j.journeyNumber),
            0
          ) + 1;

        const reassignedJourney: ExplorationLogState = {
          ...sourceJourney,
          playerId: toPlayerId,
          playerName: toPlayerName,
          journeyNumber: nextJourneyNumber,
          actions: sourceJourney.actions.map((a) => ({
            ...a,
            playerId: toPlayerId,
          })),
          npcDialogues: sourceJourney.npcDialogues.map((d) => ({
            ...d,
            playerId: toPlayerId,
          })),
          specialEvents: sourceJourney.specialEvents.map((e) => ({
            ...e,
            playerId: toPlayerId,
          })),
        };

        // Restore previous active journey for fromPlayerId if they had an earlier one
        const fromRemaining = Object.values(prev.journeys)
          .filter(
            (j) =>
              j.playerId === fromPlayerId && j.journeyId !== sourceJourneyId
          )
          .sort((a, b) => b.journeyNumber - a.journeyNumber);

        const nextActiveByPlayer: Record<string, string> = {
          ...prev.activeJourneyIdByPlayer,
          [toPlayerId]: reassignedJourney.journeyId,
        };
        if (fromRemaining[0]) {
          nextActiveByPlayer[fromPlayerId] = fromRemaining[0].journeyId;
        } else {
          delete nextActiveByPlayer[fromPlayerId];
        }

        const nextStore: ExplorationStoreState = {
          ...prev,
          activeJourneyIdByPlayer: nextActiveByPlayer,
          journeys: {
            ...prev.journeys,
            [reassignedJourney.journeyId]: reassignedJourney,
          },
        };

        persistStore(nextStore);
        return nextStore;
      });
    },
    []
  );

  const getJourneyById = useCallback(
    (journeyId: string): ExplorationLogState | null => {
      const found = store.journeys[journeyId];
      if (!found || found.playerId !== playerId) return null;
      return found;
    },
    [store, playerId]
  );

  const clearAllRecords = useCallback(() => {
    rapidTimestampsRef.current.clear();
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(EXPLORATION_STORE_STORAGE_KEY);
        window.localStorage.removeItem(LEGACY_LOG_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
    const emptyBase: ExplorationStoreState = {
      version: 2,
      migratedLegacyV1: true,
      activeJourneyIdByPlayer: {},
      journeys: {},
    };
    const ensured = ensurePlayerActiveJourney(emptyBase, playerId, playerName);
    setStore(ensured.store);
  }, [playerId, playerName]);

  return {
    explorationLog: activeJourney,
    playerJourneys,
    getJourneyById,
    recordPrologueEvent,
    recordLocationVisit,
    recordLocationLeave,
    recordObjectInteraction,
    recordNpcChatStart,
    recordNpcDialogue,
    recordSpecialEvent,
    recordExplorationEnd,
    startNewJourney,
    beginFreshJourneyIfNeeded,
    claimActiveJourneyForPlayer,
    clearAllRecords,
  };
}

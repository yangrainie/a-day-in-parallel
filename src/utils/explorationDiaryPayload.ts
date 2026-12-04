import { TOWN_LOCATIONS } from '../data/townLocations';
import {
  CharacterProfile,
  ExplorationAnalysisInputPayload,
  ExplorationLogState,
} from '../types/game';
import { derivePlayerId } from '../hooks/useCharacterProfile';

/**
 * Builds a unified, chronological JSON payload strictly scoped to a single
 * playerId + journeyId for Gemini API I/E exploration tendency analysis.
 *
 * - Preserves full solitude activities, scene transitions, special events, and
 *   proactive NPC interactions with lifestyleType tags.
 * - Keeps full NPC Q&A inside `npcConversations` keyed by `dialogueId`.
 * - Strictly isolates data to the single requested Journey without mixing history.
 */
export function buildExplorationAnalysisPayload(params: {
  character: CharacterProfile;
  explorationLog: ExplorationLogState;
  currentGameTime: string;
}): ExplorationAnalysisInputPayload {
  const { character, explorationLog, currentGameTime } = params;

  const locationNameMap = new Map(
    TOWN_LOCATIONS.map((loc) => [loc.id, `${loc.nameZh}（${loc.nameEn}）`])
  );

  const orderedActions = [...explorationLog.actions]
    .filter(
      (record) =>
        record.playerId === explorationLog.playerId &&
        record.journeyId === explorationLog.journeyId
    )
    .sort((a, b) => a.sequence - b.sequence);

  const journeyDialogues = explorationLog.npcDialogues.filter(
    (dlg) =>
      dlg.playerId === explorationLog.playerId &&
      dlg.journeyId === explorationLog.journeyId
  );

  const journeySpecialEvents = explorationLog.specialEvents.filter(
    (ev) =>
      ev.playerId === explorationLog.playerId &&
      ev.journeyId === explorationLog.journeyId
  );

  let solitudeCount = 0;
  let socialCount = 0;
  for (const action of orderedActions) {
    if (action.lifestyleType === 'Social') {
      socialCount += 1;
    } else {
      solitudeCount += 1;
    }
  }

  const resolvedPlayerId =
    explorationLog.playerId ||
    character.playerId ||
    derivePlayerId(character.name);

  return {
    schemaVersion: '2.0',
    playerId: resolvedPlayerId,
    journeyId: explorationLog.journeyId,
    journeyStatus: explorationLog.status,
    endReason: explorationLog.endReason,
    dateLabel: '1996-08-24',
    timeRange: {
      start: explorationLog.startedGameTime || '13:00',
      current: currentGameTime,
      ended: explorationLog.endedGameTime,
    },
    traveler: {
      playerId: resolvedPlayerId,
      name: character.name,
      genderPresentation: character.genderPresentation,
      outfit: character.outfit,
      accessories: [...character.accessories],
    },
    visitedLocations: explorationLog.visitedLocations.map((locationId) => ({
      locationId,
      locationName: locationNameMap.get(locationId) ?? locationId,
    })),
    chronologicalEvents: orderedActions.map((record) => ({
      eventId: record.eventId,
      sequence: record.sequence,
      gameTime: record.gameTime,
      locationName: record.locationName,
      targetName: record.targetName,
      action: record.action,
      actionType: record.actionType,
      lifestyleType: record.lifestyleType,
      details: record.details,
      dialogueId: record.dialogueId,
      specialEventId: record.specialEventId,
      endReason: record.endReason,
    })),
    npcConversations: journeyDialogues.map((dlg) => ({
      dialogueId: dlg.dialogueId,
      npcName: dlg.npcName,
      locationName: dlg.locationName,
      gameTime: dlg.gameTime,
      playerMessage: dlg.playerMessage,
      npcReply: dlg.npcReply,
      emotion: dlg.emotion,
    })),
    specialEvents: journeySpecialEvents.map((ev) => ({
      id: ev.id,
      eventId: ev.eventId,
      title: ev.title,
      locationName: ev.locationName,
      targetName: ev.targetName,
      gameTime: ev.gameTime,
      summary: ev.summary,
    })),
    behaviorCounts: {
      solitude: solitudeCount,
      social: socialCount,
    },
  };
}

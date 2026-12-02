/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen, Clock, Compass, Home, RotateCcw } from 'lucide-react';
import { DEFAULT_CHARACTER_DRAFT } from './data/characterOptions';
import { PROLOGUE_SCENES } from './data/prologueScenes';
import { formatGameTime, getTownLocationById } from './data/townLocations';
import {
  CharacterProfile,
  ExplorationActionType,
  GameScreen,
  NpcEmotion,
  TownLocationId,
} from './types/game';
import {
  syncAudioEngines,
  useGameSettings,
} from './hooks/useGameSettings';
import {
  derivePlayerId,
  useCharacterProfile,
} from './hooks/useCharacterProfile';
import { useDiary } from './hooks/useDiary';
import { useAiDiary } from './hooks/useAiDiary';
import { useExplorationLog } from './hooks/useExplorationLog';
import {
  END_GAME_TIME_MINUTES,
  INITIAL_GAME_TIME_MINUTES,
  PROLOGUE_STEP_MINUTES,
  useGlobalGameTime,
} from './hooks/useGlobalGameTime';
import { useStationMasterStory } from './hooks/useStationMasterStory';
import { useCafeOwnerStory } from './hooks/useCafeOwnerStory';
import { useConvenienceStoreClerkStory } from './hooks/useConvenienceStoreClerkStory';
import { useParkResidentStory } from './hooks/useParkResidentStory';
import { useRecordShopOwnerStory } from './hooks/useRecordShopOwnerStory';
import { retroAudio } from './utils/retroAudio';
import { sceneAudioManager } from './utils/sceneAudioManager';
import { HomeScreen } from './components/HomeScreen';
import { PrologueScreen } from './components/PrologueScreen';
import { CharacterCustomizationScreen } from './components/CharacterCustomizationScreen';
import { TownMapScreen } from './components/TownMapScreen';
import { LocationSceneScreen } from './components/LocationSceneScreen';
import { TrainStationSceneScreen } from './components/TrainStationSceneScreen';
import { CafeSceneScreen } from './components/CafeSceneScreen';
import { ConvenienceStoreSceneScreen } from './components/ConvenienceStoreSceneScreen';
import { ParkSceneScreen } from './components/ParkSceneScreen';
import { RecordShopSceneScreen } from './components/RecordShopSceneScreen';
import { AiDiaryScreen } from './components/AiDiaryScreen';
import { RetroModal } from './components/RetroModal';
import { DiaryModal } from './components/modals/DiaryModal';
import { ExplorationLogModal } from './components/modals/ExplorationLogModal';
import { InGameMenuModal } from './components/modals/InGameMenuModal';
import { SettingsModal } from './components/modals/SettingsModal';

const STATION_MASTER_STORY_ID = 'station-master-staying-behind';
const CAFE_OWNER_STORY_ID = 'cafe-owner-orange-lamp-sketchbook';
const KONBINI_CLERK_STORY_ID = 'konbini-clerk-unsent-resume';
const PARK_RESIDENT_STORY_ID = 'park-resident-summer-promise';
const RECORD_SHOP_OWNER_STORY_ID = 'record-shop-owner-unpriced-vinyl';
const RECORD_SHOP_CLUE_EVENT_ID = 'record-shop-clue-1984-vinyl';

export default function App() {
  const { settings, updateSetting, resetSettings } = useGameSettings();
  const { character, saveCharacter } = useCharacterProfile();

  const activeCharacter: CharacterProfile = character ?? {
    ...DEFAULT_CHARACTER_DRAFT,
    name: '旅人',
    playerId: derivePlayerId('旅人'),
  };
  const activePlayerId =
    activeCharacter.playerId ?? derivePlayerId(activeCharacter.name);

  const [currentScreen, setCurrentScreen] = useState<GameScreen>(
    GameScreen.HOME
  );
  const [currentLocationId, setCurrentLocationId] =
    useState<TownLocationId | null>(null);
  const [prologueResumeIndex, setPrologueResumeIndex] = useState(0);
  const prologueMaxIndexRef = useRef(0);

  const [inGameOverlay, setInGameOverlay] = useState<
    'none' | 'menu' | 'settings' | 'diary' | 'explorationLog' | 'journeyEnd'
  >('none');
  const [charBackScreen, setCharBackScreen] = useState<GameScreen>(
    GameScreen.PROLOGUE
  );
  const [charConfirmScreen, setCharConfirmScreen] = useState<GameScreen>(
    GameScreen.TOWN_MAP
  );
  const [selectedAiDiaryJourneyId, setSelectedAiDiaryJourneyId] =
    useState<string>('');
  const [aiDiaryReturnScreen, setAiDiaryReturnScreen] =
    useState<GameScreen | null>(null);

  // Single Source of Truth for Global Game Time across Prologue, Town Map, and all 5 Scenes
  const {
    gameTimeMinutes,
    isTimeAtEnd,
    getCurrentFormattedTime,
    advanceTime,
    resetTimeForNewJourney,
    switchPlayerTime,
    clearAllGameTimes,
  } = useGlobalGameTime(activePlayerId);

  const {
    entries: diaryEntries,
    recordStoryEntry,
    hasRecordedStory,
    clearAllEntries: clearAllDiaryEntries,
  } = useDiary();
  const {
    playerDiaries: aiDiaries,
    diariesByJourneyId: aiDiariesByJourneyId,
    generatingJourneyId,
    errorByJourneyId: aiDiaryErrorsByJourneyId,
    generateDiaryForJourney,
    clearAllDiaries,
  } = useAiDiary(activePlayerId);
  const {
    explorationLog,
    playerJourneys,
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
    clearAllRecords: clearAllExplorationRecords,
  } = useExplorationLog(activePlayerId, activeCharacter.name);
  const {
    storyState: stationMasterStory,
    updateStoryState: updateStationMasterStory,
    resetStoryState: resetStationMasterStory,
  } = useStationMasterStory();
  const {
    storyState: cafeOwnerStory,
    updateStoryState: updateCafeOwnerStory,
    resetStoryState: resetCafeOwnerStory,
  } = useCafeOwnerStory();
  const {
    storyState: konbiniClerkStory,
    updateStoryState: updateKonbiniClerkStory,
    resetStoryState: resetKonbiniClerkStory,
  } = useConvenienceStoreClerkStory();
  const {
    storyState: parkResidentStory,
    updateStoryState: updateParkResidentStory,
    resetStoryState: resetParkResidentStory,
  } = useParkResidentStory();
  const {
    storyState: recordShopOwnerStory,
    updateStoryState: updateRecordShopOwnerStory,
    resetStoryState: resetRecordShopOwnerStory,
  } = useRecordShopOwnerStory();

  const activeLocation = getTownLocationById(currentLocationId);
  const isJourneyEnded = explorationLog.status === 'ended' || isTimeAtEnd;

  // Unified End-of-Exploration Flow shared by auto-end (17:30) and manual early-end
  const finalizeExploration = useCallback(
    (
      reason: 'time_reached_1800' | 'player_ended_early',
      options?: { gameTimeOverride?: string; fromScreen?: GameScreen }
    ) => {
      const originScreen = options?.fromScreen ?? currentScreen;
      const resolvedTime =
        options?.gameTimeOverride ??
        (reason === 'time_reached_1800'
          ? formatGameTime(END_GAME_TIME_MINUTES)
          : getCurrentFormattedTime());

      recordExplorationEnd({
        gameTime: resolvedTime,
        reason,
        locationId:
          originScreen === GameScreen.PROLOGUE
            ? 'prologue'
            : (activeLocation?.id ?? 'town'),
        locationName:
          originScreen === GameScreen.PROLOGUE
            ? '序幕'
            : (activeLocation?.nameZh ?? '小鎮地圖'),
      });

      setSelectedAiDiaryJourneyId(explorationLog.journeyId);
      setAiDiaryReturnScreen(null);
      setInGameOverlay('none');
      setCurrentScreen(GameScreen.AI_DIARY);
    },
    [
      activeLocation,
      currentScreen,
      explorationLog.journeyId,
      getCurrentFormattedTime,
      recordExplorationEnd,
    ]
  );

  // Backstop: automatically finalize exploration and open full-page AI Diary when active gameplay reaches 17:30
  useEffect(() => {
    if (
      currentScreen !== GameScreen.HOME &&
      currentScreen !== GameScreen.AI_DIARY &&
      gameTimeMinutes >= END_GAME_TIME_MINUTES &&
      explorationLog.status === 'active'
    ) {
      finalizeExploration('time_reached_1800', {
        gameTimeOverride: formatGameTime(END_GAME_TIME_MINUTES),
      });
    }
  }, [
    currentScreen,
    gameTimeMinutes,
    explorationLog.status,
    finalizeExploration,
  ]);

  // Scene Audio Lifecycle: enter / switch / leave 5 exploration scenes cleanly without overlap
  useEffect(() => {
    if (currentScreen === GameScreen.LOCATION_SCENE && currentLocationId) {
      sceneAudioManager.playScene(currentLocationId);
    } else {
      sceneAudioManager.stopScene();
    }
  }, [currentScreen, currentLocationId]);

  useEffect(() => {
    return () => {
      sceneAudioManager.dispose();
    };
  }, []);

  const handleToggleSfx = useCallback(() => {
    const next = !settings.sfxEnabled;
    updateSetting('sfxEnabled', next);
    syncAudioEngines({ ...settings, sfxEnabled: next });
    if (next && !settings.muted) {
      retroAudio.playToggle(true);
    }
  }, [settings, updateSetting]);

  const handleStartJourneyFromHome = useCallback(() => {
    const previousTime = getCurrentFormattedTime();
    const initialFormatted = formatGameTime(INITIAL_GAME_TIME_MINUTES);
    const firstScene = PROLOGUE_SCENES[0];

    beginFreshJourneyIfNeeded({
      previousEndGameTime: previousTime,
      locationId: activeLocation?.id ?? 'town',
      locationName: activeLocation?.nameZh ?? '小鎮地圖',
      recordInitialPrologue: {
        stepNumber: firstScene.stepNumber,
        locationLabel: firstScene.locationLabel,
        gameTime: initialFormatted,
      },
    });
    resetTimeForNewJourney(activePlayerId);
    prologueMaxIndexRef.current = 0;
    setPrologueResumeIndex(0);
    setCurrentLocationId(null);
    setInGameOverlay('none');
    setCurrentScreen(GameScreen.PROLOGUE);
  }, [
    activeLocation,
    activePlayerId,
    beginFreshJourneyIfNeeded,
    getCurrentFormattedTime,
    resetTimeForNewJourney,
  ]);

  const handleReachPrologueScene = useCallback(
    (targetIndex: number) => {
      if (isJourneyEnded) return;
      const clampedTarget = Math.max(
        0,
        Math.min(PROLOGUE_SCENES.length - 1, targetIndex)
      );
      // Moving back, replaying, or re-rendering previously seen scenes NEVER double-counts time
      if (clampedTarget <= prologueMaxIndexRef.current) {
        return;
      }

      for (
        let stepIdx = prologueMaxIndexRef.current + 1;
        stepIdx <= clampedTarget;
        stepIdx += 1
      ) {
        const scene = PROLOGUE_SCENES[stepIdx];
        const delta = scene?.stepAdvanceMinutes ?? PROLOGUE_STEP_MINUTES;
        const result = advanceTime(delta, { isJourneyEnded: false });

        if (scene) {
          recordPrologueEvent({
            stepIndex: stepIdx,
            stepNumber: scene.stepNumber,
            locationLabel: scene.locationLabel,
            gameTime: formatGameTime(result.nextMinutes),
            deltaMinutes: result.nextMinutes - result.prevMinutes,
          });
        }

        prologueMaxIndexRef.current = stepIdx;
        setPrologueResumeIndex(stepIdx);

        if (result.reachedEnd) {
          finalizeExploration('time_reached_1800', {
            gameTimeOverride: formatGameTime(END_GAME_TIME_MINUTES),
            fromScreen: GameScreen.PROLOGUE,
          });
          break;
        }
      }
    },
    [advanceTime, finalizeExploration, isJourneyEnded, recordPrologueEvent]
  );

  const handleOpenCharacterCustomization = useCallback(
    (backTarget: GameScreen, confirmTarget: GameScreen) => {
      setCharBackScreen(backTarget);
      setCharConfirmScreen(confirmTarget);
      setInGameOverlay('none');
      setCurrentScreen(GameScreen.CHARACTER_CUSTOMIZATION);
    },
    []
  );

  const handleConfirmCharacter = useCallback(
    (profile: CharacterProfile) => {
      const nextPlayerId = profile.playerId ?? derivePlayerId(profile.name);
      saveCharacter({ ...profile, playerId: nextPlayerId });

      if (charBackScreen === GameScreen.PROLOGUE) {
        // Carry over the exact Prologue journeyId & accumulated Global Game Time into Town Map
        if (nextPlayerId !== activePlayerId) {
          claimActiveJourneyForPlayer(
            activePlayerId,
            nextPlayerId,
            profile.name
          );
        }
        switchPlayerTime(nextPlayerId, { preserveCurrentTime: true });
      } else if (nextPlayerId !== activePlayerId) {
        // Switching player mid-exploration loads that player's own independent clock
        switchPlayerTime(nextPlayerId, { preserveCurrentTime: false });
      }

      setInGameOverlay('none');
      setCurrentScreen(charConfirmScreen);
    },
    [
      activePlayerId,
      charBackScreen,
      charConfirmScreen,
      claimActiveJourneyForPlayer,
      saveCharacter,
      switchPlayerTime,
    ]
  );

  const handleSelectTownLocation = useCallback(
    (locationId: TownLocationId) => {
      setCurrentLocationId(locationId);
      setInGameOverlay('none');
      setCurrentScreen(GameScreen.LOCATION_SCENE);
      const loc = getTownLocationById(locationId);
      if (loc) {
        recordLocationVisit(
          locationId,
          loc.nameZh,
          getCurrentFormattedTime(),
          `進入「${loc.nameZh}」（${loc.districtLabel}）。`
        );
      }
    },
    [getCurrentFormattedTime, recordLocationVisit]
  );

  const handleLeaveLocationScene = useCallback(() => {
    if (activeLocation) {
      recordLocationLeave(
        activeLocation.id,
        activeLocation.nameZh,
        getCurrentFormattedTime()
      );
    }
    setCurrentScreen(GameScreen.TOWN_MAP);
  }, [activeLocation, getCurrentFormattedTime, recordLocationLeave]);

  const handleAdvanceTime = useCallback(
    (deltaMinutes: number) => {
      if (isJourneyEnded) return;
      const result = advanceTime(deltaMinutes, { isJourneyEnded });
      if (result.reachedEnd) {
        finalizeExploration('time_reached_1800', {
          gameTimeOverride: formatGameTime(END_GAME_TIME_MINUTES),
        });
      }
    },
    [advanceTime, finalizeExploration, isJourneyEnded]
  );

  const handleEndExplorationEarly = useCallback(() => {
    retroAudio.playConfirm();
    finalizeExploration('player_ended_early');
  }, [finalizeExploration]);

  const handleOpenAiDiaryScreen = useCallback(
    (returnToScreen: GameScreen) => {
      setSelectedAiDiaryJourneyId(explorationLog.journeyId);
      setAiDiaryReturnScreen(
        returnToScreen === GameScreen.AI_DIARY ? null : returnToScreen
      );
      setInGameOverlay('none');
      setCurrentScreen(GameScreen.AI_DIARY);
    },
    [explorationLog.journeyId]
  );

  const handleRestartAfternoon = useCallback(() => {
    retroAudio.playConfirm();
    const previousTime = getCurrentFormattedTime();
    startNewJourney({
      previousEndGameTime: previousTime,
      locationId: activeLocation?.id ?? 'town',
      locationName: activeLocation?.nameZh ?? '小鎮地圖',
    });
    resetTimeForNewJourney(activePlayerId);
    prologueMaxIndexRef.current = 0;
    setPrologueResumeIndex(0);
    setInGameOverlay('none');
    setCurrentScreen(GameScreen.TOWN_MAP);
  }, [
    activeLocation,
    activePlayerId,
    getCurrentFormattedTime,
    resetTimeForNewJourney,
    startNewJourney,
  ]);

  // Permanently clears all exploration records, journey history, and AI diaries
  // while preserving character profile, appearance, and game preference settings.
  const handleClearAllRecords = useCallback(() => {
    clearAllExplorationRecords();
    clearAllDiaries();
    clearAllDiaryEntries();
    resetStationMasterStory();
    resetCafeOwnerStory();
    resetKonbiniClerkStory();
    resetParkResidentStory();
    resetRecordShopOwnerStory();
    clearAllGameTimes();
    prologueMaxIndexRef.current = 0;
    setPrologueResumeIndex(0);
    setSelectedAiDiaryJourneyId('');
  }, [
    clearAllDiaries,
    clearAllDiaryEntries,
    clearAllExplorationRecords,
    clearAllGameTimes,
    resetCafeOwnerStory,
    resetKonbiniClerkStory,
    resetParkResidentStory,
    resetRecordShopOwnerStory,
    resetStationMasterStory,
  ]);

  const handleRecordStationObject = useCallback(
    (params: {
      targetId: string;
      targetName: string;
      action: string;
      actionType: Extract<
        ExplorationActionType,
        'inspect_object' | 'read_notice' | 'rest' | 'purchase'
      >;
      details: string;
      dedupePerVisit?: boolean;
    }) => {
      recordObjectInteraction({
        locationId: 'trainStation',
        locationName: '小鎮電車站',
        targetId: params.targetId,
        targetName: params.targetName,
        action: params.action,
        actionType: params.actionType,
        gameTime: formatGameTime(gameTimeMinutes),
        details: params.details,
        dedupePerVisit: params.dedupePerVisit,
      });
    },
    [gameTimeMinutes, recordObjectInteraction]
  );

  const handleRecordStationNpcChatStart = useCallback(() => {
    recordNpcChatStart({
      npcId: 'station-master',
      npcName: '車站管理員',
      locationId: 'trainStation',
      locationName: '小鎮電車站',
      gameTime: formatGameTime(gameTimeMinutes),
      details: '在小鎮電車站向車站管理員開啟對話。',
    });
  }, [gameTimeMinutes, recordNpcChatStart]);

  const handleRecordStationNpcDialogue = useCallback(
    (entry: {
      playerMessage: string;
      npcReply: string;
      emotion: NpcEmotion;
    }) => {
      recordNpcDialogue({
        npcId: 'station-master',
        npcName: '車站管理員',
        locationId: 'trainStation',
        locationName: '小鎮電車站',
        playerMessage: entry.playerMessage,
        npcReply: entry.npcReply,
        emotion: entry.emotion,
        gameTime: formatGameTime(gameTimeMinutes),
      });
    },
    [gameTimeMinutes, recordNpcDialogue]
  );

  const handleUnlockStationMasterStory = useCallback(() => {
    const formattedTime = formatGameTime(gameTimeMinutes);
    recordSpecialEvent({
      id: STATION_MASTER_STORY_ID,
      title: '留守月台的旅人',
      locationId: 'trainStation',
      locationName: '小鎮電車站',
      summary:
        '在電車站聽見車站管理員年輕時懷抱遠行夢想、最後留守小鎮月台的往事。',
      gameTime: formattedTime,
      lifestyleType: 'Social',
      npcId: 'station-master',
      npcName: '車站管理員',
    });
    return recordStoryEntry({
      storyId: STATION_MASTER_STORY_ID,
      npcName: 'Station Master（車站管理員）',
      locationName: 'Train Station · 小鎮電車站',
      gameTime: formattedTime,
      title: '留守月台的旅人',
      narrative:
        '午後的月台邊，車站管理員終於輕聲說起那段深藏二十多年的往事。年輕時他也曾存下旅費、買好一張長途鐵道地圖，夢想沿著北國與海岸線一路遠行。\n\n然而那年夏天，帶領他入行的老站長忽然病倒，這條地方支線也同時面臨減班與裁撤危機。看著清晨趕車上學的孩子與返鄉的鎮民，他把那張地圖折好收進抽屜，選擇留下來守住這座月台。如今他偶爾仍會想起遠方的風景，卻笑著說，每天目送旅人出發、再迎接人們歸來，早已成了屬於自己的另一場旅行。',
    });
  }, [gameTimeMinutes, recordSpecialEvent, recordStoryEntry]);

  const handleRecordCafeObject = useCallback(
    (params: {
      targetId: string;
      targetName: string;
      action: string;
      actionType: Extract<
        ExplorationActionType,
        'inspect_object' | 'read_notice' | 'rest' | 'purchase'
      >;
      details: string;
      dedupePerVisit?: boolean;
    }) => {
      recordObjectInteraction({
        locationId: 'cafe',
        locationName: '復古咖啡廳',
        targetId: params.targetId,
        targetName: params.targetName,
        action: params.action,
        actionType: params.actionType,
        gameTime: formatGameTime(gameTimeMinutes),
        details: params.details,
        dedupePerVisit: params.dedupePerVisit,
      });
    },
    [gameTimeMinutes, recordObjectInteraction]
  );

  const handleRecordCafeNpcChatStart = useCallback(() => {
    recordNpcChatStart({
      npcId: 'cafe-owner',
      npcName: '咖啡廳老闆',
      locationId: 'cafe',
      locationName: '復古咖啡廳',
      gameTime: formatGameTime(gameTimeMinutes),
      details: '在復古咖啡廳向咖啡廳老闆開啟對話。',
    });
  }, [gameTimeMinutes, recordNpcChatStart]);

  const handleRecordCafeNpcDialogue = useCallback(
    (entry: {
      playerMessage: string;
      npcReply: string;
      emotion: NpcEmotion;
    }) => {
      recordNpcDialogue({
        npcId: 'cafe-owner',
        npcName: '咖啡廳老闆',
        locationId: 'cafe',
        locationName: '復古咖啡廳',
        playerMessage: entry.playerMessage,
        npcReply: entry.npcReply,
        emotion: entry.emotion,
        gameTime: formatGameTime(gameTimeMinutes),
      });
    },
    [gameTimeMinutes, recordNpcDialogue]
  );

  const handleUnlockCafeOwnerStory = useCallback(() => {
    const formattedTime = formatGameTime(gameTimeMinutes);
    recordSpecialEvent({
      id: CAFE_OWNER_STORY_ID,
      title: '窗邊的橘色吊燈與素描本',
      locationId: 'cafe',
      locationName: '復古咖啡廳',
      summary:
        '在復古咖啡廳聽見老闆分享接手老喫茶店與那本珍藏素描本的回憶。',
      gameTime: formattedTime,
      lifestyleType: 'Social',
      npcId: 'cafe-owner',
      npcName: '咖啡廳老闆',
    });
    return recordStoryEntry({
      storyId: CAFE_OWNER_STORY_ID,
      npcName: 'Cafe Owner（咖啡廳老闆）',
      locationName: 'Café · 復古咖啡廳',
      gameTime: formattedTime,
      title: '窗邊的橘色吊燈與素描本',
      narrative:
        '暖橘吊燈映著玻璃虹吸壺微晃的水光，咖啡廳老闆終於聊起這間店最珍藏的回憶。十多年前父母身體漸弱、原打算收掉這間老喫茶店時，曾在外地學過烘焙與沖煮的他一時難以抉擇。\n\n直到一位總愛坐在窗邊寫生、準備赴外地念書的常客，在臨別前留下一本畫滿店內角落的素描本，輕聲說著「只要這盞橘色吊燈還亮著，回到小鎮就還有能坐下來喘口氣的地方」。那句話讓他決定留下接手老店，至今仍將窗邊圓木凳與暖橘吊燈維持原樣，靜靜迎接每一位旅人與鎮民。',
    });
  }, [gameTimeMinutes, recordSpecialEvent, recordStoryEntry]);

  const handleRecordKonbiniObject = useCallback(
    (params: {
      targetId: string;
      targetName: string;
      action: string;
      actionType: Extract<
        ExplorationActionType,
        'inspect_object' | 'read_notice' | 'rest' | 'purchase'
      >;
      details: string;
      dedupePerVisit?: boolean;
    }) => {
      recordObjectInteraction({
        locationId: 'convenienceStore',
        locationName: '日式便利商店',
        targetId: params.targetId,
        targetName: params.targetName,
        action: params.action,
        actionType: params.actionType,
        gameTime: formatGameTime(gameTimeMinutes),
        details: params.details,
        dedupePerVisit: params.dedupePerVisit,
      });
    },
    [gameTimeMinutes, recordObjectInteraction]
  );

  const handleRecordKonbiniNpcChatStart = useCallback(() => {
    recordNpcChatStart({
      npcId: 'convenience-store-clerk',
      npcName: '年輕店員',
      locationId: 'convenienceStore',
      locationName: '日式便利商店',
      gameTime: formatGameTime(gameTimeMinutes),
      details: '在日式便利商店向年輕店員開啟對話。',
    });
  }, [gameTimeMinutes, recordNpcChatStart]);

  const handleRecordKonbiniNpcDialogue = useCallback(
    (entry: {
      playerMessage: string;
      npcReply: string;
      emotion: NpcEmotion;
    }) => {
      recordNpcDialogue({
        npcId: 'convenience-store-clerk',
        npcName: '年輕店員',
        locationId: 'convenienceStore',
        locationName: '日式便利商店',
        playerMessage: entry.playerMessage,
        npcReply: entry.npcReply,
        emotion: entry.emotion,
        gameTime: formatGameTime(gameTimeMinutes),
      });
    },
    [gameTimeMinutes, recordNpcDialogue]
  );

  const handleUnlockKonbiniClerkStory = useCallback(() => {
    const formattedTime = formatGameTime(gameTimeMinutes);
    recordSpecialEvent({
      id: KONBINI_CLERK_STORY_ID,
      title: '收銀台抽屜裡的未寄出履歷',
      locationId: 'convenienceStore',
      locationName: '日式便利商店',
      summary:
        '在日式便利商店聽見年輕店員坦露對未來的迷惘，以及收銀台抽屜裡那張未寄出履歷的心情。',
      gameTime: formattedTime,
      lifestyleType: 'Social',
      npcId: 'convenience-store-clerk',
      npcName: '年輕店員',
    });
    return recordStoryEntry({
      storyId: KONBINI_CLERK_STORY_ID,
      npcName: 'Store Clerk（年輕店員）',
      locationName: 'Convenience Store · 日式便利商店',
      gameTime: formattedTime,
      title: '收銀台抽屜裡的未寄出履歷',
      narrative:
        '冷氣微涼的街角便利商店裡，平時總是笑臉迎人的年輕店員終於說起藏在心底的迷惘。高中同學紛紛搭電車前往東京與大城市後，他的收銀台抽屜裡其實也壓著一張寫到一半、遲遲沒寄出的求職履歷。\n\n直到前幾天幫一位常來買鮭魚飯糰的獨居老奶奶提飲料回家，聽見對方笑著說「有你在這間店真讓人安心」，他才慢慢釋懷。原來迷惘並不是原地踏步——無論將來決定啟程還是留下，把眼前在小鎮與人們相遇的每一天好好過完，本身就閃閃發亮。',
    });
  }, [gameTimeMinutes, recordSpecialEvent, recordStoryEntry]);

  const handleRecordParkObject = useCallback(
    (params: {
      targetId: string;
      targetName: string;
      action: string;
      actionType: Extract<
        ExplorationActionType,
        'inspect_object' | 'read_notice' | 'rest' | 'purchase'
      >;
      details: string;
      dedupePerVisit?: boolean;
    }) => {
      recordObjectInteraction({
        locationId: 'park',
        locationName: '小鎮公園',
        targetId: params.targetId,
        targetName: params.targetName,
        action: params.action,
        actionType: params.actionType,
        gameTime: formatGameTime(gameTimeMinutes),
        details: params.details,
        dedupePerVisit: params.dedupePerVisit,
      });
    },
    [gameTimeMinutes, recordObjectInteraction]
  );

  const handleRecordParkNpcChatStart = useCallback(() => {
    recordNpcChatStart({
      npcId: 'park-resident',
      npcName: '午後散步的居民',
      locationId: 'park',
      locationName: '小鎮公園',
      gameTime: formatGameTime(gameTimeMinutes),
      details: '在小鎮公園向午後散步的居民開啟對話。',
    });
  }, [gameTimeMinutes, recordNpcChatStart]);

  const handleRecordParkNpcDialogue = useCallback(
    (entry: {
      playerMessage: string;
      npcReply: string;
      emotion: NpcEmotion;
    }) => {
      recordNpcDialogue({
        npcId: 'park-resident',
        npcName: '午後散步的居民',
        locationId: 'park',
        locationName: '小鎮公園',
        playerMessage: entry.playerMessage,
        npcReply: entry.npcReply,
        emotion: entry.emotion,
        gameTime: formatGameTime(gameTimeMinutes),
      });
    },
    [gameTimeMinutes, recordNpcDialogue]
  );

  const handleUnlockParkResidentStory = useCallback(() => {
    const formattedTime = formatGameTime(gameTimeMinutes);
    recordSpecialEvent({
      id: PARK_RESIDENT_STORY_ID,
      title: '樹蔭長椅上的夏末約定',
      locationId: 'park',
      locationName: '小鎮公園',
      summary:
        '在小鎮公園聽見午後散步的居民緩緩道出十多年前與遠行老友在噴水池旁重逢的夏末約定。',
      gameTime: formattedTime,
      lifestyleType: 'Social',
      npcId: 'park-resident',
      npcName: '午後散步的居民',
    });
    return recordStoryEntry({
      storyId: PARK_RESIDENT_STORY_ID,
      npcName: 'Park Resident（午後散步的居民）',
      locationName: 'Park · 小鎮公園',
      gameTime: formattedTime,
      title: '樹蔭長椅上的夏末約定',
      narrative:
        '斑駁樹影在公園細砂地上緩緩搖晃，午後散步的居民終於輕聲說起每天來此散步的真正理由。十多年前，從小一起長大的摯友因工作調往遠方海港城市，在北口搭上地方電車離開前，兩人曾並肩坐在大樹下的木長椅上約好：「無論隔了多少年，只要哪一年八月底回到小鎮，就在午後兩點後的噴水池旁見面。」\n\n這些年老友尚未歸來，但他卻笑著說自己並不覺得孤單——每天來公園吹風、看水池波光與經過的人們，這份溫柔的等待早已成為他與昔日摯友之間最安穩的牽絆。',
    });
  }, [gameTimeMinutes, recordSpecialEvent, recordStoryEntry]);

  const handleRecordRecordShopObject = useCallback(
    (params: {
      targetId: string;
      targetName: string;
      action: string;
      actionType: Extract<
        ExplorationActionType,
        'inspect_object' | 'read_notice' | 'rest' | 'purchase'
      >;
      details: string;
      dedupePerVisit?: boolean;
    }) => {
      recordObjectInteraction({
        locationId: 'recordShop',
        locationName: '黑膠唱片行',
        targetId: params.targetId,
        targetName: params.targetName,
        action: params.action,
        actionType: params.actionType,
        gameTime: formatGameTime(gameTimeMinutes),
        details: params.details,
        dedupePerVisit: params.dedupePerVisit,
      });
    },
    [gameTimeMinutes, recordObjectInteraction]
  );

  const handleRecordRecordShopNpcChatStart = useCallback(() => {
    recordNpcChatStart({
      npcId: 'record-shop-owner',
      npcName: '唱片行老闆',
      locationId: 'recordShop',
      locationName: '黑膠唱片行',
      gameTime: formatGameTime(gameTimeMinutes),
      details: '在黑膠唱片行向唱片行老闆開啟對話。',
    });
  }, [gameTimeMinutes, recordNpcChatStart]);

  const handleRecordRecordShopClue = useCallback(
    (params: {
      targetId: string;
      targetName: string;
      title: string;
      summary: string;
    }) => {
      recordSpecialEvent({
        id: RECORD_SHOP_CLUE_EVENT_ID,
        title: params.title,
        locationId: 'recordShop',
        locationName: '黑膠唱片行',
        targetId: params.targetId,
        targetName: params.targetName,
        summary: params.summary,
        gameTime: formatGameTime(gameTimeMinutes),
        lifestyleType: 'Solitude',
        actionLabel: '發現故事線索',
      });
    },
    [gameTimeMinutes, recordSpecialEvent]
  );

  const handleRecordRecordShopNpcDialogue = useCallback(
    (entry: {
      playerMessage: string;
      npcReply: string;
      emotion: NpcEmotion;
    }) => {
      recordNpcDialogue({
        npcId: 'record-shop-owner',
        npcName: '唱片行老闆',
        locationId: 'recordShop',
        locationName: '黑膠唱片行',
        playerMessage: entry.playerMessage,
        npcReply: entry.npcReply,
        emotion: entry.emotion,
        gameTime: formatGameTime(gameTimeMinutes),
      });
    },
    [gameTimeMinutes, recordNpcDialogue]
  );

  const handleUnlockRecordShopOwnerStory = useCallback(() => {
    const formattedTime = formatGameTime(gameTimeMinutes);
    recordSpecialEvent({
      id: RECORD_SHOP_OWNER_STORY_ID,
      title: '不出售的夏末黑膠',
      locationId: 'recordShop',
      locationName: '黑膠唱片行',
      summary:
        '在黑膠唱片行聽見森田老闆分享 1984 年與樂團摯友壓製試壓盤《海岸線的夏末》，以及始終不願出售這張唱片的回憶。',
      gameTime: formattedTime,
      lifestyleType: 'Social',
      npcId: 'record-shop-owner',
      npcName: '唱片行老闆',
    });
    return recordStoryEntry({
      storyId: RECORD_SHOP_OWNER_STORY_ID,
      npcName: 'Record Shop Owner（唱片行老闆）',
      locationName: 'Record Shop · 黑膠唱片行',
      gameTime: formattedTime,
      title: '不出售的夏末黑膠',
      narrative:
        '午後陽光斜灑在滿架黑膠與木質唱盤上，平時安靜內斂的森田老闆終於輕聲說起那張不標價的象牙白唱片《海岸線的夏末》。1984 年夏天，與他一起玩音樂的摯友決定遠赴海外學習音樂製作，臨行前兩人自費壓製了極少數幾張試壓盤留念，連 B 面第三首細微的雜音都原封不動收了進去。\n\n兩人約好無論身在何處都別放開音樂。這些年他們雖只偶爾靠明信片問候彼此，但留在家鄉開了這間小唱片行的他笑著說，每次看見那張舊封套，或看見有客人戴上耳機靜靜聽完一首歌，就覺得當年的夏末旋律從未中斷。',
    });
  }, [gameTimeMinutes, recordSpecialEvent, recordStoryEntry]);

  const renderInGameOverlays = (currentActiveScreen: GameScreen) => (
    <>
      {inGameOverlay === 'menu' && (
        <InGameMenuModal
          character={activeCharacter}
          locationLabel={
            activeLocation
              ? `${activeLocation.nameEn} · ${activeLocation.nameZh}`
              : 'Town Square · 小鎮街道'
          }
          gameTimeMinutes={gameTimeMinutes}
          diaryCount={diaryEntries.length}
          aiDiaryCount={aiDiaries.length}
          explorationCount={explorationLog.actions.length}
          journeyStatus={explorationLog.status}
          onClose={() => setInGameOverlay('none')}
          onOpenDiary={() => setInGameOverlay('diary')}
          onOpenAiDiary={() => handleOpenAiDiaryScreen(currentActiveScreen)}
          onOpenExplorationLog={() => setInGameOverlay('explorationLog')}
          onOpenSettings={() => setInGameOverlay('settings')}
          onEditCharacter={() =>
            handleOpenCharacterCustomization(
              currentActiveScreen,
              currentActiveScreen
            )
          }
          onEndExplorationEarly={handleEndExplorationEarly}
          onGoToHome={() => {
            setInGameOverlay('none');
            setCurrentScreen(GameScreen.HOME);
          }}
        />
      )}
      {inGameOverlay === 'settings' && (
        <SettingsModal
          settings={settings}
          onUpdateSetting={updateSetting}
          onReset={resetSettings}
          onClearAllRecords={handleClearAllRecords}
          onClose={() => setInGameOverlay('menu')}
        />
      )}
      {inGameOverlay === 'diary' && (
        <DiaryModal
          entries={diaryEntries}
          onClose={() => setInGameOverlay('none')}
        />
      )}
      {inGameOverlay === 'explorationLog' && (
        <ExplorationLogModal
          explorationLog={explorationLog}
          playerJourneys={playerJourneys}
          onClose={() => setInGameOverlay('none')}
        />
      )}
      {inGameOverlay === 'journeyEnd' && (
        <RetroModal
          titleEn={`${explorationLog.endedGameTime ?? formatGameTime(gameTimeMinutes)} · JOURNEY COMPLETE`}
          titleZh="今日的午後旅程結束"
          onClose={() => setInGameOverlay('none')}
          maxWidthClass="max-w-[560px]"
        >
          <div className="space-y-5 text-[#3B2B22]">
            <div className="border-2 border-[#3B2B22] bg-[#E6D6BE]/70 p-4 space-y-2">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#B55B24] tabular-nums">
                <Clock className="h-4 w-4" />
                <span>
                  1996.08 · 13:00 —{' '}
                  {explorationLog.endedGameTime ??
                    formatGameTime(gameTimeMinutes)}
                </span>
              </div>
              <p className="text-sm leading-relaxed">
                {explorationLog.endReason === 'player_ended_early'
                  ? `${activeCharacter.name}已於 ${explorationLog.endedGameTime ?? formatGameTime(gameTimeMinutes)} 結束本次午後探索。這段旅程的所有行動與對話紀錄皆已封存。`
                  : `傍晚五點半的鐘聲響起，橘紅色的晚霞灑滿 1996 年的小鎮街道。${activeCharacter.name}這一個午後走過的風景、獨處的片刻與聽見的故事，都已完整收錄。`}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="border-2 border-[#3B2B22] bg-[#FBF7EE] p-3">
                <p className="font-mono text-lg font-bold text-[#556B4E] tabular-nums">
                  {explorationLog.visitedLocations.length} / 5
                </p>
                <p className="text-[11px] text-[#6B4E3D] mt-0.5">造訪地點</p>
              </div>
              <div className="border-2 border-[#3B2B22] bg-[#FBF7EE] p-3">
                <p className="font-mono text-lg font-bold text-[#D97838] tabular-nums">
                  {explorationLog.actions.length}
                </p>
                <p className="text-[11px] text-[#6B4E3D] mt-0.5">探索紀錄</p>
              </div>
              <div className="border-2 border-[#3B2B22] bg-[#FBF7EE] p-3">
                <p className="font-mono text-lg font-bold text-[#3B2B22] tabular-nums">
                  {diaryEntries.length}
                </p>
                <p className="text-[11px] text-[#6B4E3D] mt-0.5">收錄故事</p>
              </div>
            </div>

            <div className="flex flex-wrap items-stretch sm:items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  retroAudio.playConfirm();
                  handleOpenAiDiaryScreen(currentActiveScreen);
                }}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 border-2 border-[#3B2B22] bg-[#D97838] px-4 py-2 text-xs font-bold text-[#FBF7EE] shadow-[0_2px_0_0_#3B2B22] transition-colors hover:bg-[#E88F4F] cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>前往 AI 生活日記</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  retroAudio.playConfirm();
                  setInGameOverlay('explorationLog');
                }}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 border-2 border-[#3B2B22] bg-[#FBF7EE] px-3.5 py-2 text-xs font-bold text-[#3B2B22] transition-colors hover:bg-[#E6D6BE] cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5 text-[#556B4E]" />
                <span>檢視探索紀錄</span>
              </button>
              <button
                type="button"
                onClick={handleRestartAfternoon}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 border-2 border-[#3B2B22] bg-[#FBF7EE] px-3.5 py-2 text-xs font-bold text-[#3B2B22] transition-colors hover:bg-[#E6D6BE] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#556B4E]" />
                <span>重新開始 13:00 午後</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  retroAudio.playCancel();
                  setInGameOverlay('none');
                  setCurrentScreen(GameScreen.HOME);
                }}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 border-2 border-[#A8896C] bg-[#E6D6BE]/70 px-3.5 py-2 text-xs font-bold text-[#6B4E3D] transition-colors hover:border-[#3B2B22] hover:text-[#3B2B22] cursor-pointer"
              >
                <Home className="h-3.5 w-3.5" />
                <span>返回首頁</span>
              </button>
            </div>
          </div>
        </RetroModal>
      )}
    </>
  );

  if (currentScreen === GameScreen.AI_DIARY) {
    return (
      <>
        <AiDiaryScreen
          character={activeCharacter}
          settings={settings}
          currentGameTimeMinutes={gameTimeMinutes}
          activeJourney={explorationLog}
          playerJourneys={playerJourneys}
          selectedJourneyId={
            selectedAiDiaryJourneyId || explorationLog.journeyId
          }
          diariesByJourneyId={aiDiariesByJourneyId}
          generatingJourneyId={generatingJourneyId}
          errorByJourneyId={aiDiaryErrorsByJourneyId}
          canReturnToGameplay={aiDiaryReturnScreen !== null}
          onSelectJourneyId={setSelectedAiDiaryJourneyId}
          onGenerateDiary={(journey) => {
            void generateDiaryForJourney({
              character: activeCharacter,
              journey,
            });
          }}
          onOpenExplorationLog={() => setInGameOverlay('explorationLog')}
          onOpenTravelerDiary={() => setInGameOverlay('diary')}
          onReturnToGameplay={() => {
            if (aiDiaryReturnScreen) {
              setCurrentScreen(aiDiaryReturnScreen);
            } else {
              setCurrentScreen(GameScreen.TOWN_MAP);
            }
          }}
          onEndActiveExploration={handleEndExplorationEarly}
          onRestartAfternoon={handleRestartAfternoon}
          onGoToHome={() => {
            setInGameOverlay('none');
            setCurrentScreen(GameScreen.HOME);
          }}
        />
        {renderInGameOverlays(GameScreen.AI_DIARY)}
      </>
    );
  }

  if (currentScreen === GameScreen.PROLOGUE) {
    return (
      <>
        <PrologueScreen
          settings={settings}
          gameTimeMinutes={gameTimeMinutes}
          initialSceneIndex={prologueResumeIndex}
          onReachSceneIndex={handleReachPrologueScene}
          onToggleSfx={handleToggleSfx}
          onComplete={() =>
            handleOpenCharacterCustomization(
              GameScreen.PROLOGUE,
              GameScreen.TOWN_MAP
            )
          }
          onBackToHome={() => setCurrentScreen(GameScreen.HOME)}
        />
        {renderInGameOverlays(GameScreen.PROLOGUE)}
      </>
    );
  }

  if (currentScreen === GameScreen.CHARACTER_CUSTOMIZATION) {
    const backLabel =
      charBackScreen === GameScreen.PROLOGUE ? '返回序章' : '返回探索';

    return (
      <CharacterCustomizationScreen
        initialCharacter={character}
        settings={settings}
        backLabel={backLabel}
        onToggleSfx={handleToggleSfx}
        onConfirmCharacter={handleConfirmCharacter}
        onBack={() => setCurrentScreen(charBackScreen)}
        onBackToHome={() => setCurrentScreen(GameScreen.HOME)}
      />
    );
  }

  if (currentScreen === GameScreen.TOWN_MAP) {
    return (
      <>
        <TownMapScreen
          character={activeCharacter}
          currentLocationId={currentLocationId}
          gameTimeMinutes={gameTimeMinutes}
          settings={settings}
          onSelectLocation={handleSelectTownLocation}
          onOpenMenu={() => setInGameOverlay('menu')}
        />
        {renderInGameOverlays(GameScreen.TOWN_MAP)}
      </>
    );
  }

  if (currentScreen === GameScreen.LOCATION_SCENE && activeLocation) {
    if (activeLocation.id === 'trainStation') {
      return (
        <>
          <TrainStationSceneScreen
            character={activeCharacter}
            gameTimeMinutes={gameTimeMinutes}
            isJourneyEnded={isJourneyEnded}
            settings={settings}
            storyState={stationMasterStory}
            hasDiaryEntry={hasRecordedStory(STATION_MASTER_STORY_ID)}
            onUpdateStoryState={updateStationMasterStory}
            onUnlockHiddenStory={handleUnlockStationMasterStory}
            onRecordObjectInteraction={handleRecordStationObject}
            onRecordNpcChatStart={handleRecordStationNpcChatStart}
            onRecordNpcDialogue={handleRecordStationNpcDialogue}
            onOpenDiary={() => setInGameOverlay('diary')}
            onAdvanceTime={handleAdvanceTime}
            onBackToMap={handleLeaveLocationScene}
            onOpenMenu={() => setInGameOverlay('menu')}
          />
          {renderInGameOverlays(GameScreen.LOCATION_SCENE)}
        </>
      );
    }

    if (activeLocation.id === 'cafe') {
      return (
        <>
          <CafeSceneScreen
            character={activeCharacter}
            gameTimeMinutes={gameTimeMinutes}
            isJourneyEnded={isJourneyEnded}
            settings={settings}
            storyState={cafeOwnerStory}
            hasDiaryEntry={hasRecordedStory(CAFE_OWNER_STORY_ID)}
            onUpdateStoryState={updateCafeOwnerStory}
            onUnlockHiddenStory={handleUnlockCafeOwnerStory}
            onRecordObjectInteraction={handleRecordCafeObject}
            onRecordNpcChatStart={handleRecordCafeNpcChatStart}
            onRecordNpcDialogue={handleRecordCafeNpcDialogue}
            onOpenDiary={() => setInGameOverlay('diary')}
            onAdvanceTime={handleAdvanceTime}
            onBackToMap={handleLeaveLocationScene}
            onOpenMenu={() => setInGameOverlay('menu')}
          />
          {renderInGameOverlays(GameScreen.LOCATION_SCENE)}
        </>
      );
    }

    if (activeLocation.id === 'convenienceStore') {
      return (
        <>
          <ConvenienceStoreSceneScreen
            character={activeCharacter}
            gameTimeMinutes={gameTimeMinutes}
            isJourneyEnded={isJourneyEnded}
            settings={settings}
            storyState={konbiniClerkStory}
            hasDiaryEntry={hasRecordedStory(KONBINI_CLERK_STORY_ID)}
            onUpdateStoryState={updateKonbiniClerkStory}
            onUnlockHiddenStory={handleUnlockKonbiniClerkStory}
            onRecordObjectInteraction={handleRecordKonbiniObject}
            onRecordNpcChatStart={handleRecordKonbiniNpcChatStart}
            onRecordNpcDialogue={handleRecordKonbiniNpcDialogue}
            onOpenDiary={() => setInGameOverlay('diary')}
            onAdvanceTime={handleAdvanceTime}
            onBackToMap={handleLeaveLocationScene}
            onOpenMenu={() => setInGameOverlay('menu')}
          />
          {renderInGameOverlays(GameScreen.LOCATION_SCENE)}
        </>
      );
    }

    if (activeLocation.id === 'park') {
      return (
        <>
          <ParkSceneScreen
            character={activeCharacter}
            gameTimeMinutes={gameTimeMinutes}
            isJourneyEnded={isJourneyEnded}
            settings={settings}
            storyState={parkResidentStory}
            hasDiaryEntry={hasRecordedStory(PARK_RESIDENT_STORY_ID)}
            onUpdateStoryState={updateParkResidentStory}
            onUnlockHiddenStory={handleUnlockParkResidentStory}
            onRecordObjectInteraction={handleRecordParkObject}
            onRecordNpcChatStart={handleRecordParkNpcChatStart}
            onRecordNpcDialogue={handleRecordParkNpcDialogue}
            onOpenDiary={() => setInGameOverlay('diary')}
            onAdvanceTime={handleAdvanceTime}
            onBackToMap={handleLeaveLocationScene}
            onOpenMenu={() => setInGameOverlay('menu')}
          />
          {renderInGameOverlays(GameScreen.LOCATION_SCENE)}
        </>
      );
    }

    if (activeLocation.id === 'recordShop') {
      return (
        <>
          <RecordShopSceneScreen
            character={activeCharacter}
            gameTimeMinutes={gameTimeMinutes}
            isJourneyEnded={isJourneyEnded}
            settings={settings}
            storyState={recordShopOwnerStory}
            hasDiaryEntry={hasRecordedStory(RECORD_SHOP_OWNER_STORY_ID)}
            onUpdateStoryState={updateRecordShopOwnerStory}
            onUnlockHiddenStory={handleUnlockRecordShopOwnerStory}
            onRecordObjectInteraction={handleRecordRecordShopObject}
            onRecordStoryClue={handleRecordRecordShopClue}
            onRecordNpcChatStart={handleRecordRecordShopNpcChatStart}
            onRecordNpcDialogue={handleRecordRecordShopNpcDialogue}
            onOpenDiary={() => setInGameOverlay('diary')}
            onAdvanceTime={handleAdvanceTime}
            onBackToMap={handleLeaveLocationScene}
            onOpenMenu={() => setInGameOverlay('menu')}
          />
          {renderInGameOverlays(GameScreen.LOCATION_SCENE)}
        </>
      );
    }

    return (
      <>
        <LocationSceneScreen
          location={activeLocation}
          character={activeCharacter}
          gameTimeMinutes={gameTimeMinutes}
          settings={settings}
          onInspectPoint={(point) =>
            recordObjectInteraction({
              locationId: activeLocation.id,
              locationName: activeLocation.nameZh,
              targetId: point.id,
              targetName: point.label,
              action: '觀察環境細節',
              actionType: 'inspect_object',
              gameTime: getCurrentFormattedTime(),
              details: point.detail,
              dedupePerVisit: true,
            })
          }
          onBackToMap={handleLeaveLocationScene}
          onOpenMenu={() => setInGameOverlay('menu')}
        />
        {renderInGameOverlays(GameScreen.LOCATION_SCENE)}
      </>
    );
  }

  return (
    <HomeScreen
      settings={settings}
      onUpdateSetting={updateSetting}
      onResetSettings={resetSettings}
      onClearAllRecords={handleClearAllRecords}
      onStartJourney={handleStartJourneyFromHome}
    />
  );
}

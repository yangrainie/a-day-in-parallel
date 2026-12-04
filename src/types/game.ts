export enum GameScreen {
  HOME = 'HOME',
  PROLOGUE = 'PROLOGUE',
  CHARACTER_CUSTOMIZATION = 'CHARACTER_CUSTOMIZATION',
  TOWN_MAP = 'TOWN_MAP',
  LOCATION_SCENE = 'LOCATION_SCENE',
  AI_DIARY = 'AI_DIARY',
}

export type HomeModalType = 'none' | 'start' | 'howToPlay' | 'settings';

export interface GameSettings {
  masterVolume: number; // 0 - 100
  musicVolume: number; // 0 - 100
  ambientVolume: number; // 0 - 100
  muted: boolean;
  sfxEnabled: boolean;
  sfxVolume: number; // 0 - 100
  crtOverlay: boolean;
  reducedMotion: boolean;
}

export interface MenuActionItem {
  id: Exclude<HomeModalType, 'none'>;
  label: string;
  hint: string;
}

export type PrologueMotionStyle = 'tracks' | 'arrive' | 'door' | 'panorama';

export interface PrologueScene {
  id: string;
  stepNumber: string;
  timeLabel?: string;
  stepAdvanceMinutes?: number;
  locationLabel: string;
  caption: string;
  imageSrc: string;
  imageAlt: string;
  motionStyle: PrologueMotionStyle;
  autoAdvanceMs: number;
}

export type GenderPresentation = 'feminine' | 'masculine';

export type HairstyleId =
  | 'shortBob'
  | 'longStraight'
  | 'wavyMedium'
  | 'sidePart'
  | 'fluffyCurtain'
  | 'ponytail';

export type HairColorId =
  | 'black'
  | 'darkBrown'
  | 'lightBrown'
  | 'blonde'
  | 'reddishBrown';

export type OutfitId = 'academy' | 'casual' | 'indie' | 'street';

export type ShoeId = 'loafers' | 'canvas' | 'boots' | 'trainers';

export type AccessoryId = 'glasses' | 'hat' | 'hairpin' | 'bag';

export interface CharacterProfile {
  playerId?: string;
  name: string;
  genderPresentation: GenderPresentation;
  hairstyle: HairstyleId;
  hairColor: HairColorId;
  outfit: OutfitId;
  shoes: ShoeId;
  accessories: AccessoryId[];
}

export type TownLocationId =
  | 'trainStation'
  | 'cafe'
  | 'convenienceStore'
  | 'recordShop'
  | 'park';

export interface LocationInspectPoint {
  id: string;
  label: string;
  detail: string;
}

export interface TownLocation {
  id: TownLocationId;
  nameEn: string;
  nameZh: string;
  districtLabel: string;
  tagline: string;
  atmosphereDescription: string;
  sceneImageSrc: string;
  sceneImageAlt: string;
  hitbox: {
    left: number; // %
    top: number; // %
    width: number; // %
    height: number; // %
  };
  pin: {
    left: number; // %
    top: number; // %
  };
  inspectPoints: LocationInspectPoint[];
}

export type NpcEmotion = 'Happy' | 'Curious' | 'Surprised' | 'Sad' | 'Calm';

export type StoryStage = 0 | 1 | 2 | 3;

export interface StationMasterStoryState {
  stage: StoryStage;
  meaningfulTurns: number;
  stageEnteredAtTurn: number;
  unlocked: boolean;
}

export interface NpcChatMessage {
  id: string;
  role: 'player' | 'npc';
  text: string;
  emotion?: NpcEmotion;
}

export interface StationMasterChatApiResponse {
  reply: string;
  emotion: NpcEmotion;
  story_progress: StoryStage;
  story_unlocked: boolean;
  meaningful_turns: number;
  stage_entered_at_turn: number;
  reflection_passed: boolean;
}

/**
 * Unified player exploration tracking data structures (foundation for future AI personalized diary).
 * Classifies individual actions as Solitude or Social based on real behavior without labeling the player.
 */
export type LifestyleCategory = 'Solitude' | 'Social';

export type ExplorationActionType =
  | 'prologue_start'
  | 'prologue_step'
  | 'enter_scene'
  | 'leave_scene'
  | 'inspect_object'
  | 'read_notice'
  | 'rest'
  | 'purchase'
  | 'npc_chat_start'
  | 'npc_dialogue'
  | 'special_event'
  | 'end_exploration';

export type ExplorationEndReason =
  | 'time_reached_1800'
  | 'player_ended_early'
  | 'restarted_afternoon';

export type ExplorationLocationId = TownLocationId | 'town' | 'prologue';

export interface ExplorationActionRecord {
  id: string;
  eventId: string;
  playerId: string;
  journeyId: string;
  sequence: number;
  locationId: ExplorationLocationId;
  locationName: string;
  targetId?: string;
  targetName: string;
  action: string;
  actionType: ExplorationActionType;
  lifestyleType: LifestyleCategory;
  gameTime: string;
  details: string;
  dialogueId?: string;
  isSpecialEvent?: boolean;
  specialEventId?: string;
  endReason?: ExplorationEndReason;
  recordedAt: string;
}

export interface NpcDialogueSnapshot {
  id: string;
  dialogueId: string;
  playerId: string;
  journeyId: string;
  npcId: string;
  npcName: string;
  locationId: TownLocationId;
  locationName: string;
  gameTime: string;
  playerMessage: string;
  npcReply: string;
  emotion: NpcEmotion;
  recordedAt: string;
}

export interface SpecialEventRecord {
  id: string;
  eventId: string;
  playerId: string;
  journeyId: string;
  title: string;
  locationId: TownLocationId;
  locationName: string;
  targetId?: string;
  targetName?: string;
  gameTime: string;
  summary: string;
  recordedAt: string;
}

export interface ExplorationLogState {
  playerId: string;
  playerName: string;
  journeyId: string;
  journeyNumber: number;
  status: 'active' | 'ended';
  startedAt: string;
  startedGameTime: string;
  endedAt?: string;
  endedGameTime?: string;
  endReason?: ExplorationEndReason;
  nextSequence: number;
  currentVisitId: number;
  visitedLocations: TownLocationId[];
  actions: ExplorationActionRecord[];
  npcDialogues: NpcDialogueSnapshot[];
  specialEvents: SpecialEventRecord[];
  dedupeKeys: string[];
}

/**
 * Unified payload schema for Gemini API I/E exploration tendency analysis.
 * Strictly scoped to a single playerId + journeyId.
 */
export interface ExplorationAnalysisInputPayload {
  schemaVersion: '2.0';
  playerId: string;
  journeyId: string;
  journeyStatus: 'active' | 'ended';
  endReason?: ExplorationEndReason;
  dateLabel: string;
  timeRange: {
    start: string;
    current: string;
    ended?: string;
  };
  traveler: {
    playerId: string;
    name: string;
    genderPresentation: GenderPresentation;
    outfit: OutfitId;
    accessories: AccessoryId[];
  };
  visitedLocations: {
    locationId: TownLocationId;
    locationName: string;
  }[];
  chronologicalEvents: {
    eventId: string;
    sequence: number;
    gameTime: string;
    locationName: string;
    targetName: string;
    action: string;
    actionType: ExplorationActionType;
    lifestyleType: LifestyleCategory;
    details: string;
    dialogueId?: string;
    specialEventId?: string;
    endReason?: ExplorationEndReason;
  }[];
  npcConversations: {
    dialogueId: string;
    npcName: string;
    locationName: string;
    gameTime: string;
    playerMessage: string;
    npcReply: string;
    emotion: NpcEmotion;
  }[];
  specialEvents: {
    id: string;
    eventId: string;
    title: string;
    locationName: string;
    targetName?: string;
    gameTime: string;
    summary: string;
  }[];
  behaviorCounts: {
    solitude: number;
    social: number;
  };
}

export type PersonalityTendency = 'I' | 'E' | 'Balanced';

export interface ExplorationBehaviorEvidence {
  category: 'Solitude' | 'Social' | 'Exploration';
  gameTime: string;
  location: string;
  activity: string;
  supportReason: string;
}

export interface ExplorationPersonalityAnalysisRecord {
  journeyId: string;
  playerId: string;
  playerName: string;
  journeyNumber: number;
  dateLabel: string;
  timeRange: {
    start: string;
    end: string;
  };
  endReason?: ExplorationEndReason;
  personalityTendency: PersonalityTendency;
  tendencyTitle: string;
  tendencyScore: number | null;
  analysis: string;
  behaviorEvidence: ExplorationBehaviorEvidence[];
  explorationTraits: string[];
  summary: string;
  visitedLocationNames: string[];
  solitudeCount: number;
  socialCount: number;
  actionCount: number;
  conversationCount: number;
  generatedAt: string;
}

export interface ExplorationPersonalityApiResponse {
  personalityTendency: PersonalityTendency;
  tendencyTitle: string;
  tendencyScore: number | null;
  analysis: string;
  behaviorEvidence: ExplorationBehaviorEvidence[];
  explorationTraits: string[];
  summary: string;
}


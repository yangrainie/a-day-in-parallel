export enum GameScreen {
  HOME = 'HOME',
  PROLOGUE = 'PROLOGUE',
  MODE_SELECT = 'MODE_SELECT',
  CHARACTER_CUSTOMIZATION = 'CHARACTER_CUSTOMIZATION',
}

export type HomeModalType = 'none' | 'start' | 'howToPlay' | 'settings';

export interface GameSettings {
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
  timeLabel: string;
  locationLabel: string;
  caption: string;
  imageSrc: string;
  imageAlt: string;
  motionStyle: PrologueMotionStyle;
  autoAdvanceMs: number;
}

export type GameModeId = 'story' | 'freeExplore' | 'diary';

export interface GameModeOption {
  id: GameModeId;
  indexLabel: string;
  titleEn: string;
  titleZh: string;
  summary: string;
  detailNote: string;
  statusLabel: string;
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
  name: string;
  genderPresentation: GenderPresentation;
  hairstyle: HairstyleId;
  hairColor: HairColorId;
  outfit: OutfitId;
  shoes: ShoeId;
  accessories: AccessoryId[];
}

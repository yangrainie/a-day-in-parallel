export enum GameScreen {
  HOME = 'HOME',
  PROLOGUE = 'PROLOGUE',
  MODE_SELECT = 'MODE_SELECT',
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

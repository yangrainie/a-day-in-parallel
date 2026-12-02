import { TownLocationId } from '../types/game';

export type SceneAudioChannelType = 'music' | 'ambient';

export interface SceneAudioTrackConfig {
  /**
   * Must ONLY be set to true once a real, verified audio file is provided.
   * Disabled tracks are safely skipped without issuing any network request.
   */
  enabled: boolean;
  /**
   * Verified static path (e.g. '/audio/cafe/bgm.mp3') or null when not yet provided.
   * Never populate placeholder or non-existent paths.
   */
  src: string | null;
  /** Loop continuously while the player remains inside the scene. */
  loop: boolean;
  /** Per-track mix balance multiplier (0.0 - 1.0) before user volume sliders. */
  baseGain: number;
  /** Human-readable note describing the planned sound layer. */
  description: string;
}

export interface SceneAudioDefinition {
  sceneId: TownLocationId;
  labelEn: string;
  labelZh: string;
  fadeInMs: number;
  fadeOutMs: number;
  bgm: SceneAudioTrackConfig;
  ambient: SceneAudioTrackConfig;
  /** Optional one-shot sound played once on entering the scene (e.g. konbini door chime). */
  enterSfx?: SceneAudioTrackConfig;
}

/**
 * Centralized audio configuration for all five scenes in A Day in Parallel.
 *
 * Phase 2 status:
 * All five scenes' BGM, ambient tracks, and the convenience store enterSfx
 * are enabled with locally stored, CC0 / Public Domain MP3 assets under
 * `public/audio/` (see `public/audio/CREDITS.md` for full license records).
 */
export const SCENE_AUDIO_CONFIG: Record<TownLocationId, SceneAudioDefinition> =
  {
    trainStation: {
      sceneId: 'trainStation',
      labelEn: 'Train Station',
      labelZh: '小鎮電車站',
      fadeInMs: 800,
      fadeOutMs: 450,
      bgm: {
        enabled: true,
        src: '/audio/train-station/bgm.mp3',
        loop: true,
        baseGain: 0.48,
        description: '溫柔、懷舊的鋼琴旋律（JRPG Piano / CC0）',
      },
      ambient: {
        enabled: true,
        src: '/audio/train-station/ambient.mp3',
        loop: true,
        baseGain: 0.55,
        description: '日本大阪車站遠距廣播與站內環境音（Osaka Morinomiya / Public Domain）',
      },
    },
    cafe: {
      sceneId: 'cafe',
      labelEn: 'Cafe',
      labelZh: '小鎮咖啡廳',
      fadeInMs: 800,
      fadeOutMs: 450,
      bgm: {
        enabled: true,
        src: '/audio/cafe/bgm.mp3',
        loop: true,
        baseGain: 0.45,
        description: '日系輕爵士、Lo-fi（Chill lofi inspired / CC0）',
      },
      ambient: {
        enabled: true,
        src: '/audio/cafe/ambient.mp3',
        loop: true,
        baseGain: 0.48,
        description: '咖啡廳店內氛圍與器皿聲響（coffee shop ambience / CC0）',
      },
    },
    convenienceStore: {
      sceneId: 'convenienceStore',
      labelEn: 'Convenience Store',
      labelZh: '小鎮便利商店',
      fadeInMs: 650,
      fadeOutMs: 400,
      enterSfx: {
        enabled: true,
        src: '/audio/convenience-store/enter-sfx.mp3',
        loop: false,
        baseGain: 0.52,
        description: '進門提示鈴（Shop Door Chime / CC0，進入場景播放一次）',
      },
      bgm: {
        enabled: true,
        src: '/audio/convenience-store/bgm.mp3',
        loop: true,
        baseGain: 0.44,
        description: '輕快的復古器樂（Urban Shop / CC0）',
      },
      ambient: {
        enabled: true,
        src: '/audio/convenience-store/ambient.mp3',
        loop: true,
        baseGain: 0.46,
        description: '商店冷藏設備與日常環境聲（supermarket ambience / CC0）',
      },
    },
    park: {
      sceneId: 'park',
      labelEn: 'Park',
      labelZh: '午後小鎮公園',
      fadeInMs: 900,
      fadeOutMs: 500,
      bgm: {
        enabled: true,
        src: '/audio/park/bgm.mp3',
        loop: true,
        baseGain: 0.46,
        description: '柔和的木吉他旋律（Just you and me Guitar / CC0）',
      },
      ambient: {
        enabled: true,
        src: '/audio/park/ambient.mp3',
        loop: true,
        baseGain: 0.56,
        description: '公園鳥鳴、微風與戶外環境聲（san francisco, park ambience / CC0）',
      },
    },
    recordShop: {
      sceneId: 'recordShop',
      labelEn: 'Record Shop',
      labelZh: '黑膠唱片行',
      fadeInMs: 800,
      fadeOutMs: 450,
      bgm: {
        enabled: true,
        src: '/audio/record-shop/bgm.mp3',
        loop: true,
        baseGain: 0.48,
        description: '1980–1990 年代復古律動器樂（Midnight Cruiser / CC0）',
      },
      ambient: {
        enabled: true,
        src: '/audio/record-shop/ambient.mp3',
        loop: true,
        baseGain: 0.45,
        description: '黑膠唱片播放底噪與細微雜音（LP loop record 38 / CC0）',
      },
    },
  };

export function getSceneAudioConfig(
  sceneId: TownLocationId
): SceneAudioDefinition {
  return SCENE_AUDIO_CONFIG[sceneId];
}

export function isTrackPlayable(
  track: SceneAudioTrackConfig | undefined
): track is SceneAudioTrackConfig & { src: string } {
  return Boolean(
    track &&
      track.enabled &&
      typeof track.src === 'string' &&
      track.src.trim().length > 0
  );
}

import {
  getSceneAudioConfig,
  isTrackPlayable,
  SceneAudioChannelType,
  SceneAudioTrackConfig,
} from '../data/sceneAudioConfig';
import { TownLocationId } from '../types/game';

export interface SceneAudioVolumeSettings {
  masterVolume: number; // 0 - 100
  musicVolume: number; // 0 - 100
  ambientVolume: number; // 0 - 100
  muted: boolean;
}

export interface SceneAudioSnapshot {
  activeSceneId: TownLocationId | null;
  isDialogueDucked: boolean;
  duckFactor: number;
  settings: SceneAudioVolumeSettings;
  effectiveChannelGains: {
    music: number;
    ambient: number;
  };
  pendingAutoplayUnlock: boolean;
  activeTrackCount: number;
}

interface ActiveTrackHandle {
  channel: SceneAudioChannelType;
  audio: HTMLAudioElement;
  baseGain: number;
  fadeFactor: number; // 0.0 - 1.0
  fadeRafId: number | null;
  disposed: boolean;
}

const DIALOGUE_DUCK_TARGET = 0.32; // 32% (within requested 30%-35% range)
const DIALOGUE_DUCK_IN_MS = 350;
const DIALOGUE_DUCK_OUT_MS = 450;

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

/**
 * Singleton HTML Audio API manager for scene background music and ambient soundscapes.
 *
 * Responsibilities (Phase 1):
 * - Enter / switch / leave scene playback with monotonic transition tokens (prevents overlap)
 * - Smooth fade-in and fade-out transitions
 * - Global volume controls (Master, Music, Ambient, Mute) updated live without restarting playback
 * - Smooth NPC dialogue ducking (32% during active NPC chat, restored on close)
 * - Safe browser Autoplay Policy handling with automatic one-time user-gesture unlock
 * - Skips disabled / unconfigured tracks cleanly without network errors
 */
class SceneAudioManager {
  private settings: SceneAudioVolumeSettings = {
    masterVolume: 80,
    musicVolume: 70,
    ambientVolume: 75,
    muted: false,
  };

  private activeSceneId: TownLocationId | null = null;
  private transitionToken = 0;

  private activeTracks: ActiveTrackHandle[] = [];
  private fadingOutTracks: Set<ActiveTrackHandle> = new Set();

  // Dialogue ducking (reference-counted to safely handle rapid open/close)
  private dialogueDuckCount = 0;
  private currentDuckFactor = 1;
  private duckRafId: number | null = null;

  // Browser autoplay unlock gate
  private pendingAutoplayUnlock = false;
  private unlockListenersBound = false;

  private handleUserGestureUnlock = () => {
    this.removeUnlockListeners();
    if (!this.pendingAutoplayUnlock || !this.activeSceneId) {
      this.pendingAutoplayUnlock = false;
      return;
    }

    this.pendingAutoplayUnlock = false;
    const sceneToResume = this.activeSceneId;

    // Try resuming existing paused tracks for the active scene; if none exist, start scene cleanly.
    if (this.activeTracks.length > 0) {
      for (const handle of this.activeTracks) {
        if (!handle.disposed && handle.audio.paused) {
          this.safePlayAudio(handle);
        }
      }
    } else {
      this.activeSceneId = null;
      this.playScene(sceneToResume);
    }
  };

  private bindUnlockListeners(): void {
    if (this.unlockListenersBound || typeof window === 'undefined') return;
    this.unlockListenersBound = true;
    window.addEventListener('pointerdown', this.handleUserGestureUnlock, {
      passive: true,
    });
    window.addEventListener('keydown', this.handleUserGestureUnlock, {
      passive: true,
    });
  }

  private removeUnlockListeners(): void {
    if (!this.unlockListenersBound || typeof window === 'undefined') return;
    this.unlockListenersBound = false;
    window.removeEventListener('pointerdown', this.handleUserGestureUnlock);
    window.removeEventListener('keydown', this.handleUserGestureUnlock);
  }

  private computeEffectiveVolume(
    channel: SceneAudioChannelType,
    baseGain: number,
    fadeFactor: number
  ): number {
    if (this.settings.muted) return 0;
    const master = clampPercent(this.settings.masterVolume) / 100;
    const channelVol =
      channel === 'music'
        ? clampPercent(this.settings.musicVolume) / 100
        : clampPercent(this.settings.ambientVolume) / 100;
    return clamp01(
      master * channelVol * baseGain * fadeFactor * this.currentDuckFactor
    );
  }

  private applyAllVolumes(): void {
    for (const handle of this.activeTracks) {
      if (!handle.disposed) {
        handle.audio.volume = this.computeEffectiveVolume(
          handle.channel,
          handle.baseGain,
          handle.fadeFactor
        );
      }
    }
    for (const handle of this.fadingOutTracks) {
      if (!handle.disposed) {
        handle.audio.volume = this.computeEffectiveVolume(
          handle.channel,
          handle.baseGain,
          handle.fadeFactor
        );
      }
    }
  }

  private cancelTrackFade(handle: ActiveTrackHandle): void {
    if (handle.fadeRafId !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(handle.fadeRafId);
      handle.fadeRafId = null;
    }
  }

  private animateTrackFade(
    handle: ActiveTrackHandle,
    targetFade: number,
    durationMs: number,
    onComplete?: () => void
  ): void {
    this.cancelTrackFade(handle);

    if (
      typeof window === 'undefined' ||
      durationMs <= 0 ||
      handle.disposed
    ) {
      handle.fadeFactor = clamp01(targetFade);
      if (!handle.disposed) {
        handle.audio.volume = this.computeEffectiveVolume(
          handle.channel,
          handle.baseGain,
          handle.fadeFactor
        );
      }
      onComplete?.();
      return;
    }

    const startFade = handle.fadeFactor;
    const startTime = performance.now();

    const step = (now: number) => {
      if (handle.disposed) {
        handle.fadeRafId = null;
        return;
      }
      const progress = Math.min(1, (now - startTime) / durationMs);
      handle.fadeFactor = clamp01(
        startFade + (targetFade - startFade) * progress
      );
      handle.audio.volume = this.computeEffectiveVolume(
        handle.channel,
        handle.baseGain,
        handle.fadeFactor
      );

      if (progress < 1) {
        handle.fadeRafId = window.requestAnimationFrame(step);
      } else {
        handle.fadeRafId = null;
        onComplete?.();
      }
    };

    handle.fadeRafId = window.requestAnimationFrame(step);
  }

  private teardownTrack(handle: ActiveTrackHandle): void {
    if (handle.disposed) return;
    handle.disposed = true;
    this.cancelTrackFade(handle);
    try {
      handle.audio.pause();
      handle.audio.currentTime = 0;
      handle.audio.removeAttribute('src');
      handle.audio.load();
    } catch {
      // Safely ignore browser teardown edge cases
    }
    this.fadingOutTracks.delete(handle);
  }

  private fadeOutAndStopTracks(
    tracks: ActiveTrackHandle[],
    fadeOutMs: number
  ): void {
    for (const handle of tracks) {
      if (handle.disposed) continue;
      this.fadingOutTracks.add(handle);
      this.animateTrackFade(handle, 0, fadeOutMs, () => {
        this.teardownTrack(handle);
      });
    }
  }

  private safePlayAudio(
    handle: ActiveTrackHandle,
    fadeInMs = 600,
    expectedToken?: number
  ): void {
    if (handle.disposed) return;
    if (
      expectedToken !== undefined &&
      expectedToken !== this.transitionToken
    ) {
      this.teardownTrack(handle);
      return;
    }

    try {
      const playPromise = handle.audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (
              handle.disposed ||
              (expectedToken !== undefined &&
                expectedToken !== this.transitionToken)
            ) {
              this.teardownTrack(handle);
              return;
            }
            this.animateTrackFade(handle, 1, fadeInMs);
          })
          .catch((err: unknown) => {
            if (handle.disposed) return;
            const errName =
              err instanceof Error
                ? err.name
                : typeof err === 'object' && err !== null && 'name' in err
                  ? String((err as { name: unknown }).name)
                  : '';

            if (errName === 'NotAllowedError') {
              // Browser autoplay policy blocked playback; queue silent unlock on next user gesture
              this.pendingAutoplayUnlock = true;
              this.bindUnlockListeners();
            } else {
              // Missing/corrupt audio or abort: safely dispose without crashing gameplay
              this.activeTracks = this.activeTracks.filter((h) => h !== handle);
              this.teardownTrack(handle);
            }
          });
      } else {
        this.animateTrackFade(handle, 1, fadeInMs);
      }
    } catch {
      this.activeTracks = this.activeTracks.filter((h) => h !== handle);
      this.teardownTrack(handle);
    }
  }

  private startTrack(
    channel: SceneAudioChannelType,
    track: SceneAudioTrackConfig,
    fadeInMs: number,
    token: number
  ): void {
    if (typeof window === 'undefined' || !isTrackPlayable(track)) {
      return;
    }

    const audio = new Audio();
    audio.preload = 'auto';
    audio.loop = track.loop;
    audio.src = track.src;
    audio.volume = 0;

    const handle: ActiveTrackHandle = {
      channel,
      audio,
      baseGain: clamp01(track.baseGain),
      fadeFactor: 0,
      fadeRafId: null,
      disposed: false,
    };

    audio.addEventListener('error', () => {
      if (handle.disposed) return;
      this.activeTracks = this.activeTracks.filter((h) => h !== handle);
      this.teardownTrack(handle);
    });

    if (!track.loop) {
      audio.addEventListener('ended', () => {
        if (handle.disposed) return;
        this.activeTracks = this.activeTracks.filter((h) => h !== handle);
        this.teardownTrack(handle);
      });
    }

    this.activeTracks.push(handle);
    this.safePlayAudio(handle, track.loop ? fadeInMs : 80, token);
  }

  /**
   * Updates global volume and mute settings live without interrupting playback.
   */
  public configure(next: SceneAudioVolumeSettings): void {
    this.settings = {
      masterVolume: clampPercent(next.masterVolume),
      musicVolume: clampPercent(next.musicVolume),
      ambientVolume: clampPercent(next.ambientVolume),
      muted: Boolean(next.muted),
    };
    this.applyAllVolumes();
  }

  /**
   * Enters or switches to a scene.
   * - No-ops if the same scene is already active (prevents duplicate playback).
   * - Smoothly fades out previous scene tracks before starting new scene tracks.
   * - Safely skips tracks that are disabled / not yet supplied.
   */
  public playScene(sceneId: TownLocationId): void {
    if (this.activeSceneId === sceneId) {
      return;
    }

    const token = ++this.transitionToken;
    const prevTracks = this.activeTracks;
    this.activeTracks = [];
    this.pendingAutoplayUnlock = false;

    const prevSceneConfig = this.activeSceneId
      ? getSceneAudioConfig(this.activeSceneId)
      : null;
    if (prevTracks.length > 0) {
      this.fadeOutAndStopTracks(prevTracks, prevSceneConfig?.fadeOutMs ?? 450);
    }

    this.activeSceneId = sceneId;
    const config = getSceneAudioConfig(sceneId);

    if (config.enterSfx && isTrackPlayable(config.enterSfx)) {
      this.startTrack('ambient', config.enterSfx, 80, token);
    }
    if (isTrackPlayable(config.ambient)) {
      this.startTrack('ambient', config.ambient, config.fadeInMs, token);
    }
    if (isTrackPlayable(config.bgm)) {
      this.startTrack('music', config.bgm, config.fadeInMs, token);
    }
  }

  /**
   * Leaves the current scene and smoothly fades out all scene tracks.
   */
  public stopScene(fadeOutMs?: number): void {
    if (this.activeSceneId === null && this.activeTracks.length === 0) {
      return;
    }

    this.transitionToken += 1;
    this.pendingAutoplayUnlock = false;
    this.removeUnlockListeners();

    const prevConfig = this.activeSceneId
      ? getSceneAudioConfig(this.activeSceneId)
      : null;
    this.activeSceneId = null;

    const tracksToStop = this.activeTracks;
    this.activeTracks = [];

    if (tracksToStop.length > 0) {
      this.fadeOutAndStopTracks(
        tracksToStop,
        fadeOutMs ?? prevConfig?.fadeOutMs ?? 450
      );
    }
  }

  /**
   * Smoothly lowers scene music and ambient volume to 32% during NPC dialogue,
   * and restores to 100% when all NPC dialogue modals have closed.
   */
  public setDialogueDucking(active: boolean): void {
    if (active) {
      this.dialogueDuckCount += 1;
    } else {
      this.dialogueDuckCount = Math.max(0, this.dialogueDuckCount - 1);
    }

    const shouldDuck = this.dialogueDuckCount > 0;
    const targetFactor = shouldDuck ? DIALOGUE_DUCK_TARGET : 1;
    const durationMs = shouldDuck ? DIALOGUE_DUCK_IN_MS : DIALOGUE_DUCK_OUT_MS;

    if (this.duckRafId !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(this.duckRafId);
      this.duckRafId = null;
    }

    if (typeof window === 'undefined') {
      this.currentDuckFactor = targetFactor;
      this.applyAllVolumes();
      return;
    }

    const startFactor = this.currentDuckFactor;
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      this.currentDuckFactor =
        startFactor + (targetFactor - startFactor) * progress;
      this.applyAllVolumes();

      if (progress < 1) {
        this.duckRafId = window.requestAnimationFrame(step);
      } else {
        this.duckRafId = null;
      }
    };

    this.duckRafId = window.requestAnimationFrame(step);
  }

  /**
   * Returns a read-only state snapshot (useful for verification & diagnostics).
   */
  public getSnapshot(): SceneAudioSnapshot {
    return {
      activeSceneId: this.activeSceneId,
      isDialogueDucked: this.dialogueDuckCount > 0,
      duckFactor: Number(this.currentDuckFactor.toFixed(3)),
      settings: { ...this.settings },
      effectiveChannelGains: {
        music: Number(this.computeEffectiveVolume('music', 1, 1).toFixed(3)),
        ambient: Number(
          this.computeEffectiveVolume('ambient', 1, 1).toFixed(3)
        ),
      },
      pendingAutoplayUnlock: this.pendingAutoplayUnlock,
      activeTrackCount: this.activeTracks.length,
    };
  }

  /**
   * Immediately cleans up all active/fading tracks and listeners on app teardown.
   */
  public dispose(): void {
    this.transitionToken += 1;
    this.activeSceneId = null;
    this.dialogueDuckCount = 0;
    this.currentDuckFactor = 1;
    this.pendingAutoplayUnlock = false;
    this.removeUnlockListeners();

    if (this.duckRafId !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(this.duckRafId);
      this.duckRafId = null;
    }

    const allTracks = [
      ...this.activeTracks,
      ...Array.from(this.fadingOutTracks),
    ];
    this.activeTracks = [];
    this.fadingOutTracks.clear();

    for (const handle of allTracks) {
      this.teardownTrack(handle);
    }
  }
}

export const sceneAudioManager = new SceneAudioManager();

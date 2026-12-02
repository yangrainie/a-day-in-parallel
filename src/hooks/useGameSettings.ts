import { useCallback, useEffect, useState } from 'react';
import { GameSettings } from '../types/game';
import { retroAudio } from '../utils/retroAudio';
import { sceneAudioManager } from '../utils/sceneAudioManager';

const STORAGE_KEY = 'a_day_in_parallel_settings_v1';

function getSystemReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isValidPercent(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 100
  );
}

export function getDefaultSettings(): GameSettings {
  return {
    masterVolume: 80,
    musicVolume: 70,
    ambientVolume: 75,
    muted: false,
    sfxEnabled: true,
    sfxVolume: 70,
    crtOverlay: true,
    reducedMotion: getSystemReducedMotion(),
  };
}

function loadInitialSettings(): GameSettings {
  const defaults = getDefaultSettings();
  if (typeof window === 'undefined') return defaults;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      masterVolume: isValidPercent(parsed.masterVolume)
        ? parsed.masterVolume
        : defaults.masterVolume,
      musicVolume: isValidPercent(parsed.musicVolume)
        ? parsed.musicVolume
        : defaults.musicVolume,
      ambientVolume: isValidPercent(parsed.ambientVolume)
        ? parsed.ambientVolume
        : defaults.ambientVolume,
      muted:
        typeof parsed.muted === 'boolean' ? parsed.muted : defaults.muted,
      sfxEnabled:
        typeof parsed.sfxEnabled === 'boolean'
          ? parsed.sfxEnabled
          : defaults.sfxEnabled,
      sfxVolume: isValidPercent(parsed.sfxVolume)
        ? parsed.sfxVolume
        : defaults.sfxVolume,
      crtOverlay:
        typeof parsed.crtOverlay === 'boolean'
          ? parsed.crtOverlay
          : defaults.crtOverlay,
      reducedMotion:
        typeof parsed.reducedMotion === 'boolean'
          ? parsed.reducedMotion
          : defaults.reducedMotion,
    };
  } catch {
    return defaults;
  }
}

export function syncAudioEngines(settings: GameSettings): void {
  const effectiveSfxVolume = Math.round(
    (settings.sfxVolume * settings.masterVolume) / 100
  );
  retroAudio.configure(
    settings.sfxEnabled && !settings.muted,
    effectiveSfxVolume
  );
  sceneAudioManager.configure({
    masterVolume: settings.masterVolume,
    musicVolume: settings.musicVolume,
    ambientVolume: settings.ambientVolume,
    muted: settings.muted,
  });
}

export function useGameSettings() {
  const [settings, setSettings] = useState<GameSettings>(loadInitialSettings);

  useEffect(() => {
    syncAudioEngines(settings);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota / sandbox restrictions
    }
  }, [settings]);

  const updateSetting = useCallback(
    <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const resetSettings = useCallback(() => {
    setSettings(getDefaultSettings());
  }, []);

  return {
    settings,
    updateSetting,
    resetSettings,
  };
}

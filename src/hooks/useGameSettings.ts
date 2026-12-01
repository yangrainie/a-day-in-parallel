import { useCallback, useEffect, useState } from 'react';
import { GameSettings } from '../types/game';
import { retroAudio } from '../utils/retroAudio';

const STORAGE_KEY = 'a_day_in_parallel_settings_v1';

function getSystemReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function getDefaultSettings(): GameSettings {
  return {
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
      sfxEnabled:
        typeof parsed.sfxEnabled === 'boolean'
          ? parsed.sfxEnabled
          : defaults.sfxEnabled,
      sfxVolume:
        typeof parsed.sfxVolume === 'number' &&
        parsed.sfxVolume >= 0 &&
        parsed.sfxVolume <= 100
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

export function useGameSettings() {
  const [settings, setSettings] = useState<GameSettings>(loadInitialSettings);

  useEffect(() => {
    retroAudio.configure(settings.sfxEnabled, settings.sfxVolume);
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

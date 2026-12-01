/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useState } from 'react';
import { GameScreen } from './types/game';
import { useGameSettings } from './hooks/useGameSettings';
import { retroAudio } from './utils/retroAudio';
import { HomeScreen } from './components/HomeScreen';
import { PrologueScreen } from './components/PrologueScreen';
import { ModeSelectScreen } from './components/ModeSelectScreen';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<GameScreen>(
    GameScreen.HOME
  );
  const { settings, updateSetting, resetSettings } = useGameSettings();

  const handleToggleSfx = useCallback(() => {
    const next = !settings.sfxEnabled;
    updateSetting('sfxEnabled', next);
    retroAudio.configure(next, settings.sfxVolume);
    if (next) {
      retroAudio.playToggle(true);
    }
  }, [settings.sfxEnabled, settings.sfxVolume, updateSetting]);

  if (currentScreen === GameScreen.PROLOGUE) {
    return (
      <PrologueScreen
        settings={settings}
        onToggleSfx={handleToggleSfx}
        onComplete={() => setCurrentScreen(GameScreen.MODE_SELECT)}
        onBackToHome={() => setCurrentScreen(GameScreen.HOME)}
      />
    );
  }

  if (currentScreen === GameScreen.MODE_SELECT) {
    return (
      <ModeSelectScreen
        settings={settings}
        onToggleSfx={handleToggleSfx}
        onBackToHome={() => setCurrentScreen(GameScreen.HOME)}
        onReplayPrologue={() => setCurrentScreen(GameScreen.PROLOGUE)}
      />
    );
  }

  return (
    <HomeScreen
      settings={settings}
      onUpdateSetting={updateSetting}
      onResetSettings={resetSettings}
      onStartJourney={() => setCurrentScreen(GameScreen.PROLOGUE)}
    />
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useState } from 'react';
import { CharacterProfile, GameModeId, GameScreen } from './types/game';
import { useGameSettings } from './hooks/useGameSettings';
import { useCharacterProfile } from './hooks/useCharacterProfile';
import { retroAudio } from './utils/retroAudio';
import { HomeScreen } from './components/HomeScreen';
import { PrologueScreen } from './components/PrologueScreen';
import { ModeSelectScreen } from './components/ModeSelectScreen';
import { CharacterCustomizationScreen } from './components/CharacterCustomizationScreen';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<GameScreen>(
    GameScreen.HOME
  );
  const [selectedMode, setSelectedMode] = useState<GameModeId>('story');
  const { settings, updateSetting, resetSettings } = useGameSettings();
  const { character, saveCharacter } = useCharacterProfile();

  const handleToggleSfx = useCallback(() => {
    const next = !settings.sfxEnabled;
    updateSetting('sfxEnabled', next);
    retroAudio.configure(next, settings.sfxVolume);
    if (next) {
      retroAudio.playToggle(true);
    }
  }, [settings.sfxEnabled, settings.sfxVolume, updateSetting]);

  const handleConfirmCharacter = useCallback(
    (profile: CharacterProfile) => {
      saveCharacter(profile);
      setCurrentScreen(GameScreen.MODE_SELECT);
    },
    [saveCharacter]
  );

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

  if (currentScreen === GameScreen.CHARACTER_CUSTOMIZATION) {
    return (
      <CharacterCustomizationScreen
        initialCharacter={character}
        settings={settings}
        onToggleSfx={handleToggleSfx}
        onConfirmCharacter={handleConfirmCharacter}
        onBackToModeSelect={() => setCurrentScreen(GameScreen.MODE_SELECT)}
        onBackToHome={() => setCurrentScreen(GameScreen.HOME)}
      />
    );
  }

  if (currentScreen === GameScreen.MODE_SELECT) {
    return (
      <ModeSelectScreen
        character={character}
        selectedMode={selectedMode}
        settings={settings}
        onSelectModeChange={setSelectedMode}
        onToggleSfx={handleToggleSfx}
        onOpenCharacterCustomization={() =>
          setCurrentScreen(GameScreen.CHARACTER_CUSTOMIZATION)
        }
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

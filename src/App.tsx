/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useState } from 'react';
import { DEFAULT_CHARACTER_DRAFT } from './data/characterOptions';
import { getTownLocationById } from './data/townLocations';
import {
  CharacterProfile,
  GameModeId,
  GameScreen,
  TownLocationId,
} from './types/game';
import { useGameSettings } from './hooks/useGameSettings';
import { useCharacterProfile } from './hooks/useCharacterProfile';
import { retroAudio } from './utils/retroAudio';
import { HomeScreen } from './components/HomeScreen';
import { PrologueScreen } from './components/PrologueScreen';
import { ModeSelectScreen } from './components/ModeSelectScreen';
import { CharacterCustomizationScreen } from './components/CharacterCustomizationScreen';
import { TownMapScreen } from './components/TownMapScreen';
import { LocationSceneScreen } from './components/LocationSceneScreen';
import { TrainStationSceneScreen } from './components/TrainStationSceneScreen';
import { InGameMenuModal } from './components/modals/InGameMenuModal';
import { SettingsModal } from './components/modals/SettingsModal';

const INITIAL_TOWN_TIME_MINUTES = 13 * 60; // 13:00

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<GameScreen>(
    GameScreen.HOME
  );
  const [selectedMode, setSelectedMode] = useState<GameModeId>('story');
  const [currentLocationId, setCurrentLocationId] =
    useState<TownLocationId | null>(null);
  const [gameTimeMinutes, setGameTimeMinutes] = useState<number>(
    INITIAL_TOWN_TIME_MINUTES
  );
  const [inGameOverlay, setInGameOverlay] = useState<
    'none' | 'menu' | 'settings'
  >('none');
  const [returnAfterCharEdit, setReturnAfterCharEdit] = useState<GameScreen>(
    GameScreen.MODE_SELECT
  );

  const { settings, updateSetting, resetSettings } = useGameSettings();
  const { character, saveCharacter } = useCharacterProfile();

  const activeCharacter: CharacterProfile = character ?? {
    ...DEFAULT_CHARACTER_DRAFT,
    name: '旅人',
  };

  const activeLocation = getTownLocationById(currentLocationId);

  const handleToggleSfx = useCallback(() => {
    const next = !settings.sfxEnabled;
    updateSetting('sfxEnabled', next);
    retroAudio.configure(next, settings.sfxVolume);
    if (next) {
      retroAudio.playToggle(true);
    }
  }, [settings.sfxEnabled, settings.sfxVolume, updateSetting]);

  const handleOpenCharacterCustomization = useCallback(
    (returnTarget: GameScreen) => {
      setReturnAfterCharEdit(returnTarget);
      setInGameOverlay('none');
      setCurrentScreen(GameScreen.CHARACTER_CUSTOMIZATION);
    },
    []
  );

  const handleConfirmCharacter = useCallback(
    (profile: CharacterProfile) => {
      saveCharacter(profile);
      setCurrentScreen(returnAfterCharEdit);
    },
    [saveCharacter, returnAfterCharEdit]
  );

  const handleSelectTownLocation = useCallback((locationId: TownLocationId) => {
    setCurrentLocationId(locationId);
    setInGameOverlay('none');
    setCurrentScreen(GameScreen.LOCATION_SCENE);
  }, []);

  const handleAdvanceTime = useCallback((deltaMinutes: number) => {
    setGameTimeMinutes((prev) => prev + deltaMinutes);
  }, []);

  const renderInGameOverlays = (currentActiveScreen: GameScreen) => (
    <>
      {inGameOverlay === 'menu' && (
        <InGameMenuModal
          character={activeCharacter}
          selectedMode={selectedMode}
          locationLabel={
            activeLocation
              ? `${activeLocation.nameEn} · ${activeLocation.nameZh}`
              : 'Town Square · 小鎮街道'
          }
          gameTimeMinutes={gameTimeMinutes}
          onClose={() => setInGameOverlay('none')}
          onOpenSettings={() => setInGameOverlay('settings')}
          onEditCharacter={() =>
            handleOpenCharacterCustomization(currentActiveScreen)
          }
          onGoToModeSelect={() => {
            setInGameOverlay('none');
            setCurrentScreen(GameScreen.MODE_SELECT);
          }}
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
          onClose={() => setInGameOverlay('menu')}
        />
      )}
    </>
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
        onBackToModeSelect={() => setCurrentScreen(returnAfterCharEdit)}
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
          handleOpenCharacterCustomization(GameScreen.MODE_SELECT)
        }
        onEnterTownMap={() => {
          setInGameOverlay('none');
          setCurrentScreen(GameScreen.TOWN_MAP);
        }}
        onBackToHome={() => setCurrentScreen(GameScreen.HOME)}
        onReplayPrologue={() => setCurrentScreen(GameScreen.PROLOGUE)}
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
            settings={settings}
            onAdvanceTime={handleAdvanceTime}
            onBackToMap={() => setCurrentScreen(GameScreen.TOWN_MAP)}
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
          onBackToMap={() => setCurrentScreen(GameScreen.TOWN_MAP)}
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
      onStartJourney={() => setCurrentScreen(GameScreen.PROLOGUE)}
    />
  );
}

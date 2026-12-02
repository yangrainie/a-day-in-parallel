import { useCallback, useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { GameSettings, HomeModalType, MenuActionItem } from '../types/game';
import { syncAudioEngines } from '../hooks/useGameSettings';
import { retroAudio } from '../utils/retroAudio';
import { TownBackdrop } from './TownBackdrop';
import { TitleHeader } from './TitleHeader';
import { MainMenu } from './MainMenu';
import { HowToPlayModal } from './modals/HowToPlayModal';
import { SettingsModal } from './modals/SettingsModal';

interface HomeScreenProps {
  settings: GameSettings;
  onUpdateSetting: <K extends keyof GameSettings>(
    key: K,
    value: GameSettings[K]
  ) => void;
  onResetSettings: () => void;
  onClearAllRecords: () => void;
  onStartJourney: () => void;
}

const MENU_ITEMS: MenuActionItem[] = [
  { id: 'start', label: 'START JOURNEY', hint: '展開旅程' },
  { id: 'howToPlay', label: 'HOW TO PLAY', hint: '遊玩指南' },
  { id: 'settings', label: 'SETTINGS', hint: '遊戲設定' },
];

export function HomeScreen({
  settings,
  onUpdateSetting,
  onResetSettings,
  onClearAllRecords,
  onStartJourney,
}: HomeScreenProps) {
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [activeModal, setActiveModal] = useState<HomeModalType>('none');

  const handleFocusChange = useCallback((nextIndex: number) => {
    setFocusedIndex((prev) => {
      if (prev !== nextIndex) {
        retroAudio.playHover();
      }
      return nextIndex;
    });
  }, []);

  const handleSelectItem = useCallback(
    (item: MenuActionItem) => {
      retroAudio.playConfirm();
      if (item.id === 'start') {
        onStartJourney();
        return;
      }
      setActiveModal(item.id);
    },
    [onStartJourney]
  );

  const handleCloseModal = useCallback(() => {
    retroAudio.playCancel();
    setActiveModal('none');
  }, []);

  const handleQuickMuteToggle = () => {
    const nextMuted = !settings.muted;
    onUpdateSetting('muted', nextMuted);
    syncAudioEngines({ ...settings, muted: nextMuted });
    if (!nextMuted && settings.sfxEnabled) {
      retroAudio.playToggle(true);
    }
  };

  // Keyboard navigation when viewing the main title menu
  useEffect(() => {
    if (activeModal !== 'none') return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowDown' || event.key === 's' || event.key === 'S') {
        event.preventDefault();
        setFocusedIndex((prev) => {
          const next = (prev + 1) % MENU_ITEMS.length;
          retroAudio.playHover();
          return next;
        });
      } else if (
        event.key === 'ArrowUp' ||
        event.key === 'w' ||
        event.key === 'W'
      ) {
        event.preventDefault();
        setFocusedIndex((prev) => {
          const next = (prev - 1 + MENU_ITEMS.length) % MENU_ITEMS.length;
          retroAudio.playHover();
          return next;
        });
      } else if (event.key === 'Enter' || event.key === ' ') {
        const activeTag = document.activeElement?.tagName;
        // Avoid double-trigger when a button already handles click on Enter/Space
        if (activeTag === 'BUTTON') return;
        event.preventDefault();
        handleSelectItem(MENU_ITEMS[focusedIndex]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModal, focusedIndex, handleSelectItem]);

  return (
    <div className="relative min-h-[100dvh] w-full overflow-hidden flex flex-col justify-between">
      {/* Fullscreen 1996 16-bit Japanese Town Scene */}
      <TownBackdrop
        crtOverlay={settings.crtOverlay}
        reducedMotion={settings.reducedMotion}
      />

      {/* Top Subtle Utility Row (Quiet & Uncluttered) */}
      <div className="relative z-10 flex items-center justify-end px-5 py-4 sm:px-8 sm:py-6">
        <button
          type="button"
          onClick={handleQuickMuteToggle}
          aria-label={settings.muted ? '取消靜音' : '全域靜音'}
          title={settings.muted ? '已靜音' : '聲音開啟'}
          className="inline-flex min-h-[40px] items-center gap-2 border-2 border-[#3B2B22] bg-[#F5EFE2]/90 px-3 py-1.5 text-xs font-medium text-[#3B2B22] shadow-[0_2px_0_0_rgba(59,43,34,0.65)] transition-all duration-150 hover:bg-[#E6D6BE] active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97838] cursor-pointer whitespace-nowrap"
        >
          {!settings.muted ? (
            <Volume2 className="h-4 w-4 text-[#556B4E]" />
          ) : (
            <VolumeX className="h-4 w-4 text-[#A8896C]" />
          )}
          <span className="font-display text-[11px] tracking-wider">
            {!settings.muted ? 'SOUND ON' : 'MUTED'}
          </span>
        </button>
      </div>

      {/* Central Focal Stage: Title + Subtitle + Retro Menu */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 py-6 sm:px-8">
        <div className="flex w-full max-w-4xl flex-col items-center gap-8 sm:gap-10 -mt-4 sm:-mt-6">
          <TitleHeader />
          <MainMenu
            items={MENU_ITEMS}
            focusedIndex={focusedIndex}
            reducedMotion={settings.reducedMotion}
            onFocusChange={handleFocusChange}
            onSelect={handleSelectItem}
          />
        </div>
      </main>

      {/* Quiet Bottom Footer (Clean Typography, Zero Pills, Zero Telemetry) */}
      <footer className="relative z-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-4 sm:px-8 sm:py-5 text-xs text-[#F5EFE2]/90 retro-subtitle-shadow">
        <p className="font-mono tracking-[0.12em] tabular-nums">
          © 1996 A DAY IN PARALLEL
        </p>
        <p className="hidden sm:block font-mono tracking-[0.08em] text-[#F5EFE2]/80">
          ↑↓ SELECT · ENTER CONFIRM
        </p>
      </footer>

      {/* Active Retro Modal Layer */}
      {activeModal === 'howToPlay' && (
        <HowToPlayModal onClose={handleCloseModal} />
      )}
      {activeModal === 'settings' && (
        <SettingsModal
          settings={settings}
          onUpdateSetting={onUpdateSetting}
          onReset={onResetSettings}
          onClearAllRecords={onClearAllRecords}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
}

import { Volume2, RotateCcw } from 'lucide-react';
import { GameSettings } from '../../types/game';
import { RetroModal } from '../RetroModal';
import { retroAudio } from '../../utils/retroAudio';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdateSetting: <K extends keyof GameSettings>(
    key: K,
    value: GameSettings[K]
  ) => void;
  onReset: () => void;
  onClose: () => void;
}

interface ToggleRowProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

function ToggleRow({ label, description, checked, onChange }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div className="min-w-0">
        <p className="text-sm font-medium text-[#3B2B22]">{label}</p>
        <p className="text-xs text-[#6B4E3D] mt-0.5 leading-relaxed">
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`min-h-[38px] min-w-[78px] shrink-0 px-3 py-1.5 font-display text-xs font-bold tracking-wider border-2 border-[#3B2B22] transition-all duration-150 active:translate-y-[1px] cursor-pointer ${
          checked
            ? 'bg-[#556B4E] text-[#FBF7EE] shadow-[0_2px_0_0_#3B2B22]'
            : 'bg-[#E6D6BE] text-[#6B4E3D]'
        }`}
      >
        {checked ? 'ON' : 'OFF'}
      </button>
    </div>
  );
}

export function SettingsModal({
  settings,
  onUpdateSetting,
  onReset,
  onClose,
}: SettingsModalProps) {
  const handleToggleSfx = (next: boolean) => {
    onUpdateSetting('sfxEnabled', next);
    retroAudio.configure(next, settings.sfxVolume);
    if (next) {
      retroAudio.playToggle(true);
    }
  };

  const handleVolumeChange = (nextVolume: number) => {
    onUpdateSetting('sfxVolume', nextVolume);
    retroAudio.configure(settings.sfxEnabled, nextVolume);
  };

  const handleTestSfx = () => {
    if (!settings.sfxEnabled) {
      onUpdateSetting('sfxEnabled', true);
      retroAudio.configure(true, settings.sfxVolume);
    }
    retroAudio.playConfirm();
  };

  const handleToggleCrt = (next: boolean) => {
    onUpdateSetting('crtOverlay', next);
    retroAudio.playToggle(next);
  };

  const handleToggleMotion = (ambientEnabled: boolean) => {
    onUpdateSetting('reducedMotion', !ambientEnabled);
    retroAudio.playToggle(ambientEnabled);
  };

  const handleReset = () => {
    onReset();
    retroAudio.configure(true, 70);
    retroAudio.playToggle(true);
  };

  return (
    <RetroModal
      titleEn="SETTINGS"
      titleZh="視聽與顯示設定"
      onClose={onClose}
      maxWidthClass="max-w-[560px]"
    >
      <div className="space-y-4">
        <div className="divide-y divide-[#A8896C]/40 border-b border-[#A8896C]/40">
          {/* SFX Toggle */}
          <ToggleRow
            label="16-bit 介面按鍵音效"
            description="使用瀏覽器即時合成經典復古游標與確認音效。"
            checked={settings.sfxEnabled}
            onChange={handleToggleSfx}
          />

          {/* SFX Volume Slider */}
          <div className="py-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-4">
              <label
                htmlFor="sfx-volume-slider"
                className="text-sm font-medium text-[#3B2B22]"
              >
                音效音量
              </label>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-medium text-[#6B4E3D] tabular-nums w-10 text-right">
                  {settings.sfxVolume}%
                </span>
                <button
                  type="button"
                  onClick={handleTestSfx}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium border-2 border-[#3B2B22] bg-[#E6D6BE] text-[#3B2B22] transition-colors hover:bg-[#D97838] hover:text-[#FBF7EE] cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>試聽</span>
                </button>
              </div>
            </div>
            <input
              id="sfx-volume-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={settings.sfxVolume}
              disabled={!settings.sfxEnabled}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              className={`retro-slider w-full ${
                !settings.sfxEnabled ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'
              }`}
            />
          </div>

          {/* CRT Scanline & Warm Vignette */}
          <ToggleRow
            label="復古掃描線與暖色暗角"
            description="疊加細微 1990 年代 CRT 顯像管紋理與午後暈影。"
            checked={settings.crtOverlay}
            onChange={handleToggleCrt}
          />

          {/* Ambient Motion Toggle */}
          <ToggleRow
            label="午後光影與遠方電車動畫"
            description="關閉後將暫停背景雲影、微塵、電車與視差移動效果。"
            checked={!settings.reducedMotion}
            onChange={handleToggleMotion}
          />
        </div>

        {/* Footer Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[42px] items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#6B4E3D] hover:text-[#3B2B22] transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>恢復預設值</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-5 py-2 text-xs sm:text-sm font-medium border-2 border-[#3B2B22] bg-[#D97838] text-[#FBF7EE] shadow-[0_3px_0_0_#3B2B22] transition-all duration-150 hover:bg-[#E88F4F] active:translate-y-[2px] whitespace-nowrap cursor-pointer"
          >
            儲存並返回
          </button>
        </div>
      </div>
    </RetroModal>
  );
}

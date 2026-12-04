import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { GameSettings } from '../../types/game';
import {
  getDefaultSettings,
  syncAudioEngines,
} from '../../hooks/useGameSettings';
import { RetroModal } from '../RetroModal';
import { retroAudio } from '../../utils/retroAudio';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdateSetting: <K extends keyof GameSettings>(
    key: K,
    value: GameSettings[K]
  ) => void;
  onReset: () => void;
  onClearAllRecords: () => void;
  onClose: () => void;
}

interface ToggleRowProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  onLabel?: string;
  offLabel?: string;
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
  onLabel = 'ON',
  offLabel = 'OFF',
}: ToggleRowProps) {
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
        {checked ? onLabel : offLabel}
      </button>
    </div>
  );
}

interface VolumeSliderRowProps {
  id: string;
  label: string;
  sublabel?: string;
  value: number;
  disabled?: boolean;
  onChange: (nextValue: number) => void;
  trailingAction?: React.ReactNode;
}

function VolumeSliderRow({
  id,
  label,
  sublabel,
  value,
  disabled = false,
  onChange,
  trailingAction,
}: VolumeSliderRowProps) {
  return (
    <div className="py-3 space-y-2">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <label
            htmlFor={id}
            className="text-sm font-medium text-[#3B2B22] block"
          >
            {label}
          </label>
          {sublabel && (
            <p className="text-xs text-[#6B4E3D] mt-0.5">{sublabel}</p>
          )}
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="font-mono text-xs font-medium text-[#6B4E3D] tabular-nums w-10 text-right">
            {value}%
          </span>
          {trailingAction}
        </div>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={5}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`retro-slider w-full ${
          disabled ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'
        }`}
      />
    </div>
  );
}

export function SettingsModal({
  settings,
  onUpdateSetting,
  onReset,
  onClearAllRecords,
  onClose,
}: SettingsModalProps) {
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [clearSuccessVisible, setClearSuccessVisible] = useState(false);

  const applyUpdatedAudio = (patch: Partial<GameSettings>) => {
    const nextSettings: GameSettings = { ...settings, ...patch };
    syncAudioEngines(nextSettings);
  };

  const handleToggleMute = (nextMuted: boolean) => {
    onUpdateSetting('muted', nextMuted);
    applyUpdatedAudio({ muted: nextMuted });
    if (!nextMuted && settings.sfxEnabled) {
      retroAudio.playToggle(true);
    }
  };

  const handleMasterVolumeChange = (nextVolume: number) => {
    onUpdateSetting('masterVolume', nextVolume);
    applyUpdatedAudio({ masterVolume: nextVolume });
  };

  const handleMusicVolumeChange = (nextVolume: number) => {
    onUpdateSetting('musicVolume', nextVolume);
    applyUpdatedAudio({ musicVolume: nextVolume });
  };

  const handleAmbientVolumeChange = (nextVolume: number) => {
    onUpdateSetting('ambientVolume', nextVolume);
    applyUpdatedAudio({ ambientVolume: nextVolume });
  };

  const handleToggleSfx = (next: boolean) => {
    onUpdateSetting('sfxEnabled', next);
    applyUpdatedAudio({ sfxEnabled: next });
    if (next && !settings.muted) {
      retroAudio.playToggle(true);
    }
  };

  const handleSfxVolumeChange = (nextVolume: number) => {
    onUpdateSetting('sfxVolume', nextVolume);
    applyUpdatedAudio({ sfxVolume: nextVolume });
  };

  const handleTestSfx = () => {
    const patch: Partial<GameSettings> = {};
    if (settings.muted) {
      onUpdateSetting('muted', false);
      patch.muted = false;
    }
    if (!settings.sfxEnabled) {
      onUpdateSetting('sfxEnabled', true);
      patch.sfxEnabled = true;
    }
    applyUpdatedAudio(patch);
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
    syncAudioEngines(getDefaultSettings());
    retroAudio.playToggle(true);
  };

  const handleOpenClearConfirm = () => {
    retroAudio.playConfirm();
    setClearSuccessVisible(false);
    setShowClearConfirm(true);
  };

  const handleCancelClear = () => {
    retroAudio.playCancel();
    setShowClearConfirm(false);
  };

  const handleConfirmClearAllRecords = () => {
    onClearAllRecords();
    setShowClearConfirm(false);
    setClearSuccessVisible(true);
    retroAudio.playConfirm();
  };

  const handleModalCloseRequest = () => {
    if (showClearConfirm) {
      handleCancelClear();
      return;
    }
    onClose();
  };

  return (
    <>
      <RetroModal
        titleEn="SETTINGS"
        titleZh="視聽與顯示設定"
        onClose={handleModalCloseRequest}
        maxWidthClass="max-w-[560px]"
      >
        <div className="space-y-4">
          <div className="divide-y divide-[#A8896C]/40 border-b border-[#A8896C]/40">
          {/* Global Mute */}
          <div className="flex items-center justify-between gap-4 py-3.5">
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#3B2B22]">
                靜音開關（Mute）
              </p>
              <p className="text-xs text-[#6B4E3D] mt-0.5 leading-relaxed">
                一鍵靜音所有背景音樂、場景環境音與介面按鍵音效。
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.muted}
              onClick={() => handleToggleMute(!settings.muted)}
              className={`inline-flex min-h-[38px] min-w-[92px] shrink-0 items-center justify-center gap-1.5 px-3 py-1.5 font-display text-xs font-bold tracking-wider border-2 border-[#3B2B22] transition-all duration-150 active:translate-y-[1px] cursor-pointer ${
                settings.muted
                  ? 'bg-[#B55B24] text-[#FBF7EE] shadow-[0_2px_0_0_#3B2B22]'
                  : 'bg-[#E6D6BE] text-[#3B2B22]'
              }`}
            >
              {settings.muted ? (
                <VolumeX className="h-3.5 w-3.5" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-[#556B4E]" />
              )}
              <span>{settings.muted ? 'MUTED' : 'ACTIVE'}</span>
            </button>
          </div>

          {/* Master Volume */}
          <VolumeSliderRow
            id="master-volume-slider"
            label="Master Volume（整體音量）"
            sublabel="統一調整所有音樂、環境音與介面音效的輸出倍率。"
            value={settings.masterVolume}
            disabled={settings.muted}
            onChange={handleMasterVolumeChange}
          />

          {/* Music Volume */}
          <VolumeSliderRow
            id="music-volume-slider"
            label="Music Volume（背景音樂音量）"
            sublabel="控制各小鎮場景的輕柔背景配樂音量。"
            value={settings.musicVolume}
            disabled={settings.muted}
            onChange={handleMusicVolumeChange}
          />

          {/* Ambient Volume */}
          <VolumeSliderRow
            id="ambient-volume-slider"
            label="Ambient Volume（環境音效音量）"
            sublabel="控制電車、咖啡廳、便利商店、公園與唱片行的環境聲響。"
            value={settings.ambientVolume}
            disabled={settings.muted}
            onChange={handleAmbientVolumeChange}
          />

          {/* SFX Toggle */}
          <ToggleRow
            label="16-bit 介面按鍵音效"
            description="使用瀏覽器即時合成經典復古游標與確認音效。"
            checked={settings.sfxEnabled}
            onChange={handleToggleSfx}
          />

          {/* SFX Volume Slider */}
          <VolumeSliderRow
            id="sfx-volume-slider"
            label="介面按鍵音效音量"
            value={settings.sfxVolume}
            disabled={!settings.sfxEnabled || settings.muted}
            onChange={handleSfxVolumeChange}
            trailingAction={
              <button
                type="button"
                onClick={handleTestSfx}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium border-2 border-[#3B2B22] bg-[#E6D6BE] text-[#3B2B22] transition-colors hover:bg-[#D97838] hover:text-[#FBF7EE] cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>試聽</span>
              </button>
            }
          />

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

          {/* Clear All Records */}
          <div className="py-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#3B2B22]">
                  清除所有遊戲紀錄（Clear All Records）
                </p>
                <p className="text-xs text-[#6B4E3D] mt-0.5 leading-relaxed">
                  永久刪除所有探索紀錄、歷史旅程及 AI 探索傾向分析紀錄，並保留角色資料與遊戲偏好設定。
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenClearConfirm}
                className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 px-3.5 py-1.5 font-display text-xs font-bold tracking-wider border-2 border-[#8F3A2B] bg-[#FBF7EE] text-[#8F3A2B] shadow-[0_2px_0_0_#8F3A2B] transition-all duration-150 hover:bg-[#8F3A2B] hover:text-[#FBF7EE] active:translate-y-[1px] cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear All Records</span>
              </button>
            </div>

            {clearSuccessVisible && (
              <div
                role="status"
                aria-live="polite"
                className="flex items-center gap-2.5 border-2 border-[#556B4E] bg-[#FBF7EE] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#3B2B22] shadow-[0_2px_0_0_#556B4E]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#556B4E]" />
                <span>所有遊戲紀錄已成功刪除。</span>
              </div>
            )}
          </div>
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

      {/* Confirmation Dialog for Clear All Records */}
      {showClearConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#2B201A]/70 backdrop-blur-[2px]"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="clear-records-confirm-title"
          aria-describedby="clear-records-confirm-desc"
          onClick={handleCancelClear}
        >
          <div
            className="retro-panel relative w-full max-w-[460px] flex flex-col overflow-hidden text-[#3B2B22]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Band */}
            <div className="flex items-center justify-between gap-3 bg-[#E6D6BE] px-5 py-3.5 border-b-2 border-[#3B2B22]">
              <div className="flex items-center gap-2 min-w-0">
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#8F3A2B]" />
                <h3
                  id="clear-records-confirm-title"
                  className="text-sm sm:text-base font-bold text-[#3B2B22] leading-snug"
                >
                  確定要刪除所有紀錄嗎？
                </h3>
              </div>

              <button
                type="button"
                onClick={handleCancelClear}
                aria-label="關閉確認視窗"
                className="flex h-8 w-8 shrink-0 items-center justify-center border-2 border-[#3B2B22] bg-[#F5EFE2] text-[#3B2B22] transition-all duration-150 hover:bg-[#D97838] hover:text-[#FBF7EE] active:translate-y-[1px] cursor-pointer"
              >
                <X className="h-4 w-4 stroke-[2.5]" />
              </button>
            </div>

            {/* Warm Rust Accent Divider */}
            <div className="h-[3px] w-full bg-[#8F3A2B]" aria-hidden="true" />

            {/* Body */}
            <div
              id="clear-records-confirm-desc"
              className="p-5 sm:p-6 space-y-3.5 text-sm leading-relaxed text-[#3B2B22]"
            >
              <p>
                此操作將永久刪除所有探索紀錄、歷史旅程及 AI 探索傾向分析紀錄，且無法復原。
              </p>
              <p className="text-[#6B4E3D]">
                你的角色資料、外觀設定及遊戲偏好設定都會保留，不會受到影響。
              </p>

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-[#A8896C]/40">
                <button
                  type="button"
                  onClick={handleCancelClear}
                  className="min-h-[40px] px-4 py-2 font-display text-xs font-bold tracking-wider border-2 border-[#3B2B22] bg-[#E6D6BE] text-[#3B2B22] shadow-[0_2px_0_0_#3B2B22] transition-all duration-150 hover:bg-[#FBF7EE] active:translate-y-[1px] cursor-pointer whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmClearAllRecords}
                  className="min-h-[40px] px-4 py-2 font-display text-xs font-bold tracking-wider border-2 border-[#3B2B22] bg-[#8F3A2B] text-[#FBF7EE] shadow-[0_2px_0_0_#3B2B22] transition-all duration-150 hover:bg-[#A64635] active:translate-y-[1px] cursor-pointer whitespace-nowrap"
                >
                  Delete All Records
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

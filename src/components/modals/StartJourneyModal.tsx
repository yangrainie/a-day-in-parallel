import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { RetroModal } from '../RetroModal';
import { retroAudio } from '../../utils/retroAudio';

interface StartJourneyModalProps {
  onClose: () => void;
}

type PreviewTrack = 'town' | 'station';

const PROLOGUE_IMAGE_SRC =
  '/src/assets/images/prologue_station_1996_1796043934841.jpg';

const TRACK_PREVIEWS: Record<
  PreviewTrack,
  {
    label: string;
    time: string;
    location: string;
    excerpt: string;
  }
> = {
  town: {
    label: '生活軌跡 A · 站前咖啡廳',
    time: '15:40',
    location: '綠蔭轉角喫茶店',
    excerpt:
      '午後陽光斜穿過橄欖綠遮雨棚，咖啡豆的焙香與遠方平交道的鐘聲交織。在這裡，你將以小鎮居民的步調展開熟悉又暗藏伏筆的一天。',
  },
  station: {
    label: '生活軌跡 B · 地方線月台',
    time: '15:42',
    location: '南口木造電車站',
    excerpt:
      '橘白相間的普通列車緩緩進站，手裡握著單程車票與一張舊地址。從外地歸來或初次造訪的視角，將看見這座小鎮截然不同的另一面。',
  },
};

export function StartJourneyModal({ onClose }: StartJourneyModalProps) {
  const [selectedTrack, setSelectedTrack] = useState<PreviewTrack>('town');
  const [imgError, setImgError] = useState(false);
  const [ticketStamped, setTicketStamped] = useState(false);

  const activeTrack = TRACK_PREVIEWS[selectedTrack];

  const handleSelectTrack = (track: PreviewTrack) => {
    if (track === selectedTrack) return;
    retroAudio.playHover();
    setSelectedTrack(track);
    setTicketStamped(false);
  };

  const handlePreviewStart = () => {
    retroAudio.playConfirm();
    setTicketStamped(true);
  };

  return (
    <RetroModal
      titleEn="START JOURNEY"
      titleZh="1996 序章過場預覽"
      onClose={onClose}
      maxWidthClass="max-w-[640px]"
    >
      <div className="space-y-5">
        {/* 16:9 Prologue Pixel Art Frame */}
        <div className="relative aspect-video w-full overflow-hidden border-2 border-[#3B2B22] bg-[#3B2B22]">
          {!imgError ? (
            <img
              src={PROLOGUE_IMAGE_SRC}
              alt="1996 年午後三點四十分的日本地方電車站月台 16-bit 場景"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <svg
              viewBox="0 0 640 360"
              className="h-full w-full"
              preserveAspectRatio="xMidYMid slice"
            >
              <rect width="640" height="360" fill="#E6D6BE" />
              <rect x="0" y="210" width="640" height="150" fill="#A8896C" />
              <rect x="0" y="248" width="640" height="18" fill="#6B4E3D" />
              <rect x="64" y="190" width="140" height="44" fill="#556B4E" />
            </svg>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2B201A]/90 via-[#2B201A]/45 to-transparent px-4 py-3">
            <p className="font-mono text-xs tracking-[0.16em] text-[#F5EFE2]/95 tabular-nums">
              1996.08.24 · {activeTrack.time} · {activeTrack.location}
            </p>
          </div>
        </div>

        {/* Interactive Parallel Track Teaser Selector */}
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="平行人生預覽路線">
            {(Object.keys(TRACK_PREVIEWS) as PreviewTrack[]).map((key) => {
              const isSelected = selectedTrack === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectTrack(key)}
                  className={`px-3.5 py-2 text-xs sm:text-[13px] font-medium border-2 transition-all duration-150 whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'bg-[#556B4E] text-[#FBF7EE] border-[#3B2B22] shadow-[0_2px_0_0_#3B2B22]'
                      : 'bg-[#E6D6BE]/70 text-[#3B2B22] border-[#A8896C] hover:border-[#3B2B22]'
                  }`}
                >
                  {TRACK_PREVIEWS[key].label}
                </button>
              );
            })}
          </div>

          <p className="text-sm sm:text-[15px] leading-relaxed text-[#3B2B22]">
            {activeTrack.excerpt}
          </p>
        </div>

        {/* Milestone notice / Stamp feedback */}
        <div className="border-t border-[#A8896C]/45 pt-4">
          {ticketStamped ? (
            <div className="bg-[#E6D6BE]/80 border-2 border-[#556B4E] px-4 py-3 text-sm text-[#3B2B22] space-y-1">
              <p className="font-medium text-[#3E5138]">
                乘車券已剪票 — 序章入口已就緒
              </p>
              <p className="text-xs sm:text-[13px] leading-relaxed text-[#6B4E3D]">
                目前版本為「首頁預覽階段」。後續開發將直接於此狀態節點銜接角色建立、小鎮地圖探索與 NPC 對話系統。
              </p>
            </div>
          ) : (
            <p className="text-xs sm:text-[13px] leading-relaxed text-[#6B4E3D]">
              目前為首頁預覽版本，角色建立、小鎮地圖與 NPC 互動將於下一階段依序接上。
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-4 py-2 text-xs sm:text-sm font-medium border-2 border-[#3B2B22] bg-[#E6D6BE] text-[#3B2B22] transition-all duration-150 hover:bg-[#D5C0A2] active:translate-y-[1px] whitespace-nowrap cursor-pointer"
          >
            返回首頁
          </button>
          <button
            type="button"
            onClick={handlePreviewStart}
            className="inline-flex min-h-[42px] items-center gap-2 px-5 py-2 font-display text-xs sm:text-[13px] font-bold tracking-[0.06em] border-2 border-[#3B2B22] bg-[#D97838] text-[#FBF7EE] shadow-[0_3px_0_0_#3B2B22] transition-all duration-150 hover:bg-[#E88F4F] active:translate-y-[2px] whitespace-nowrap cursor-pointer"
          >
            <span>{ticketStamped ? '序章預覽已啟用' : '剪票並預覽序章'}</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </button>
        </div>
      </div>
    </RetroModal>
  );
}

import { BookOpen, Clock, MapPin, User } from 'lucide-react';
import { DiaryEntry } from '../../types/game';
import { retroAudio } from '../../utils/retroAudio';
import { RetroModal } from '../RetroModal';

interface DiaryModalProps {
  entries: DiaryEntry[];
  onClose: () => void;
}

export function DiaryModal({ entries, onClose }: DiaryModalProps) {
  return (
    <RetroModal
      titleEn="TRAVELER'S DIARY"
      titleZh="旅人日記"
      onClose={onClose}
      maxWidthClass="max-w-[640px]"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#A8896C]/45 pb-3">
          <p className="text-xs sm:text-sm text-[#6B4E3D]">
            記錄你在 1996 年夏日小鎮裡，透過對話與停留所聽見的真實故事。
          </p>
          <span className="font-mono text-xs font-semibold text-[#556B4E] tabular-nums whitespace-nowrap">
            已收錄 {entries.length} 篇
          </span>
        </div>

        {entries.length === 0 ? (
          <div className="border-2 border-dashed border-[#A8896C] bg-[#FBF7EE] px-6 py-10 text-center space-y-3">
            <BookOpen className="mx-auto h-7 w-7 text-[#A8896C]" />
            <div className="space-y-1.5">
              <p className="text-sm font-bold text-[#3B2B22]">
                日記本目前仍是空白的
              </p>
              <p className="mx-auto max-w-[400px] text-xs leading-relaxed text-[#6B4E3D]">
                在小鎮各處漫步、試著放慢腳步與居民自然聊聊，當你聽見某段深藏在日常背後的故事時，它將會被悄悄記錄在這裡。
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {entries.map((entry, idx) => (
              <article
                key={entry.id}
                className="border-2 border-[#3B2B22] bg-[#FBF7EE] shadow-[0_3px_0_0_rgba(59,43,34,0.22)]"
              >
                {/* Entry Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#3B2B22] bg-[#E6D6BE]/80 px-4 py-2.5">
                  <div className="flex items-baseline gap-2.5 min-w-0">
                    <span className="font-mono text-xs font-bold text-[#B55B24] tabular-nums">
                      #{String(entries.length - idx).padStart(2, '0')}
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-[#3B2B22] truncate">
                      {entry.title}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#3B2B22] tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-[#D97838]" />
                    <span>1996.08 · {entry.gameTime}</span>
                  </span>
                </div>

                {/* Metadata Line (Zero-Pill clean typography) */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-[#A8896C]/35 bg-[#F5EFE2]/70 px-4 py-2 text-xs text-[#6B4E3D]">
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-[#556B4E]" />
                    <span className="font-medium text-[#3B2B22]">
                      {entry.npcName}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#556B4E]" />
                    <span>{entry.locationName}</span>
                  </span>
                </div>

                {/* Narrative Body */}
                <div className="px-4 py-4">
                  <p className="text-sm leading-relaxed text-[#3B2B22] whitespace-pre-line">
                    {entry.narrative}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={() => {
              retroAudio.playCancel();
              onClose();
            }}
            className="min-h-[42px] border-2 border-[#3B2B22] bg-[#3B2B22] px-5 py-2 text-xs font-bold tracking-wider text-[#FBF7EE] transition-colors hover:bg-[#556B4E] cursor-pointer"
          >
            闔上日記
          </button>
        </div>
      </div>
    </RetroModal>
  );
}

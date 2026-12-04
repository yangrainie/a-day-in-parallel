import { useState } from 'react';
import { RetroModal } from '../RetroModal';
import { retroAudio } from '../../utils/retroAudio';

interface HowToPlayModalProps {
  onClose: () => void;
}

type GuideTab = 'concept' | 'controls' | 'rhythm';

const GUIDE_TABS: { id: GuideTab; label: string }[] = [
  { id: 'concept', label: '世界觀概念' },
  { id: 'controls', label: '操作與按鍵' },
  { id: 'rhythm', label: '午後探索節奏' },
];

export function HowToPlayModal({ onClose }: HowToPlayModalProps) {
  const [activeTab, setActiveTab] = useState<GuideTab>('concept');

  const handleTabChange = (tab: GuideTab) => {
    if (tab === activeTab) return;
    retroAudio.playHover();
    setActiveTab(tab);
  };

  return (
    <RetroModal
      titleEn="HOW TO PLAY"
      titleZh="遊玩指南與手冊"
      onClose={onClose}
      maxWidthClass="max-w-[600px]"
    >
      <div className="space-y-5">
        {/* Segmented Tab Controls */}
        <div
          className="flex flex-wrap gap-2 border-b border-[#A8896C]/45 pb-4"
          role="tablist"
          aria-label="遊戲指南章節"
        >
          {GUIDE_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleTabChange(tab.id)}
                className={`px-3.5 py-2 text-xs sm:text-[13px] font-medium border-2 transition-all duration-150 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#D97838] text-[#FBF7EE] border-[#3B2B22] shadow-[0_2px_0_0_#3B2B22]'
                    : 'bg-[#E6D6BE]/70 text-[#3B2B22] border-[#A8896C] hover:border-[#3B2B22]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Panel Content */}
        {activeTab === 'concept' && (
          <div className="space-y-4 text-sm sm:text-[15px] leading-relaxed text-[#3B2B22]">
            <p className="font-medium text-[#556B4E]">
              一座 1996 年的日系鐵道小鎮，一段沒有既定行程的自由探索午後。
            </p>
            <p>
              在 <strong>A Day in Parallel</strong> 中，你可以自由穿梭電車站、咖啡廳、便利商店、黑膠唱片行與公園，隨心決定每個當下要如何度過：
            </p>
            <div className="border-t border-[#A8896C]/35 pt-4 space-y-2.5 text-[13px] sm:text-sm text-[#6B4E3D]">
              <p>
                <strong className="text-[#3B2B22]">01. 獨處時光</strong> — 觀察小鎮風景、停下腳步休息、探索環境物件，靜靜享受自己的步調。
              </p>
              <p>
                <strong className="text-[#3B2B22]">02. 社交交流</strong> — 與小鎮居民自由聊天、傾聽日常記憶與隱藏故事，發掘意料之外的風景。
              </p>
            </div>
          </div>
        )}

        {activeTab === 'controls' && (
          <div className="space-y-4 text-sm text-[#3B2B22]">
            <p className="text-[#6B4E3D]">
              本遊戲完整支援滑鼠與鍵盤直覺操作，維持經典 16-bit 掌機與家機的俐落手感：
            </p>
            <dl className="divide-y divide-[#A8896C]/35 border-y border-[#A8896C]/45">
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="font-mono text-xs sm:text-[13px] font-medium text-[#3B2B22]">
                  ↑ / ↓ 或滑鼠移入
                </dt>
                <dd className="text-xs sm:text-sm text-[#6B4E3D]">
                  移動選單游標並切換項目
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="font-mono text-xs sm:text-[13px] font-medium text-[#3B2B22]">
                  Enter / Space / 點擊
                </dt>
                <dd className="text-xs sm:text-sm text-[#6B4E3D]">
                  確認選項或展開對話視窗
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="font-mono text-xs sm:text-[13px] font-medium text-[#3B2B22]">
                  Esc / 點擊背景遮罩
                </dt>
                <dd className="text-xs sm:text-sm text-[#6B4E3D]">
                  關閉目前視窗並返回主選單
                </dd>
              </div>
            </dl>
          </div>
        )}

        {activeTab === 'rhythm' && (
          <div className="space-y-4 text-sm sm:text-[15px] leading-relaxed text-[#3B2B22]">
            <p>
              這是一款以氛圍與自由選擇為核心的慢節奏互動體驗，沒有既定路線或單一標準答案。
            </p>
            <div className="space-y-3 text-[13px] sm:text-sm text-[#6B4E3D]">
              <p>
                <strong className="text-[#3B2B22]">13:00 — 17:30 午後旅程</strong> — 旅程從 13:00 展開、於 17:30 傍晚畫下句點。在場景中進行活動會推進時間，與居民聊天時每傳送一則訊息也會推進 5 分鐘。
              </p>
              <p>
                <strong className="text-[#3B2B22]">自由探索與紀錄</strong> — 你走訪的地點、觀察的物件與傾聽的故事都會被留存下來，構成專屬於這一天的 1996 年小鎮記憶。
              </p>
            </div>
          </div>
        )}

        {/* Footer Action */}
        <div className="flex justify-end border-t border-[#A8896C]/45 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-5 py-2 text-xs sm:text-sm font-medium border-2 border-[#3B2B22] bg-[#556B4E] text-[#FBF7EE] shadow-[0_3px_0_0_#3B2B22] transition-all duration-150 hover:bg-[#3E5138] active:translate-y-[2px] whitespace-nowrap cursor-pointer"
          >
            了解，返回首頁
          </button>
        </div>
      </div>
    </RetroModal>
  );
}

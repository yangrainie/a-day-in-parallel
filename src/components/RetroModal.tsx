import { ReactNode, useEffect } from 'react';
import { X } from 'lucide-react';

interface RetroModalProps {
  titleEn: string;
  titleZh: string;
  onClose: () => void;
  children: ReactNode;
  maxWidthClass?: string;
}

export function RetroModal({
  titleEn,
  titleZh,
  onClose,
  children,
  maxWidthClass = 'max-w-[620px]',
}: RetroModalProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-6 bg-[#2B201A]/65 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-label={titleEn}
      onClick={onClose}
    >
      <div
        className={`retro-panel relative w-full ${maxWidthClass} max-h-[88vh] flex flex-col overflow-hidden text-[#3B2B22]`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header Band */}
        <div className="flex items-center justify-between gap-4 bg-[#E6D6BE] px-5 py-3.5 border-b-2 border-[#3B2B22]">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 min-w-0">
            <h2 className="font-display text-sm sm:text-base font-bold tracking-[0.08em] text-[#3B2B22] whitespace-nowrap">
              {titleEn}
            </h2>
            <span
              className="text-xs sm:text-[13px] font-medium text-[#6B4E3D] whitespace-nowrap"
            >
              {titleZh}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="關閉視窗"
            className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-[#3B2B22] bg-[#F5EFE2] text-[#3B2B22] transition-all duration-150 hover:bg-[#D97838] hover:text-[#FBF7EE] active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97838] cursor-pointer"
          >
            <X className="h-4 w-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Olive accent divider strip */}
        <div className="h-[3px] w-full bg-[#556B4E]" aria-hidden="true" />

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-5 sm:p-6">{children}</div>
      </div>
    </div>
  );
}

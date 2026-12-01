import { MenuActionItem } from '../types/game';

interface MainMenuProps {
  items: MenuActionItem[];
  focusedIndex: number;
  reducedMotion: boolean;
  onFocusChange: (index: number) => void;
  onSelect: (item: MenuActionItem) => void;
}

export function MainMenu({
  items,
  focusedIndex,
  reducedMotion,
  onFocusChange,
  onSelect,
}: MainMenuProps) {
  return (
    <nav
      aria-label="遊戲主選單"
      className="retro-menu-frame w-full max-w-[360px] sm:max-w-[390px] p-3 sm:p-4 backdrop-blur-[2px]"
    >
      <ul className="flex flex-col gap-2" role="menu">
        {items.map((item, index) => {
          const isFocused = focusedIndex === index;
          const isPrimary = item.id === 'start';

          return (
            <li key={item.id} role="none">
              <button
                type="button"
                role="menuitem"
                onMouseEnter={() => onFocusChange(index)}
                onFocus={() => onFocusChange(index)}
                onClick={() => onSelect(item)}
                className={`group relative flex w-full min-h-[50px] items-center justify-between gap-3 px-4 py-2.5 text-left border-2 transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97838] active:translate-y-[2px] cursor-pointer ${
                  isFocused
                    ? isPrimary
                      ? 'bg-[#D97838] text-[#FBF7EE] border-[#3B2B22] shadow-[0_3px_0_0_#3B2B22]'
                      : 'bg-[#E6D6BE] text-[#3B2B22] border-[#3B2B22] shadow-[0_3px_0_0_#3B2B22]'
                    : 'bg-[#FBF7EE]/75 text-[#3B2B22] border-transparent hover:border-[#A8896C]'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  {/* 16-bit Pixel Cursor */}
                  <span
                    aria-hidden="true"
                    className={`inline-flex w-3.5 shrink-0 items-center justify-center transition-opacity duration-150 ${
                      isFocused ? 'opacity-100' : 'opacity-0'
                    } ${!reducedMotion && isFocused ? 'animate-cursor-nudge' : ''}`}
                  >
                    <svg
                      width="10"
                      height="12"
                      viewBox="0 0 10 12"
                      className="pixel-art"
                    >
                      <polygon
                        points="0,0 10,6 0,12"
                        fill={isFocused && isPrimary ? '#FBF7EE' : '#D97838'}
                      />
                    </svg>
                  </span>

                  <span className="font-display text-sm sm:text-[15px] font-bold tracking-[0.07em] whitespace-nowrap">
                    {item.label}
                  </span>
                </span>

                <span
                  className={`text-xs font-medium tracking-wider whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isFocused && isPrimary
                      ? 'text-[#FBF7EE]/90'
                      : isFocused
                      ? 'text-[#556B4E]'
                      : 'text-[#6B4E3D]/75'
                  }`}
                >
                  {item.hint}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

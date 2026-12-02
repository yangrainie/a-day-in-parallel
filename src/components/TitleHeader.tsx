export function TitleHeader() {
  return (
    <header className="flex flex-col items-center text-center select-none">
      {/* Unboxed retro temporal metadata line (fixed visual branding, not live game time) */}
      <p className="font-mono text-xs sm:text-[13px] tracking-[0.22em] text-[#F5EFE2]/95 tabular-nums retro-subtitle-shadow mb-3 sm:mb-4">
        <span>1996</span>
        <span className="mx-2.5 text-[#E88F4F]" aria-hidden="true">
          ·
        </span>
        <span>SUMMER AFTERNOON</span>
        <span className="mx-2.5 text-[#E88F4F]" aria-hidden="true">
          ·
        </span>
        <span>PARALLEL TOWN</span>
      </p>

      {/* Main 16-bit Game Title */}
      <h1
        className="font-display font-bold tracking-[0.06em] text-[#FBF7EE] retro-title-shadow leading-[1.12] max-w-4xl [text-wrap:balance]"
        style={{
          fontSize: 'clamp(1.95rem, 4.9vw, 4.15rem)',
        }}
      >
        A DAY IN PARALLEL
      </h1>

      {/* Refined 16-bit pixel ornamental rule */}
      <div
        className="my-4 sm:my-5 flex items-center justify-center gap-3 w-full max-w-[340px]"
        aria-hidden="true"
      >
        <span className="h-[2px] flex-1 bg-gradient-to-r from-transparent via-[#F5EFE2]/80 to-[#E88F4F]" />
        <span className="h-2.5 w-2.5 rotate-45 border border-[#3B2B22] bg-[#D97838] shadow-[0_1px_0_#3B2B22]" />
        <span className="h-[2px] flex-1 bg-gradient-to-l from-transparent via-[#F5EFE2]/80 to-[#E88F4F]" />
      </div>

      {/* Subtitle */}
      <p className="font-sans text-sm sm:text-base md:text-[1.0625rem] font-medium tracking-[0.08em] text-[#F5EFE2] retro-subtitle-shadow max-w-xl px-4">
        One Town, Different Ways of Living.
      </p>
    </header>
  );
}

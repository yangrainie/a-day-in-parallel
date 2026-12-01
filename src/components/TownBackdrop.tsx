import { useEffect, useState } from 'react';

interface TownBackdropProps {
  crtOverlay: boolean;
  reducedMotion: boolean;
}

const TOWN_BACKDROP_SRC =
  '/src/assets/images/town_backdrop_1996_1796043933870.jpg';

const DUST_MOTES = [
  { id: 1, left: '14%', top: '34%', size: 4, delay: '0s', duration: '11s' },
  { id: 2, left: '28%', top: '52%', size: 3, delay: '2.4s', duration: '13s' },
  { id: 3, left: '44%', top: '26%', size: 4, delay: '4.1s', duration: '10s' },
  { id: 4, left: '61%', top: '42%', size: 3, delay: '1.2s', duration: '12s' },
  { id: 5, left: '72%', top: '60%', size: 4, delay: '5.5s', duration: '14s' },
  { id: 6, left: '84%', top: '36%', size: 3, delay: '3.2s', duration: '11.5s' },
  { id: 7, left: '36%', top: '70%', size: 3, delay: '6.8s', duration: '12.5s' },
  { id: 8, left: '53%', top: '58%', size: 4, delay: '0.8s', duration: '13.5s' },
];

export function TownBackdrop({
  crtOverlay,
  reducedMotion,
}: TownBackdropProps) {
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (reducedMotion) {
      setParallax({ x: 0, y: 0 });
      return;
    }

    let rafId = 0;
    const handleMouseMove = (event: MouseEvent) => {
      const nx = (event.clientX / window.innerWidth - 0.5) * 2;
      const ny = (event.clientY / window.innerHeight - 0.5) * 2;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setParallax({
          x: Number((-nx * 7).toFixed(2)),
          y: Number((-ny * 4).toFixed(2)),
        });
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [reducedMotion]);

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden bg-[#2B201A]"
      aria-hidden="true"
    >
      {/* Parallax Scene Wrapper */}
      <div
        className="absolute inset-[-14px] transition-transform duration-300 ease-out will-change-transform"
        style={{
          transform: reducedMotion
            ? 'translate3d(0, 0, 0)'
            : `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
        }}
      >
        {/* Primary 16-bit Pixel Art Scene */}
        {!imgError ? (
          <img
            src={TOWN_BACKDROP_SRC}
            alt="1996 年日系復古小鎮午後 16-bit 風景，包含電車站、街道、咖啡廳與遠方建築"
            referrerPolicy="no-referrer"
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
            className={`h-full w-full object-cover object-center transition-opacity duration-700 ${
              imgLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ) : (
          /* Resilient Handcrafted 16-bit SVG Town Fallback (Zero-Broken-Image Policy) */
          <svg
            viewBox="0 0 1280 720"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full"
          >
            <defs>
              <linearGradient id="fallbackSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E6D6BE" />
                <stop offset="55%" stopColor="#F5EFE2" />
                <stop offset="100%" stopColor="#E5A26B" />
              </linearGradient>
            </defs>
            <rect width="1280" height="720" fill="url(#fallbackSky)" />
            {/* Distant hills */}
            <path
              d="M0 320 Q240 250 520 310 T1060 285 T1280 310 L1280 720 L0 720 Z"
              fill="#556B4E"
            />
            {/* Distant town silhouettes */}
            <rect x="120" y="310" width="90" height="70" fill="#A8896C" />
            <rect x="240" y="295" width="110" height="85" fill="#8C6F56" />
            <rect x="460" y="320" width="130" height="60" fill="#A8896C" />
            {/* Railway embankment */}
            <rect x="0" y="385" width="1280" height="36" fill="#6B4E3D" />
            {/* Station & street */}
            <rect x="0" y="421" width="1280" height="299" fill="#E6D6BE" />
            <rect x="110" y="340" width="260" height="80" fill="#8C6245" />
            {/* Corner Cafe */}
            <rect x="920" y="290" width="320" height="360" fill="#F5EFE2" stroke="#3B2B22" strokeWidth="6" />
            <polygon points="895,430 1245,430 1230,380 915,380" fill="#556B4E" stroke="#3B2B22" strokeWidth="5" />
            <rect x="965" y="455" width="95" height="120" fill="#D97838" stroke="#3B2B22" strokeWidth="5" />
            <rect x="1095" y="455" width="95" height="120" fill="#E88F4F" stroke="#3B2B22" strokeWidth="5" />
          </svg>
        )}

        {/* Ambient Motion Layers (Paused cleanly in reducedMotion) */}
        {!reducedMotion && (
          <>
            {/* Slow drifting pixel cloud wisps in upper sky */}
            <div className="absolute inset-x-0 top-[5%] h-[22%] overflow-hidden opacity-45">
              <div className="animate-cloud-slow absolute top-[14%] left-0">
                <svg width="160" height="44" viewBox="0 0 80 22" className="pixel-art">
                  <rect x="16" y="6" width="38" height="10" fill="#FBF7EE" />
                  <rect x="8" y="10" width="56" height="8" fill="#F5EFE2" />
                  <rect x="24" y="2" width="22" height="6" fill="#FBF7EE" />
                </svg>
              </div>
              <div
                className="animate-cloud-slower absolute top-[48%] left-0"
                style={{ animationDelay: '-42s' }}
              >
                <svg width="210" height="48" viewBox="0 0 105 24" className="pixel-art opacity-80">
                  <rect x="20" y="8" width="54" height="10" fill="#F5EFE2" />
                  <rect x="8" y="12" width="80" height="8" fill="#E6D6BE" />
                  <rect x="34" y="4" width="28" height="6" fill="#FBF7EE" />
                </svg>
              </div>
            </div>

            {/* Tiny distant afternoon birds gliding lazily */}
            <div className="animate-bird-glide absolute top-[21%] left-0 opacity-65">
              <svg width="64" height="22" viewBox="0 0 64 22" className="pixel-art">
                <path d="M4 10 H8 V12 H12 V10 H16 V8 H12 V10 H8 V8 H4 Z" fill="#5B4436" />
                <path d="M26 6 H29 V8 H32 V6 H35 V4 H32 V6 H29 V4 H26 Z" fill="#6B4E3D" />
                <path d="M46 14 H49 V16 H52 V14 H55 V12 H52 V14 H49 V12 H46 Z" fill="#5B4436" />
              </svg>
            </div>

            {/* Distant 16-bit commuter train gliding across the valley railway line (clipped cleanly before foreground cafe) */}
            <div
              className="absolute top-[45.5%] left-0 right-[25%] h-8 overflow-hidden opacity-85"
              style={{
                maskImage:
                  'linear-gradient(to right, transparent 0%, black 7%, black 88%, transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(to right, transparent 0%, black 7%, black 88%, transparent 100%)',
              }}
            >
              <div className="animate-distant-train flex items-end gap-[2px] will-change-transform">
                {[0, 1, 2].map((car) => (
                  <svg
                    key={car}
                    width="58"
                    height="18"
                    viewBox="0 0 58 18"
                    className="pixel-art shrink-0 drop-shadow-[0_1px_1px_rgba(59,43,34,0.55)]"
                  >
                    {/* Pantograph on middle car */}
                    {car === 1 && (
                      <path
                        d="M24 2 H34 V3 H31 V5 H27 V3 H24 Z"
                        fill="#4C3B31"
                      />
                    )}
                    {/* Train roof */}
                    <rect x="2" y="5" width="54" height="2" fill="#A8896C" />
                    {/* Cream upper body */}
                    <rect x="1" y="7" width="56" height="5" fill="#F5EFE2" />
                    {/* Warm orange 1996 commuter lower stripe */}
                    <rect x="1" y="12" width="56" height="4" fill="#D97838" />
                    {/* Olive subtle trim */}
                    <rect x="1" y="11" width="56" height="1" fill="#556B4E" />
                    {/* Illuminated cabin windows */}
                    <rect x="6" y="8" width="6" height="3" fill="#F8D28B" />
                    <rect x="16" y="8" width="6" height="3" fill="#F8D28B" />
                    <rect x="26" y="8" width="6" height="3" fill="#F8D28B" />
                    <rect x="36" y="8" width="6" height="3" fill="#F8D28B" />
                    <rect x="46" y="8" width="6" height="3" fill="#F8D28B" />
                    {/* Undercarriage */}
                    <rect x="4" y="16" width="50" height="2" fill="#3B2B22" />
                  </svg>
                ))}
              </div>
            </div>

            {/* Warm afternoon diagonal sunbeams */}
            <div
              className="animate-sunbeam absolute inset-0 mix-blend-soft-light"
              style={{
                background:
                  'linear-gradient(118deg, rgba(255, 214, 153, 0.55) 0%, rgba(217, 120, 56, 0.16) 34%, rgba(245, 239, 226, 0) 64%)',
              }}
            />

            {/* Subtle warm interior glow pulsing over corner cafe windows & station lantern */}
            <div
              className="animate-window-glow absolute right-[3%] bottom-[12%] h-[34%] w-[21%] rounded-full blur-2xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(232, 143, 79, 0.52) 0%, rgba(217, 120, 56, 0) 70%)',
              }}
            />
            <div
              className="animate-window-glow absolute left-[15%] bottom-[32%] h-[14%] w-[10%] rounded-full blur-xl"
              style={{
                animationDelay: '2.5s',
                background:
                  'radial-gradient(circle, rgba(248, 198, 120, 0.45) 0%, rgba(217, 120, 56, 0) 72%)',
              }}
            />

            {/* Floating golden afternoon dust motes */}
            <div className="absolute inset-0 overflow-hidden">
              {DUST_MOTES.map((mote) => (
                <span
                  key={mote.id}
                  className="animate-dust absolute block bg-[#FBF2DA] shadow-[0_0_6px_rgba(232,143,79,0.7)]"
                  style={{
                    left: mote.left,
                    top: mote.top,
                    width: `${mote.size}px`,
                    height: `${mote.size}px`,
                    animationDelay: mote.delay,
                    animationDuration: mote.duration,
                  }}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Measured contrast scrim centered behind Title & Menu for WCAG AA legibility */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 44%, rgba(43, 30, 22, 0.54) 0%, rgba(43, 30, 22, 0.24) 55%, rgba(43, 30, 22, 0.12) 100%)',
        }}
      />

      {/* Subtle warm top & bottom edge gradient to anchor quiet header/footer typography */}
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#2B201A]/45 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#2B201A]/60 to-transparent" />

      {/* Optional CRT Scanlines & Vintage Vignette */}
      {crtOverlay && (
        <>
          <div className="crt-scanlines absolute inset-0" />
          <div className="afternoon-vignette absolute inset-0" />
        </>
      )}
    </div>
  );
}

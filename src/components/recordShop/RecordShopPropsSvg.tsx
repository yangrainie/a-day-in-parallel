/**
 * Hand-crafted 16-bit pixel-art SVG accents and modal illustrations
 * for the 1996 Record Shop scene (cream, warm wood, olive green, dark orange palette).
 */

export function SecondhandCrateTabSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 72 34"
      shapeRendering="crispEdges"
      className={`pixel-art select-none h-full w-full ${className}`}
      aria-hidden="true"
    >
      {/* Wooden divider stick */}
      <rect x="33" y="20" width="6" height="14" fill="#3B2B22" />
      <rect x="34" y="21" width="4" height="12" fill="#8C5B38" />
      {/* Cream handwritten crate tab */}
      <rect x="8" y="3" width="56" height="20" fill="#3B2B22" />
      <rect x="10" y="5" width="52" height="16" fill="#F5EFE2" />
      <rect x="10" y="5" width="52" height="3" fill="#D97838" />
      {/* Pixel tape / divider glyphs */}
      <rect x="14" y="11" width="12" height="2" fill="#3B2B22" />
      <rect x="14" y="15" width="8" height="2" fill="#556B4E" />
      <rect x="30" y="11" width="14" height="2" fill="#3B2B22" />
      <rect x="30" y="15" width="10" height="2" fill="#B55B24" />
      <rect x="48" y="11" width="10" height="2" fill="#3B2B22" />
      <rect x="48" y="15" width="6" height="2" fill="#6B4E3D" />
    </svg>
  );
}

export function PixelVinylSleeveSvg({
  sleeveColor,
  accentColor,
  className = '',
}: {
  sleeveColor: string;
  accentColor: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 80 64"
      shapeRendering="crispEdges"
      className={`pixel-art select-none shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Peeking black vinyl disc on the right */}
      <rect x="42" y="10" width="26" height="44" fill="#2B201A" />
      <rect x="38" y="14" width="34" height="36" fill="#2B201A" />
      <rect x="44" y="12" width="22" height="40" fill="#3B2B22" />
      <rect x="48" y="16" width="16" height="32" fill="#2B201A" />
      {/* Center orange/accent vinyl label */}
      <rect x="48" y="24" width="12" height="16" fill={accentColor} />
      <rect x="52" y="30" width="4" height="4" fill="#F5EFE2" />

      {/* Outer Square LP Sleeve */}
      <rect x="6" y="6" width="48" height="52" fill="#3B2B22" />
      <rect x="8" y="8" width="44" height="48" fill={sleeveColor} />
      {/* Obi strip on left edge */}
      <rect x="10" y="8" width="7" height="48" fill="#F5EFE2" />
      <rect x="12" y="14" width="3" height="14" fill="#D97838" />
      <rect x="12" y="32" width="3" height="12" fill="#3B2B22" />
      {/* Retro cover art motif */}
      <rect x="22" y="14" width="24" height="20" fill="#F5EFE2" opacity="0.22" />
      <rect x="26" y="18" width="16" height="12" fill={accentColor} />
      <rect x="22" y="40" width="22" height="3" fill="#FBF7EE" opacity="0.88" />
      <rect x="22" y="46" width="14" height="2" fill="#FBF7EE" opacity="0.6" />
    </svg>
  );
}

export function PixelTurntableModalSvg({
  accentColor = '#D97838',
  spinning = false,
  className = '',
}: {
  accentColor?: string;
  spinning?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 96 72"
      shapeRendering="crispEdges"
      className={`pixel-art select-none shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Warm wooden plinth */}
      <rect x="6" y="12" width="84" height="50" fill="#3B2B22" />
      <rect x="8" y="14" width="80" height="46" fill="#8C5B38" />
      <rect x="8" y="14" width="80" height="5" fill="#A8744B" />
      {/* Metallic deck top */}
      <rect x="12" y="18" width="72" height="36" fill="#E6D6BE" />
      <rect x="12" y="18" width="72" height="2" fill="#FBF7EE" />

      {/* Platter & Vinyl Record */}
      <rect x="20" y="21" width="34" height="30" fill="#3B2B22" />
      <rect x="18" y="25" width="38" height="22" fill="#2B201A" />
      <rect x="22" y="23" width="30" height="26" fill="#2B201A" />
      {/* Vinyl light reflections */}
      <rect x="25" y="25" width="6" height="2" fill="#6B4E3D" />
      <rect x="43" y="45" width="6" height="2" fill="#6B4E3D" />
      {/* Label */}
      <rect x="31" y="30" width="12" height="12" fill={accentColor} />
      <rect x="35" y="34" width="4" height="4" fill="#FBF7EE" />
      {/* Subtle amber power LED */}
      <rect
        x="16"
        y="48"
        width="4"
        height="3"
        fill={spinning ? '#D97838' : '#556B4E'}
      />

      {/* Tonearm */}
      <rect x="64" y="22" width="10" height="10" fill="#3B2B22" />
      <rect x="66" y="24" width="6" height="6" fill="#A8896C" />
      {spinning ? (
        <>
          <rect x="54" y="30" width="14" height="3" fill="#3B2B22" />
          <rect x="48" y="32" width="8" height="3" fill="#6B4E3D" />
        </>
      ) : (
        <>
          <rect x="67" y="32" width="3" height="16" fill="#3B2B22" />
          <rect x="65" y="46" width="6" height="4" fill="#6B4E3D" />
        </>
      )}

      {/* Retro headphones perched on right corner */}
      <rect x="74" y="40" width="10" height="10" fill="#3B2B22" />
      <rect x="76" y="42" width="6" height="6" fill="#556B4E" />
      <rect x="78" y="44" width="2" height="2" fill="#E88F4F" />
    </svg>
  );
}

/**
 * Handcrafted 16-bit Pixel Art inline SVG props & modal illustrations
 * for the 1996 Town Park scene. Strictly harmonized with cream (#F5EFE2),
 * milk-tea (#E6D6BE), warm wood (#6B4E3D), olive green (#556B4E),
 * warm orange (#D97838), and dark ink (#3B2B22).
 */

/** 16-bit Japanese Neighborhood Park Roofed Wooden Bulletin Board */
export function ParkBulletinBoardSvg({
  className = 'w-full h-full',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 54"
      shapeRendering="crispEdges"
      className={`pixel-art select-none ${className}`}
      aria-hidden="true"
    >
      {/* Ground Contact Shadow */}
      <rect x="6" y="49" width="36" height="3" fill="#2B201A" opacity="0.32" />

      {/* Two Sturdy Timber Legs */}
      <rect x="9" y="34" width="5" height="17" fill="#3B2B22" />
      <rect x="10" y="34" width="3" height="16" fill="#7D5234" />
      <rect x="10" y="34" width="1" height="16" fill="#9E6E4A" />
      <rect x="34" y="34" width="5" height="17" fill="#3B2B22" />
      <rect x="35" y="34" width="3" height="16" fill="#7D5234" />
      <rect x="35" y="34" width="1" height="16" fill="#9E6E4A" />

      {/* Pitched Wooden Roof */}
      <rect x="4" y="4" width="40" height="4" fill="#3B2B22" />
      <rect x="2" y="7" width="44" height="5" fill="#3B2B22" />
      <rect x="5" y="5" width="38" height="2" fill="#556B4E" />
      <rect x="3" y="8" width="42" height="3" fill="#3E5039" />
      <rect x="6" y="6" width="36" height="1" fill="#6B8562" />

      {/* Outer Frame & Corkboard */}
      <rect x="5" y="12" width="38" height="24" fill="#3B2B22" />
      <rect x="6" y="13" width="36" height="22" fill="#8C5B38" />
      <rect x="8" y="15" width="32" height="18" fill="#C9A87C" />
      <rect x="9" y="16" width="30" height="16" fill="#D5B991" />

      {/* Pinned 1996 Community Flyers */}
      {/* Flyer 1: Cream Market Poster */}
      <rect x="10" y="17" width="9" height="12" fill="#FBF7EE" />
      <rect x="11" y="18" width="7" height="2" fill="#D97838" />
      <rect x="11" y="21" width="6" height="1" fill="#6B4E3D" />
      <rect x="11" y="23" width="7" height="1" fill="#A8896C" />
      <rect x="11" y="25" width="5" height="1" fill="#A8896C" />
      <rect x="14" y="17" width="1" height="1" fill="#B54D22" />

      {/* Flyer 2: Olive Notice */}
      <rect x="21" y="17" width="8" height="9" fill="#F5EFE2" />
      <rect x="22" y="18" width="6" height="2" fill="#556B4E" />
      <rect x="22" y="21" width="5" height="1" fill="#6B4E3D" />
      <rect x="22" y="23" width="6" height="1" fill="#A8896C" />
      <rect x="24" y="17" width="1" height="1" fill="#D97838" />

      {/* Flyer 3: Small Lost & Found Note */}
      <rect x="31" y="18" width="7" height="10" fill="#FBF7EE" />
      <rect x="32" y="19" width="5" height="1" fill="#3B2B22" />
      <rect x="32" y="21" width="5" height="1" fill="#A8896C" />
      <rect x="32" y="23" width="4" height="1" fill="#A8896C" />
      <rect x="34" y="18" width="1" height="1" fill="#556B4E" />

      {/* Tiny Bottom Flyer */}
      <rect x="21" y="27" width="8" height="4" fill="#F2D0A9" />
      <rect x="22" y="28" width="6" height="1" fill="#6B4E3D" />
    </svg>
  );
}

/** 16-bit Retro Japanese Park Olive-Green Swing Set */
export function ParkSwingSetSvg({
  className = 'w-full h-full',
  gentleSway = true,
}: {
  className?: string;
  gentleSway?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 64 50"
      shapeRendering="crispEdges"
      className={`pixel-art select-none ${className}`}
      aria-hidden="true"
    >
      {/* Ground Contact Shadow */}
      <rect x="6" y="45" width="52" height="3" fill="#2B201A" opacity="0.28" />

      {/* Top Horizontal Support Beam */}
      <rect x="10" y="5" width="44" height="4" fill="#3B2B22" />
      <rect x="11" y="6" width="42" height="2" fill="#556B4E" />
      <rect x="12" y="6" width="40" height="1" fill="#708C67" />

      {/* Left A-Frame Metal Legs */}
      <rect x="11" y="8" width="3" height="38" fill="#3B2B22" />
      <rect x="12" y="9" width="1" height="36" fill="#556B4E" />
      <rect x="7" y="16" width="3" height="30" fill="#3B2B22" />
      <rect x="8" y="17" width="1" height="28" fill="#6B8562" />
      <rect x="9" y="11" width="3" height="6" fill="#3B2B22" />
      <rect x="10" y="12" width="1" height="5" fill="#556B4E" />
      {/* Left Crossbar */}
      <rect x="8" y="28" width="6" height="2" fill="#3B2B22" />

      {/* Right A-Frame Metal Legs */}
      <rect x="50" y="8" width="3" height="38" fill="#3B2B22" />
      <rect x="51" y="9" width="1" height="36" fill="#556B4E" />
      <rect x="54" y="16" width="3" height="30" fill="#3B2B22" />
      <rect x="55" y="17" width="1" height="28" fill="#3E5039" />
      <rect x="52" y="11" width="3" height="6" fill="#3B2B22" />
      <rect x="53" y="12" width="1" height="5" fill="#556B4E" />
      {/* Right Crossbar */}
      <rect x="50" y="28" width="6" height="2" fill="#3B2B22" />

      {/* Left Swing Chains & Warm Wooden Seat */}
      <g>
        <rect x="20" y="9" width="1" height="26" fill="#6B4E3D" />
        <rect x="28" y="9" width="1" height="26" fill="#6B4E3D" />
        <rect x="20" y="14" width="1" height="2" fill="#E6D6BE" />
        <rect x="28" y="18" width="1" height="2" fill="#E6D6BE" />
        <rect x="20" y="24" width="1" height="2" fill="#E6D6BE" />
        <rect x="28" y="28" width="1" height="2" fill="#E6D6BE" />
        {/* Wooden Seat */}
        <rect x="18" y="34" width="13" height="4" fill="#3B2B22" />
        <rect x="19" y="35" width="11" height="2" fill="#D97838" />
        <rect x="19" y="35" width="11" height="1" fill="#E88F4F" />
      </g>

      {/* Right Swing Chains & Wooden Seat (Slightly offset for living breeze feel) */}
      <g transform={gentleSway ? 'translate(1, -1)' : undefined}>
        <rect x="36" y="9" width="1" height="26" fill="#6B4E3D" />
        <rect x="44" y="9" width="1" height="26" fill="#6B4E3D" />
        <rect x="36" y="16" width="1" height="2" fill="#E6D6BE" />
        <rect x="44" y="20" width="1" height="2" fill="#E6D6BE" />
        <rect x="36" y="26" width="1" height="2" fill="#E6D6BE" />
        <rect x="44" y="30" width="1" height="2" fill="#E6D6BE" />
        {/* Wooden Seat */}
        <rect x="34" y="34" width="13" height="4" fill="#3B2B22" />
        <rect x="35" y="35" width="11" height="2" fill="#D97838" />
        <rect x="35" y="35" width="11" height="1" fill="#E88F4F" />
      </g>
    </svg>
  );
}

/** Subtle 16-bit Swimming Koi / Medaka Fish & Water Sparkles overlaid on the Park Basin */
export function ParkPondRipplesSvg({
  className = 'w-full h-full',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 60 22"
      shapeRendering="crispEdges"
      className={`pixel-art select-none ${className}`}
      aria-hidden="true"
    >
      {/* Little Orange Koi 1 */}
      <rect x="10" y="9" width="4" height="2" fill="#D97838" />
      <rect x="14" y="10" width="2" height="1" fill="#FBF7EE" />
      <rect x="8" y="9" width="1" height="2" fill="#E88F4F" />
      {/* Little Golden Fish 2 */}
      <rect x="42" y="12" width="4" height="2" fill="#E8A24F" />
      <rect x="46" y="12" width="2" height="1" fill="#D97838" />
      <rect x="40" y="13" width="2" height="1" fill="#FBF7EE" />
      {/* Tiny Water Sparkles */}
      <rect x="20" y="7" width="3" height="1" fill="#FBF7EE" opacity="0.85" />
      <rect x="35" y="8" width="2" height="1" fill="#FBF7EE" opacity="0.8" />
      <rect x="27" y="15" width="4" height="1" fill="#FBF7EE" opacity="0.7" />
    </svg>
  );
}

/** 16-bit Pixel Art Pond Close-Up Card Illustration for Pond Modal */
export function PixelPondViewSvg({
  className = 'h-24 w-28',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 40"
      shapeRendering="crispEdges"
      className={`pixel-art select-none shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect x="1" y="1" width="46" height="38" fill="#3B2B22" />
      {/* Stone Rim */}
      <rect x="2" y="2" width="44" height="36" fill="#D5C0A2" />
      <rect x="4" y="4" width="40" height="32" fill="#6D97A6" />
      <rect x="5" y="5" width="38" height="30" fill="#84B1C0" />
      {/* Deeper water reflection */}
      <rect x="6" y="6" width="14" height="10" fill="#556B4E" opacity="0.28" />
      <rect x="28" y="22" width="14" height="11" fill="#556B4E" opacity="0.24" />
      {/* Lily Pad */}
      <rect x="8" y="24" width="7" height="5" fill="#3E5039" />
      <rect x="9" y="25" width="5" height="3" fill="#556B4E" />
      <rect x="12" y="25" width="2" height="1" fill="#84B1C0" />
      {/* Swimming Koi Fish 1 */}
      <rect x="16" y="13" width="6" height="3" fill="#D97838" />
      <rect x="22" y="14" width="2" height="1" fill="#FBF7EE" />
      <rect x="14" y="13" width="2" height="3" fill="#E88F4F" />
      <rect x="18" y="14" width="2" height="1" fill="#FBF7EE" />
      {/* Swimming Koi Fish 2 */}
      <rect x="28" y="21" width="5" height="2" fill="#E8B84F" />
      <rect x="26" y="21" width="2" height="2" fill="#D97838" />
      {/* Ripples & Sunlight Glints */}
      <rect x="14" y="9" width="6" height="1" fill="#FBF7EE" opacity="0.75" />
      <rect x="26" y="12" width="8" height="1" fill="#FBF7EE" opacity="0.65" />
      <rect x="18" y="28" width="7" height="1" fill="#FBF7EE" opacity="0.7" />
      <rect x="33" y="17" width="4" height="1" fill="#FBF7EE" opacity="0.8" />
    </svg>
  );
}

/** 16-bit Pixel Art Swing Close-Up Illustration for Swing Modal */
export function PixelSwingViewSvg({
  className = 'h-24 w-24',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      shapeRendering="crispEdges"
      className={`pixel-art select-none shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect x="1" y="1" width="38" height="38" fill="#3B2B22" />
      {/* Summer Sky & Grass Backdrop */}
      <rect x="2" y="2" width="36" height="24" fill="#A9CCD8" />
      <rect x="6" y="6" width="9" height="4" fill="#FBF7EE" />
      <rect x="24" y="9" width="10" height="3" fill="#FBF7EE" />
      <rect x="2" y="26" width="36" height="12" fill="#7D9668" />
      <rect x="2" y="31" width="36" height="7" fill="#D5C0A2" />
      {/* Swing Frame */}
      <rect x="6" y="5" width="28" height="3" fill="#3B2B22" />
      <rect x="7" y="6" width="26" height="1" fill="#556B4E" />
      <rect x="7" y="8" width="2" height="26" fill="#3B2B22" />
      <rect x="31" y="8" width="2" height="26" fill="#3B2B22" />
      {/* Chains */}
      <rect x="15" y="8" width="1" height="18" fill="#6B4E3D" />
      <rect x="24" y="8" width="1" height="18" fill="#6B4E3D" />
      {/* Wooden Seat */}
      <rect x="13" y="25" width="14" height="4" fill="#3B2B22" />
      <rect x="14" y="26" width="12" height="2" fill="#D97838" />
      <rect x="14" y="26" width="12" height="1" fill="#E88F4F" />
    </svg>
  );
}

/**
 * Handcrafted 16-bit Pixel Art inline SVG props for the 1996 Café scene
 * and object interaction modals. Palette strictly harmonized with
 * cream (#F5EFE2), milk-tea (#E6D6BE), warm brown (#6B4E3D),
 * olive green (#556B4E), warm orange (#D97838), and dark ink (#3B2B22).
 */

export function CafeMenuBoardSvg({ className = 'w-full h-full' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 42"
      shapeRendering="crispEdges"
      className={`pixel-art select-none ${className}`}
      aria-hidden="true"
    >
      {/* Wall mounting shadow */}
      <rect x="3" y="4" width="44" height="37" fill="#2B201A" opacity="0.28" />
      {/* Hanging string & nail */}
      <rect x="23" y="0" width="2" height="2" fill="#3B2B22" />
      <rect x="19" y="1" width="4" height="1" fill="#6B4E3D" />
      <rect x="25" y="1" width="4" height="1" fill="#6B4E3D" />
      <rect x="15" y="2" width="4" height="1" fill="#6B4E3D" />
      <rect x="29" y="2" width="4" height="1" fill="#6B4E3D" />

      {/* Outer Dark Outline & Warm Wooden Frame */}
      <rect x="2" y="3" width="44" height="36" fill="#3B2B22" />
      <rect x="3" y="4" width="42" height="34" fill="#7D563B" />
      <rect x="4" y="5" width="40" height="32" fill="#9E714F" />
      <rect x="5" y="6" width="38" height="30" fill="#593B28" />

      {/* Deep Olive-Charcoal Chalkboard Surface */}
      <rect x="6" y="7" width="36" height="28" fill="#2E382D" />
      <rect x="7" y="8" width="34" height="26" fill="#374335" />

      {/* Chalk Header: MENU */}
      <rect x="14" y="10" width="20" height="2" fill="#F5EFE2" />
      <rect x="10" y="13" width="28" height="1" fill="#E88F4F" />

      {/* Handwritten Chalk Coffee & Dessert Lines */}
      <rect x="9" y="16" width="14" height="1" fill="#F5EFE2" />
      <rect x="32" y="16" width="6" height="1" fill="#E6D6BE" />
      <rect x="9" y="19" width="17" height="1" fill="#E6D6BE" />
      <rect x="32" y="19" width="6" height="1" fill="#E6D6BE" />
      <rect x="9" y="22" width="13" height="1" fill="#F5EFE2" />
      <rect x="32" y="22" width="6" height="1" fill="#E6D6BE" />

      {/* Divider & Dessert section */}
      <rect x="9" y="25" width="29" height="1" fill="#556B4E" />
      <rect x="9" y="28" width="15" height="1" fill="#F2C28B" />
      <rect x="32" y="28" width="6" height="1" fill="#E6D6BE" />
      <rect x="9" y="31" width="12" height="1" fill="#E6D6BE" />

      {/* Tiny Chalk Coffee Cup Doodle on Bottom Right */}
      <rect x="26" y="30" width="4" height="3" fill="#F5EFE2" />
      <rect x="30" y="31" width="1" height="1" fill="#F5EFE2" />
      <rect x="27" y="28" width="1" height="1" fill="#E88F4F" />
      <rect x="29" y="28" width="1" height="1" fill="#E88F4F" />

      {/* Chalk Ledge & Pieces */}
      <rect x="4" y="37" width="40" height="2" fill="#6B4E3D" />
      <rect x="10" y="36" width="5" height="1" fill="#F5EFE2" />
      <rect x="17" y="36" width="3" height="1" fill="#E88F4F" />
    </svg>
  );
}

export function CafeRecordPlayerSvg({
  className = 'w-full h-full',
  isSpinning = true,
}: {
  className?: string;
  isSpinning?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 44 30"
      shapeRendering="crispEdges"
      className={`pixel-art select-none ${className}`}
      aria-hidden="true"
    >
      {/* Contact shadow on wooden counter */}
      <rect x="2" y="26" width="40" height="3" fill="#2B201A" opacity="0.38" />

      {/* Raised Transparent Dust Cover Hint */}
      <rect x="4" y="2" width="36" height="8" fill="#F5EFE2" opacity="0.16" />
      <rect x="4" y="2" width="36" height="1" fill="#F5EFE2" opacity="0.45" />
      <rect x="4" y="2" width="1" height="9" fill="#F5EFE2" opacity="0.4" />
      <rect x="39" y="2" width="1" height="9" fill="#F5EFE2" opacity="0.4" />

      {/* Vintage Teak-Wood Plinth */}
      <rect x="2" y="11" width="40" height="16" fill="#3B2B22" />
      <rect x="3" y="12" width="38" height="14" fill="#8C5B38" />
      {/* Top brushed deck */}
      <rect x="4" y="12" width="36" height="7" fill="#D5C0A2" />
      <rect x="4" y="18" width="36" height="1" fill="#6B4E3D" />
      {/* Front wooden face */}
      <rect x="4" y="20" width="36" height="5" fill="#73482B" />
      <rect x="5" y="21" width="34" height="1" fill="#9E6C47" />

      {/* Platter & Vinyl LP */}
      <rect x="7" y="12" width="20" height="6" fill="#3B2B22" />
      <rect x="9" y="11" width="16" height="7" fill="#241D1A" />
      <rect x="11" y="12" width="12" height="5" fill="#2F2723" />
      {/* Center Warm Orange Vinyl Label */}
      <rect x="14" y="13" width="6" height="3" fill="#D97838" />
      <rect x="16" y="14" width="2" height="1" fill="#FBF7EE" />
      {/* Subtle Spinning Groove Highlight */}
      <rect
        x={isSpinning ? '10' : '11'}
        y="14"
        width="2"
        height="1"
        fill="#A8896C"
        opacity="0.7"
      />
      <rect
        x={isSpinning ? '22' : '21'}
        y="13"
        width="2"
        height="1"
        fill="#A8896C"
        opacity="0.7"
      />

      {/* Metal Tonearm Pivot & Arm */}
      <rect x="32" y="12" width="4" height="3" fill="#6B4E3D" />
      <rect x="33" y="13" width="2" height="1" fill="#F5EFE2" />
      <rect x="28" y="14" width="5" height="1" fill="#E6D6BE" />
      <rect x="24" y="15" width="5" height="1" fill="#E6D6BE" />
      <rect x="23" y="15" width="2" height="2" fill="#3B2B22" />

      {/* Front Brass Knobs & Warm Power LED */}
      <rect x="7" y="22" width="2" height="2" fill="#E88F4F" />
      <rect x="12" y="22" width="3" height="2" fill="#E6D6BE" />
      <rect x="17" y="22" width="3" height="2" fill="#E6D6BE" />
      <rect x="29" y="22" width="8" height="2" fill="#3B2B22" />
      <rect x="30" y="22" width="2" height="1" fill="#556B4E" />

      {/* Little Rubber Feet */}
      <rect x="5" y="27" width="4" height="1" fill="#2B201A" />
      <rect x="35" y="27" width="4" height="1" fill="#2B201A" />
    </svg>
  );
}

export function CafeBookshelfSvg({ className = 'w-full h-full' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 44 52"
      shapeRendering="crispEdges"
      className={`pixel-art select-none ${className}`}
      aria-hidden="true"
    >
      {/* Floor shadow */}
      <rect x="2" y="48" width="40" height="3" fill="#2B201A" opacity="0.38" />

      {/* Wooden Frame */}
      <rect x="3" y="2" width="38" height="47" fill="#3B2B22" />
      <rect x="4" y="3" width="36" height="45" fill="#7D5234" />
      <rect x="5" y="4" width="34" height="2" fill="#9E6E4A" />

      {/* Top Shelf Interior (Magazines & Vintage Guides) */}
      <rect x="6" y="7" width="32" height="17" fill="#462F21" />
      {/* Magazine 1 - Cream Cover */}
      <rect x="7" y="9" width="9" height="15" fill="#F5EFE2" />
      <rect x="8" y="10" width="7" height="4" fill="#556B4E" />
      <rect x="8" y="16" width="7" height="2" fill="#D97838" />
      <rect x="8" y="19" width="5" height="1" fill="#6B4E3D" />
      {/* Magazine 2 - Warm Orange Cover */}
      <rect x="18" y="10" width="9" height="14" fill="#E6D6BE" />
      <rect x="19" y="11" width="7" height="5" fill="#D97838" />
      <rect x="19" y="18" width="7" height="3" fill="#6B4E3D" />
      {/* Stacked Paperbacks */}
      <rect x="29" y="11" width="3" height="13" fill="#556B4E" />
      <rect x="30" y="13" width="1" height="6" fill="#F5EFE2" />
      <rect x="32" y="9" width="3" height="15" fill="#A8663B" />
      <rect x="35" y="12" width="3" height="12" fill="#C9A86A" />

      {/* Middle Wood Shelf Divider */}
      <rect x="5" y="24" width="34" height="3" fill="#8C5C3B" />
      <rect x="5" y="24" width="34" height="1" fill="#A87A54" />

      {/* Bottom Shelf Interior (Old Hardcovers & Guestbook) */}
      <rect x="6" y="27" width="32" height="17" fill="#462F21" />
      <rect x="7" y="29" width="4" height="15" fill="#6B4E3D" />
      <rect x="8" y="31" width="2" height="2" fill="#E6D6BE" />
      <rect x="11" y="31" width="3" height="13" fill="#D97838" />
      <rect x="14" y="28" width="4" height="16" fill="#556B4E" />
      <rect x="15" y="30" width="2" height="5" fill="#F5EFE2" />
      <rect x="18" y="32" width="3" height="12" fill="#C6A783" />
      <rect x="21" y="30" width="4" height="14" fill="#8C4A32" />
      {/* Leaning Book */}
      <rect x="26" y="33" width="3" height="11" fill="#E6D6BE" />
      {/* Flat Guestbook & Coaster Stack */}
      <rect x="30" y="39" width="7" height="5" fill="#F5EFE2" />
      <rect x="30" y="39" width="7" height="2" fill="#D97838" />
      <rect x="31" y="36" width="6" height="3" fill="#556B4E" />

      {/* Bottom Baseboard & Legs */}
      <rect x="4" y="44" width="36" height="3" fill="#7D5234" />
      <rect x="5" y="47" width="4" height="2" fill="#3B2B22" />
      <rect x="35" y="47" width="4" height="2" fill="#3B2B22" />
    </svg>
  );
}

/** 16-bit Pixel Art Cup Icon for Café Counter Drinks */
export function PixelCafeCupSvg({
  cupColor,
  liquidColor,
  accentColor,
  isIced,
}: {
  cupColor: string;
  liquidColor: string;
  accentColor: string;
  isIced: boolean;
}) {
  if (isIced) {
    return (
      <svg
        width="30"
        height="38"
        viewBox="0 0 15 19"
        shapeRendering="crispEdges"
        className="pixel-art shrink-0"
        aria-hidden="true"
      >
        {/* Straw */}
        <rect x="9" y="1" width="1" height="5" fill={accentColor} />
        <rect x="10" y="1" width="2" height="1" fill={accentColor} />
        {/* Glass outline */}
        <rect x="3" y="4" width="9" height="14" fill="#3B2B22" />
        <rect x="4" y="5" width="7" height="12" fill={cupColor} />
        {/* Liquid */}
        <rect x="4" y="7" width="7" height="9" fill={liquidColor} />
        {/* Ice cubes */}
        <rect x="5" y="8" width="2" height="2" fill="#FBF7EE" opacity="0.85" />
        <rect x="8" y="10" width="2" height="2" fill="#FBF7EE" opacity="0.8" />
        {/* Glass reflection */}
        <rect x="5" y="6" width="1" height="9" fill="#FBF7EE" opacity="0.45" />
      </svg>
    );
  }

  return (
    <svg
      width="32"
      height="36"
      viewBox="0 0 16 18"
      shapeRendering="crispEdges"
      className="pixel-art shrink-0"
      aria-hidden="true"
    >
      {/* Steam wisps */}
      <rect x="5" y="2" width="1" height="2" fill="#A8896C" />
      <rect x="8" y="1" width="1" height="3" fill="#A8896C" />
      {/* Handle */}
      <rect x="11" y="7" width="3" height="5" fill="#3B2B22" />
      <rect x="11" y="8" width="2" height="3" fill="#F5EFE2" />
      {/* Cup Body */}
      <rect x="2" y="5" width="10" height="9" fill="#3B2B22" />
      <rect x="3" y="6" width="8" height="7" fill={cupColor} />
      {/* Coffee surface */}
      <rect x="3" y="6" width="8" height="2" fill={liquidColor} />
      {/* Accent stripe */}
      <rect x="3" y="10" width="8" height="1" fill={accentColor} />
      {/* Saucer */}
      <rect x="1" y="14" width="12" height="2" fill="#3B2B22" />
      <rect x="2" y="14" width="10" height="1" fill="#E6D6BE" />
    </svg>
  );
}

/** 16-bit Pixel Art Spinning Vinyl Disc for Record Player Modal */
export function PixelVinylDiscSvg({
  labelColor,
  accentColor,
  isSpinning = true,
  className = 'h-24 w-24',
}: {
  labelColor: string;
  accentColor: string;
  isSpinning?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={`select-none ${isSpinning ? 'animate-[spin_9s_linear_infinite]' : ''} ${className}`}
      aria-hidden="true"
    >
      <circle
        cx="24"
        cy="24"
        r="22"
        fill="#241D1A"
        stroke="#3B2B22"
        strokeWidth="2.5"
      />
      <circle
        cx="24"
        cy="24"
        r="18"
        fill="none"
        stroke="#4A3B33"
        strokeWidth="1"
        strokeDasharray="6 4"
      />
      <circle
        cx="24"
        cy="24"
        r="14"
        fill="none"
        stroke="#4A3B33"
        strokeWidth="1"
        strokeDasharray="4 6"
      />
      <circle
        cx="24"
        cy="24"
        r="9"
        fill={labelColor}
        stroke="#3B2B22"
        strokeWidth="1.5"
      />
      <circle cx="24" cy="24" r="5" fill={accentColor} opacity="0.45" />
      <circle cx="24" cy="24" r="2.2" fill="#F5EFE2" stroke="#3B2B22" strokeWidth="1" />
    </svg>
  );
}

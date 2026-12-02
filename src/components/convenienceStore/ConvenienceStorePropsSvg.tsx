import { KonbiniDrinkItem, KonbiniFoodItem } from '../../data/convenienceStoreData';

/**
 * Handcrafted 16-bit Pixel Art inline SVG props for the 1996 Convenience Store scene
 * and object interaction modals. Strictly harmonized with the cream/milk-tea/warm-brown/
 * olive-green/warm-orange retro palette.
 */

/** Compact 16-bit Checkout Counter Prop (1996 beige POS register + warm nikuman steamer) */
export function CheckoutCounterPropSvg({
  className = 'w-full h-full',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 42 54"
      shapeRendering="crispEdges"
      className={`pixel-art select-none ${className}`}
      aria-hidden="true"
    >
      {/* Subtle Floor Shadow */}
      <rect x="2" y="50" width="38" height="3" fill="#2B201A" opacity="0.32" />

      {/* Counter Cabinet Base */}
      <rect x="2" y="25" width="38" height="26" fill="#3B2B22" />
      <rect x="3" y="26" width="36" height="24" fill="#E6D6BE" />
      {/* Top Wooden Counter Ledge */}
      <rect x="1" y="23" width="40" height="4" fill="#3B2B22" />
      <rect x="2" y="24" width="38" height="2" fill="#A87A54" />
      {/* Classic Konbini Olive & Orange Counter Stripes */}
      <rect x="3" y="30" width="36" height="3" fill="#556B4E" />
      <rect x="3" y="33" width="36" height="2" fill="#D97838" />
      {/* Front Magazine/Promo Pocket */}
      <rect x="7" y="38" width="28" height="9" fill="#D5C0A2" />
      <rect x="9" y="39" width="7" height="7" fill="#FBF7EE" />
      <rect x="10" y="40" width="5" height="2" fill="#D97838" />
      <rect x="18" y="39" width="7" height="7" fill="#FBF7EE" />
      <rect x="19" y="40" width="5" height="2" fill="#556B4E" />
      <rect x="27" y="40" width="6" height="6" fill="#F5EFE2" />

      {/* 1996 Beige POS Cash Register (Left Side of Counter) */}
      <rect x="4" y="10" width="17" height="14" fill="#3B2B22" />
      <rect x="5" y="11" width="15" height="12" fill="#F5EFE2" />
      <rect x="5" y="19" width="15" height="4" fill="#DDD0BC" />
      {/* Green Fluorescent Price Display */}
      <rect x="7" y="12" width="11" height="3" fill="#263324" />
      <rect x="9" y="13" width="7" height="1" fill="#8CD47E" />
      {/* Keypad Buttons */}
      <rect x="7" y="16" width="3" height="2" fill="#A8896C" />
      <rect x="11" y="16" width="3" height="2" fill="#A8896C" />
      <rect x="15" y="16" width="3" height="2" fill="#D97838" />
      {/* Coin Tray */}
      <rect x="17" y="22" width="6" height="2" fill="#556B4E" />

      {/* Warm Glowing Nikuman / Hot Snack Steamer Case (Right Side of Counter) */}
      <rect x="24" y="7" width="15" height="17" fill="#3B2B22" />
      <rect x="25" y="8" width="13" height="2" fill="#D97838" />
      {/* Glass Chamber */}
      <rect x="25" y="10" width="13" height="11" fill="#F7E3B5" />
      <rect x="26" y="11" width="11" height="9" fill="#FCECC7" />
      {/* Steamed Buns on Shelves */}
      <rect x="27" y="13" width="3" height="2" fill="#FBF7EE" />
      <rect x="32" y="13" width="3" height="2" fill="#FBF7EE" />
      <rect x="26" y="15" width="11" height="1" fill="#A8896C" />
      <rect x="27" y="17" width="3" height="2" fill="#FBF7EE" />
      <rect x="32" y="17" width="3" height="2" fill="#F2D0A9" />
      {/* Steamer Base */}
      <rect x="25" y="21" width="13" height="2" fill="#B55B24" />
    </svg>
  );
}

/** 16-bit Pixel Art Drink Icons for Drink Refrigerator Modal */
export function PixelKonbiniDrinkSvg({ drink }: { drink: KonbiniDrinkItem }) {
  if (drink.visualType === 'carton') {
    return (
      <svg
        width="30"
        height="38"
        viewBox="0 0 15 19"
        shapeRendering="crispEdges"
        className="pixel-art shrink-0"
        aria-hidden="true"
      >
        <rect x="3" y="2" width="9" height="16" fill="#3B2B22" />
        <rect x="4" y="1" width="7" height="2" fill="#3B2B22" />
        <rect x="5" y="2" width="5" height="2" fill={drink.accentColor} />
        <rect x="4" y="4" width="7" height="13" fill={drink.accentColor} />
        <rect x="4" y="7" width="7" height="7" fill={drink.primaryColor} />
        <rect x="6" y="9" width="3" height="3" fill={drink.labelColor} />
        <rect x="5" y="4" width="1" height="12" fill="#FBF7EE" opacity="0.45" />
      </svg>
    );
  }

  if (drink.visualType === 'ramune') {
    return (
      <svg
        width="30"
        height="38"
        viewBox="0 0 15 19"
        shapeRendering="crispEdges"
        className="pixel-art shrink-0"
        aria-hidden="true"
      >
        <rect x="5" y="1" width="5" height="6" fill="#3B2B22" />
        <rect x="6" y="2" width="3" height="4" fill="#556B4E" />
        <rect x="4" y="6" width="7" height="12" fill="#3B2B22" />
        <rect x="5" y="7" width="5" height="10" fill={drink.primaryColor} />
        {/* Glass marble */}
        <rect x="7" y="7" width="2" height="2" fill="#FBF7EE" />
        {/* Vintage paper band */}
        <rect x="5" y="10" width="5" height="4" fill={drink.accentColor} />
        <rect x="6" y="11" width="3" height="2" fill={drink.labelColor} />
      </svg>
    );
  }

  if (drink.visualType === 'can') {
    return (
      <svg
        width="30"
        height="38"
        viewBox="0 0 15 19"
        shapeRendering="crispEdges"
        className="pixel-art shrink-0"
        aria-hidden="true"
      >
        <rect x="3" y="2" width="9" height="16" fill="#3B2B22" />
        <rect x="4" y="3" width="7" height="2" fill="#E6D6BE" />
        <rect x="4" y="5" width="7" height="11" fill={drink.primaryColor} />
        <rect x="4" y="8" width="7" height="4" fill={drink.accentColor} />
        <rect x="6" y="9" width="3" height="2" fill={drink.labelColor} />
        <rect x="5" y="5" width="1" height="10" fill="#FBF7EE" opacity="0.45" />
      </svg>
    );
  }

  // PET bottle
  return (
    <svg
      width="30"
      height="38"
      viewBox="0 0 15 19"
      shapeRendering="crispEdges"
      className="pixel-art shrink-0"
      aria-hidden="true"
    >
      <rect x="5" y="1" width="5" height="3" fill="#3B2B22" />
      <rect x="6" y="2" width="3" height="1" fill={drink.accentColor} />
      <rect x="4" y="4" width="7" height="14" fill="#3B2B22" />
      <rect x="5" y="5" width="5" height="12" fill={drink.primaryColor} />
      <rect x="5" y="9" width="5" height="5" fill={drink.accentColor} />
      <rect x="6" y="10" width="3" height="3" fill={drink.labelColor} />
      <rect x="6" y="5" width="1" height="11" fill="#FBF7EE" opacity="0.4" />
    </svg>
  );
}

/** 16-bit Pixel Art Food Icons for Bento & Onigiri Food Shelf Modal */
export function PixelKonbiniFoodSvg({ food }: { food: KonbiniFoodItem }) {
  if (food.visualType === 'onigiri') {
    return (
      <svg
        width="34"
        height="34"
        viewBox="0 0 17 17"
        shapeRendering="crispEdges"
        className="pixel-art shrink-0"
        aria-hidden="true"
      >
        <rect x="7" y="2" width="3" height="2" fill="#3B2B22" />
        <rect x="5" y="4" width="7" height="3" fill="#3B2B22" />
        <rect x="3" y="7" width="11" height="3" fill="#3B2B22" />
        <rect x="2" y="10" width="13" height="5" fill="#3B2B22" />
        {/* White rice triangle */}
        <rect x="7" y="3" width="3" height="2" fill={food.primaryColor} />
        <rect x="5" y="5" width="7" height="3" fill={food.primaryColor} />
        <rect x="4" y="8" width="9" height="3" fill={food.primaryColor} />
        {/* Crisp nori seaweed wrap */}
        <rect x="3" y="10" width="11" height="4" fill="#2A3429" />
        <rect x="5" y="9" width="7" height="5" fill="#2A3429" />
        {/* Salmon filling sticker */}
        <rect x="7" y="6" width="3" height="2" fill={food.accentColor} />
      </svg>
    );
  }

  if (food.visualType === 'bento') {
    return (
      <svg
        width="34"
        height="34"
        viewBox="0 0 17 17"
        shapeRendering="crispEdges"
        className="pixel-art shrink-0"
        aria-hidden="true"
      >
        <rect x="1" y="3" width="15" height="11" fill="#3B2B22" />
        <rect x="2" y="4" width="13" height="9" fill="#593B28" />
        {/* White rice compartment + umeboshi */}
        <rect x="3" y="5" width="5" height="7" fill="#FBF7EE" />
        <rect x="5" y="8" width="1" height="1" fill="#D95338" />
        {/* Karaage & Tamago compartments */}
        <rect x="9" y="5" width="5" height="3" fill="#D97838" />
        <rect x="10" y="6" width="2" height="1" fill="#F2C28B" />
        <rect x="9" y="9" width="3" height="3" fill="#E8B84F" />
        <rect x="12" y="9" width="2" height="3" fill={food.accentColor} />
      </svg>
    );
  }

  if (food.visualType === 'sandwich') {
    return (
      <svg
        width="34"
        height="34"
        viewBox="0 0 17 17"
        shapeRendering="crispEdges"
        className="pixel-art shrink-0"
        aria-hidden="true"
      >
        <rect x="2" y="3" width="13" height="11" fill="#3B2B22" />
        <rect x="3" y="4" width="11" height="9" fill={food.primaryColor} />
        <rect x="4" y="6" width="9" height="5" fill={food.accentColor} />
        <rect x="5" y="7" width="3" height="1" fill="#FBF7EE" />
        <rect x="9" y="9" width="3" height="1" fill="#556B4E" />
        <rect x="3" y="4" width="11" height="2" fill="#FBF7EE" />
        <rect x="3" y="11" width="11" height="2" fill="#E6D6BE" />
      </svg>
    );
  }

  // Melonpan
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 17 17"
      shapeRendering="crispEdges"
      className="pixel-art shrink-0"
      aria-hidden="true"
    >
      <rect x="4" y="3" width="9" height="11" fill="#3B2B22" />
      <rect x="2" y="5" width="13" height="7" fill="#3B2B22" />
      <rect x="4" y="4" width="9" height="9" fill={food.primaryColor} />
      <rect x="3" y="6" width="11" height="5" fill={food.primaryColor} />
      {/* Criss-cross cookie crust lines */}
      <rect x="6" y="4" width="1" height="9" fill={food.accentColor} />
      <rect x="10" y="4" width="1" height="9" fill={food.accentColor} />
      <rect x="3" y="8" width="11" height="1" fill={food.accentColor} />
      <rect x="5" y="5" width="2" height="1" fill="#FBF7EE" opacity="0.65" />
    </svg>
  );
}

/** 16-bit Pixel Art Retro Japanese Orange-Red Postbox Icon for Mailbox Modal */
export function PixelPostboxSvg({
  className = 'h-24 w-20',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 42"
      shapeRendering="crispEdges"
      className={`pixel-art select-none shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Shadow */}
      <rect x="6" y="38" width="20" height="3" fill="#3B2B22" opacity="0.3" />
      {/* Pedestal Post */}
      <rect x="12" y="27" width="8" height="12" fill="#3B2B22" />
      <rect x="13" y="28" width="6" height="10" fill="#5E4B3E" />
      <rect x="14" y="28" width="2" height="10" fill="#7D6454" />
      <rect x="9" y="37" width="14" height="3" fill="#3B2B22" />
      {/* Main Orange-Red Mailbox Body */}
      <rect x="5" y="4" width="22" height="24" fill="#3B2B22" />
      <rect x="6" y="5" width="20" height="22" fill="#D96832" />
      <rect x="6" y="5" width="4" height="22" fill="#E88F4F" />
      <rect x="22" y="5" width="4" height="22" fill="#B54D22" />
      {/* Mail Slot */}
      <rect x="9" y="8" width="14" height="5" fill="#3B2B22" />
      <rect x="10" y="9" width="12" height="3" fill="#F5EFE2" />
      <rect x="11" y="10" width="10" height="1" fill="#6B4E3D" />
      {/* White Japanese Postal Mark (〒) */}
      <rect x="12" y="16" width="8" height="1" fill="#FBF7EE" />
      <rect x="12" y="18" width="8" height="1" fill="#FBF7EE" />
      <rect x="15" y="18" width="2" height="5" fill="#FBF7EE" />
    </svg>
  );
}

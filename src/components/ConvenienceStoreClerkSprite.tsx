import { NpcEmotion } from '../types/game';
import { NPC_EMOTION_LABELS } from './StationMasterSprite';

interface ConvenienceStoreClerkSpriteProps {
  emotion?: NpcEmotion;
  framing?: 'full' | 'portrait';
  className?: string;
}

const OUTLINE = '#3B2B22';
const SKIN_BASE = '#F2CCA8';
const SKIN_LIGHT = '#FCE0C5';
const SKIN_SHADOW = '#D3A27B';
const HAIR_DARK = '#3E2C22';
const HAIR_MID = '#5C4233';
const HAIR_LIGHT = '#7E5E4B';
const SHIRT_CREAM = '#F5EFE2';
const SHIRT_SHADOW = '#DDD0BC';
const VEST_BASE = '#556B4E';
const VEST_LIGHT = '#6B8562';
const VEST_SHADOW = '#3E5039';
const STRIPE_ORANGE = '#D97838';
const STRIPE_ORANGE_LIGHT = '#E88F4F';
const PANTS_BASE = '#5E4B3E';
const PANTS_LIGHT = '#786151';

export function ConvenienceStoreClerkSprite({
  emotion = 'Calm',
  framing = 'full',
  className = '',
}: ConvenienceStoreClerkSpriteProps) {
  const viewBox = framing === 'portrait' ? '12 4 40 42' : '0 0 64 96';

  return (
    <svg
      viewBox={viewBox}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`便利商店年輕店員 16-bit 像素立繪（${NPC_EMOTION_LABELS[emotion].zh}）`}
      className={`pixel-art select-none ${className}`}
    >
      {/* Ground Contact Shadow (Full Body) */}
      {framing === 'full' && (
        <g opacity="0.3">
          <rect x="20" y="86" width="24" height="3" fill={OUTLINE} />
          <rect x="23" y="85" width="18" height="1" fill={OUTLINE} />
          <rect x="23" y="89" width="18" height="1" fill={OUTLINE} />
        </g>
      )}

      {/* ==================== 1. LEGS, SNEAKERS & ARMS (FULL BODY) ==================== */}
      {framing === 'full' && (
        <g>
          {/* Casual 1996 Cream & Olive Sneakers */}
          <rect x="22" y="81" width="9" height="6" fill={OUTLINE} />
          <rect x="33" y="81" width="9" height="6" fill={OUTLINE} />
          <rect x="23" y="82" width="7" height="3" fill={SHIRT_CREAM} />
          <rect x="34" y="82" width="7" height="3" fill={SHIRT_CREAM} />
          <rect x="23" y="85" width="7" height="1" fill="#A8896C" />
          <rect x="34" y="85" width="7" height="1" fill="#A8896C" />
          <rect x="25" y="83" width="3" height="1" fill={VEST_BASE} />
          <rect x="36" y="83" width="3" height="1" fill={VEST_BASE} />

          {/* Casual Warm-Brown Trousers */}
          <rect x="23" y="65" width="18" height="17" fill={OUTLINE} />
          <rect x="24" y="66" width="7" height="15" fill={PANTS_BASE} />
          <rect x="33" y="66" width="7" height="15" fill={PANTS_BASE} />
          <rect x="31" y="69" width="2" height="12" fill={OUTLINE} />
          <rect x="25" y="67" width="2" height="13" fill={PANTS_LIGHT} />
          <rect x="34" y="67" width="2" height="13" fill={PANTS_LIGHT} />

          {/* Left Arm: Short-sleeve Cream Polo & Relaxed Hand */}
          <rect x="16" y="44" width="6" height="19" fill={OUTLINE} />
          <rect x="17" y="45" width="4" height="8" fill={SHIRT_CREAM} />
          <rect x="17" y="51" width="4" height="2" fill={SHIRT_SHADOW} />
          <rect x="17" y="53" width="4" height="7" fill={SKIN_BASE} />
          <rect x="17" y="60" width="4" height="4" fill={OUTLINE} />
          <rect x="18" y="61" width="2" height="2" fill={SKIN_BASE} />

          {/* Right Arm: Holding Small Inventory Clipboard */}
          <rect x="42" y="44" width="6" height="17" fill={OUTLINE} />
          <rect x="43" y="45" width="4" height="8" fill={SHIRT_CREAM} />
          <rect x="45" y="45" width="2" height="8" fill={SHIRT_SHADOW} />
          <rect x="43" y="53" width="4" height="6" fill={SKIN_BASE} />
          <rect x="43" y="58" width="4" height="4" fill={OUTLINE} />
          <rect x="44" y="59" width="2" height="2" fill={SKIN_BASE} />

          {/* Retro Wooden Stock Clipboard & Checklist Paper */}
          <rect x="45" y="51" width="9" height="12" fill={OUTLINE} />
          <rect x="46" y="52" width="7" height="10" fill="#8C5B38" />
          <rect x="47" y="53" width="5" height="8" fill="#FBF7EE" />
          <rect x="48" y="52" width="3" height="1" fill="#A8896C" />
          <rect x="48" y="55" width="3" height="1" fill={VEST_BASE} />
          <rect x="48" y="57" width="3" height="1" fill="#A8896C" />
          <rect x="48" y="59" width="2" height="1" fill={STRIPE_ORANGE} />
        </g>
      )}

      {/* ==================== 2. 1996 KONBINI UNIFORM VEST & POLO ==================== */}
      <g>
        {/* Cream Polo Collar & Torso Base */}
        <rect x="20" y="42" width="24" height="24" fill={OUTLINE} />
        <rect x="21" y="43" width="22" height="22" fill={VEST_BASE} />
        <rect x="21" y="43" width="4" height="21" fill={VEST_LIGHT} />
        <rect x="39" y="43" width="4" height="21" fill={VEST_SHADOW} />

        {/* Inner Cream Polo V-Neck & Collar */}
        <rect x="26" y="42" width="12" height="4" fill="#FBF7EE" />
        <rect x="28" y="45" width="8" height="4" fill={SHIRT_CREAM} />
        <rect x="30" y="48" width="4" height="2" fill={SHIRT_SHADOW} />
        {/* Tiny Polo Buttons */}
        <rect x="31" y="46" width="2" height="1" fill="#A8896C" />

        {/* Signature 1996 Konbini Horizontal Warm-Orange & Cream Stripes */}
        <rect x="21" y="53" width="22" height="2" fill={STRIPE_ORANGE} />
        <rect x="21" y="53" width="5" height="2" fill={STRIPE_ORANGE_LIGHT} />
        <rect x="21" y="55" width="22" height="1" fill={SHIRT_CREAM} />

        {/* Vest Center Seam */}
        <rect x="31" y="50" width="2" height="15" fill={VEST_SHADOW} />

        {/* Clerk Name Badge on Left Chest */}
        <rect x="34" y="48" width="6" height="4" fill={OUTLINE} />
        <rect x="35" y="49" width="4" height="2" fill="#FBF7EE" />
        <rect x="35" y="49" width="2" height="1" fill={STRIPE_ORANGE} />

        {/* Lower Utility Pockets */}
        <rect x="23" y="58" width="6" height="5" fill={VEST_SHADOW} />
        <rect x="24" y="59" width="4" height="3" fill={VEST_BASE} />
        <rect x="35" y="58" width="6" height="5" fill={VEST_SHADOW} />
        <rect x="36" y="59" width="4" height="3" fill={VEST_BASE} />
        {/* Pen tucked in pocket */}
        <rect x="39" y="57" width="1" height="3" fill={STRIPE_ORANGE} />
      </g>

      {/* ==================== 3. NECK, FACE & YOUTHFUL TOUSLED HAIR ==================== */}
      <g>
        {/* Neck */}
        <rect x="28" y="38" width="8" height="5" fill={OUTLINE} />
        <rect x="29" y="38" width="6" height="4" fill={SKIN_SHADOW} />
        <rect x="30" y="38" width="4" height="3" fill={SKIN_BASE} />

        {/* Back Hair & Ears */}
        <rect x="19" y="16" width="26" height="20" fill={OUTLINE} />
        <rect x="20" y="17" width="24" height="16" fill={HAIR_DARK} />
        <rect x="20" y="28" width="2" height="4" fill={SKIN_BASE} />
        <rect x="42" y="28" width="2" height="4" fill={SKIN_SHADOW} />

        {/* Youthful Bright Face Base */}
        <rect x="22" y="20" width="20" height="19" fill={OUTLINE} />
        <rect x="23" y="21" width="18" height="17" fill={SKIN_BASE} />
        <rect x="24" y="21" width="14" height="3" fill={SKIN_LIGHT} />
        <rect x="23" y="35" width="18" height="3" fill={SKIN_SHADOW} />
        <rect x="39" y="24" width="2" height="12" fill={SKIN_SHADOW} />
        {/* Subtle Nose */}
        <rect x="31" y="29" width="2" height="2" fill={SKIN_SHADOW} />

        {/* Tousled 1996 Youthful Short-Medium Hair with Messy Curtain Bangs */}
        <rect x="19" y="11" width="26" height="10" fill={OUTLINE} />
        <rect x="22" y="10" width="20" height="3" fill={OUTLINE} />
        <rect x="20" y="12" width="24" height="8" fill={HAIR_DARK} />
        <rect x="22" y="11" width="20" height="6" fill={HAIR_MID} />
        <rect x="25" y="12" width="12" height="2" fill={HAIR_LIGHT} />
        {/* Playful small hair tuft on top */}
        <rect x="28" y="9" width="4" height="2" fill={OUTLINE} />
        <rect x="29" y="10" width="2" height="1" fill={HAIR_MID} />
        {/* Layered Curtain Bangs */}
        <rect x="22" y="19" width="5" height="4" fill={HAIR_DARK} />
        <rect x="23" y="19" width="3" height="3" fill={HAIR_MID} />
        <rect x="29" y="19" width="4" height="3" fill={HAIR_DARK} />
        <rect x="30" y="19" width="2" height="2" fill={HAIR_MID} />
        <rect x="36" y="19" width="6" height="4" fill={HAIR_DARK} />
        <rect x="37" y="19" width="4" height="3" fill={HAIR_MID} />
      </g>

      {/* ==================== 4. EXPRESSIVE 5-EMOTION FACIAL FEATURES ==================== */}
      <g>
        {/* CALM: Bright, approachable everyday konbini smile */}
        {emotion === 'Calm' && (
          <>
            <rect x="25" y="24" width="4" height="1" fill={HAIR_DARK} />
            <rect x="35" y="24" width="4" height="1" fill={HAIR_DARK} />
            <rect x="26" y="26" width="3" height="3" fill={OUTLINE} />
            <rect x="35" y="26" width="3" height="3" fill={OUTLINE} />
            <rect x="26" y="26" width="1" height="1" fill="#FBF7EE" />
            <rect x="35" y="26" width="1" height="1" fill="#FBF7EE" />
            <rect x="29" y="33" width="6" height="1" fill={OUTLINE} />
            <rect x="35" y="32" width="1" height="1" fill={OUTLINE} />
          </>
        )}

        {/* HAPPY: Energetic squinting smile & warm rosy cheeks */}
        {emotion === 'Happy' && (
          <>
            <rect x="25" y="23" width="4" height="1" fill={HAIR_DARK} />
            <rect x="35" y="23" width="4" height="1" fill={HAIR_DARK} />
            <rect x="26" y="26" width="3" height="1" fill={OUTLINE} />
            <rect x="25" y="27" width="1" height="1" fill={OUTLINE} />
            <rect x="29" y="27" width="1" height="1" fill={OUTLINE} />
            <rect x="35" y="26" width="3" height="1" fill={OUTLINE} />
            <rect x="34" y="27" width="1" height="1" fill={OUTLINE} />
            <rect x="38" y="27" width="1" height="1" fill={OUTLINE} />
            <rect x="24" y="30" width="3" height="2" fill="#E39784" opacity="0.68" />
            <rect x="37" y="30" width="3" height="2" fill="#E39784" opacity="0.68" />
            <rect x="28" y="32" width="8" height="2" fill={OUTLINE} />
            <rect x="29" y="32" width="6" height="1" fill="#FBF7EE" />
            <rect x="29" y="34" width="6" height="1" fill={OUTLINE} />
          </>
        )}

        {/* CURIOUS: Lively raised brow & interested glance */}
        {emotion === 'Curious' && (
          <>
            <rect x="25" y="24" width="4" height="1" fill={HAIR_DARK} />
            <rect x="35" y="22" width="4" height="1" fill={HAIR_DARK} />
            <rect x="39" y="23" width="1" height="1" fill={HAIR_DARK} />
            <rect x="27" y="26" width="3" height="3" fill={OUTLINE} />
            <rect x="36" y="26" width="3" height="3" fill={OUTLINE} />
            <rect x="28" y="26" width="1" height="1" fill="#FBF7EE" />
            <rect x="37" y="26" width="1" height="1" fill="#FBF7EE" />
            <rect x="30" y="33" width="4" height="1" fill={OUTLINE} />
            <rect x="34" y="32" width="1" height="1" fill={OUTLINE} />
          </>
        )}

        {/* SURPRISED: Wide bright eyes & open mouth */}
        {emotion === 'Surprised' && (
          <>
            <rect x="25" y="22" width="4" height="1" fill={HAIR_DARK} />
            <rect x="35" y="22" width="4" height="1" fill={HAIR_DARK} />
            <rect x="25" y="25" width="4" height="4" fill="#FBF7EE" />
            <rect x="35" y="25" width="4" height="4" fill="#FBF7EE" />
            <rect x="26" y="26" width="3" height="3" fill={OUTLINE} />
            <rect x="36" y="26" width="3" height="3" fill={OUTLINE} />
            <rect x="26" y="26" width="1" height="1" fill="#FBF7EE" />
            <rect x="36" y="26" width="1" height="1" fill="#FBF7EE" />
            <rect x="30" y="32" width="4" height="3" fill={OUTLINE} />
            <rect x="31" y="33" width="2" height="1" fill="#9E4F3D" />
          </>
        )}

        {/* SAD / THOUGHTFUL: Slightly furrowed brows, reflective gaze */}
        {emotion === 'Sad' && (
          <>
            <rect x="25" y="25" width="2" height="1" fill={HAIR_DARK} />
            <rect x="27" y="24" width="2" height="1" fill={HAIR_DARK} />
            <rect x="35" y="24" width="2" height="1" fill={HAIR_DARK} />
            <rect x="37" y="25" width="2" height="1" fill={HAIR_DARK} />
            <rect x="26" y="27" width="3" height="2" fill={OUTLINE} />
            <rect x="35" y="27" width="3" height="2" fill={OUTLINE} />
            <rect x="26" y="27" width="1" height="1" fill="#B5C7D0" />
            <rect x="35" y="27" width="1" height="1" fill="#B5C7D0" />
            <rect x="30" y="33" width="4" height="1" fill={OUTLINE} />
            <rect x="29" y="34" width="1" height="1" fill={OUTLINE} />
            <rect x="34" y="34" width="1" height="1" fill={OUTLINE} />
          </>
        )}
      </g>
    </svg>
  );
}

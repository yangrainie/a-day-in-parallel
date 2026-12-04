import { NpcEmotion } from '../types/game';
import { NPC_EMOTION_LABELS } from './StationMasterSprite';

interface ConvenienceStoreClerkSpriteProps {
  emotion?: NpcEmotion;
  framing?: 'full' | 'portrait';
  className?: string;
}

const OUTLINE = '#3B2B22';
const SKIN_BASE = '#F4CFAF';
const SKIN_LIGHT = '#FCE2C8';
const SKIN_SHADOW = '#D5A47E';
const HAIR_DARK = '#3E2C22';
const HAIR_MID = '#5C4233';
const HAIR_LIGHT = '#805F4B';
const SHIRT_CREAM = '#F5EFE2';
const SHIRT_SHADOW = '#DDD0BC';
const VEST_BASE = '#556B4E';
const VEST_LIGHT = '#6B8562';
const VEST_SHADOW = '#3E5039';
const STRIPE_ORANGE = '#D97838';
const STRIPE_ORANGE_LIGHT = '#E88F4F';
const SKIRT_BASE = '#5E4B3E';
const SKIRT_SHADOW = '#49392F';
const SKIRT_LIGHT = '#786151';
const BLUSH = '#E69B88';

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
      aria-label={`便利商店年輕店員（女性）16-bit 像素立繪（${NPC_EMOTION_LABELS[emotion].zh}）`}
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

      {/* ==================== 0. BACK HAIR & SIDE PONYTAIL LAYER ==================== */}
      <g>
        {/* Lively side ponytail cascading on viewer's left (clearly visible in portrait & full) */}
        <rect x="13" y="21" width="9" height="18" fill={OUTLINE} />
        <rect x="12" y="27" width="8" height="16" fill={OUTLINE} />
        <rect x="14" y="22" width="7" height="16" fill={HAIR_DARK} />
        <rect x="13" y="28" width="6" height="14" fill={HAIR_MID} />
        <rect x="14" y="30" width="2" height="9" fill={HAIR_LIGHT} />
        <rect x="13" y="40" width="5" height="2" fill={HAIR_DARK} />
        {/* Warm orange retro scrunchie / hair tie */}
        <rect x="18" y="22" width="4" height="4" fill={OUTLINE} />
        <rect x="19" y="23" width="2" height="2" fill={STRIPE_ORANGE} />
        <rect x="19" y="23" width="1" height="1" fill={STRIPE_ORANGE_LIGHT} />

        {/* Back hair base behind head */}
        <rect x="19" y="16" width="26" height="22" fill={OUTLINE} />
        <rect x="20" y="17" width="24" height="20" fill={HAIR_DARK} />
        <rect x="21" y="19" width="22" height="16" fill={HAIR_MID} />
      </g>

      {/* ==================== 1. SKIRT, LEGS, SNEAKERS & ARMS (FULL BODY) ==================== */}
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

          {/* Legs & Cream Ankle Socks */}
          <rect x="24" y="72" width="6" height="10" fill={OUTLINE} />
          <rect x="34" y="72" width="6" height="10" fill={OUTLINE} />
          <rect x="25" y="73" width="4" height="4" fill={SKIN_BASE} />
          <rect x="35" y="73" width="4" height="4" fill={SKIN_BASE} />
          <rect x="25" y="73" width="1" height="4" fill={SKIN_SHADOW} />
          <rect x="35" y="73" width="1" height="4" fill={SKIN_SHADOW} />
          <rect x="25" y="77" width="4" height="4" fill={SHIRT_CREAM} />
          <rect x="35" y="77" width="4" height="4" fill={SHIRT_CREAM} />
          <rect x="25" y="77" width="4" height="1" fill="#A8896C" />
          <rect x="35" y="77" width="4" height="1" fill="#A8896C" />

          {/* Practical Warm-Brown A-Line Skirt */}
          <rect x="20" y="63" width="24" height="12" fill={OUTLINE} />
          <rect x="21" y="64" width="22" height="10" fill={SKIRT_BASE} />
          <rect x="25" y="64" width="2" height="10" fill={SKIRT_SHADOW} />
          <rect x="31" y="64" width="2" height="10" fill={SKIRT_SHADOW} />
          <rect x="37" y="64" width="2" height="10" fill={SKIRT_SHADOW} />
          <rect x="22" y="65" width="2" height="8" fill={SKIRT_LIGHT} />
          <rect x="34" y="65" width="2" height="8" fill={SKIRT_LIGHT} />

          {/* Left Arm: Short-sleeve Cream Blouse & Relaxed Hand */}
          <rect x="17" y="44" width="5" height="18" fill={OUTLINE} />
          <rect x="18" y="45" width="3" height="8" fill={SHIRT_CREAM} />
          <rect x="18" y="51" width="3" height="2" fill={SHIRT_SHADOW} />
          <rect x="18" y="53" width="3" height="6" fill={SKIN_BASE} />
          <rect x="18" y="59" width="3" height="4" fill={OUTLINE} />
          <rect x="19" y="60" width="1" height="2" fill={SKIN_BASE} />

          {/* Right Arm: Holding Small Inventory Clipboard */}
          <rect x="42" y="44" width="5" height="17" fill={OUTLINE} />
          <rect x="43" y="45" width="3" height="8" fill={SHIRT_CREAM} />
          <rect x="44" y="45" width="2" height="8" fill={SHIRT_SHADOW} />
          <rect x="43" y="53" width="3" height="6" fill={SKIN_BASE} />
          <rect x="43" y="58" width="3" height="4" fill={OUTLINE} />
          <rect x="44" y="59" width="1" height="2" fill={SKIN_BASE} />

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

      {/* ==================== 2. 1996 KONBINI UNIFORM VEST & BLOUSE ==================== */}
      <g>
        {/* Uniform Vest Torso */}
        <rect x="21" y="42" width="22" height="23" fill={OUTLINE} />
        <rect x="22" y="43" width="20" height="21" fill={VEST_BASE} />
        <rect x="22" y="43" width="4" height="20" fill={VEST_LIGHT} />
        <rect x="38" y="43" width="4" height="20" fill={VEST_SHADOW} />

        {/* Inner Cream Collared Blouse V-Neck */}
        <rect x="26" y="42" width="12" height="4" fill="#FBF7EE" />
        <rect x="28" y="45" width="8" height="4" fill={SHIRT_CREAM} />
        <rect x="30" y="48" width="4" height="2" fill={SHIRT_SHADOW} />
        <rect x="31" y="46" width="2" height="1" fill="#A8896C" />

        {/* Signature 1996 Konbini Horizontal Warm-Orange & Cream Stripes */}
        <rect x="22" y="53" width="20" height="2" fill={STRIPE_ORANGE} />
        <rect x="22" y="53" width="5" height="2" fill={STRIPE_ORANGE_LIGHT} />
        <rect x="22" y="55" width="20" height="1" fill={SHIRT_CREAM} />

        {/* Vest Center Seam */}
        <rect x="31" y="50" width="2" height="14" fill={VEST_SHADOW} />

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

      {/* ==================== 3. NECK, FACE & YOUTHFUL FEMININE HAIR ==================== */}
      <g>
        {/* Neck */}
        <rect x="29" y="38" width="6" height="5" fill={OUTLINE} />
        <rect x="30" y="38" width="4" height="4" fill={SKIN_SHADOW} />
        <rect x="30" y="38" width="4" height="2" fill={SKIN_BASE} />

        {/* Ears */}
        <rect x="21" y="28" width="2" height="4" fill={SKIN_BASE} />
        <rect x="41" y="28" width="2" height="4" fill={SKIN_SHADOW} />

        {/* Youthful Bright Face Base (Soft Feminine Chin) */}
        <rect x="22" y="20" width="20" height="17" fill={OUTLINE} />
        <rect x="24" y="37" width="16" height="2" fill={OUTLINE} />
        <rect x="23" y="21" width="18" height="15" fill={SKIN_BASE} />
        <rect x="25" y="36" width="14" height="2" fill={SKIN_BASE} />
        <rect x="25" y="21" width="13" height="3" fill={SKIN_LIGHT} />
        <rect x="26" y="36" width="12" height="2" fill={SKIN_SHADOW} />
        <rect x="39" y="24" width="2" height="11" fill={SKIN_SHADOW} />
        {/* Subtle Nose */}
        <rect x="31" y="29" width="2" height="1" fill={SKIN_SHADOW} />

        {/* Crown & Soft Layered 1996 Bangs */}
        <rect x="19" y="11" width="26" height="10" fill={OUTLINE} />
        <rect x="22" y="10" width="20" height="3" fill={OUTLINE} />
        <rect x="20" y="12" width="24" height="8" fill={HAIR_DARK} />
        <rect x="22" y="11" width="20" height="6" fill={HAIR_MID} />
        <rect x="25" y="12" width="12" height="2" fill={HAIR_LIGHT} />
        {/* Wispy Layered Bangs */}
        <rect x="22" y="19" width="6" height="4" fill={HAIR_DARK} />
        <rect x="23" y="19" width="4" height="3" fill={HAIR_MID} />
        <rect x="29" y="19" width="5" height="3" fill={HAIR_DARK} />
        <rect x="30" y="19" width="3" height="2" fill={HAIR_MID} />
        <rect x="35" y="19" width="7" height="4" fill={HAIR_DARK} />
        <rect x="36" y="19" width="5" height="3" fill={HAIR_MID} />
        {/* Soft Face-Framing Side Locks */}
        <rect x="20" y="21" width="3" height="16" fill={HAIR_DARK} />
        <rect x="21" y="21" width="2" height="14" fill={HAIR_MID} />
        <rect x="41" y="21" width="3" height="16" fill={HAIR_DARK} />
        <rect x="41" y="21" width="2" height="14" fill={HAIR_MID} />
        {/* Tiny 1996 Cream & Orange Hairpin Accent */}
        <rect x="37" y="18" width="4" height="2" fill={OUTLINE} />
        <rect x="38" y="18" width="2" height="1" fill="#FBF7EE" />
        <rect x="40" y="18" width="1" height="1" fill={STRIPE_ORANGE} />
      </g>

      {/* ==================== 4. EXPRESSIVE 5-EMOTION FEMININE FACIAL FEATURES ==================== */}
      <g>
        {/* CALM: Bright, approachable everyday konbini smile */}
        {emotion === 'Calm' && (
          <>
            <rect x="26" y="24" width="3" height="1" fill={HAIR_DARK} />
            <rect x="35" y="24" width="3" height="1" fill={HAIR_DARK} />
            <rect x="26" y="26" width="3" height="3" fill={OUTLINE} />
            <rect x="35" y="26" width="3" height="3" fill={OUTLINE} />
            {/* Subtle outer eyelash pixels */}
            <rect x="25" y="26" width="1" height="1" fill={OUTLINE} />
            <rect x="38" y="26" width="1" height="1" fill={OUTLINE} />
            <rect x="26" y="26" width="1" height="1" fill="#FBF7EE" />
            <rect x="35" y="26" width="1" height="1" fill="#FBF7EE" />
            <rect x="24" y="30" width="3" height="1" fill={BLUSH} opacity="0.6" />
            <rect x="37" y="30" width="3" height="1" fill={BLUSH} opacity="0.6" />
            <rect x="29" y="33" width="6" height="1" fill="#B56656" />
            <rect x="35" y="32" width="1" height="1" fill="#B56656" />
          </>
        )}

        {/* HAPPY: Energetic squinting smile & warm rosy cheeks */}
        {emotion === 'Happy' && (
          <>
            <rect x="26" y="23" width="3" height="1" fill={HAIR_DARK} />
            <rect x="35" y="23" width="3" height="1" fill={HAIR_DARK} />
            <rect x="26" y="26" width="3" height="1" fill={OUTLINE} />
            <rect x="25" y="27" width="1" height="1" fill={OUTLINE} />
            <rect x="29" y="27" width="1" height="1" fill={OUTLINE} />
            <rect x="35" y="26" width="3" height="1" fill={OUTLINE} />
            <rect x="34" y="27" width="1" height="1" fill={OUTLINE} />
            <rect x="38" y="27" width="1" height="1" fill={OUTLINE} />
            <rect x="24" y="30" width="3" height="2" fill={BLUSH} opacity="0.75" />
            <rect x="37" y="30" width="3" height="2" fill={BLUSH} opacity="0.75" />
            <rect x="28" y="32" width="8" height="2" fill="#B56656" />
            <rect x="29" y="32" width="6" height="1" fill="#FBF7EE" />
            <rect x="29" y="34" width="6" height="1" fill="#B56656" />
          </>
        )}

        {/* CURIOUS: Lively raised brow & interested glance */}
        {emotion === 'Curious' && (
          <>
            <rect x="26" y="24" width="3" height="1" fill={HAIR_DARK} />
            <rect x="35" y="22" width="3" height="1" fill={HAIR_DARK} />
            <rect x="38" y="23" width="1" height="1" fill={HAIR_DARK} />
            <rect x="27" y="26" width="3" height="3" fill={OUTLINE} />
            <rect x="36" y="26" width="3" height="3" fill={OUTLINE} />
            <rect x="25" y="26" width="1" height="1" fill={OUTLINE} />
            <rect x="39" y="26" width="1" height="1" fill={OUTLINE} />
            <rect x="28" y="26" width="1" height="1" fill="#FBF7EE" />
            <rect x="37" y="26" width="1" height="1" fill="#FBF7EE" />
            <rect x="24" y="30" width="3" height="1" fill={BLUSH} opacity="0.58" />
            <rect x="37" y="30" width="3" height="1" fill={BLUSH} opacity="0.58" />
            <rect x="30" y="33" width="4" height="1" fill="#B56656" />
            <rect x="34" y="32" width="1" height="1" fill="#B56656" />
          </>
        )}

        {/* SURPRISED: Wide bright eyes & open mouth */}
        {emotion === 'Surprised' && (
          <>
            <rect x="26" y="22" width="3" height="1" fill={HAIR_DARK} />
            <rect x="35" y="22" width="3" height="1" fill={HAIR_DARK} />
            <rect x="25" y="25" width="4" height="4" fill="#FBF7EE" />
            <rect x="35" y="25" width="4" height="4" fill="#FBF7EE" />
            <rect x="26" y="26" width="3" height="3" fill={OUTLINE} />
            <rect x="36" y="26" width="3" height="3" fill={OUTLINE} />
            <rect x="25" y="26" width="1" height="1" fill={OUTLINE} />
            <rect x="39" y="26" width="1" height="1" fill={OUTLINE} />
            <rect x="26" y="26" width="1" height="1" fill="#FBF7EE" />
            <rect x="36" y="26" width="1" height="1" fill="#FBF7EE" />
            <rect x="24" y="30" width="3" height="1" fill={BLUSH} opacity="0.6" />
            <rect x="37" y="30" width="3" height="1" fill={BLUSH} opacity="0.6" />
            <rect x="30" y="32" width="4" height="3" fill={OUTLINE} />
            <rect x="31" y="33" width="2" height="1" fill="#B56656" />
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
            <rect x="25" y="27" width="1" height="1" fill={OUTLINE} />
            <rect x="38" y="27" width="1" height="1" fill={OUTLINE} />
            <rect x="26" y="27" width="1" height="1" fill="#B5C7D0" />
            <rect x="35" y="27" width="1" height="1" fill="#B5C7D0" />
            <rect x="30" y="33" width="4" height="1" fill="#B56656" />
            <rect x="29" y="34" width="1" height="1" fill="#B56656" />
            <rect x="34" y="34" width="1" height="1" fill="#B56656" />
          </>
        )}
      </g>
    </svg>
  );
}

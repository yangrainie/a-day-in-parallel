import { NpcEmotion } from '../types/game';
import { NPC_EMOTION_LABELS } from './StationMasterSprite';

interface CafeOwnerSpriteProps {
  emotion?: NpcEmotion;
  framing?: 'full' | 'portrait';
  className?: string;
}

const OUTLINE = '#3B2B22';
const SKIN_BASE = '#F0C9A8';
const SKIN_LIGHT = '#FAE0C6';
const SKIN_SHADOW = '#D1A07B';
const HAIR_DARK = '#4C3629';
const HAIR_MID = '#6B4E3D';
const HAIR_LIGHT = '#8D6A54';
const SHIRT_CREAM = '#F5EFE2';
const SHIRT_SHADOW = '#DDD0BC';
const APRON_BASE = '#556B4E';
const APRON_LIGHT = '#6B8562';
const APRON_SHADOW = '#3F513A';
const ACCENT_ORANGE = '#D97838';
const ACCENT_ORANGE_DARK = '#B55B24';
const SKIRT_BASE = '#5E4436';
const SKIRT_SHADOW = '#493328';
const SKIRT_LIGHT = '#755746';
const BLUSH = '#E29886';

export function CafeOwnerSprite({
  emotion = 'Calm',
  framing = 'full',
  className = '',
}: CafeOwnerSpriteProps) {
  const viewBox = framing === 'portrait' ? '12 4 40 42' : '0 0 64 96';

  return (
    <svg
      viewBox={viewBox}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`咖啡廳老闆（女性）16-bit 像素立繪（${NPC_EMOTION_LABELS[emotion].zh}）`}
      className={`pixel-art select-none ${className}`}
    >
      {/* Ground Contact Shadow (Full Body) */}
      {framing === 'full' && (
        <g opacity="0.3">
          <rect x="19" y="86" width="26" height="3" fill={OUTLINE} />
          <rect x="22" y="85" width="20" height="1" fill={OUTLINE} />
          <rect x="22" y="89" width="20" height="1" fill={OUTLINE} />
        </g>
      )}

      {/* ==================== 0. LONG WAVY BACK HAIR LAYER ==================== */}
      <g>
        {/* Soft shoulder-length wavy back hair */}
        <rect x="17" y="17" width="30" height="27" fill={OUTLINE} />
        <rect x="18" y="18" width="28" height="25" fill={HAIR_DARK} />
        <rect x="19" y="20" width="26" height="21" fill={HAIR_MID} />
        {/* Gentle outward wave contour near shoulders */}
        <rect x="16" y="31" width="32" height="14" fill={OUTLINE} />
        <rect x="17" y="32" width="30" height="12" fill={HAIR_DARK} />
        <rect x="18" y="33" width="28" height="9" fill={HAIR_MID} />
        <rect x="19" y="34" width="3" height="6" fill={HAIR_LIGHT} />
        <rect x="42" y="34" width="3" height="6" fill={HAIR_LIGHT} />
        {/* Soft wave tips resting on blouse shoulders */}
        <rect x="18" y="44" width="7" height="3" fill={OUTLINE} />
        <rect x="39" y="44" width="7" height="3" fill={OUTLINE} />
        <rect x="19" y="44" width="5" height="2" fill={HAIR_DARK} />
        <rect x="40" y="44" width="5" height="2" fill={HAIR_DARK} />
      </g>

      {/* ==================== 1. SKIRT, SOCKS, SHOES & COFFEE CUP (FULL) ==================== */}
      {framing === 'full' && (
        <g>
          {/* Warm Brown Leather Loafers */}
          <rect x="22" y="81" width="9" height="6" fill={OUTLINE} />
          <rect x="33" y="81" width="9" height="6" fill={OUTLINE} />
          <rect x="23" y="82" width="7" height="4" fill="#6B442E" />
          <rect x="34" y="82" width="7" height="4" fill="#6B442E" />
          <rect x="24" y="82" width="3" height="1" fill="#9A6B4F" />
          <rect x="35" y="82" width="3" height="1" fill="#9A6B4F" />

          {/* Ankles & Cream Socks below Midi Skirt */}
          <rect x="24" y="76" width="6" height="6" fill={OUTLINE} />
          <rect x="34" y="76" width="6" height="6" fill={OUTLINE} />
          <rect x="25" y="77" width="4" height="4" fill={SHIRT_CREAM} />
          <rect x="35" y="77" width="4" height="4" fill={SHIRT_CREAM} />
          <rect x="25" y="77" width="1" height="4" fill={SHIRT_SHADOW} />
          <rect x="35" y="77" width="1" height="4" fill={SHIRT_SHADOW} />

          {/* Warm Espresso Pleated Midi Skirt under Apron */}
          <rect x="20" y="64" width="24" height="14" fill={OUTLINE} />
          <rect x="21" y="65" width="22" height="12" fill={SKIRT_BASE} />
          <rect x="24" y="65" width="2" height="12" fill={SKIRT_SHADOW} />
          <rect x="30" y="65" width="2" height="12" fill={SKIRT_SHADOW} />
          <rect x="37" y="65" width="2" height="12" fill={SKIRT_SHADOW} />
          <rect x="22" y="66" width="2" height="10" fill={SKIRT_LIGHT} />
          <rect x="33" y="66" width="2" height="10" fill={SKIRT_LIGHT} />

          {/* Lower Olive Barista Apron Skirt */}
          <rect x="21" y="59" width="22" height="14" fill={OUTLINE} />
          <rect x="22" y="60" width="20" height="12" fill={APRON_BASE} />
          <rect x="22" y="60" width="5" height="11" fill={APRON_LIGHT} />
          <rect x="37" y="60" width="5" height="11" fill={APRON_SHADOW} />
          {/* Front Apron Pocket with Order Pad Corner */}
          <rect x="26" y="63" width="12" height="6" fill={APRON_SHADOW} />
          <rect x="27" y="64" width="10" height="4" fill={APRON_BASE} />
          <rect x="33" y="62" width="3" height="2" fill={SHIRT_CREAM} />
          <rect x="35" y="61" width="1" height="3" fill={ACCENT_ORANGE} />

          {/* Left Arm: Soft Rolled Cream Blouse Sleeve */}
          <rect x="17" y="45" width="6" height="17" fill={OUTLINE} />
          <rect x="18" y="46" width="4" height="9" fill={SHIRT_CREAM} />
          <rect x="18" y="53" width="4" height="2" fill={SHIRT_SHADOW} />
          {/* Forearm & Hand */}
          <rect x="18" y="55" width="4" height="6" fill={SKIN_BASE} />
          <rect x="18" y="60" width="4" height="4" fill={OUTLINE} />
          <rect x="19" y="61" width="2" height="2" fill={SKIN_BASE} />

          {/* Right Arm: Holding Warm Siphon Coffee Cup & Saucer */}
          <rect x="41" y="45" width="6" height="16" fill={OUTLINE} />
          <rect x="42" y="46" width="4" height="9" fill={SHIRT_CREAM} />
          <rect x="44" y="46" width="2" height="9" fill={SHIRT_SHADOW} />
          <rect x="42" y="55" width="4" height="5" fill={SKIN_BASE} />
          <rect x="42" y="59" width="4" height="4" fill={OUTLINE} />
          <rect x="43" y="60" width="2" height="2" fill={SKIN_BASE} />

          {/* Ceramic Coffee Cup + Saucer + Gentle Pixel Steam */}
          <rect x="44" y="59" width="10" height="2" fill={OUTLINE} />
          <rect x="45" y="59" width="8" height="1" fill="#E6D6BE" />
          <rect x="46" y="53" width="7" height="6" fill={OUTLINE} />
          <rect x="47" y="54" width="5" height="4" fill="#FBF7EE" />
          <rect x="47" y="54" width="5" height="1" fill="#6B442E" />
          <rect x="52" y="55" width="2" height="3" fill={OUTLINE} />
          <rect x="52" y="56" width="1" height="1" fill="#FBF7EE" />
          {/* Tiny warm steam wisps */}
          <rect x="48" y="50" width="1" height="2" fill="#FBF7EE" opacity="0.7" />
          <rect x="50" y="49" width="1" height="2" fill="#FBF7EE" opacity="0.6" />
        </g>
      )}

      {/* ==================== 2. TORSO, BLOUSE & BARISTA APRON (VISIBLE IN BOTH) ==================== */}
      <g>
        {/* Cream Blouse Torso (Refined Feminine Silhouette) */}
        <rect x="21" y="42" width="22" height="20" fill={OUTLINE} />
        <rect x="22" y="43" width="20" height="18" fill={SHIRT_CREAM} />
        <rect x="22" y="43" width="4" height="17" fill="#FBF7EE" />
        <rect x="38" y="43" width="4" height="17" fill={SHIRT_SHADOW} />

        {/* Soft Rounded Blouse Collar & Warm Orange Ribbon Tie */}
        <rect x="27" y="42" width="10" height="3" fill="#FBF7EE" />
        <rect x="28" y="44" width="8" height="2" fill={SHIRT_SHADOW} />
        <rect x="29" y="44" width="6" height="3" fill={OUTLINE} />
        <rect x="30" y="45" width="4" height="1" fill={ACCENT_ORANGE} />
        <rect x="31" y="45" width="2" height="2" fill={ACCENT_ORANGE_DARK} />
        <rect x="30" y="47" width="1" height="2" fill={ACCENT_ORANGE} />
        <rect x="33" y="47" width="1" height="2" fill={ACCENT_ORANGE} />

        {/* Olive Green Apron Bib & Leather-Tone Straps */}
        <rect x="24" y="43" width="2" height="7" fill="#6B4E3D" />
        <rect x="38" y="43" width="2" height="7" fill="#6B4E3D" />
        <rect x="23" y="49" width="18" height="13" fill={OUTLINE} />
        <rect x="24" y="50" width="16" height="11" fill={APRON_BASE} />
        <rect x="24" y="50" width="4" height="10" fill={APRON_LIGHT} />
        <rect x="36" y="50" width="4" height="10" fill={APRON_SHADOW} />
        {/* Brass Apron Strap Pins */}
        <rect x="25" y="50" width="1" height="1" fill="#E2A64F" />
        <rect x="38" y="50" width="1" height="1" fill="#E2A64F" />
        {/* Waist Tie Band */}
        <rect x="21" y="58" width="22" height="3" fill={OUTLINE} />
        <rect x="22" y="59" width="20" height="1" fill={APRON_SHADOW} />
      </g>

      {/* ==================== 3. NECK, FACE & WARM CHESTNUT HAIR ==================== */}
      <g>
        {/* Neck */}
        <rect x="29" y="38" width="6" height="5" fill={OUTLINE} />
        <rect x="30" y="38" width="4" height="4" fill={SKIN_SHADOW} />
        <rect x="30" y="38" width="4" height="2" fill={SKIN_BASE} />

        {/* Ears with Tiny Warm Gold Stud Earrings */}
        <rect x="21" y="28" width="2" height="4" fill={SKIN_BASE} />
        <rect x="41" y="28" width="2" height="4" fill={SKIN_SHADOW} />
        <rect x="21" y="31" width="1" height="1" fill="#E2A64F" />
        <rect x="42" y="31" width="1" height="1" fill="#E2A64F" />

        {/* Face Base (Soft Feminine Chin Taper) */}
        <rect x="22" y="20" width="20" height="17" fill={OUTLINE} />
        <rect x="24" y="37" width="16" height="2" fill={OUTLINE} />
        <rect x="23" y="21" width="18" height="15" fill={SKIN_BASE} />
        <rect x="25" y="36" width="14" height="2" fill={SKIN_BASE} />
        {/* Warm Café Lamp Highlight & Gentle Chin Shading */}
        <rect x="25" y="21" width="13" height="3" fill={SKIN_LIGHT} />
        <rect x="26" y="36" width="12" height="2" fill={SKIN_SHADOW} />
        <rect x="39" y="23" width="2" height="12" fill={SKIN_SHADOW} />
        {/* Delicate Nose */}
        <rect x="31" y="29" width="2" height="1" fill={SKIN_SHADOW} />

        {/* Crown & Soft Side-Swept Feminine Bangs + Framing Side Locks */}
        <rect x="19" y="12" width="26" height="9" fill={OUTLINE} />
        <rect x="22" y="10" width="20" height="3" fill={OUTLINE} />
        <rect x="20" y="13" width="24" height="7" fill={HAIR_DARK} />
        <rect x="22" y="11" width="20" height="6" fill={HAIR_MID} />
        <rect x="25" y="13" width="12" height="2" fill={HAIR_LIGHT} />
        {/* Soft curved side-swept bangs */}
        <rect x="21" y="19" width="9" height="4" fill={HAIR_DARK} />
        <rect x="22" y="19" width="7" height="3" fill={HAIR_MID} />
        <rect x="33" y="19" width="10" height="4" fill={HAIR_DARK} />
        <rect x="34" y="19" width="8" height="3" fill={HAIR_MID} />
        <rect x="30" y="19" width="3" height="2" fill={HAIR_DARK} />
        {/* Soft cheek-framing side locks */}
        <rect x="20" y="22" width="3" height="14" fill={HAIR_DARK} />
        <rect x="21" y="22" width="2" height="12" fill={HAIR_MID} />
        <rect x="41" y="22" width="3" height="14" fill={HAIR_DARK} />
        <rect x="41" y="22" width="2" height="12" fill={HAIR_MID} />
        {/* Warm amber tortoiseshell hair clip */}
        <rect x="22" y="18" width="4" height="2" fill={OUTLINE} />
        <rect x="23" y="18" width="2" height="1" fill="#E2A64F" />
        <rect x="25" y="18" width="1" height="1" fill={ACCENT_ORANGE} />
      </g>

      {/* ==================== 4. ROUND RETRO GLASSES + 5 FEMININE EXPRESSIONS ==================== */}
      <g>
        {/* Subtle Warm Round Glasses Frame (Signature Kissaten Owner Detail) */}
        <g opacity="0.9">
          <rect x="24" y="26" width="6" height="4" fill={OUTLINE} />
          <rect x="34" y="26" width="6" height="4" fill={OUTLINE} />
          <rect x="30" y="27" width="4" height="1" fill={OUTLINE} />
          <rect x="25" y="27" width="4" height="2" fill={SKIN_LIGHT} />
          <rect x="35" y="27" width="4" height="2" fill={SKIN_LIGHT} />
        </g>

        {/* CALM: Gentle welcoming gaze, soft eyelashes, warm blush & smile */}
        {emotion === 'Calm' && (
          <>
            <rect x="25" y="24" width="4" height="1" fill={HAIR_DARK} />
            <rect x="35" y="24" width="4" height="1" fill={HAIR_DARK} />
            <rect x="26" y="27" width="2" height="2" fill={OUTLINE} />
            <rect x="36" y="27" width="2" height="2" fill={OUTLINE} />
            <rect x="25" y="27" width="1" height="1" fill={OUTLINE} />
            <rect x="38" y="27" width="1" height="1" fill={OUTLINE} />
            <rect x="26" y="27" width="1" height="1" fill="#FBF7EE" />
            <rect x="36" y="27" width="1" height="1" fill="#FBF7EE" />
            <rect x="24" y="31" width="3" height="1" fill={BLUSH} opacity="0.55" />
            <rect x="37" y="31" width="3" height="1" fill={BLUSH} opacity="0.55" />
            <rect x="29" y="33" width="6" height="1" fill="#B06253" />
            <rect x="35" y="32" width="1" height="1" fill="#B06253" />
          </>
        )}

        {/* HAPPY: Warm smiling eyes, rosy cheeks, cheerful smile */}
        {emotion === 'Happy' && (
          <>
            <rect x="25" y="23" width="4" height="1" fill={HAIR_DARK} />
            <rect x="35" y="23" width="4" height="1" fill={HAIR_DARK} />
            <rect x="26" y="27" width="3" height="1" fill={OUTLINE} />
            <rect x="25" y="28" width="1" height="1" fill={OUTLINE} />
            <rect x="35" y="27" width="3" height="1" fill={OUTLINE} />
            <rect x="38" y="28" width="1" height="1" fill={OUTLINE} />
            <rect x="24" y="31" width="3" height="2" fill={BLUSH} opacity="0.72" />
            <rect x="37" y="31" width="3" height="2" fill={BLUSH} opacity="0.72" />
            <rect x="28" y="32" width="1" height="1" fill="#B06253" />
            <rect x="35" y="32" width="1" height="1" fill="#B06253" />
            <rect x="29" y="33" width="6" height="2" fill="#B06253" />
            <rect x="30" y="33" width="4" height="1" fill="#FBF7EE" />
          </>
        )}

        {/* CURIOUS: Raised brow, attentive glance, slight warm smile */}
        {emotion === 'Curious' && (
          <>
            <rect x="25" y="24" width="4" height="1" fill={HAIR_DARK} />
            <rect x="35" y="23" width="3" height="1" fill={HAIR_DARK} />
            <rect x="38" y="24" width="1" height="1" fill={HAIR_DARK} />
            <rect x="27" y="27" width="2" height="2" fill={OUTLINE} />
            <rect x="37" y="27" width="2" height="2" fill={OUTLINE} />
            <rect x="25" y="27" width="1" height="1" fill={OUTLINE} />
            <rect x="38" y="27" width="1" height="1" fill={OUTLINE} />
            <rect x="28" y="27" width="1" height="1" fill="#FBF7EE" />
            <rect x="38" y="27" width="1" height="1" fill="#FBF7EE" />
            <rect x="24" y="31" width="3" height="1" fill={BLUSH} opacity="0.5" />
            <rect x="37" y="31" width="3" height="1" fill={BLUSH} opacity="0.5" />
            <rect x="30" y="33" width="4" height="1" fill="#B06253" />
            <rect x="34" y="32" width="1" height="1" fill="#B06253" />
          </>
        )}

        {/* SURPRISED: High brows, bright wide eyes, small surprised mouth */}
        {emotion === 'Surprised' && (
          <>
            <rect x="25" y="22" width="4" height="1" fill={HAIR_DARK} />
            <rect x="35" y="22" width="4" height="1" fill={HAIR_DARK} />
            <rect x="26" y="27" width="3" height="2" fill={OUTLINE} />
            <rect x="35" y="27" width="3" height="2" fill={OUTLINE} />
            <rect x="26" y="27" width="1" height="1" fill="#FBF7EE" />
            <rect x="35" y="27" width="1" height="1" fill="#FBF7EE" />
            <rect x="24" y="31" width="3" height="1" fill={BLUSH} opacity="0.55" />
            <rect x="37" y="31" width="3" height="1" fill={BLUSH} opacity="0.55" />
            <rect x="30" y="32" width="4" height="3" fill={OUTLINE} />
            <rect x="31" y="33" width="2" height="1" fill="#B06253" />
          </>
        )}

        {/* SAD / NOSTALGIC: Gently sloped brows, soft wistful gaze */}
        {emotion === 'Sad' && (
          <>
            <rect x="25" y="25" width="2" height="1" fill={HAIR_DARK} />
            <rect x="27" y="24" width="2" height="1" fill={HAIR_DARK} />
            <rect x="35" y="24" width="2" height="1" fill={HAIR_DARK} />
            <rect x="37" y="25" width="2" height="1" fill={HAIR_DARK} />
            <rect x="26" y="28" width="2" height="1" fill={OUTLINE} />
            <rect x="36" y="28" width="2" height="1" fill={OUTLINE} />
            <rect x="26" y="27" width="1" height="1" fill="#B5C7D0" />
            <rect x="36" y="27" width="1" height="1" fill="#B5C7D0" />
            <rect x="30" y="33" width="4" height="1" fill="#B06253" />
            <rect x="29" y="34" width="1" height="1" fill="#B06253" />
            <rect x="34" y="34" width="1" height="1" fill="#B06253" />
          </>
        )}
      </g>
    </svg>
  );
}

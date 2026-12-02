import { NpcEmotion } from '../types/game';
import { NPC_EMOTION_LABELS } from './StationMasterSprite';

interface ParkResidentSpriteProps {
  emotion?: NpcEmotion;
  framing?: 'full' | 'portrait';
  className?: string;
}

const OUTLINE = '#3B2B22';
const SKIN_BASE = '#EBC4A0';
const SKIN_LIGHT = '#F6D9BB';
const SKIN_SHADOW = '#C99872';
const HAIR_DARK = '#59504A';
const HAIR_MID = '#7B7169';
const HAIR_SILVER = '#C4BCB4';
const CARDIGAN_BASE = '#D5C0A2';
const CARDIGAN_LIGHT = '#E6D6BE';
const CARDIGAN_SHADOW = '#B29674';
const SHIRT_OLIVE = '#556B4E';
const SHIRT_OLIVE_LIGHT = '#6B8562';
const SCARF_ORANGE = '#D97838';
const PANTS_BASE = '#5E493C';
const PANTS_LIGHT = '#775E4E';

export function ParkResidentSprite({
  emotion = 'Calm',
  framing = 'full',
  className = '',
}: ParkResidentSpriteProps) {
  const viewBox = framing === 'portrait' ? '12 4 40 42' : '0 0 64 96';

  return (
    <svg
      viewBox={viewBox}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`午後散步的居民 16-bit 像素立繪（${NPC_EMOTION_LABELS[emotion].zh}）`}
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

      {/* ==================== 1. LEGS, SHOES, ARMS & WALKING STICK (FULL BODY) ==================== */}
      {framing === 'full' && (
        <g>
          {/* Comfortable Walking Leather Shoes */}
          <rect x="22" y="81" width="9" height="6" fill={OUTLINE} />
          <rect x="33" y="81" width="9" height="6" fill={OUTLINE} />
          <rect x="23" y="82" width="7" height="4" fill="#6B442E" />
          <rect x="34" y="82" width="7" height="4" fill="#6B442E" />
          <rect x="24" y="82" width="3" height="1" fill="#9A6B4F" />
          <rect x="35" y="82" width="3" height="1" fill="#9A6B4F" />

          {/* Warm Brown Relaxed Slacks */}
          <rect x="23" y="65" width="18" height="17" fill={OUTLINE} />
          <rect x="24" y="66" width="7" height="15" fill={PANTS_BASE} />
          <rect x="33" y="66" width="7" height="15" fill={PANTS_BASE} />
          <rect x="31" y="69" width="2" height="12" fill={OUTLINE} />
          <rect x="25" y="67" width="2" height="13" fill={PANTS_LIGHT} />
          <rect x="34" y="67" width="2" height="13" fill={PANTS_LIGHT} />

          {/* Left Arm: Gentle Cardigan Sleeve & Folded Handkerchief */}
          <rect x="16" y="44" width="6" height="20" fill={OUTLINE} />
          <rect x="17" y="45" width="4" height="15" fill={CARDIGAN_BASE} />
          <rect x="17" y="45" width="2" height="14" fill={CARDIGAN_LIGHT} />
          <rect x="17" y="60" width="4" height="4" fill={OUTLINE} />
          <rect x="18" y="61" width="2" height="2" fill={SKIN_BASE} />

          {/* Right Arm & Classic Wooden Strolling Stick */}
          <rect x="42" y="44" width="6" height="18" fill={OUTLINE} />
          <rect x="43" y="45" width="4" height="13" fill={CARDIGAN_BASE} />
          <rect x="45" y="45" width="2" height="13" fill={CARDIGAN_SHADOW} />
          <rect x="43" y="58" width="4" height="4" fill={OUTLINE} />
          <rect x="44" y="59" width="2" height="2" fill={SKIN_BASE} />

          {/* Polished Chestnut Walking Cane */}
          <rect x="45" y="57" width="5" height="2" fill={OUTLINE} />
          <rect x="46" y="58" width="3" height="1" fill="#8C5B38" />
          <rect x="47" y="59" width="3" height="28" fill={OUTLINE} />
          <rect x="48" y="59" width="1" height="26" fill="#9E6E4A" />
          <rect x="47" y="85" width="3" height="2" fill="#3B2B22" />
        </g>
      )}

      {/* ==================== 2. TORSO: MILK-TEA CARDIGAN & OLIVE COLLARED SHIRT ==================== */}
      <g>
        {/* Cardigan Outer Silhouette */}
        <rect x="20" y="42" width="24" height="24" fill={OUTLINE} />
        <rect x="21" y="43" width="22" height="22" fill={CARDIGAN_BASE} />
        <rect x="21" y="43" width="4" height="21" fill={CARDIGAN_LIGHT} />
        <rect x="39" y="43" width="4" height="21" fill={CARDIGAN_SHADOW} />

        {/* Inner Olive Collared Shirt V-Neck */}
        <rect x="26" y="42" width="12" height="5" fill={SHIRT_OLIVE} />
        <rect x="28" y="43" width="8" height="7" fill={SHIRT_OLIVE} />
        <rect x="29" y="43" width="2" height="6" fill={SHIRT_OLIVE_LIGHT} />
        {/* Soft Warm-Orange Pocket Trim / Neckerchief Hint */}
        <rect x="30" y="45" width="4" height="2" fill={SCARF_ORANGE} />

        {/* Cardigan Center Placket & Wood Buttons */}
        <rect x="31" y="50" width="2" height="15" fill={CARDIGAN_SHADOW} />
        <rect x="31" y="52" width="2" height="1" fill={OUTLINE} />
        <rect x="31" y="56" width="2" height="1" fill={OUTLINE} />
        <rect x="31" y="60" width="2" height="1" fill={OUTLINE} />

        {/* Cardigan Side Pockets */}
        <rect x="23" y="57" width="6" height="5" fill={CARDIGAN_SHADOW} />
        <rect x="24" y="58" width="4" height="3" fill={CARDIGAN_BASE} />
        <rect x="35" y="57" width="6" height="5" fill={CARDIGAN_SHADOW} />
        <rect x="36" y="58" width="4" height="3" fill={CARDIGAN_BASE} />
        {/* Tiny folded cream handkerchief peeking out */}
        <rect x="25" y="56" width="2" height="2" fill="#FBF7EE" />
      </g>

      {/* ==================== 3. NECK, FACE & NEAT SALT-AND-PEPPER HAIR ==================== */}
      <g>
        {/* Neck */}
        <rect x="28" y="38" width="8" height="5" fill={OUTLINE} />
        <rect x="29" y="38" width="6" height="4" fill={SKIN_SHADOW} />
        <rect x="30" y="38" width="4" height="3" fill={SKIN_BASE} />

        {/* Back Hair & Ears */}
        <rect x="19" y="17" width="26" height="18" fill={OUTLINE} />
        <rect x="20" y="18" width="24" height="14" fill={HAIR_DARK} />
        <rect x="20" y="28" width="2" height="4" fill={SKIN_BASE} />
        <rect x="42" y="28" width="2" height="4" fill={SKIN_SHADOW} />

        {/* Calm Mature Face Base */}
        <rect x="22" y="20" width="20" height="19" fill={OUTLINE} />
        <rect x="23" y="21" width="18" height="17" fill={SKIN_BASE} />
        <rect x="24" y="21" width="14" height="3" fill={SKIN_LIGHT} />
        <rect x="23" y="35" width="18" height="3" fill={SKIN_SHADOW} />
        <rect x="39" y="24" width="2" height="12" fill={SKIN_SHADOW} />
        {/* Gentle Nose */}
        <rect x="31" y="29" width="2" height="2" fill={SKIN_SHADOW} />

        {/* Neat Combed Salt-and-Pepper Hair */}
        <rect x="20" y="12" width="24" height="9" fill={OUTLINE} />
        <rect x="22" y="11" width="20" height="3" fill={OUTLINE} />
        <rect x="21" y="13" width="22" height="7" fill={HAIR_DARK} />
        <rect x="23" y="12" width="18" height="5" fill={HAIR_MID} />
        <rect x="25" y="13" width="10" height="2" fill={HAIR_SILVER} />
        {/* Silver Temples */}
        <rect x="21" y="20" width="2" height="5" fill={HAIR_SILVER} />
        <rect x="41" y="20" width="2" height="5" fill={HAIR_SILVER} />
        {/* Gentle combed bangs */}
        <rect x="23" y="19" width="6" height="2" fill={HAIR_MID} />
        <rect x="33" y="19" width="8" height="2" fill={HAIR_DARK} />
        <rect x="35" y="19" width="5" height="1" fill={HAIR_SILVER} />
      </g>

      {/* ==================== 4. EXPRESSIVE 5-EMOTION FACIAL FEATURES ==================== */}
      <g>
        {/* CALM: Soft, unhurried, serene expression */}
        {emotion === 'Calm' && (
          <>
            <rect x="25" y="24" width="5" height="1" fill={HAIR_DARK} />
            <rect x="34" y="24" width="5" height="1" fill={HAIR_DARK} />
            <rect x="26" y="27" width="3" height="2" fill={OUTLINE} />
            <rect x="35" y="27" width="3" height="2" fill={OUTLINE} />
            <rect x="26" y="27" width="1" height="1" fill="#FBF7EE" />
            <rect x="35" y="27" width="1" height="1" fill="#FBF7EE" />
            <rect x="29" y="34" width="6" height="1" fill={OUTLINE} />
            <rect x="35" y="33" width="1" height="1" fill={OUTLINE} />
          </>
        )}

        {/* HAPPY: Warm gentle squinting smile */}
        {emotion === 'Happy' && (
          <>
            <rect x="25" y="23" width="5" height="1" fill={HAIR_DARK} />
            <rect x="34" y="23" width="5" height="1" fill={HAIR_DARK} />
            <rect x="26" y="27" width="3" height="1" fill={OUTLINE} />
            <rect x="25" y="28" width="1" height="1" fill={OUTLINE} />
            <rect x="35" y="27" width="3" height="1" fill={OUTLINE} />
            <rect x="38" y="28" width="1" height="1" fill={OUTLINE} />
            <rect x="24" y="31" width="3" height="2" fill="#DE9A86" opacity="0.6" />
            <rect x="37" y="31" width="3" height="2" fill="#DE9A86" opacity="0.6" />
            <rect x="28" y="33" width="1" height="1" fill={OUTLINE} />
            <rect x="35" y="33" width="1" height="1" fill={OUTLINE} />
            <rect x="29" y="34" width="6" height="1" fill={OUTLINE} />
          </>
        )}

        {/* CURIOUS: Attentive tilted brow and gentle curiosity */}
        {emotion === 'Curious' && (
          <>
            <rect x="25" y="24" width="5" height="1" fill={HAIR_DARK} />
            <rect x="34" y="23" width="4" height="1" fill={HAIR_DARK} />
            <rect x="38" y="24" width="1" height="1" fill={HAIR_DARK} />
            <rect x="27" y="27" width="3" height="2" fill={OUTLINE} />
            <rect x="36" y="27" width="3" height="2" fill={OUTLINE} />
            <rect x="28" y="27" width="1" height="1" fill="#FBF7EE" />
            <rect x="37" y="27" width="1" height="1" fill="#FBF7EE" />
            <rect x="30" y="34" width="4" height="1" fill={OUTLINE} />
            <rect x="34" y="33" width="1" height="1" fill={OUTLINE} />
          </>
        )}

        {/* SURPRISED: Gently lifted brows, wide attentive eyes */}
        {emotion === 'Surprised' && (
          <>
            <rect x="25" y="22" width="5" height="1" fill={HAIR_DARK} />
            <rect x="34" y="22" width="5" height="1" fill={HAIR_DARK} />
            <rect x="26" y="26" width="3" height="3" fill={OUTLINE} />
            <rect x="35" y="26" width="3" height="3" fill={OUTLINE} />
            <rect x="26" y="26" width="1" height="1" fill="#FBF7EE" />
            <rect x="35" y="26" width="1" height="1" fill="#FBF7EE" />
            <rect x="30" y="33" width="4" height="2" fill={OUTLINE} />
            <rect x="31" y="33" width="2" height="1" fill="#8C4838" />
          </>
        )}

        {/* SAD / NOSTALGIC: Quietly wistful brows & soft gaze */}
        {emotion === 'Sad' && (
          <>
            <rect x="25" y="25" width="2" height="1" fill={HAIR_DARK} />
            <rect x="27" y="24" width="3" height="1" fill={HAIR_DARK} />
            <rect x="34" y="24" width="3" height="1" fill={HAIR_DARK} />
            <rect x="37" y="25" width="2" height="1" fill={HAIR_DARK} />
            <rect x="26" y="28" width="3" height="1" fill={OUTLINE} />
            <rect x="35" y="28" width="3" height="1" fill={OUTLINE} />
            <rect x="26" y="27" width="1" height="1" fill="#B5C7D0" />
            <rect x="35" y="27" width="1" height="1" fill="#B5C7D0" />
            <rect x="30" y="34" width="4" height="1" fill={OUTLINE} />
            <rect x="29" y="35" width="1" height="1" fill={OUTLINE} />
            <rect x="34" y="35" width="1" height="1" fill={OUTLINE} />
          </>
        )}
      </g>
    </svg>
  );
}

import { NpcEmotion } from '../types/game';
import { NPC_EMOTION_LABELS } from './StationMasterSprite';

interface CafeOwnerSpriteProps {
  emotion?: NpcEmotion;
  framing?: 'full' | 'portrait';
  className?: string;
}

const OUTLINE = '#3B2B22';
const SKIN_BASE = '#EFC7A4';
const SKIN_LIGHT = '#F8DBBE';
const SKIN_SHADOW = '#CE9C76';
const HAIR_DARK = '#4C3629';
const HAIR_MID = '#6B4E3D';
const HAIR_LIGHT = '#8A6752';
const SHIRT_CREAM = '#F5EFE2';
const SHIRT_SHADOW = '#DDD0BC';
const APRON_BASE = '#556B4E';
const APRON_LIGHT = '#6B8562';
const APRON_SHADOW = '#3F513A';
const ACCENT_ORANGE = '#D97838';
const ACCENT_ORANGE_DARK = '#B55B24';
const TROUSERS = '#5A4335';
const TROUSERS_LIGHT = '#725645';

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
      aria-label={`咖啡廳老闆 16-bit 像素立繪（${NPC_EMOTION_LABELS[emotion].zh}）`}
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

      {/* ==================== 1. BODY, TROUSERS & COFFEE CUP (FULL) ==================== */}
      {framing === 'full' && (
        <g>
          {/* Warm Brown Leather Loafers */}
          <rect x="22" y="81" width="9" height="6" fill={OUTLINE} />
          <rect x="33" y="81" width="9" height="6" fill={OUTLINE} />
          <rect x="23" y="82" width="7" height="4" fill="#6B442E" />
          <rect x="34" y="82" width="7" height="4" fill="#6B442E" />
          <rect x="24" y="82" width="3" height="1" fill="#9A6B4F" />
          <rect x="35" y="82" width="3" height="1" fill="#9A6B4F" />

          {/* Warm Brown Chinos under Apron */}
          <rect x="23" y="68" width="18" height="14" fill={OUTLINE} />
          <rect x="24" y="69" width="7" height="12" fill={TROUSERS} />
          <rect x="33" y="69" width="7" height="12" fill={TROUSERS} />
          <rect x="31" y="71" width="2" height="10" fill={OUTLINE} />
          <rect x="25" y="70" width="2" height="10" fill={TROUSERS_LIGHT} />
          <rect x="34" y="70" width="2" height="10" fill={TROUSERS_LIGHT} />

          {/* Lower Olive Barista Apron Skirt */}
          <rect x="21" y="60" width="22" height="15" fill={OUTLINE} />
          <rect x="22" y="61" width="20" height="13" fill={APRON_BASE} />
          <rect x="22" y="61" width="5" height="12" fill={APRON_LIGHT} />
          <rect x="37" y="61" width="5" height="12" fill={APRON_SHADOW} />
          {/* Front Apron Pocket with Order Pad Corner */}
          <rect x="26" y="64" width="12" height="6" fill={APRON_SHADOW} />
          <rect x="27" y="65" width="10" height="4" fill={APRON_BASE} />
          <rect x="33" y="63" width="3" height="2" fill={SHIRT_CREAM} />
          <rect x="35" y="62" width="1" height="3" fill={ACCENT_ORANGE} />

          {/* Left Arm: Rolled Cream Shirt Sleeve */}
          <rect x="16" y="45" width="7" height="18" fill={OUTLINE} />
          <rect x="17" y="46" width="5" height="10" fill={SHIRT_CREAM} />
          <rect x="17" y="54" width="5" height="2" fill={SHIRT_SHADOW} />
          {/* Forearm & Hand */}
          <rect x="17" y="56" width="5" height="6" fill={SKIN_BASE} />
          <rect x="17" y="61" width="5" height="5" fill={OUTLINE} />
          <rect x="18" y="62" width="3" height="3" fill={SKIN_BASE} />

          {/* Right Arm: Holding Warm Siphon Coffee Cup & Saucer */}
          <rect x="41" y="45" width="7" height="17" fill={OUTLINE} />
          <rect x="42" y="46" width="5" height="10" fill={SHIRT_CREAM} />
          <rect x="45" y="46" width="2" height="10" fill={SHIRT_SHADOW} />
          <rect x="42" y="56" width="5" height="5" fill={SKIN_BASE} />
          <rect x="42" y="60" width="5" height="4" fill={OUTLINE} />
          <rect x="43" y="61" width="3" height="2" fill={SKIN_BASE} />

          {/* Ceramic Coffee Cup + Saucer + Gentle Pixel Steam */}
          <rect x="44" y="60" width="10" height="2" fill={OUTLINE} />
          <rect x="45" y="60" width="8" height="1" fill="#E6D6BE" />
          <rect x="46" y="54" width="7" height="6" fill={OUTLINE} />
          <rect x="47" y="55" width="5" height="4" fill="#FBF7EE" />
          <rect x="47" y="55" width="5" height="1" fill="#6B442E" />
          <rect x="52" y="56" width="2" height="3" fill={OUTLINE} />
          <rect x="52" y="57" width="1" height="1" fill="#FBF7EE" />
          {/* Tiny warm steam wisps */}
          <rect x="48" y="51" width="1" height="2" fill="#FBF7EE" opacity="0.7" />
          <rect x="50" y="50" width="1" height="2" fill="#FBF7EE" opacity="0.6" />
        </g>
      )}

      {/* ==================== 2. TORSO, SHIRT & BARISTA APRON (VISIBLE IN BOTH) ==================== */}
      <g>
        {/* Cream Shirt Torso */}
        <rect x="20" y="42" width="24" height="21" fill={OUTLINE} />
        <rect x="21" y="43" width="22" height="19" fill={SHIRT_CREAM} />
        <rect x="21" y="43" width="4" height="18" fill="#FBF7EE" />
        <rect x="39" y="43" width="4" height="18" fill={SHIRT_SHADOW} />

        {/* Collar & Warm Orange Retro Bowtie / Neckerchief */}
        <rect x="27" y="42" width="10" height="3" fill="#FBF7EE" />
        <rect x="28" y="44" width="8" height="2" fill={SHIRT_SHADOW} />
        <rect x="29" y="44" width="6" height="3" fill={OUTLINE} />
        <rect x="29" y="45" width="2" height="2" fill={ACCENT_ORANGE} />
        <rect x="33" y="45" width="2" height="2" fill={ACCENT_ORANGE} />
        <rect x="31" y="45" width="2" height="2" fill={ACCENT_ORANGE_DARK} />

        {/* Olive Green Apron Bib & Leather-Tone Straps */}
        <rect x="24" y="43" width="2" height="7" fill="#6B4E3D" />
        <rect x="38" y="43" width="2" height="7" fill="#6B4E3D" />
        <rect x="23" y="49" width="18" height="14" fill={OUTLINE} />
        <rect x="24" y="50" width="16" height="12" fill={APRON_BASE} />
        <rect x="24" y="50" width="4" height="11" fill={APRON_LIGHT} />
        <rect x="36" y="50" width="4" height="11" fill={APRON_SHADOW} />
        {/* Brass Apron Strap Pins */}
        <rect x="25" y="50" width="1" height="1" fill="#E2A64F" />
        <rect x="38" y="50" width="1" height="1" fill="#E2A64F" />
        {/* Waist Tie Band */}
        <rect x="21" y="59" width="22" height="3" fill={OUTLINE} />
        <rect x="22" y="60" width="20" height="1" fill={APRON_SHADOW} />
      </g>

      {/* ==================== 3. NECK, FACE & WARM BROWN HAIR ==================== */}
      <g>
        {/* Neck */}
        <rect x="28" y="38" width="8" height="5" fill={OUTLINE} />
        <rect x="29" y="38" width="6" height="4" fill={SKIN_SHADOW} />
        <rect x="30" y="38" width="4" height="3" fill={SKIN_BASE} />

        {/* Back & Side Hair Volume */}
        <rect x="19" y="17" width="26" height="19" fill={OUTLINE} />
        <rect x="20" y="18" width="24" height="15" fill={HAIR_DARK} />

        {/* Ears */}
        <rect x="20" y="28" width="2" height="4" fill={SKIN_BASE} />
        <rect x="42" y="28" width="2" height="4" fill={SKIN_SHADOW} />

        {/* Face Base */}
        <rect x="22" y="20" width="20" height="19" fill={OUTLINE} />
        <rect x="23" y="21" width="18" height="17" fill={SKIN_BASE} />
        {/* Warm Café Lamp Highlight & Chin Shading */}
        <rect x="24" y="21" width="14" height="3" fill={SKIN_LIGHT} />
        <rect x="23" y="35" width="18" height="3" fill={SKIN_SHADOW} />
        <rect x="39" y="23" width="2" height="13" fill={SKIN_SHADOW} />
        {/* Nose */}
        <rect x="31" y="29" width="2" height="2" fill={SKIN_SHADOW} />

        {/* Soft Parted Hair & Bangs (Warm Kissaten Master Silhouette) */}
        <rect x="20" y="12" width="24" height="9" fill={OUTLINE} />
        <rect x="22" y="11" width="20" height="3" fill={OUTLINE} />
        <rect x="21" y="13" width="22" height="7" fill={HAIR_DARK} />
        <rect x="23" y="12" width="18" height="5" fill={HAIR_MID} />
        <rect x="25" y="13" width="10" height="2" fill={HAIR_LIGHT} />
        {/* Soft side-parted fringe */}
        <rect x="22" y="19" width="7" height="3" fill={HAIR_DARK} />
        <rect x="23" y="19" width="5" height="2" fill={HAIR_MID} />
        <rect x="34" y="19" width="8" height="3" fill={HAIR_DARK} />
        <rect x="35" y="19" width="6" height="2" fill={HAIR_MID} />
        {/* Subtle mature silver highlight at temple */}
        <rect x="21" y="23" width="1" height="3" fill="#B6ADA4" />
        <rect x="42" y="23" width="1" height="3" fill="#B6ADA4" />
      </g>

      {/* ==================== 4. ROUND RETRO GLASSES + 5 EXPRESSIONS ==================== */}
      <g>
        {/* Subtle Warm Round Glasses Frame (Signature Kissaten Owner Detail) */}
        <g opacity="0.9">
          <rect x="24" y="26" width="6" height="4" fill={OUTLINE} />
          <rect x="34" y="26" width="6" height="4" fill={OUTLINE} />
          <rect x="30" y="27" width="4" height="1" fill={OUTLINE} />
          <rect x="25" y="27" width="4" height="2" fill={SKIN_LIGHT} />
          <rect x="35" y="27" width="4" height="2" fill={SKIN_LIGHT} />
        </g>

        {/* CALM: Gentle welcoming gaze and soft smile */}
        {emotion === 'Calm' && (
          <>
            <rect x="25" y="24" width="5" height="1" fill={HAIR_DARK} />
            <rect x="34" y="24" width="5" height="1" fill={HAIR_DARK} />
            <rect x="26" y="27" width="2" height="2" fill={OUTLINE} />
            <rect x="36" y="27" width="2" height="2" fill={OUTLINE} />
            <rect x="26" y="27" width="1" height="1" fill="#FBF7EE" />
            <rect x="36" y="27" width="1" height="1" fill="#FBF7EE" />
            {/* Warm subtle goatee/stubble & gentle smile */}
            <rect x="29" y="34" width="6" height="1" fill={OUTLINE} />
            <rect x="35" y="33" width="1" height="1" fill={OUTLINE} />
            <rect x="30" y="36" width="4" height="1" fill={HAIR_MID} opacity="0.55" />
          </>
        )}

        {/* HAPPY: Warm smiling eyes, rosy cheeks, cheerful open smile */}
        {emotion === 'Happy' && (
          <>
            <rect x="25" y="23" width="5" height="1" fill={HAIR_DARK} />
            <rect x="34" y="23" width="5" height="1" fill={HAIR_DARK} />
            <rect x="26" y="27" width="3" height="1" fill={OUTLINE} />
            <rect x="25" y="28" width="1" height="1" fill={OUTLINE} />
            <rect x="35" y="27" width="3" height="1" fill={OUTLINE} />
            <rect x="38" y="28" width="1" height="1" fill={OUTLINE} />
            <rect x="24" y="31" width="3" height="2" fill="#DE9A86" opacity="0.65" />
            <rect x="37" y="31" width="3" height="2" fill="#DE9A86" opacity="0.65" />
            <rect x="28" y="33" width="1" height="1" fill={OUTLINE} />
            <rect x="35" y="33" width="1" height="1" fill={OUTLINE} />
            <rect x="29" y="34" width="6" height="1" fill={OUTLINE} />
            <rect x="30" y="33" width="4" height="1" fill="#FBF7EE" />
          </>
        )}

        {/* CURIOUS: Raised brow, attentive glance, slight intrigued grin */}
        {emotion === 'Curious' && (
          <>
            <rect x="25" y="24" width="5" height="1" fill={HAIR_DARK} />
            <rect x="34" y="23" width="4" height="1" fill={HAIR_DARK} />
            <rect x="38" y="24" width="1" height="1" fill={HAIR_DARK} />
            <rect x="27" y="27" width="2" height="2" fill={OUTLINE} />
            <rect x="37" y="27" width="2" height="2" fill={OUTLINE} />
            <rect x="28" y="27" width="1" height="1" fill="#FBF7EE" />
            <rect x="38" y="27" width="1" height="1" fill="#FBF7EE" />
            <rect x="30" y="34" width="4" height="1" fill={OUTLINE} />
            <rect x="34" y="33" width="1" height="1" fill={OUTLINE} />
          </>
        )}

        {/* SURPRISED: High brows, bright wide eyes, small surprised mouth */}
        {emotion === 'Surprised' && (
          <>
            <rect x="25" y="22" width="5" height="1" fill={HAIR_DARK} />
            <rect x="34" y="22" width="5" height="1" fill={HAIR_DARK} />
            <rect x="26" y="27" width="3" height="2" fill={OUTLINE} />
            <rect x="35" y="27" width="3" height="2" fill={OUTLINE} />
            <rect x="26" y="27" width="1" height="1" fill="#FBF7EE" />
            <rect x="35" y="27" width="1" height="1" fill="#FBF7EE" />
            <rect x="30" y="33" width="4" height="3" fill={OUTLINE} />
            <rect x="31" y="34" width="2" height="1" fill="#8C4838" />
          </>
        )}

        {/* SAD / NOSTALGIC: Gently sloped brows, soft wistful gaze */}
        {emotion === 'Sad' && (
          <>
            <rect x="25" y="25" width="2" height="1" fill={HAIR_DARK} />
            <rect x="27" y="24" width="3" height="1" fill={HAIR_DARK} />
            <rect x="34" y="24" width="3" height="1" fill={HAIR_DARK} />
            <rect x="37" y="25" width="2" height="1" fill={HAIR_DARK} />
            <rect x="26" y="28" width="2" height="1" fill={OUTLINE} />
            <rect x="36" y="28" width="2" height="1" fill={OUTLINE} />
            <rect x="26" y="27" width="1" height="1" fill="#B5C7D0" />
            <rect x="36" y="27" width="1" height="1" fill="#B5C7D0" />
            <rect x="30" y="34" width="4" height="1" fill={OUTLINE} />
            <rect x="29" y="35" width="1" height="1" fill={OUTLINE} />
            <rect x="34" y="35" width="1" height="1" fill={OUTLINE} />
          </>
        )}
      </g>
    </svg>
  );
}

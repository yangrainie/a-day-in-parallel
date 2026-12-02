import { NpcEmotion } from '../types/game';
import { NPC_EMOTION_LABELS } from './StationMasterSprite';

interface RecordShopOwnerSpriteProps {
  emotion?: NpcEmotion;
  framing?: 'full' | 'portrait';
  className?: string;
}

const OUTLINE = '#3B2B22';
const SKIN_BASE = '#EBC4A0';
const SKIN_LIGHT = '#F6D9BB';
const SKIN_SHADOW = '#C99872';
const HAIR_DARK = '#3B2D25';
const HAIR_MID = '#544035';
const HAIR_LIGHT = '#6D5446';
const JACKET_BASE = '#556B4E';
const JACKET_LIGHT = '#6B8562';
const JACKET_SHADOW = '#3E5138';
const SWEATER_CREAM = '#EAE0CC';
const SWEATER_SHADOW = '#CFC1A8';
const ACCENT_ORANGE = '#D97838';
const PANTS_BASE = '#6B4E3D';
const PANTS_LIGHT = '#836350';
const GLASSES_FRAME = '#5E3B26';

export function RecordShopOwnerSprite({
  emotion = 'Calm',
  framing = 'full',
  className = '',
}: RecordShopOwnerSpriteProps) {
  const viewBox = framing === 'portrait' ? '12 4 40 42' : '0 0 64 96';

  return (
    <svg
      viewBox={viewBox}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`唱片行老闆 16-bit 像素立繪（${NPC_EMOTION_LABELS[emotion].zh}）`}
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

      {/* ==================== 1. LEGS, SHOES, ARMS & VINYL SLEEVE (FULL BODY) ==================== */}
      {framing === 'full' && (
        <g>
          {/* Vintage Suede Loafers */}
          <rect x="22" y="81" width="9" height="6" fill={OUTLINE} />
          <rect x="33" y="81" width="9" height="6" fill={OUTLINE} />
          <rect x="23" y="82" width="7" height="4" fill="#4D3529" />
          <rect x="34" y="82" width="7" height="4" fill="#4D3529" />
          <rect x="24" y="82" width="3" height="1" fill="#7D5C49" />
          <rect x="35" y="82" width="3" height="1" fill="#7D5C49" />

          {/* Warm Brown Corduroy Trousers */}
          <rect x="23" y="65" width="18" height="17" fill={OUTLINE} />
          <rect x="24" y="66" width="7" height="15" fill={PANTS_BASE} />
          <rect x="33" y="66" width="7" height="15" fill={PANTS_BASE} />
          <rect x="31" y="69" width="2" height="12" fill={OUTLINE} />
          <rect x="25" y="67" width="2" height="13" fill={PANTS_LIGHT} />
          <rect x="34" y="67" width="2" height="13" fill={PANTS_LIGHT} />

          {/* Left Arm: Olive Chore Jacket Sleeve */}
          <rect x="16" y="44" width="6" height="20" fill={OUTLINE} />
          <rect x="17" y="45" width="4" height="15" fill={JACKET_BASE} />
          <rect x="17" y="45" width="2" height="14" fill={JACKET_LIGHT} />
          <rect x="17" y="60" width="4" height="4" fill={OUTLINE} />
          <rect x="18" y="61" width="2" height="2" fill={SKIN_BASE} />

          {/* Right Arm Holding a 12-inch Vinyl Sleeve */}
          <rect x="42" y="44" width="6" height="18" fill={OUTLINE} />
          <rect x="43" y="45" width="4" height="13" fill={JACKET_BASE} />
          <rect x="45" y="45" width="2" height="13" fill={JACKET_SHADOW} />
          <rect x="43" y="58" width="4" height="4" fill={OUTLINE} />
          <rect x="44" y="59" width="2" height="2" fill={SKIN_BASE} />

          {/* Vintage 12-inch Vinyl Jacket Tucked Under Right Hand */}
          <rect x="45" y="53" width="11" height="14" fill={OUTLINE} />
          <rect x="46" y="54" width="9" height="12" fill="#F5EFE2" />
          <rect x="47" y="56" width="7" height="5" fill={ACCENT_ORANGE} />
          <rect x="48" y="57" width="5" height="3" fill="#3B2B22" />
          <rect x="50" y="58" width="1" height="1" fill="#F5EFE2" />
          <rect x="47" y="63" width="6" height="1" fill="#A8896C" />
        </g>
      )}

      {/* ==================== 2. TORSO: OLIVE WORK JACKET, CREAM SWEATER & NECK HEADPHONES ==================== */}
      <g>
        {/* Chore Jacket Outer Silhouette */}
        <rect x="20" y="42" width="24" height="24" fill={OUTLINE} />
        <rect x="21" y="43" width="22" height="22" fill={JACKET_BASE} />
        <rect x="21" y="43" width="4" height="21" fill={JACKET_LIGHT} />
        <rect x="39" y="43" width="4" height="21" fill={JACKET_SHADOW} />

        {/* Inner Cream Knit Crewneck Sweater */}
        <rect x="27" y="42" width="10" height="22" fill={SWEATER_CREAM} />
        <rect x="35" y="43" width="2" height="21" fill={SWEATER_SHADOW} />
        <rect x="27" y="43" width="10" height="2" fill={SWEATER_SHADOW} />

        {/* Vintage Studio Headphones Resting Around Neck */}
        <rect x="25" y="43" width="3" height="5" fill={OUTLINE} />
        <rect x="26" y="44" width="1" height="3" fill={ACCENT_ORANGE} />
        <rect x="36" y="43" width="3" height="5" fill={OUTLINE} />
        <rect x="37" y="44" width="1" height="3" fill={ACCENT_ORANGE} />
        <rect x="28" y="47" width="8" height="2" fill={OUTLINE} />
        <rect x="29" y="47" width="6" height="1" fill="#8C6B54" />

        {/* Jacket Pockets & Subtle Brass Buttons */}
        <rect x="22" y="56" width="5" height="6" fill={JACKET_SHADOW} />
        <rect x="23" y="57" width="3" height="4" fill={JACKET_BASE} />
        <rect x="37" y="56" width="5" height="6" fill={JACKET_SHADOW} />
        <rect x="38" y="57" width="3" height="4" fill={JACKET_BASE} />
        {/* Tiny vinyl-store pen clipped to chest pocket */}
        <rect x="23" y="50" width="3" height="3" fill={JACKET_SHADOW} />
        <rect x="24" y="49" width="1" height="2" fill={ACCENT_ORANGE} />
      </g>

      {/* ==================== 3. NECK, FACE, WAVY HAIR & ROUND GLASSES ==================== */}
      <g>
        {/* Neck */}
        <rect x="28" y="38" width="8" height="5" fill={OUTLINE} />
        <rect x="29" y="38" width="6" height="4" fill={SKIN_SHADOW} />
        <rect x="30" y="38" width="4" height="3" fill={SKIN_BASE} />

        {/* Slightly Wavy Retro Hair Back & Ears */}
        <rect x="18" y="17" width="28" height="20" fill={OUTLINE} />
        <rect x="19" y="18" width="26" height="16" fill={HAIR_DARK} />
        <rect x="20" y="28" width="2" height="4" fill={SKIN_BASE} />
        <rect x="42" y="28" width="2" height="4" fill={SKIN_SHADOW} />

        {/* Gentle Calm Face */}
        <rect x="22" y="20" width="20" height="19" fill={OUTLINE} />
        <rect x="23" y="21" width="18" height="17" fill={SKIN_BASE} />
        <rect x="24" y="21" width="14" height="3" fill={SKIN_LIGHT} />
        <rect x="23" y="35" width="18" height="3" fill={SKIN_SHADOW} />
        <rect x="39" y="24" width="2" height="12" fill={SKIN_SHADOW} />
        {/* Subtle Nose */}
        <rect x="31" y="29" width="2" height="2" fill={SKIN_SHADOW} />

        {/* Softly Parted Dark-Brown Hair */}
        <rect x="19" y="12" width="26" height="9" fill={OUTLINE} />
        <rect x="21" y="11" width="22" height="3" fill={OUTLINE} />
        <rect x="20" y="13" width="24" height="7" fill={HAIR_DARK} />
        <rect x="22" y="12" width="18" height="5" fill={HAIR_MID} />
        <rect x="25" y="13" width="8" height="2" fill={HAIR_LIGHT} />
        {/* Parted Bangs */}
        <rect x="22" y="19" width="8" height="3" fill={HAIR_MID} />
        <rect x="23" y="21" width="4" height="1" fill={HAIR_DARK} />
        <rect x="33" y="19" width="9" height="3" fill={HAIR_DARK} />
        <rect x="36" y="19" width="4" height="2" fill={HAIR_MID} />
      </g>

      {/* ==================== 4. EXPRESSIVE 5-EMOTION FEATURES + RETRO GLASSES ==================== */}
      <g>
        {/* CALM: Quiet, attentive vinyl-lover expression */}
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

        {/* HAPPY: Warm smile when talking about beloved music */}
        {emotion === 'Happy' && (
          <>
            <rect x="25" y="23" width="5" height="1" fill={HAIR_DARK} />
            <rect x="34" y="23" width="5" height="1" fill={HAIR_DARK} />
            <rect x="26" y="27" width="3" height="1" fill={OUTLINE} />
            <rect x="25" y="28" width="1" height="1" fill={OUTLINE} />
            <rect x="35" y="27" width="3" height="1" fill={OUTLINE} />
            <rect x="38" y="28" width="1" height="1" fill={OUTLINE} />
            <rect x="24" y="31" width="3" height="2" fill="#DE9A86" opacity="0.55" />
            <rect x="37" y="31" width="3" height="2" fill="#DE9A86" opacity="0.55" />
            <rect x="28" y="33" width="1" height="1" fill={OUTLINE} />
            <rect x="35" y="33" width="1" height="1" fill={OUTLINE} />
            <rect x="29" y="34" width="6" height="1" fill={OUTLINE} />
          </>
        )}

        {/* CURIOUS: Interested brow lift when customer mentions a song or record */}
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

        {/* SURPRISED: Gently startled when someone notices the unpriced LP */}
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

        {/* SAD / NOSTALGIC: Quietly wistful expression remembering 1984 */}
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

        {/* Thin Tortoiseshell Retro Round Glasses (Signature Record Shop Owner Detail) */}
        <g opacity="0.88">
          {/* Left lens frame */}
          <rect x="25" y="25" width="5" height="1" fill={GLASSES_FRAME} />
          <rect x="25" y="30" width="5" height="1" fill={GLASSES_FRAME} />
          <rect x="24" y="26" width="1" height="4" fill={GLASSES_FRAME} />
          <rect x="30" y="26" width="1" height="4" fill={GLASSES_FRAME} />
          {/* Bridge */}
          <rect x="31" y="27" width="2" height="1" fill={GLASSES_FRAME} />
          {/* Right lens frame */}
          <rect x="34" y="25" width="5" height="1" fill={GLASSES_FRAME} />
          <rect x="34" y="30" width="5" height="1" fill={GLASSES_FRAME} />
          <rect x="33" y="26" width="1" height="4" fill={GLASSES_FRAME} />
          <rect x="39" y="26" width="1" height="4" fill={GLASSES_FRAME} />
        </g>
      </g>
    </svg>
  );
}

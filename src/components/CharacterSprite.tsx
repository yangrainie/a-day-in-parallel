import { getHairColorMeta } from '../data/characterOptions';
import { CharacterProfile } from '../types/game';

interface CharacterSpriteProps {
  profile: CharacterProfile;
  framing?: 'full' | 'portrait';
  className?: string;
}

const OUTLINE = '#3B2B22';
const SKIN_BASE = '#F2CFAF';
const SKIN_LIGHT = '#FCE2C6';
const SKIN_SHADOW = '#D4A682';
const BLUSH = '#E39E8C';

export function CharacterSprite({
  profile,
  framing = 'full',
  className = '',
}: CharacterSpriteProps) {
  const {
    genderPresentation,
    hairstyle,
    hairColor,
    outfit,
    shoes,
    accessories,
  } = profile;

  const isFeminine = genderPresentation === 'feminine';
  const hair = getHairColorMeta(hairColor);
  const hasGlasses = accessories.includes('glasses');
  const hasHat = accessories.includes('hat');
  const hasHairpin = accessories.includes('hairpin');
  const hasBag = accessories.includes('bag');

  const viewBox = framing === 'portrait' ? '12 6 40 42' : '0 0 64 96';

  return (
    <svg
      viewBox={viewBox}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`${profile.name || '旅人'} 16-bit 像素角色預覽`}
      className={`pixel-art select-none ${className}`}
    >
      {/* Ground Contact Shadow (Full Body) */}
      {framing === 'full' && (
        <g opacity="0.28">
          <rect x="20" y="86" width="24" height="3" fill="#3B2B22" />
          <rect x="23" y="85" width="18" height="1" fill="#3B2B22" />
          <rect x="23" y="89" width="18" height="1" fill="#3B2B22" />
        </g>
      )}

      {/* ==================== 1. BACK HAIR LAYER ==================== */}
      <g>
        {hairstyle === 'shortBob' && (
          <>
            <rect x="20" y="18" width="24" height="17" fill={OUTLINE} />
            <rect x="21" y="19" width="22" height="15" fill={hair.shadow} />
            <rect x="22" y="20" width="20" height="13" fill={hair.base} />
          </>
        )}

        {hairstyle === 'longStraight' && (
          <>
            <rect x="19" y="18" width="26" height="39" fill={OUTLINE} />
            <rect x="20" y="19" width="24" height="37" fill={hair.shadow} />
            <rect x="21" y="20" width="22" height="35" fill={hair.base} />
            <rect x="22" y="37" width="3" height="16" fill={hair.highlight} />
            <rect x="39" y="37" width="3" height="16" fill={hair.highlight} />
            <rect x="21" y="53" width="22" height="2" fill={hair.shadow} />
          </>
        )}

        {hairstyle === 'wavyMedium' && (
          <>
            <rect x="19" y="18" width="26" height="28" fill={OUTLINE} />
            <rect x="18" y="32" width="28" height="14" fill={OUTLINE} />
            <rect x="20" y="19" width="24" height="26" fill={hair.shadow} />
            <rect x="19" y="33" width="26" height="12" fill={hair.base} />
            <rect x="20" y="35" width="3" height="7" fill={hair.highlight} />
            <rect x="41" y="35" width="3" height="7" fill={hair.highlight} />
            <rect x="20" y="44" width="5" height="3" fill={OUTLINE} />
            <rect x="39" y="44" width="5" height="3" fill={OUTLINE} />
            <rect x="21" y="44" width="3" height="2" fill={hair.shadow} />
            <rect x="40" y="44" width="3" height="2" fill={hair.shadow} />
          </>
        )}

        {hairstyle === 'ponytail' && (
          <>
            {/* Low ponytail cascading to viewer's left-back */}
            <rect x="15" y="29" width="8" height="24" fill={OUTLINE} />
            <rect x="14" y="36" width="8" height="15" fill={OUTLINE} />
            <rect x="16" y="30" width="6" height="22" fill={hair.shadow} />
            <rect x="15" y="37" width="6" height="13" fill={hair.base} />
            <rect x="16" y="39" width="2" height="8" fill={hair.highlight} />
            {/* Hair tie accent */}
            <rect x="19" y="29" width="4" height="3" fill={OUTLINE} />
            <rect x="20" y="30" width="2" height="2" fill="#D97838" />
          </>
        )}

        {(hairstyle === 'sidePart' || hairstyle === 'fluffyCurtain') && (
          <>
            <rect x="21" y="18" width="22" height="13" fill={OUTLINE} />
            <rect x="22" y="19" width="20" height="11" fill={hair.shadow} />
          </>
        )}
      </g>

      {/* ==================== 2. BACK BAG SATCHEL (if equipped) ==================== */}
      {hasBag && (
        <g>
          {/* Olive canvas satchel resting at right hip */}
          <rect x="39" y="53" width="11" height="13" fill={OUTLINE} />
          <rect x="40" y="54" width="9" height="11" fill="#556B4E" />
          <rect x="40" y="54" width="9" height="4" fill="#688060" />
          <rect x="40" y="58" width="9" height="1" fill="#3E5138" />
          {/* Leather buckle strap */}
          <rect x="43" y="57" width="3" height="4" fill="#A8896C" />
          <rect x="44" y="58" width="1" height="2" fill="#F5EFE2" />
        </g>
      )}

      {/* ==================== 3. LEGS & SHOES ==================== */}
      <g>
        {/* Base Legs (visible for skirts/rolled hems) */}
        <rect x="24" y="58" width="7" height="21" fill={OUTLINE} />
        <rect x="33" y="58" width="7" height="21" fill={OUTLINE} />
        <rect x="25" y="59" width="5" height="19" fill={SKIN_BASE} />
        <rect x="34" y="59" width="5" height="19" fill={SKIN_BASE} />
        <rect x="25" y="59" width="1" height="19" fill={SKIN_SHADOW} />
        <rect x="34" y="59" width="1" height="19" fill={SKIN_SHADOW} />

        {/* Outfit-specific Bottoms */}
        {outfit === 'academy' && isFeminine && (
          <>
            {/* Cream knee socks */}
            <rect x="25" y="69" width="5" height="9" fill="#F5EFE2" />
            <rect x="34" y="69" width="5" height="9" fill="#F5EFE2" />
            <rect x="25" y="69" width="5" height="1" fill="#A8896C" />
            <rect x="34" y="69" width="5" height="1" fill="#A8896C" />
            {/* Pleated retro brown skirt */}
            <rect x="21" y="55" width="22" height="13" fill={OUTLINE} />
            <rect x="22" y="56" width="20" height="11" fill="#6B4E3D" />
            <rect x="25" y="56" width="2" height="11" fill="#533B2D" />
            <rect x="30" y="56" width="2" height="11" fill="#533B2D" />
            <rect x="35" y="56" width="2" height="11" fill="#533B2D" />
            <rect x="22" y="64" width="20" height="1" fill="#A8896C" />
          </>
        )}

        {outfit === 'academy' && !isFeminine && (
          <>
            {/* Tailored dark brown slacks */}
            <rect x="23" y="55" width="18" height="24" fill={OUTLINE} />
            <rect x="24" y="56" width="7" height="22" fill="#4E3A2F" />
            <rect x="33" y="56" width="7" height="22" fill="#4E3A2F" />
            <rect x="24" y="56" width="16" height="5" fill="#4E3A2F" />
            <rect x="26" y="58" width="2" height="19" fill="#644C3F" />
            <rect x="35" y="58" width="2" height="19" fill="#644C3F" />
            <rect x="31" y="61" width="2" height="18" fill={OUTLINE} />
          </>
        )}

        {outfit === 'casual' && (
          <>
            {/* Vintage slate denim trousers with rolled cream cuffs */}
            <rect x="23" y="55" width="18" height="24" fill={OUTLINE} />
            <rect x="24" y="56" width="7" height="22" fill="#52626E" />
            <rect x="33" y="56" width="7" height="22" fill="#52626E" />
            <rect x="24" y="56" width="16" height="5" fill="#52626E" />
            <rect x="26" y="59" width="2" height="15" fill="#697C8A" />
            <rect x="35" y="59" width="2" height="15" fill="#697C8A" />
            <rect x="31" y="61" width="2" height="18" fill={OUTLINE} />
            {/* Rolled cuffs */}
            <rect x="24" y="75" width="7" height="3" fill="#D5C0A2" />
            <rect x="33" y="75" width="7" height="3" fill="#D5C0A2" />
          </>
        )}

        {outfit === 'indie' && isFeminine && (
          <>
            {/* Long light-brown pleated midi skirt */}
            <rect x="20" y="55" width="24" height="21" fill={OUTLINE} />
            <rect x="21" y="56" width="22" height="19" fill="#A8896C" />
            <rect x="24" y="56" width="2" height="19" fill="#8C6F56" />
            <rect x="29" y="56" width="2" height="19" fill="#8C6F56" />
            <rect x="34" y="56" width="2" height="19" fill="#8C6F56" />
            <rect x="39" y="56" width="2" height="19" fill="#8C6F56" />
            <rect x="21" y="56" width="22" height="2" fill="#6B4E3D" />
          </>
        )}

        {outfit === 'indie' && !isFeminine && (
          <>
            {/* Wide-leg camel/khaki chinos */}
            <rect x="22" y="55" width="20" height="24" fill={OUTLINE} />
            <rect x="23" y="56" width="8" height="22" fill="#B29374" />
            <rect x="33" y="56" width="8" height="22" fill="#B29374" />
            <rect x="23" y="56" width="18" height="5" fill="#B29374" />
            <rect x="25" y="58" width="2" height="19" fill="#C9AD8E" />
            <rect x="35" y="58" width="2" height="19" fill="#C9AD8E" />
            <rect x="31" y="61" width="2" height="18" fill={OUTLINE} />
          </>
        )}

        {outfit === 'street' && (
          <>
            {/* Relaxed espresso cargo trousers */}
            <rect x="22" y="55" width="20" height="24" fill={OUTLINE} />
            <rect x="23" y="56" width="8" height="22" fill="#52463F" />
            <rect x="33" y="56" width="8" height="22" fill="#52463F" />
            <rect x="23" y="56" width="18" height="5" fill="#52463F" />
            {/* Cargo side pockets */}
            <rect x="23" y="64" width="3" height="6" fill="#6B5C53" />
            <rect x="38" y="64" width="3" height="6" fill="#6B5C53" />
            <rect x="31" y="61" width="2" height="18" fill={OUTLINE} />
          </>
        )}

        {/* Shoes Layer */}
        {shoes === 'loafers' && (
          <g>
            {/* Left Loafer */}
            <rect x="22" y="79" width="9" height="7" fill={OUTLINE} />
            <rect x="23" y="80" width="7" height="4" fill="#633D2B" />
            <rect x="24" y="80" width="3" height="1" fill="#8A5942" />
            <rect x="23" y="84" width="7" height="1" fill="#3B2B22" />
            {/* Right Loafer */}
            <rect x="33" y="79" width="9" height="7" fill={OUTLINE} />
            <rect x="34" y="80" width="7" height="4" fill="#633D2B" />
            <rect x="37" y="80" width="3" height="1" fill="#8A5942" />
            <rect x="34" y="84" width="7" height="1" fill="#3B2B22" />
          </g>
        )}

        {shoes === 'canvas' && (
          <g>
            {/* Left Olive/Cream Canvas Sneaker */}
            <rect x="22" y="79" width="9" height="7" fill={OUTLINE} />
            <rect x="23" y="80" width="7" height="3" fill="#556B4E" />
            <rect x="23" y="81" width="2" height="2" fill="#F5EFE2" />
            <rect x="23" y="83" width="7" height="2" fill="#FBF7EE" />
            {/* Right Olive/Cream Canvas Sneaker */}
            <rect x="33" y="79" width="9" height="7" fill={OUTLINE} />
            <rect x="34" y="80" width="7" height="3" fill="#556B4E" />
            <rect x="39" y="81" width="2" height="2" fill="#F5EFE2" />
            <rect x="34" y="83" width="7" height="2" fill="#FBF7EE" />
          </g>
        )}

        {shoes === 'boots' && (
          <g>
            {/* Left Tan Leather Ankle Boot */}
            <rect x="22" y="76" width="9" height="10" fill={OUTLINE} />
            <rect x="23" y="77" width="7" height="6" fill="#9E6B43" />
            <rect x="25" y="78" width="2" height="4" fill="#6B472B" />
            <rect x="23" y="83" width="7" height="2" fill="#4A3222" />
            {/* Right Tan Leather Ankle Boot */}
            <rect x="33" y="76" width="9" height="10" fill={OUTLINE} />
            <rect x="34" y="77" width="7" height="6" fill="#9E6B43" />
            <rect x="37" y="78" width="2" height="4" fill="#6B472B" />
            <rect x="34" y="83" width="7" height="2" fill="#4A3222" />
          </g>
        )}

        {shoes === 'trainers' && (
          <g>
            {/* Left 90s Off-White & Warm Orange Trainer */}
            <rect x="21" y="79" width="10" height="7" fill={OUTLINE} />
            <rect x="22" y="80" width="8" height="3" fill="#F5EFE2" />
            <rect x="25" y="80" width="4" height="2" fill="#D97838" />
            <rect x="22" y="83" width="8" height="2" fill="#E6D6BE" />
            {/* Right 90s Off-White & Warm Orange Trainer */}
            <rect x="33" y="79" width="10" height="7" fill={OUTLINE} />
            <rect x="34" y="80" width="8" height="3" fill="#F5EFE2" />
            <rect x="35" y="80" width="4" height="2" fill="#D97838" />
            <rect x="34" y="83" width="8" height="2" fill="#E6D6BE" />
          </g>
        )}
      </g>

      {/* ==================== 4. TORSO, ARMS & OUTFIT TOPS ==================== */}
      <g>
        {/* Neck */}
        <rect x="28" y="33" width="8" height="5" fill={OUTLINE} />
        <rect x="29" y="33" width="6" height="4" fill={SKIN_BASE} />
        <rect x="29" y="33" width="6" height="2" fill={SKIN_SHADOW} />

        {/* Hands */}
        <rect x={isFeminine ? 19 : 17} y="56" width="5" height="5" fill={OUTLINE} />
        <rect x={isFeminine ? 20 : 18} y="57" width="3" height="3" fill={SKIN_BASE} />
        <rect x={isFeminine ? 40 : 42} y="56" width="5" height="5" fill={OUTLINE} />
        <rect x={isFeminine ? 41 : 43} y="57" width="3" height="3" fill={SKIN_BASE} />

        {/* Outfit 1: Academy (日系學院風) */}
        {outfit === 'academy' && (
          <g>
            {/* Torso outline & shoulders */}
            <rect
              x={isFeminine ? 21 : 19}
              y="37"
              width={isFeminine ? 22 : 26}
              height="20"
              fill={OUTLINE}
            />
            {/* Cream sleeves */}
            <rect
              x={isFeminine ? 19 : 17}
              y="39"
              width="5"
              height="18"
              fill={OUTLINE}
            />
            <rect
              x={isFeminine ? 20 : 18}
              y="40"
              width="3"
              height="16"
              fill="#FBF7EE"
            />
            <rect
              x={isFeminine ? 40 : 42}
              y="39"
              width="5"
              height="18"
              fill={OUTLINE}
            />
            <rect
              x={isFeminine ? 41 : 43}
              y="40"
              width="3"
              height="16"
              fill="#FBF7EE"
            />
            {/* Knit vest body */}
            <rect
              x={isFeminine ? 23 : 21}
              y="38"
              width={isFeminine ? 18 : 22}
              height="18"
              fill="#4E604B"
            />
            <rect
              x={isFeminine ? 23 : 21}
              y="53"
              width={isFeminine ? 18 : 22}
              height="3"
              fill="#3B4B39"
            />
            {/* Cream collared V-neck */}
            <rect x="27" y="37" width="10" height="7" fill="#FBF7EE" />
            <rect x="29" y="44" width="6" height="3" fill="#FBF7EE" />
            {/* Warm orange ribbon (feminine) or tie (masculine) */}
            {isFeminine ? (
              <>
                <rect x="29" y="40" width="6" height="3" fill="#D97838" />
                <rect x="30" y="43" width="1" height="3" fill="#B55B24" />
                <rect x="33" y="43" width="1" height="3" fill="#B55B24" />
              </>
            ) : (
              <>
                <rect x="31" y="40" width="2" height="7" fill="#D97838" />
                <rect x="30" y="39" width="4" height="2" fill="#B55B24" />
              </>
            )}
          </g>
        )}

        {/* Outfit 2: Retro Casual (復古休閒風) */}
        {outfit === 'casual' && (
          <g>
            <rect
              x={isFeminine ? 21 : 19}
              y="37"
              width={isFeminine ? 22 : 26}
              height="20"
              fill={OUTLINE}
            />
            {/* Flannel sleeves */}
            <rect
              x={isFeminine ? 19 : 17}
              y="39"
              width="5"
              height="18"
              fill={OUTLINE}
            />
            <rect
              x={isFeminine ? 20 : 18}
              y="40"
              width="3"
              height="14"
              fill="#D97838"
            />
            <rect
              x={isFeminine ? 20 : 18}
              y="54"
              width="3"
              height="2"
              fill="#F5EFE2"
            />
            <rect
              x={isFeminine ? 40 : 42}
              y="39"
              width="5"
              height="18"
              fill={OUTLINE}
            />
            <rect
              x={isFeminine ? 41 : 43}
              y="40"
              width="3"
              height="14"
              fill="#D97838"
            />
            <rect
              x={isFeminine ? 41 : 43}
              y="54"
              width="3"
              height="2"
              fill="#F5EFE2"
            />
            {/* Open warm orange flannel overshirt */}
            <rect
              x={isFeminine ? 23 : 21}
              y="38"
              width={isFeminine ? 18 : 22}
              height="18"
              fill="#D97838"
            />
            {/* Subtle plaid checks */}
            <rect x="24" y="43" width="4" height="1" fill="#B55B24" />
            <rect x="36" y="43" width="4" height="1" fill="#B55B24" />
            <rect x="24" y="49" width="4" height="1" fill="#B55B24" />
            <rect x="36" y="49" width="4" height="1" fill="#B55B24" />
            <rect x="25" y="40" width="1" height="15" fill="#B55B24" />
            <rect x="38" y="40" width="1" height="15" fill="#B55B24" />
            {/* Inner cream tee */}
            <rect x="28" y="38" width="8" height="18" fill="#F5EFE2" />
            <rect x="28" y="38" width="8" height="2" fill="#E6D6BE" />
          </g>
        )}

        {/* Outfit 3: Japanese Indie (日系文青風) */}
        {outfit === 'indie' && (
          <g>
            <rect
              x={isFeminine ? 21 : 19}
              y="37"
              width={isFeminine ? 22 : 26}
              height="20"
              fill={OUTLINE}
            />
            {/* Olive corduroy cardigan sleeves */}
            <rect
              x={isFeminine ? 19 : 17}
              y="39"
              width="5"
              height="18"
              fill={OUTLINE}
            />
            <rect
              x={isFeminine ? 20 : 18}
              y="40"
              width="3"
              height="16"
              fill="#556B4E"
            />
            <rect
              x={isFeminine ? 40 : 42}
              y="39"
              width="5"
              height="18"
              fill={OUTLINE}
            />
            <rect
              x={isFeminine ? 41 : 43}
              y="40"
              width="3"
              height="16"
              fill="#556B4E"
            />
            {/* Olive cardigan body */}
            <rect
              x={isFeminine ? 23 : 21}
              y="38"
              width={isFeminine ? 18 : 22}
              height="18"
              fill="#556B4E"
            />
            <rect
              x={isFeminine ? 23 : 21}
              y="52"
              width={isFeminine ? 18 : 22}
              height="4"
              fill="#3E5138"
            />
            {/* Milk-tea turtleneck inner */}
            <rect x="28" y="35" width="8" height="21" fill="#E6D6BE" />
            <rect x="28" y="35" width="8" height="2" fill="#D5C0A2" />
            {/* Wooden cardigan buttons */}
            <rect x="26" y="43" width="1" height="1" fill="#F5EFE2" />
            <rect x="26" y="48" width="1" height="1" fill="#F5EFE2" />
            <rect x="26" y="53" width="1" height="1" fill="#F5EFE2" />
          </g>
        )}

        {/* Outfit 4: 90s Retro Street (復古街頭風) */}
        {outfit === 'street' && (
          <g>
            <rect
              x={isFeminine ? 20 : 18}
              y="37"
              width={isFeminine ? 24 : 28}
              height="20"
              fill={OUTLINE}
            />
            {/* Olive sleeves with cream stripe */}
            <rect
              x={isFeminine ? 18 : 16}
              y="39"
              width="5"
              height="18"
              fill={OUTLINE}
            />
            <rect
              x={isFeminine ? 19 : 17}
              y="40"
              width="3"
              height="16"
              fill="#556B4E"
            />
            <rect
              x={isFeminine ? 19 : 17}
              y="45"
              width="3"
              height="2"
              fill="#F5EFE2"
            />
            <rect
              x={isFeminine ? 41 : 43}
              y="39"
              width="5"
              height="18"
              fill={OUTLINE}
            />
            <rect
              x={isFeminine ? 42 : 44}
              y="40"
              width="3"
              height="16"
              fill="#556B4E"
            />
            <rect
              x={isFeminine ? 42 : 44}
              y="45"
              width="3"
              height="2"
              fill="#F5EFE2"
            />
            {/* Colorblock windbreaker torso */}
            <rect
              x={isFeminine ? 22 : 20}
              y="38"
              width={isFeminine ? 20 : 24}
              height="8"
              fill="#F5EFE2"
            />
            <rect
              x={isFeminine ? 22 : 20}
              y="46"
              width={isFeminine ? 20 : 24}
              height="4"
              fill="#D97838"
            />
            <rect
              x={isFeminine ? 22 : 20}
              y="50"
              width={isFeminine ? 20 : 24}
              height="6"
              fill="#556B4E"
            />
            {/* High zip collar & center zip */}
            <rect x="27" y="36" width="10" height="3" fill="#3B2B22" />
            <rect x="28" y="37" width="8" height="2" fill="#E6D6BE" />
            <rect x="31" y="38" width="2" height="18" fill="#3B2B22" />
          </g>
        )}

        {/* Crossbody Bag Strap across torso (if equipped) */}
        {hasBag && (
          <g>
            <rect x="24" y="38" width="3" height="2" fill="#6B4E3D" />
            <rect x="26" y="40" width="3" height="3" fill="#6B4E3D" />
            <rect x="29" y="43" width="3" height="3" fill="#6B4E3D" />
            <rect x="32" y="46" width="3" height="3" fill="#6B4E3D" />
            <rect x="35" y="49" width="3" height="3" fill="#6B4E3D" />
            <rect x="38" y="52" width="3" height="3" fill="#6B4E3D" />
            {/* Strap highlight */}
            <rect x="27" y="41" width="1" height="1" fill="#A8896C" />
            <rect x="33" y="47" width="1" height="1" fill="#A8896C" />
          </g>
        )}
      </g>

      {/* ==================== 5. HEAD & FACE ==================== */}
      <g>
        {/* Ears */}
        <rect x="22" y="24" width="2" height="4" fill={OUTLINE} />
        <rect x="23" y="25" width="1" height="2" fill={SKIN_SHADOW} />
        <rect x="40" y="24" width="2" height="4" fill={OUTLINE} />
        <rect x="40" y="25" width="1" height="2" fill={SKIN_SHADOW} />

        {/* Head Outline */}
        <rect x="23" y="16" width="18" height="15" fill={OUTLINE} />
        <rect x="24" y="31" width="16" height="2" fill={OUTLINE} />
        <rect x="26" y="33" width="12" height="1" fill={OUTLINE} />

        {/* Face Skin Fill */}
        <rect x="24" y="17" width="16" height="14" fill={SKIN_BASE} />
        <rect
          x={isFeminine ? 26 : 25}
          y="31"
          width={isFeminine ? 12 : 14}
          height="1"
          fill={SKIN_BASE}
        />
        <rect x="27" y="32" width="10" height="1" fill={SKIN_SHADOW} />
        {/* Forehead highlight */}
        <rect x="27" y="18" width="10" height="3" fill={SKIN_LIGHT} />

        {/* Eyebrows */}
        <rect
          x="26"
          y="22"
          width={isFeminine ? 3 : 4}
          height="1"
          fill={hair.shadow}
        />
        <rect
          x={isFeminine ? 35 : 34}
          y="22"
          width={isFeminine ? 3 : 4}
          height="1"
          fill={hair.shadow}
        />

        {/* Eyes */}
        {/* Left Eye */}
        <rect x="26" y="24" width="3" height="3" fill={OUTLINE} />
        <rect x="27" y="25" width="2" height="2" fill="#5E4335" />
        <rect x="26" y="24" width="1" height="1" fill="#FBF7EE" />
        {isFeminine && <rect x="25" y="24" width="1" height="1" fill={OUTLINE} />}

        {/* Right Eye */}
        <rect x="35" y="24" width="3" height="3" fill={OUTLINE} />
        <rect x="35" y="25" width="2" height="2" fill="#5E4335" />
        <rect x="35" y="24" width="1" height="1" fill="#FBF7EE" />
        {isFeminine && <rect x="38" y="24" width="1" height="1" fill={OUTLINE} />}

        {/* Subtle Cheek Warmth (Feminine) */}
        {isFeminine && (
          <>
            <rect x="25" y="28" width="2" height="1" fill={BLUSH} opacity="0.65" />
            <rect x="37" y="28" width="2" height="1" fill={BLUSH} opacity="0.65" />
          </>
        )}

        {/* Nose Shadow & Composed Mouth */}
        <rect x="31" y="27" width="1" height="1" fill={SKIN_SHADOW} />
        <rect x="30" y="30" width="4" height="1" fill="#B97B67" />
      </g>

      {/* ==================== 6. FRONT HAIR LAYER ==================== */}
      <g>
        {/* Shared Hair Crown Base */}
        <rect x="22" y="13" width="20" height="7" fill={OUTLINE} />
        <rect x="24" y="12" width="16" height="2" fill={OUTLINE} />
        <rect x="23" y="14" width="18" height="6" fill={hair.base} />
        <rect x="25" y="13" width="14" height="2" fill={hair.base} />
        {/* Crown pixel highlight band */}
        <rect x="26" y="15" width="4" height="1" fill={hair.highlight} />
        <rect x="33" y="15" width="5" height="1" fill={hair.highlight} />

        {hairstyle === 'shortBob' && (
          <>
            {/* Soft side-swept bangs & neat cheek framing */}
            <rect x="23" y="19" width="18" height="3" fill={hair.base} />
            <rect x="23" y="22" width="5" height="2" fill={hair.base} />
            <rect x="31" y="21" width="10" height="2" fill={hair.base} />
            <rect x="21" y="19" width="3" height="13" fill={hair.base} />
            <rect x="40" y="19" width="3" height="13" fill={hair.base} />
            <rect x="21" y="28" width="2" height="4" fill={hair.shadow} />
            <rect x="41" y="28" width="2" height="4" fill={hair.shadow} />
          </>
        )}

        {hairstyle === 'longStraight' && (
          <>
            {/* Refined straight Japanese fringe with center break */}
            <rect x="23" y="19" width="8" height="3" fill={hair.base} />
            <rect x="33" y="19" width="8" height="3" fill={hair.base} />
            <rect x="25" y="21" width="5" height="1" fill={hair.shadow} />
            <rect x="34" y="21" width="5" height="1" fill={hair.shadow} />
            {/* Front side locks */}
            <rect x="21" y="19" width="3" height="18" fill={hair.base} />
            <rect x="40" y="19" width="3" height="18" fill={hair.base} />
            <rect x="21" y="35" width="2" height="4" fill={hair.shadow} />
            <rect x="41" y="35" width="2" height="4" fill={hair.shadow} />
          </>
        )}

        {hairstyle === 'wavyMedium' && (
          <>
            {/* Wispy airy bangs */}
            <rect x="23" y="19" width="6" height="3" fill={hair.base} />
            <rect x="30" y="19" width="4" height="2" fill={hair.base} />
            <rect x="36" y="19" width="5" height="3" fill={hair.base} />
            {/* Soft wavy cheek locks */}
            <rect x="20" y="19" width="4" height="12" fill={hair.base} />
            <rect x="40" y="19" width="4" height="12" fill={hair.base} />
            <rect x="21" y="30" width="3" height="4" fill={hair.highlight} />
            <rect x="40" y="30" width="3" height="4" fill={hair.highlight} />
          </>
        )}

        {hairstyle === 'sidePart' && (
          <>
            {/* Crisp 1996 side-parted short hair */}
            <rect x="23" y="19" width="11" height="3" fill={hair.base} />
            <rect x="36" y="19" width="5" height="2" fill={hair.base} />
            <rect x="23" y="21" width="7" height="1" fill={hair.shadow} />
            <rect x="22" y="19" width="2" height="6" fill={hair.base} />
            <rect x="40" y="19" width="2" height="6" fill={hair.base} />
          </>
        )}

        {hairstyle === 'fluffyCurtain' && (
          <>
            {/* Iconic 90s center-parted fluffy curtain hair */}
            <rect x="22" y="12" width="20" height="2" fill={OUTLINE} />
            <rect x="23" y="13" width="18" height="3" fill={hair.base} />
            <rect x="26" y="14" width="4" height="1" fill={hair.highlight} />
            <rect x="34" y="14" width="4" height="1" fill={hair.highlight} />
            {/* Curtain swoops left & right */}
            <rect x="21" y="18" width="9" height="4" fill={hair.base} />
            <rect x="34" y="18" width="9" height="4" fill={hair.base} />
            <rect x="21" y="22" width="4" height="4" fill={hair.shadow} />
            <rect x="39" y="22" width="4" height="4" fill={hair.shadow} />
          </>
        )}

        {hairstyle === 'ponytail' && (
          <>
            {/* Pulled-back sleek crown + delicate framing side strands */}
            <rect x="23" y="18" width="7" height="3" fill={hair.base} />
            <rect x="34" y="18" width="7" height="3" fill={hair.base} />
            <rect x="22" y="20" width="2" height="8" fill={hair.base} />
            <rect x="40" y="20" width="2" height="8" fill={hair.base} />
          </>
        )}
      </g>

      {/* ==================== 7. FRONT ACCESSORIES LAYER ==================== */}
      {/* Glasses */}
      {hasGlasses && (
        <g>
          {/* Left frame */}
          <rect x="25" y="23" width="5" height="1" fill="#4E3426" />
          <rect x="25" y="27" width="5" height="1" fill="#4E3426" />
          <rect x="25" y="24" width="1" height="3" fill="#4E3426" />
          <rect x="29" y="24" width="1" height="3" fill="#4E3426" />
          {/* Bridge */}
          <rect x="30" y="25" width="4" height="1" fill="#4E3426" />
          {/* Right frame */}
          <rect x="34" y="23" width="5" height="1" fill="#4E3426" />
          <rect x="34" y="27" width="5" height="1" fill="#4E3426" />
          <rect x="34" y="24" width="1" height="3" fill="#4E3426" />
          <rect x="38" y="24" width="1" height="3" fill="#4E3426" />
          {/* Subtle glass glint */}
          <rect x="28" y="24" width="1" height="1" fill="#FBF7EE" opacity="0.85" />
          <rect x="37" y="24" width="1" height="1" fill="#FBF7EE" opacity="0.85" />
        </g>
      )}

      {/* Hairpin / Amber Hair Accessory */}
      {hasHairpin && (
        <g>
          <rect x="36" y="18" width="6" height="4" fill={OUTLINE} />
          <rect x="37" y="19" width="4" height="2" fill="#D97838" />
          <rect x="38" y="19" width="2" height="1" fill="#FBF7EE" />
        </g>
      )}

      {/* Olive-Green 1996 Newsboy / Beret Cap */}
      {hasHat && (
        <g>
          <rect x="22" y="9" width="20" height="7" fill={OUTLINE} />
          <rect x="20" y="12" width="24" height="5" fill={OUTLINE} />
          <rect x="23" y="10" width="18" height="5" fill="#556B4E" />
          <rect x="21" y="13" width="22" height="3" fill="#556B4E" />
          {/* Crown highlight */}
          <rect x="25" y="11" width="11" height="1" fill="#738D6B" />
          {/* Top button */}
          <rect x="31" y="8" width="2" height="2" fill="#3B2B22" />
          {/* Brim band */}
          <rect x="20" y="16" width="24" height="2" fill="#3B2B22" />
          <rect x="22" y="15" width="20" height="1" fill="#3E5138" />
        </g>
      )}
    </svg>
  );
}

import { NpcEmotion } from '../types/game';

interface StationMasterSpriteProps {
  emotion?: NpcEmotion;
  framing?: 'full' | 'portrait';
  className?: string;
}

const OUTLINE = '#3B2B22';
const SKIN_BASE = '#EBC29F';
const SKIN_LIGHT = '#F6D6B8';
const SKIN_SHADOW = '#CA9974';
const HAIR_GRAY = '#5B5652';
const HAIR_SILVER = '#9E9A94';
const UNIFORM_BASE = '#3C4A42';
const UNIFORM_LIGHT = '#52655A';
const UNIFORM_SHADOW = '#29332D';
const BRASS = '#E2A64F';
const BRASS_SHADOW = '#B27A2C';
const CAP_BAND = '#D97838';
const SHIRT = '#F5EFE2';
const TIE = '#6B4E3D';
const TROUSERS = '#323A36';

export const NPC_EMOTION_LABELS: Record<
  NpcEmotion,
  { zh: string; en: string }
> = {
  Calm: { zh: '沉穩', en: 'Calm' },
  Happy: { zh: '開心', en: 'Happy' },
  Curious: { zh: '好奇', en: 'Curious' },
  Surprised: { zh: '驚訝', en: 'Surprised' },
  Sad: { zh: '懷念', en: 'Sad' },
};

export function StationMasterSprite({
  emotion = 'Calm',
  framing = 'full',
  className = '',
}: StationMasterSpriteProps) {
  const viewBox = framing === 'portrait' ? '12 4 40 42' : '0 0 64 96';

  return (
    <svg
      viewBox={viewBox}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`車站管理員 16-bit 像素立繪（${NPC_EMOTION_LABELS[emotion].zh}）`}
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

      {/* ==================== 1. BODY & UNIFORM (FULL) ==================== */}
      {framing === 'full' && (
        <g>
          {/* Polished Leather Work Shoes */}
          <rect x="22" y="81" width="9" height="6" fill={OUTLINE} />
          <rect x="33" y="81" width="9" height="6" fill={OUTLINE} />
          <rect x="23" y="82" width="7" height="4" fill="#4B362A" />
          <rect x="34" y="82" width="7" height="4" fill="#4B362A" />
          <rect x="24" y="82" width="3" height="1" fill="#7D5D4B" />
          <rect x="35" y="82" width="3" height="1" fill="#7D5D4B" />

          {/* Pressed Railway Trousers */}
          <rect x="23" y="64" width="18" height="18" fill={OUTLINE} />
          <rect x="24" y="65" width="7" height="16" fill={TROUSERS} />
          <rect x="33" y="65" width="7" height="16" fill={TROUSERS} />
          <rect x="31" y="69" width="2" height="12" fill={OUTLINE} />
          <rect x="25" y="66" width="2" height="14" fill="#46514B" />
          <rect x="34" y="66" width="2" height="14" fill="#46514B" />

          {/* Arms & Sleeves */}
          {/* Left arm resting calmly */}
          <rect x="16" y="45" width="7" height="19" fill={OUTLINE} />
          <rect x="17" y="46" width="5" height="16" fill={UNIFORM_BASE} />
          <rect x="17" y="46" width="2" height="13" fill={UNIFORM_LIGHT} />
          <rect x="17" y="59" width="5" height="2" fill={BRASS} />
          {/* Left hand */}
          <rect x="17" y="62" width="5" height="5" fill={OUTLINE} />
          <rect x="18" y="63" width="3" height="3" fill={SKIN_BASE} />

          {/* Right arm holding wooden station clipboard / schedule */}
          <rect x="41" y="45" width="7" height="19" fill={OUTLINE} />
          <rect x="42" y="46" width="5" height="16" fill={UNIFORM_BASE} />
          <rect x="45" y="46" width="2" height="14" fill={UNIFORM_SHADOW} />
          <rect x="42" y="59" width="5" height="2" fill={BRASS} />
          {/* Right hand */}
          <rect x="42" y="62" width="5" height="5" fill={OUTLINE} />
          <rect x="43" y="63" width="3" height="3" fill={SKIN_BASE} />

          {/* Small wooden timetable clipboard tucked at right hand */}
          <rect x="44" y="57" width="8" height="11" fill={OUTLINE} />
          <rect x="45" y="58" width="6" height="9" fill="#A8896C" />
          <rect x="46" y="59" width="4" height="7" fill="#F5EFE2" />
          <rect x="47" y="57" width="2" height="2" fill={BRASS} />
          <rect x="47" y="61" width="2" height="1" fill="#6B4E3D" />
          <rect x="47" y="63" width="2" height="1" fill="#6B4E3D" />
        </g>
      )}

      {/* ==================== 2. TORSO & JACKET (VISIBLE IN BOTH) ==================== */}
      <g>
        {/* Jacket outline */}
        <rect x="20" y="42" width="24" height="25" fill={OUTLINE} />
        <rect x="21" y="43" width="22" height="23" fill={UNIFORM_BASE} />
        {/* Shoulder highlights & lapel depth */}
        <rect x="21" y="43" width="6" height="22" fill={UNIFORM_LIGHT} />
        <rect x="38" y="43" width="5" height="22" fill={UNIFORM_SHADOW} />
        {/* Shoulder epaulettes with brass dot */}
        <rect x="21" y="43" width="5" height="2" fill={UNIFORM_SHADOW} />
        <rect x="38" y="43" width="5" height="2" fill={UNIFORM_SHADOW} />
        <rect x="24" y="43" width="1" height="1" fill={BRASS} />
        <rect x="39" y="43" width="1" height="1" fill={BRASS} />

        {/* Cream shirt V-collar + warm brown tie */}
        <rect x="27" y="42" width="10" height="3" fill={SHIRT} />
        <rect x="28" y="45" width="8" height="4" fill={SHIRT} />
        <rect x="29" y="49" width="6" height="3" fill={SHIRT} />
        <rect x="31" y="44" width="2" height="8" fill={TIE} />
        <rect x="30" y="44" width="4" height="2" fill="#543B2E" />

        {/* Lapel creases */}
        <rect x="26" y="45" width="2" height="5" fill={UNIFORM_SHADOW} />
        <rect x="36" y="45" width="2" height="5" fill={UNIFORM_SHADOW} />
        <rect x="28" y="50" width="2" height="3" fill={UNIFORM_SHADOW} />
        <rect x="34" y="50" width="2" height="3" fill={UNIFORM_SHADOW} />

        {/* Brass jacket buttons */}
        <rect x="31" y="54" width="2" height="2" fill={BRASS} />
        <rect x="31" y="59" width="2" height="2" fill={BRASS} />
        <rect x="32" y="55" width="1" height="1" fill={BRASS_SHADOW} />
        <rect x="32" y="60" width="1" height="1" fill={BRASS_SHADOW} />

        {/* Left chest brass pocket badge & pocket watch chain */}
        <rect x="35" y="51" width="5" height="2" fill={UNIFORM_SHADOW} />
        <rect x="36" y="49" width="3" height="2" fill={BRASS} />
        <rect x="24" y="59" width="5" height="2" fill={UNIFORM_SHADOW} />
        <rect x="27" y="57" width="4" height="1" fill={BRASS} />
      </g>

      {/* ==================== 3. NECK, HEAD & SALT-AND-PEPPER HAIR ==================== */}
      <g>
        {/* Neck */}
        <rect x="28" y="38" width="8" height="5" fill={OUTLINE} />
        <rect x="29" y="38" width="6" height="4" fill={SKIN_SHADOW} />
        <rect x="30" y="38" width="4" height="3" fill={SKIN_BASE} />

        {/* Side hair & ears */}
        <rect x="19" y="22" width="26" height="14" fill={OUTLINE} />
        <rect x="20" y="23" width="3" height="9" fill={HAIR_GRAY} />
        <rect x="41" y="23" width="3" height="9" fill={HAIR_GRAY} />
        {/* Silver temples */}
        <rect x="20" y="26" width="2" height="4" fill={HAIR_SILVER} />
        <rect x="42" y="26" width="2" height="4" fill={HAIR_SILVER} />
        {/* Ears */}
        <rect x="20" y="28" width="2" height="4" fill={SKIN_BASE} />
        <rect x="42" y="28" width="2" height="4" fill={SKIN_SHADOW} />

        {/* Face Base */}
        <rect x="22" y="21" width="20" height="18" fill={OUTLINE} />
        <rect x="23" y="22" width="18" height="16" fill={SKIN_BASE} />
        {/* Forehead & cheekbone warm lighting */}
        <rect x="24" y="22" width="14" height="3" fill={SKIN_LIGHT} />
        <rect x="23" y="35" width="18" height="3" fill={SKIN_SHADOW} />
        <rect x="39" y="24" width="2" height="12" fill={SKIN_SHADOW} />
        {/* Subtle laugh lines / maturity details */}
        <rect x="24" y="30" width="2" height="1" fill={SKIN_SHADOW} />
        <rect x="38" y="30" width="2" height="1" fill={SKIN_SHADOW} />
        {/* Nose */}
        <rect x="31" y="29" width="2" height="2" fill={SKIN_SHADOW} />
      </g>

      {/* ==================== 4. EXPRESSIVE FACIAL FEATURES (5 EMOTIONS) ==================== */}
      <g>
        {/* CALM: Warm, steady eyes & gentle composed smile under neat mustache */}
        {emotion === 'Calm' && (
          <>
            {/* Brows */}
            <rect x="25" y="25" width="5" height="1" fill={HAIR_GRAY} />
            <rect x="34" y="25" width="5" height="1" fill={HAIR_GRAY} />
            {/* Eyes */}
            <rect x="26" y="27" width="3" height="2" fill={OUTLINE} />
            <rect x="35" y="27" width="3" height="2" fill={OUTLINE} />
            <rect x="26" y="27" width="1" height="1" fill="#FBF7EE" />
            <rect x="35" y="27" width="1" height="1" fill="#FBF7EE" />
            {/* Neat salt-and-pepper mustache */}
            <rect x="27" y="32" width="10" height="2" fill={HAIR_GRAY} />
            <rect x="28" y="32" width="3" height="1" fill={HAIR_SILVER} />
            <rect x="34" y="32" width="2" height="1" fill={HAIR_SILVER} />
            {/* Gentle calm smile */}
            <rect x="29" y="35" width="6" height="1" fill={OUTLINE} />
          </>
        )}

        {/* HAPPY: Smiling crescent eyes, warm rosy cheeks, cheerful open smile */}
        {emotion === 'Happy' && (
          <>
            {/* Raised friendly brows */}
            <rect x="25" y="24" width="5" height="1" fill={HAIR_GRAY} />
            <rect x="34" y="24" width="5" height="1" fill={HAIR_GRAY} />
            {/* Warm smiling arc eyes */}
            <rect x="26" y="27" width="3" height="1" fill={OUTLINE} />
            <rect x="25" y="28" width="1" height="1" fill={OUTLINE} />
            <rect x="29" y="28" width="1" height="1" fill={OUTLINE} />
            <rect x="35" y="27" width="3" height="1" fill={OUTLINE} />
            <rect x="34" y="28" width="1" height="1" fill={OUTLINE} />
            <rect x="38" y="28" width="1" height="1" fill={OUTLINE} />
            {/* Warm cheeks */}
            <rect x="24" y="30" width="3" height="2" fill="#DE9A86" opacity="0.65" />
            <rect x="37" y="30" width="3" height="2" fill="#DE9A86" opacity="0.65" />
            {/* Mustache lifted slightly */}
            <rect x="27" y="32" width="10" height="2" fill={HAIR_GRAY} />
            <rect x="28" y="32" width="3" height="1" fill={HAIR_SILVER} />
            {/* Warm hearty smile */}
            <rect x="28" y="34" width="1" height="1" fill={OUTLINE} />
            <rect x="35" y="34" width="1" height="1" fill={OUTLINE} />
            <rect x="29" y="35" width="6" height="1" fill={OUTLINE} />
            <rect x="30" y="34" width="4" height="1" fill="#FBF7EE" />
          </>
        )}

        {/* CURIOUS: One brow raised inquisitively, attentive eyes glancing, thoughtful mouth */}
        {emotion === 'Curious' && (
          <>
            {/* Asymmetric inquisitive brows */}
            <rect x="25" y="25" width="5" height="1" fill={HAIR_GRAY} />
            <rect x="34" y="24" width="4" height="1" fill={HAIR_GRAY} />
            <rect x="38" y="25" width="1" height="1" fill={HAIR_GRAY} />
            {/* Attentive slightly wider eyes */}
            <rect x="26" y="27" width="3" height="3" fill={OUTLINE} />
            <rect x="35" y="26" width="3" height="3" fill={OUTLINE} />
            <rect x="28" y="27" width="1" height="1" fill="#FBF7EE" />
            <rect x="37" y="26" width="1" height="1" fill="#FBF7EE" />
            {/* Mustache */}
            <rect x="27" y="32" width="10" height="2" fill={HAIR_GRAY} />
            <rect x="29" y="32" width="3" height="1" fill={HAIR_SILVER} />
            {/* Small contemplative mouth shifted slightly */}
            <rect x="30" y="35" width="4" height="1" fill={OUTLINE} />
            <rect x="34" y="34" width="1" height="1" fill={OUTLINE} />
          </>
        )}

        {/* SURPRISED: Both brows high, wide bright eyes, rounded surprised mouth */}
        {emotion === 'Surprised' && (
          <>
            {/* High brows */}
            <rect x="25" y="23" width="5" height="1" fill={HAIR_GRAY} />
            <rect x="34" y="23" width="5" height="1" fill={HAIR_GRAY} />
            {/* Wide eyes with sclera highlight */}
            <rect x="25" y="26" width="4" height="3" fill="#FBF7EE" />
            <rect x="35" y="26" width="4" height="3" fill="#FBF7EE" />
            <rect x="26" y="26" width="3" height="3" fill={OUTLINE} />
            <rect x="35" y="26" width="3" height="3" fill={OUTLINE} />
            <rect x="26" y="26" width="1" height="1" fill="#FBF7EE" />
            <rect x="35" y="26" width="1" height="1" fill="#FBF7EE" />
            {/* Mustache */}
            <rect x="27" y="32" width="10" height="2" fill={HAIR_GRAY} />
            <rect x="28" y="32" width="3" height="1" fill={HAIR_SILVER} />
            {/* Small surprised "o" mouth */}
            <rect x="30" y="34" width="4" height="3" fill={OUTLINE} />
            <rect x="31" y="35" width="2" height="1" fill="#8C4838" />
          </>
        )}

        {/* SAD / NOSTALGIC: Gently sloped brows, downcast eyes, wistful mouth */}
        {emotion === 'Sad' && (
          <>
            {/* Sloped nostalgic eyebrows */}
            <rect x="25" y="26" width="2" height="1" fill={HAIR_GRAY} />
            <rect x="27" y="25" width="3" height="1" fill={HAIR_GRAY} />
            <rect x="34" y="25" width="3" height="1" fill={HAIR_GRAY} />
            <rect x="37" y="26" width="2" height="1" fill={HAIR_GRAY} />
            {/* Downcast soft eyes */}
            <rect x="26" y="28" width="3" height="2" fill={OUTLINE} />
            <rect x="35" y="28" width="3" height="2" fill={OUTLINE} />
            <rect x="26" y="29" width="1" height="1" fill="#B5C7D0" />
            <rect x="35" y="29" width="1" height="1" fill="#B5C7D0" />
            {/* Mustache angled slightly down at edges */}
            <rect x="27" y="32" width="10" height="2" fill={HAIR_GRAY} />
            <rect x="26" y="33" width="1" height="1" fill={HAIR_GRAY} />
            <rect x="37" y="33" width="1" height="1" fill={HAIR_GRAY} />
            <rect x="29" y="32" width="3" height="1" fill={HAIR_SILVER} />
            {/* Wistful downturned mouth */}
            <rect x="30" y="35" width="4" height="1" fill={OUTLINE} />
            <rect x="29" y="36" width="1" height="1" fill={OUTLINE} />
            <rect x="34" y="36" width="1" height="1" fill={OUTLINE} />
          </>
        )}
      </g>

      {/* ==================== 5. 1996 JAPANESE STATIONMASTER PEAKED CAP ==================== */}
      <g>
        {/* Cap crown */}
        <rect x="19" y="10" width="26" height="8" fill={OUTLINE} />
        <rect x="21" y="9" width="22" height="2" fill={OUTLINE} />
        <rect x="20" y="11" width="24" height="6" fill={UNIFORM_BASE} />
        <rect x="22" y="10" width="20" height="2" fill={UNIFORM_LIGHT} />
        {/* Warm orange-gold railway rank band */}
        <rect x="20" y="17" width="24" height="3" fill={OUTLINE} />
        <rect x="21" y="17" width="22" height="2" fill={CAP_BAND} />
        <rect x="21" y="19" width="22" height="1" fill={BRASS} />
        {/* Brass railway winged emblem at center */}
        <rect x="29" y="12" width="6" height="4" fill={OUTLINE} />
        <rect x="30" y="13" width="4" height="2" fill={BRASS} />
        <rect x="31" y="12" width="2" height="1" fill="#FCE5B3" />
        {/* Dark lacquered peaked visor */}
        <rect x="18" y="20" width="28" height="3" fill={OUTLINE} />
        <rect x="20" y="21" width="24" height="1" fill="#52463F" />
        <rect x="22" y="20" width="10" height="1" fill="#73655C" />
      </g>
    </svg>
  );
}

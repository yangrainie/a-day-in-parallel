import { useCallback, useState } from 'react';
import {
  ACCESSORY_OPTIONS,
  GENDER_OPTIONS,
  HAIR_COLOR_OPTIONS,
  HAIRSTYLE_OPTIONS,
  OUTFIT_OPTIONS,
  SHOE_OPTIONS,
} from '../data/characterOptions';
import {
  AccessoryId,
  CharacterProfile,
  GenderPresentation,
  HairColorId,
  HairstyleId,
  OutfitId,
  ShoeId,
} from '../types/game';

const STORAGE_KEY = 'a_day_in_parallel_character_v1';

const VALID_GENDERS = new Set<GenderPresentation>(
  GENDER_OPTIONS.map((o) => o.id)
);
const VALID_HAIRSTYLES = new Set<HairstyleId>(
  HAIRSTYLE_OPTIONS.map((o) => o.id)
);
const VALID_HAIR_COLORS = new Set<HairColorId>(
  HAIR_COLOR_OPTIONS.map((o) => o.id)
);
const VALID_OUTFITS = new Set<OutfitId>(OUTFIT_OPTIONS.map((o) => o.id));
const VALID_SHOES = new Set<ShoeId>(SHOE_OPTIONS.map((o) => o.id));
const VALID_ACCESSORIES = new Set<AccessoryId>(
  ACCESSORY_OPTIONS.map((o) => o.id)
);

export function derivePlayerId(name: string): string {
  const normalized = name.trim().toLowerCase() || '旅人';
  return `player:${normalized}`;
}

function parseStoredCharacter(raw: string): CharacterProfile | null {
  try {
    const parsed = JSON.parse(raw) as Partial<CharacterProfile>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.name !== 'string' || parsed.name.trim().length === 0) {
      return null;
    }
    if (
      !parsed.genderPresentation ||
      !VALID_GENDERS.has(parsed.genderPresentation)
    ) {
      return null;
    }
    if (!parsed.hairstyle || !VALID_HAIRSTYLES.has(parsed.hairstyle)) {
      return null;
    }
    if (!parsed.hairColor || !VALID_HAIR_COLORS.has(parsed.hairColor)) {
      return null;
    }
    if (!parsed.outfit || !VALID_OUTFITS.has(parsed.outfit)) {
      return null;
    }
    if (!parsed.shoes || !VALID_SHOES.has(parsed.shoes)) {
      return null;
    }

    const accessories = Array.isArray(parsed.accessories)
      ? Array.from(
          new Set(
            parsed.accessories.filter((item): item is AccessoryId =>
              VALID_ACCESSORIES.has(item as AccessoryId)
            )
          )
        )
      : [];

    const trimmedName = parsed.name.trim();
    return {
      playerId: derivePlayerId(trimmedName),
      name: trimmedName,
      genderPresentation: parsed.genderPresentation,
      hairstyle: parsed.hairstyle,
      hairColor: parsed.hairColor,
      outfit: parsed.outfit,
      shoes: parsed.shoes,
      accessories,
    };
  } catch {
    return null;
  }
}

function loadInitialCharacter(): CharacterProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return parseStoredCharacter(raw);
  } catch {
    return null;
  }
}

export function useCharacterProfile() {
  const [character, setCharacter] = useState<CharacterProfile | null>(
    loadInitialCharacter
  );

  const saveCharacter = useCallback((profile: CharacterProfile) => {
    const trimmedName = profile.name.trim();
    const normalized: CharacterProfile = {
      ...profile,
      playerId: derivePlayerId(trimmedName),
      name: trimmedName,
      accessories: Array.from(new Set(profile.accessories)),
    };
    setCharacter(normalized);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // Ignore storage quota or sandbox restrictions
    }
  }, []);

  return {
    character,
    saveCharacter,
  };
}

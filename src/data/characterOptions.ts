import {
  AccessoryId,
  CharacterProfile,
  GenderPresentation,
  HairColorId,
  HairstyleId,
  OutfitId,
  ShoeId,
} from '../types/game';

export interface OptionMeta<T extends string> {
  id: T;
  label: string;
  sublabel?: string;
}

export interface HairColorMeta extends OptionMeta<HairColorId> {
  base: string;
  highlight: string;
  shadow: string;
}

export const GENDER_OPTIONS: OptionMeta<GenderPresentation>[] = [
  { id: 'feminine', label: 'Feminine', sublabel: '柔和輪廓' },
  { id: 'masculine', label: 'Masculine', sublabel: '俐落輪廓' },
];

export const HAIRSTYLE_OPTIONS: OptionMeta<HairstyleId>[] = [
  { id: 'shortBob', label: '日系短鮑伯', sublabel: 'Short Bob' },
  { id: 'longStraight', label: '直順長髮', sublabel: 'Long Straight' },
  { id: 'wavyMedium', label: '微捲中長髮', sublabel: 'Wavy Medium' },
  { id: 'sidePart', label: '復古側分', sublabel: 'Side Part' },
  { id: 'fluffyCurtain', label: '90s 中分短髮', sublabel: 'Curtain Cut' },
  { id: 'ponytail', label: '低束馬尾', sublabel: 'Low Ponytail' },
];

export const HAIR_COLOR_OPTIONS: HairColorMeta[] = [
  {
    id: 'black',
    label: '黑色',
    base: '#312A28',
    highlight: '#4F4541',
    shadow: '#1E1918',
  },
  {
    id: 'darkBrown',
    label: '深棕',
    base: '#543A2C',
    highlight: '#755441',
    shadow: '#362319',
  },
  {
    id: 'lightBrown',
    label: '淺棕',
    base: '#996F4C',
    highlight: '#BC926C',
    shadow: '#6D4C31',
  },
  {
    id: 'blonde',
    label: '金色',
    base: '#D6AE68',
    highlight: '#F0D090',
    shadow: '#A78040',
  },
  {
    id: 'reddishBrown',
    label: '紅棕',
    base: '#8F4634',
    highlight: '#B6654E',
    shadow: '#5F2B1E',
  },
];

export const OUTFIT_OPTIONS: OptionMeta<OutfitId>[] = [
  {
    id: 'academy',
    label: '日系學院風',
    sublabel: '針織背心與領結襯衫',
  },
  {
    id: 'casual',
    label: '復古休閒風',
    sublabel: '暖橘格紋外搭與丹寧',
  },
  {
    id: 'indie',
    label: '日系文青風',
    sublabel: '橄欖綠開襟衫與奶茶高領',
  },
  {
    id: 'street',
    label: '復古街頭風',
    sublabel: '90s 拼色運動夾克與工裝褲',
  },
];

export const SHOE_OPTIONS: OptionMeta<ShoeId>[] = [
  { id: 'loafers', label: '復古樂福鞋' },
  { id: 'canvas', label: '帆布鞋' },
  { id: 'boots', label: '棕色短靴' },
  { id: 'trainers', label: '復古運動鞋' },
];

export const ACCESSORY_OPTIONS: OptionMeta<AccessoryId>[] = [
  { id: 'glasses', label: '復古眼鏡' },
  { id: 'hat', label: '橄欖綠報童帽' },
  { id: 'hairpin', label: '暖橘髮飾' },
  { id: 'bag', label: '帆布斜背包' },
];

export const DEFAULT_CHARACTER_DRAFT: CharacterProfile = {
  name: '',
  genderPresentation: 'feminine',
  hairstyle: 'shortBob',
  hairColor: 'darkBrown',
  outfit: 'indie',
  shoes: 'loafers',
  accessories: ['bag'],
};

export function getHairColorMeta(id: HairColorId): HairColorMeta {
  return (
    HAIR_COLOR_OPTIONS.find((item) => item.id === id) ?? HAIR_COLOR_OPTIONS[1]
  );
}

export function getOptionLabel<T extends string>(
  list: OptionMeta<T>[],
  id: T
): string {
  return list.find((item) => item.id === id)?.label ?? id;
}

export function createRandomCharacter(currentName: string): CharacterProfile {
  const pick = <T,>(arr: T[]): T =>
    arr[Math.floor(Math.random() * arr.length)];

  const accessoryPool: AccessoryId[] = ['glasses', 'hat', 'hairpin', 'bag'];
  const accessories = accessoryPool.filter(() => Math.random() < 0.42);
  if (accessories.length === 0) {
    accessories.push(pick(accessoryPool));
  }

  return {
    name: currentName,
    genderPresentation: pick(GENDER_OPTIONS).id,
    hairstyle: pick(HAIRSTYLE_OPTIONS).id,
    hairColor: pick(HAIR_COLOR_OPTIONS).id,
    outfit: pick(OUTFIT_OPTIONS).id,
    shoes: pick(SHOE_OPTIONS).id,
    accessories,
  };
}

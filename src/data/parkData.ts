export type ParkObjectId =
  | 'parkBench'
  | 'pond'
  | 'bulletinBoard'
  | 'largeTree'
  | 'swing';

export interface ParkHotspot {
  id: ParkObjectId;
  nameEn: string;
  nameZh: string;
  hoverHint: string;
  timeCostNote: string;
  hitbox: {
    left: number; // %
    top: number; // %
    width: number; // %
    height: number; // %
  };
  pin: {
    left: number; // %
    top: number; // %
  };
  tooltipBelow?: boolean;
}

export interface ParkNoticeItem {
  id: string;
  category: string;
  title: string;
  date: string;
  issuer: string;
  body: string;
}

export interface LargeTreeObservation {
  id: string;
  label: string;
  title: string;
  description: string;
  sensoryNote: string;
}

export interface SwingPaceOption {
  id: string;
  label: string;
  subtitle: string;
  reflection: string;
}

export const PARK_SCENE_IMAGE_SRC =
  '/src/assets/images/loc_park_1996_1796124542602.jpg';

export const PARK_HOTSPOTS: ParkHotspot[] = [
  {
    id: 'parkBench',
    nameEn: 'Park Bench',
    nameZh: '公園長椅',
    hoverHint: '在樹蔭木椅坐下休息、觀察經過的鎮民',
    timeCostNote: '查看不耗時 · 坐下休息 +15 分鐘',
    hitbox: { left: 75.5, top: 58.0, width: 21.5, height: 37.0 },
    pin: { left: 86.2, top: 65.5 },
  },
  {
    id: 'pond',
    nameEn: 'Park Pond',
    nameZh: '池塘',
    hoverHint: '俯看清澈池面、小魚游動與光影倒映',
    timeCostNote: '觀察不耗時 · 靜靜發呆 +10 分鐘',
    hitbox: { left: 29.5, top: 44.0, width: 23.8, height: 28.5 },
    pin: { left: 41.4, top: 53.5 },
  },
  {
    id: 'bulletinBoard',
    nameEn: 'Bulletin Board',
    nameZh: '公告欄',
    hoverHint: '閱讀 1996 年小鎮社區活動與失物招領',
    timeCostNote: '不消耗時間',
    hitbox: { left: 14.0, top: 46.2, width: 13.0, height: 24.2 },
    pin: { left: 20.5, top: 47.5 },
  },
  {
    id: 'largeTree',
    nameEn: 'Large Tree',
    nameZh: '大樹',
    hoverHint: '仰望濃密樹冠、灑落陽光與午後微風',
    timeCostNote: '不消耗時間',
    hitbox: { left: 72.0, top: 6.0, width: 25.5, height: 38.0 },
    pin: { left: 84.8, top: 24.0 },
    tooltipBelow: true,
  },
  {
    id: 'swing',
    nameEn: 'Park Swing',
    nameZh: '鞦韆',
    hoverHint: '坐上懷舊木座鞦韆，迎著微風輕輕擺盪',
    timeCostNote: '查看不耗時 · 盪鞦韆 +10 分鐘',
    hitbox: { left: 56.5, top: 38.5, width: 15.2, height: 24.0 },
    pin: { left: 64.1, top: 39.8 },
  },
];

export function getParkBenchAtmosphere(gameTimeMinutes: number): {
  periodLabel: string;
  passersbyScene: string;
} {
  if (gameTimeMinutes < 14 * 60 + 30) {
    return {
      periodLabel: '初午後・林蔭微涼',
      passersbyScene:
        '三張原木長椅安靜擺在大樹濃密的陰影底下。一位推著嬰兒車的年輕媽媽正慢慢繞過噴水池，兩隻麻雀蹦跳著落在細砂小徑上啄食麵包屑。',
    };
  }
  if (gameTimeMinutes < 16 * 60 + 15) {
    return {
      periodLabel: '午後三點・緩慢日常',
      passersbyScene:
        '戴著草帽的老爺爺牽著一隻悠哉的柴犬從木柵欄旁走過，遠處傳來小學生放學回家的清脆笑聲。涼風吹過樹梢，地上的碎葉影也跟著晃動起來。',
    };
  }
  return {
    periodLabel: '晚午後・金黃樹影',
    passersbyScene:
      '斜陽替深色瓦片屋頂鍍上暖橘光邊，下班回家的鎮民偶爾會繞進公園抄近路。長椅的木紋透著白日留下的淡淡餘溫，整個廣場顯得格外安詳。',
  };
}

export const PARK_BENCH_REFLECTIONS: string[] = [
  '你在樹蔭下的木長椅坐了下來，雙腳輕輕放鬆。看著一對提著菜籃聊天的鄰居從面前慢慢走過，感覺時間在這座公園裡溫柔地慢了半拍。',
  '靠在略帶歲月木紋的椅背上，聽著遠處噴水池細碎的水聲與高處的夏末蟬鳴。什麼也不用想，光是觀察來往人們輕鬆的神情就讓人心安。',
  '一隻橘貓悄悄沿著木柵欄邊緣走過，停在對面陽光處伸了個大懶腰。你在長椅上靜靜待滿十五分鐘，心裡裝滿了平靜的餘裕。',
  '微風拂過臉頰，帶來青草與泥土的清香。望著湛藍天空裡緩慢飄移的積雲，你覺得這個 1996 年的午後彷彿可以一直延續下去。',
];

export function getPondAtmosphere(gameTimeMinutes: number): {
  lightLabel: string;
  waterDescription: string;
} {
  if (gameTimeMinutes < 15 * 60) {
    return {
      lightLabel: '晴日水波・清澈倒影',
      waterDescription:
        '清涼的池水在正午後陽光下閃著細碎銀光，石造水池裡可以清楚看見四五尾橘白與金黃色的小魚悠閒游過水紋之間，偶爾輕啄落入水面的細小樹葉。',
    };
  }
  if (gameTimeMinutes < 16 * 60 + 30) {
    return {
      lightLabel: '微風漣漪・樹影搖曳',
      waterDescription:
        '午後微風吹起一圈圈細緻漣漪，水面倒映著蒼鬱的橄欖綠樹冠與白雲。池底的小魚成群沿著石壁陰影處緩緩巡游，潺潺水聲讓周圍顯得格外寧靜。',
    };
  }
  return {
    lightLabel: '暖陽映水・琥珀水色',
    waterDescription:
      '漸斜的暖橘日光灑在水面上，池水泛出溫柔的琥珀光澤。游動的小魚在波光裡忽隱忽現，偶爾有蜻蜓低飛點過水面，留下一道轉瞬即逝的圓弧。',
  };
}

export const POND_SOLITUDE_REFLECTIONS: string[] = [
  '你蹲在微涼的石造池緣旁，靜靜看著水裡的橘色小魚一圈又一圈地游動。世界彷彿縮小成這片清澈水面，心裡也跟著平靜無波。',
  '水花落進池面的細碎節奏像一段天然的白噪音。獨自望著倒映在水中的藍天與樹影發呆十分鐘，思緒不知不覺變得輕盈清澈。',
  '一片嫩綠小葉隨風飄落池面，幾尾好奇的小魚立刻游過來輕輕碰了一下又散開。你在池畔露出了淺淺微笑，享受這份無人打擾的靜謐。',
];

export const PARK_BULLETIN_NOTICES: ParkNoticeItem[] = [
  {
    id: 'park-notice-market',
    category: '社區活動',
    title: '夏末噴水池手作市集與納涼茶席',
    date: '1996.08.24',
    issuer: '東側町內會・商店街自治會',
    body: '本週日下午於小鎮公園噴水池廣場舉行夏末手作市集，現場匯集舊書攤、手工棉布袋、木雕小物及冰涼麥茶奉茶席。活動自由參加，歡迎鎮民與遠道而來的旅人一同感受夏末微風。',
  },
  {
    id: 'park-notice-lost',
    category: '失物招領',
    title: '長椅遺失物：銀框老花眼鏡與刺繡手帕',
    date: '1996.08.21',
    issuer: '小鎮公園管理小組',
    body: '本週三傍晚於東側樹蔭長椅上拾獲一副銀色細框眼鏡及一條米白色格紋手帕，目前暫存於中央路口便利商店代收櫃檯。請失主或認識的鄰居前往領取。',
  },
  {
    id: 'park-notice-bonsai',
    category: '地方消息',
    title: '九月初・町民陽台盆栽交流會預告',
    date: '1996.08.18',
    issuer: '綠蔭園藝同好會',
    body: '每年入秋前最受期待的盆栽交流會將於 9 月 7 日上午在公園大樹下舉行！無論是新手照顧的小多肉還是栽種多年的紅葉楓樹，都歡迎帶來和鄰居交換心得與花器。',
  },
  {
    id: 'park-notice-pond',
    category: '公園提醒',
    title: '水池清掃完成與愛護小魚公告',
    date: '1996.08.12',
    issuer: '小鎮環境美化委員',
    body: '中央噴水池與小魚池已於本月中旬完成清淤換水，水質清澈見底。為維護池內小魚健康，請大家純粹欣賞水面風景，勿任意投餵麵包屑或零嘴，感謝配合。',
  },
];

export const LARGE_TREE_OBSERVATIONS: LargeTreeObservation[] = [
  {
    id: 'tree-canopy',
    label: '樹冠與陽光',
    title: '層層交疊的橄欖綠葉隙與碎金日光',
    description:
      '高大的老櫸樹伸展開寬闊樹冠，幾乎覆蓋了半條公園小徑。八月晴朗的陽光穿過密密麻麻的綠葉縫隙，在細砂地上鋪出一片會隨風呼吸的斑駁光影。',
    sensoryNote: '抬頭仰望時，嫩綠與深橄欖色葉片在藍天襯托下透著半透明的溫潤光澤。',
  },
  {
    id: 'tree-breeze',
    label: '午後微風',
    title: '掠過枝頭的清涼夏風與沙沙葉聲',
    description:
      '每當一陣風從遠方街道與民宅屋瓦間吹進公園，滿樹枝葉便會齊聲發出輕柔的沙沙響聲，瞬間帶走夏日午後殘留的暑氣。',
    sensoryNote: '風裡帶著淡淡樹葉青香，讓站在樹蔭下的旅人忍不住想多深呼吸幾次。',
  },
  {
    id: 'tree-trunk',
    label: '樹幹與蟬鳴',
    title: '刻滿歲月紋路的深棕樹皮與夏末蟬聲',
    description:
      '粗壯的樹幹需要兩個人合抱才圍得起來，粗糙溫潤的樹皮間藏著一兩枚剛蛻下的透明蟬殼。高處枝椏間傳來一陣遠近交錯的油蟬鳴叫，是 1996 年夏天最鮮明的背景音。',
    sensoryNote: '這棵大樹想必已經在這座公園裡，安靜看顧了小鎮好幾個世代的午後吧。',
  },
];

export const SWING_PACE_OPTIONS: SwingPaceOption[] = [
  {
    id: 'swing-gentle',
    label: '輕輕晃著腳尖看雲',
    subtitle: '慢速小幅擺盪・聽鐵鍊輕響',
    reflection:
      '你坐上被陽光曬得微暖的木頭坐墊，腳尖輕點細砂地面，任由鞦韆微微前後晃動。生鏽鐵鍊發出細小的「嘎吱」聲，雲朵就在視線前方慢慢舒展。',
  },
  {
    id: 'swing-breeze',
    label: '微微盪高迎著夏風',
    subtitle: '輕快擺盪・感受風掠過耳畔',
    reflection:
      '你輕輕蹬了幾下地面，讓鞦韆盪起一道舒暢的弧線。清涼的夏風立刻迎面拂過髮梢，遠處民宅深色瓦頂與湛藍天空在眼前起伏，彷彿一瞬間找回了久違的童心。',
  },
];

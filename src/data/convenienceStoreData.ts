export type ConvenienceStoreObjectId =
  | 'drinkFridge'
  | 'magazineRack'
  | 'checkoutCounter'
  | 'foodShelf'
  | 'mailbox';

export interface ConvenienceStoreHotspot {
  id: ConvenienceStoreObjectId;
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

export interface KonbiniDrinkItem {
  id: string;
  name: string;
  priceYen: number;
  containerLabel: string;
  visualType: 'bottle' | 'can' | 'carton' | 'ramune';
  primaryColor: string;
  accentColor: string;
  labelColor: string;
  description: string;
  feedbackText: string;
}

export interface KonbiniMagazineItem {
  id: string;
  category: string;
  title: string;
  issueLabel: string;
  priceYen: number;
  highlightLine: string;
  body: string;
  footNote: string;
}

export interface CheckoutDetailItem {
  id: string;
  label: string;
  title: string;
  description: string;
  atmosphereDetail: string;
}

export interface KonbiniFoodItem {
  id: string;
  name: string;
  priceYen: number;
  categoryLabel: string;
  visualType: 'onigiri' | 'bento' | 'sandwich' | 'melonpan';
  primaryColor: string;
  accentColor: string;
  description: string;
  feedbackText: string;
}

export const CONVENIENCE_STORE_IMAGE_SRC =
  '/src/assets/images/loc_konbini_1996_1796124538388.jpg';

export const CONVENIENCE_STORE_HOTSPOTS: ConvenienceStoreHotspot[] = [
  {
    id: 'drinkFridge',
    nameEn: 'Drink Refrigerator',
    nameZh: '飲料冰箱',
    hoverHint: '打開冰涼玻璃門挑選 1996 飲料',
    timeCostNote: '查看不耗時 · 買飲料 +10 分鐘',
    hitbox: { left: 70.4, top: 43.2, width: 11.8, height: 24.8 },
    pin: { left: 76.3, top: 44.5 },
  },
  {
    id: 'magazineRack',
    nameEn: 'Magazine Rack',
    nameZh: '雜誌架',
    hoverHint: '翻閱 1996 年夏季流行與生活雜誌',
    timeCostNote: '不消耗時間',
    hitbox: { left: 21.5, top: 52.0, width: 15.6, height: 34.0 },
    pin: { left: 29.3, top: 53.5 },
  },
  {
    id: 'checkoutCounter',
    nameEn: 'Checkout Counter',
    nameZh: '收銀台',
    hoverHint: '觀察收銀機、熱食蒸箱與結帳日常',
    timeCostNote: '不消耗時間',
    hitbox: { left: 60.4, top: 56.5, width: 9.8, height: 25.0 },
    pin: { left: 65.3, top: 57.5 },
  },
  {
    id: 'foodShelf',
    nameEn: 'Food Shelf',
    nameZh: '便當與飯糰區',
    hoverHint: '挑選當日配送的手作便當與飯糰',
    timeCostNote: '查看不耗時 · 購買享用 +15 分鐘',
    hitbox: { left: 48.0, top: 50.0, width: 11.8, height: 36.5 },
    pin: { left: 53.9, top: 51.5 },
  },
  {
    id: 'mailbox',
    nameEn: 'Street Mailbox',
    nameZh: '店外郵筒',
    hoverHint: '查看橘紅復古郵筒與十字路口街景',
    timeCostNote: '查看不耗時 · 吹風停留 +10 分鐘',
    hitbox: { left: 6.0, top: 58.5, width: 11.2, height: 35.0 },
    pin: { left: 11.6, top: 60.0 },
  },
];

export const KONBINI_DRINKS: KonbiniDrinkItem[] = [
  {
    id: 'konbini-green-tea',
    name: '冰鎮靜岡玉露綠茶',
    priceYen: 110,
    containerLabel: '500ml 寶特瓶',
    visualType: 'bottle',
    primaryColor: '#556B4E',
    accentColor: '#F5EFE2',
    labelColor: '#8FB07C',
    description: '1996 年剛流行起來的輕巧寶特瓶裝無糖綠茶，冰透清香、解暑又順口。',
    feedbackText:
      '拉開冰櫃門時撲面而來一陣白霧般的涼氣。旋開瓶蓋喝下清冽甘甜的冰綠茶，八月街頭的燥熱立刻消散了不少。',
  },
  {
    id: 'konbini-ramune',
    name: '懷舊玻璃瓶彈珠汽水',
    priceYen: 120,
    containerLabel: '玻璃彈珠瓶',
    visualType: 'ramune',
    primaryColor: '#7CB3C9',
    accentColor: '#FBF7EE',
    labelColor: '#D97838',
    description: '把綠色塑膠壓蓋往下輕按，清脆「啵」一聲就能聽見彈珠落進瓶頸的夏日滋味。',
    feedbackText:
      '「啵」的一聲壓下彈珠，沁涼的檸檬汽水氣泡立刻湧上來。你聽著玻璃珠在瓶內輕輕碰撞，像是把一整個夏天握在手心。',
  },
  {
    id: 'konbini-coffee-milk',
    name: '濃厚紙盒咖啡牛奶',
    priceYen: 130,
    containerLabel: '500ml 屋頂紙盒',
    visualType: 'carton',
    primaryColor: '#B5845B',
    accentColor: '#F5EFE2',
    labelColor: '#6B4E3D',
    description: '小鎮學生放學最愛的紙盒咖啡牛奶，香甜滑順，帶著懷舊的焦糖奶香。',
    feedbackText:
      '插上吸管啜了一口冰涼香甜的咖啡牛奶。熟悉的甜味令人嘴角不自覺上揚，站在騎樓蔭涼處慢慢喝完格外愜意。',
  },
  {
    id: 'konbini-sports-drink',
    name: '沁涼柑橘運動飲',
    priceYen: 120,
    containerLabel: '350ml 冰鋁罐',
    visualType: 'can',
    primaryColor: '#D97838',
    accentColor: '#FBF7EE',
    labelColor: '#E8B84F',
    description: '帶著清爽葡萄柚與柑橘尾韻的微酸電解質飲料，走完半個小鎮後最適合補充水分。',
    feedbackText:
      '鋁罐表面迅速凝起一層細小水珠。清爽微酸的果香滑過喉嚨，雙腳的疲倦彷彿也被這股清涼感輕輕帶走。',
  },
];

export const KONBINI_MAGAZINES: KonbiniMagazineItem[] = [
  {
    id: 'mag-music-pop',
    category: '流行音樂',
    title: '《WEEKLY POP · 1996 夏末號》',
    issueLabel: '1996.08.23 發售',
    priceYen: 360,
    highlightLine: '卷頭特輯：八月 CD 單曲排行榜 × 隨身聽必備歌單',
    body: '「今夏街頭最受矚目的 8cm 單曲 CD 榜單揭曉！從爽朗的吉他搖滾、都會感十足的涉谷系旋律，到深夜電台點播率居高不下的抒情曲，附錄還收錄了隨身聽防震耳機評比與九〇年代獨立唱片行巡禮指南。」',
    footNote: '扉頁廣告印著新款銀色防震 CD 隨身聽與螢光色空白錄音帶組合。',
  },
  {
    id: 'mag-lifestyle',
    category: '生活文化',
    title: '《街角生活手帖 · 8 月特刊》',
    issueLabel: '第 88 期 · 月刊',
    priceYen: 480,
    highlightLine: '特集：用一捲 400 度彩色底片，拍下家鄉的午後光影',
    body: '「不一定要遠赴名勝古蹟，裝上一捲 36 張的傻瓜底片相機，記錄站前平交道、玻璃杯裡的冰塊、以及微風吹起遮雨棚的瞬間。等三天後從相館拿回照片，那些日常就會變成最珍貴的記憶。」',
    footNote: '內頁角落附有「便利商店夏季冰品盲測」專欄，焦糖布丁雪糕獲得第一名。',
  },
  {
    id: 'mag-town-rail',
    category: '鐵道旅行',
    title: '《地方線電車散步誌》',
    issueLabel: '1996 夏季增刊',
    priceYen: 520,
    highlightLine: '慢行企劃：搭雙節區間車走訪五座看得到海的小鎮',
    body: '「跳過新幹線與特快車，花一個下午在只有兩節車廂的地方支線隨意下車。每一站月台都有不同的木頭氣味、手寫時刻表，以及在轉角守候數十年的老咖啡館與小鎮公園。」',
    footNote: '封底印著 1996 年夏季青春鐵道周遊券的使用攻略與集章頁。',
  },
  {
    id: 'mag-comic-game',
    category: '漫畫電玩',
    title: '《少年週末週刊 · 暑期合併號》',
    issueLabel: '1996 第 35 期',
    priceYen: 230,
    highlightLine: '熱血連載高潮 × 16-bit 懷舊 RPG 隱藏秘技大公開',
    body: '「暑假進入尾聲，本期除了人氣籃球與冒險漫畫的彩頁大跨頁外，遊戲專欄也整理了今年最受歡迎的 16-bit 角色扮演遊戲攻略地圖，還附贈一張像素風小鎮明信片書籤。」',
    footNote: '書脊微翻，看來今天已經有好幾位放學的國中生站在窗邊偷翻過了。',
  },
];

export const CHECKOUT_COUNTER_DETAILS: CheckoutDetailItem[] = [
  {
    id: 'checkout-pos',
    label: '復古收銀機',
    title: '1996 年款米白色按鍵收銀機與藍色零錢盤',
    description:
      '收銀檯上擺著厚實的米白色電子收銀機，綠色螢光數字清楚顯示著上一筆結帳金額 ¥230。旁邊的塑膠零錢盤略微磨損，放著印有商店橘綠條紋的塑膠提袋捲。',
    atmosphereDetail:
      '自動門開合時會響起熟悉的兩段式叮咚門鈴聲，提醒店員有鎮民或旅人走進來。',
  },
  {
    id: 'checkout-steamer',
    label: '熱食蒸箱',
    title: '玻璃櫃裡冒著細白蒸氣的肉包與關東煮鍋',
    description:
      '收銀機側邊擺著一台溫暖發光的方形保溫蒸箱，白胖的鮮肉包與紅豆包在暖黃燈泡下透著誘人香氣；另一側還貼著「秋季關東煮下週開賣」的手寫橘色海報。',
    atmosphereDetail:
      '即使外頭是八月晴朗午後，店裡冷氣開得涼爽，偶爾還是會有常客忍不住順手帶一顆熱紅豆包。',
  },
  {
    id: 'checkout-daily',
    label: '店內日常',
    title: '櫃檯小黑板與鄰居留下的生活瑣事',
    description:
      '櫃檯角落壓著一張小鎮公園夏末手作市集傳單、幾張公共電話卡販賣立牌，還有一隻招財貓擺飾旁放著筆筒與包裹代收簿。',
    atmosphereDetail:
      '從繳水電費、買底片到問路，這張小小的收銀檯就像整個小鎮十字路口最熱鬧的生活情報站。',
  },
];

export const KONBINI_FOOD_ITEMS: KonbiniFoodItem[] = [
  {
    id: 'food-salmon-onigiri',
    name: '炭烤鹽鮭魚海苔飯糰',
    priceYen: 115,
    categoryLabel: '人氣飯糰',
    visualType: 'onigiri',
    primaryColor: '#FBF7EE',
    accentColor: '#D97838',
    description:
      '1996 年超商經典三步驟拆封脆海苔三角飯糰，內餡包著鹹香適中的手撕烤鮭魚。',
    feedbackText:
      '照著包裝上的 1、2、3 號虛線俐落拉開，海苔發出清脆的喀滋聲。溫潤米飯配著鹹香烤鮭魚，簡單卻讓人超有飽足感。',
  },
  {
    id: 'food-karaage-bento',
    name: '招牌和風唐揚雞便當',
    priceYen: 430,
    categoryLabel: '當日便當',
    visualType: 'bento',
    primaryColor: '#8C5B38',
    accentColor: '#556B4E',
    description:
      '裝著金黃酥香日式炸雞、玉子燒、醃蘿蔔與撒上黑芝麻的白飯，是店員最常推薦的午間便當。',
    feedbackText:
      '請店員幫忙微波加熱後，飯菜香氣立刻散開。一口多汁的唐揚雞配著微甜玉子燒，讓人切實感受到小鎮日常的踏實溫度。',
  },
  {
    id: 'food-egg-sandwich',
    name: '厚餡蛋沙拉吐司三明治',
    priceYen: 220,
    categoryLabel: '冷藏輕食',
    visualType: 'sandwich',
    primaryColor: '#F5EFE2',
    accentColor: '#E8B84F',
    description:
      '切邊柔軟白吐司夾著滿滿細碎水煮蛋與微酸美乃滋，冰冰涼涼正適合夏末午後享用。',
    feedbackText:
      '咬下蓬鬆的吐司，滑順濃郁的蛋沙拉在口中化開。輕盈不膩口，吃完剛好留有繼續散步探索小鎮的好精神。',
  },
  {
    id: 'food-melonpan',
    name: '格子酥皮菠蘿麵包',
    priceYen: 130,
    categoryLabel: '烘焙點心',
    visualType: 'melonpan',
    primaryColor: '#E2A64F',
    accentColor: '#B55B24',
    description:
      '帶著淡淡奶油砂糖香氣的金黃酥皮麵包，咬開後裡頭意外地鬆軟細緻。',
    feedbackText:
      '撕開透明包裝袋，甜甜的烘焙奶油香立刻撲鼻而來。酥脆砂糖表皮配上柔軟麵包心，彷彿回到了無憂無慮的學生放學時光。',
  },
];

export function getMailboxStreetScene(gameTimeMinutes: number): {
  periodLabel: string;
  collectionNote: string;
  streetScene: string;
} {
  if (gameTimeMinutes < 14 * 60 + 30) {
    return {
      periodLabel: '午後晴空・十字路口',
      collectionNote: '下一次收信時間：15:30',
      streetScene:
        '漆著橘紅色的鐵製郵筒靜靜立在便利商店轉角磁磚牆旁，郵筒頂端被午後陽光曬得微溫。對街的電線在晴朗天空畫出俐落線條，幾位鎮民騎著腳踏車慢慢經過路口。',
    };
  }
  if (gameTimeMinutes < 16 * 60 + 30) {
    return {
      periodLabel: '微風午後・收信過後',
      collectionNote: '今日午後收信完成 · 下班 17:30',
      streetScene:
        '郵務車不久前才剛來收過信件，路口重新恢復寧靜。微風吹過店門上方的橄欖綠暖橘條紋遮雨棚，街角傳來咖啡廳方向隱約飄來的焙豆香氣。',
    };
  }
  return {
    periodLabel: '傍晚前夕・橘色街角',
    collectionNote: '今日末班收信：17:30',
    streetScene:
      '斜陽將郵筒的影子拉得又長又柔和，便利商店的招牌燈悄悄亮起溫暖白光。放學的學生三三兩兩走過斑馬線，小鎮正準備迎來一天中最溫柔的黃昏時刻。',
  };
}

export const MAILBOX_SOLITUDE_REFLECTIONS: string[] = [
  '你站在橘紅郵筒旁的陰影裡吹了十分鐘的風。看著 1996 年人們依然手寫明信片與信件寄往遠方，忽然覺得慢下來的等待也是一種溫柔。',
  '銀色腳踏車安靜停在店門另一側，車籃裡似乎還留著一張折疊的商店街傳單。十字路口的車流稀疏，只有蟬鳴與偶爾響起的便利商店自動門鈴聲。',
  '午後雲影緩緩移過郵筒上的白色「〒」字樣。你沒有特別的目的地，只是這樣望著小鎮居民來往的背影，心裡便覺得格外踏實平靜。',
];

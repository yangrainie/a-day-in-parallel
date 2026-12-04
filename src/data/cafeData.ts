export type CafeObjectId =
  | 'windowSeat'
  | 'menuBoard'
  | 'recordPlayer'
  | 'bookshelf'
  | 'counter';

export interface CafeHotspot {
  id: CafeObjectId;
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

export interface CafeMenuItem {
  id: string;
  category: 'coffee' | 'dessert';
  name: string;
  nameEn: string;
  priceYen: number;
  timeCostMinutes: number;
  tag: string;
  description: string;
  feedbackText: string;
}

export interface CafeVinylTrack {
  id: string;
  title: string;
  artist: string;
  year: string;
  genreLabel: string;
  labelColor: string;
  accentColor: string;
  atmosphereText: string;
  listeningReflection: string;
}

export interface CafeBookItem {
  id: string;
  category: string;
  title: string;
  issueLabel: string;
  authorNote: string;
  excerpt: string;
  marginNote: string;
}

export interface CafeCounterDrink {
  id: string;
  name: string;
  priceYen: number;
  tempLabel: '熱飲' | '冰飲';
  cupColor: string;
  liquidColor: string;
  accentColor: string;
  description: string;
  feedbackText: string;
}

export interface CafeEquipmentNote {
  id: string;
  title: string;
  detail: string;
}

export const CAFE_SCENE_IMAGE_SRC =
  '/src/assets/images/loc_cafe_1996_1796124537313.jpg';

export const CAFE_HOTSPOTS: CafeHotspot[] = [
  {
    id: 'windowSeat',
    nameEn: 'Window Seat',
    nameZh: '窗邊座位',
    hoverHint: '坐在木格窗邊靜靜望著小鎮街景',
    timeCostNote: '坐下休息消耗 15 分鐘',
    hitbox: { left: 15.5, top: 34, width: 25.5, height: 52 },
    pin: { left: 28.5, top: 58 },
  },
  {
    id: 'menuBoard',
    nameEn: 'Menu Board',
    nameZh: '黑板菜單',
    hoverHint: '查看今日手寫菜單並直接點選飲料與餐點',
    timeCostNote: '查看不耗時 · 點餐 +15 分鐘',
    hitbox: { left: 47.0, top: 29.2, width: 11.4, height: 16.5 },
    pin: { left: 52.7, top: 30.2 },
    tooltipBelow: true,
  },
  {
    id: 'recordPlayer',
    nameEn: 'Record Player',
    nameZh: '唱片播放器',
    hoverHint: '欣賞店內正在轉動的老式黑膠唱盤',
    timeCostNote: '查看不耗時 · 靜聽 +10 分鐘',
    hitbox: { left: 54.6, top: 46.8, width: 11.0, height: 13.0 },
    pin: { left: 60.1, top: 47.6 },
  },
  {
    id: 'bookshelf',
    nameEn: 'Old Bookshelf',
    nameZh: '舊書架',
    hoverHint: '翻閱 1996 年小鎮雜誌與舊藏書',
    timeCostNote: '不消耗時間',
    hitbox: { left: 42.0, top: 58.2, width: 12.2, height: 24.5 },
    pin: { left: 48.1, top: 60.0 },
  },
  {
    id: 'counter',
    nameEn: 'Coffee Counter',
    nameZh: '咖啡廳櫃檯',
    hoverHint: '細看虹吸咖啡器具或點一杯飲品',
    timeCostNote: '觀察不耗時 · 點飲品 +15 分鐘',
    hitbox: { left: 66.8, top: 32.0, width: 31.2, height: 26.8 },
    pin: { left: 82.4, top: 35.5 },
  },
];

export function getWindowStreetView(gameTimeMinutes: number): {
  periodLabel: string;
  streetScene: string;
} {
  if (gameTimeMinutes < 14 * 60 + 15) {
    return {
      periodLabel: '初午後・明亮街角',
      streetScene:
        '一點多的晴朗陽光斜照過木造屋瓦，對街電線桿在柏油路上投出筆直的影子。幾盆擺在屋簷下的翠綠盆栽隨風輕晃，偶爾有一輛銀色腳踏車叮鈴駛過安靜的路口。',
    };
  }
  if (gameTimeMinutes < 16 * 60) {
    return {
      periodLabel: '午後漫光・緩慢日常',
      streetScene:
        '微熱的日光透過橄欖綠條紋布簾柔和地落進窗台，遠處電車經過鐵道平交道時傳來細微的節奏聲。提著菜籃的鎮民與放學早歸的孩子正慢慢走過轉角。',
    };
  }
  return {
    periodLabel: '晚午後・蜜橘斜陽',
    streetScene:
      '天邊逐漸染上溫柔的奶茶橘色，陽光斜斜拉長了窗邊圓木凳的影子。店內暖橘吊燈顯得更加明亮，街頭巷尾開始浮現準備傍晚歸家的寧靜氣息。',
  };
}

export const WINDOW_SEAT_REFLECTIONS: string[] = [
  '你拉開圓木凳坐在窗邊，手肘輕靠著被太陽曬得微暖的木頭窗台。看著窗外緩慢流逝的街景，思緒也跟著變得清澈平靜。',
  '陽光穿過窗台上的小盆栽，在木紋桌面投下細碎葉影。沒有人催促、也沒有必須完成的清單，只聽見店內細微的杯盤輕響與遠方蟬鳴。',
  '一陣帶著夏日氣息的風掠過對街的木造屋簷。你靜靜望著路口光影的變化，覺得能這樣獨自發呆十五分鐘，本身就是旅行裡最奢侈的收穫。',
  '玻璃窗映出室內溫暖的橘色燈影與窗外清澈的藍天。你深吸了一口混合著烘焙咖啡香的空氣，感覺心裡被這座小鎮輕輕接住了。',
];

export const CAFE_MENU_ITEMS: CafeMenuItem[] = [
  {
    id: 'menu-siphon-blend',
    category: 'coffee',
    name: '招牌虹吸中深焙綜合',
    nameEn: 'House Siphon Blend',
    priceYen: 420,
    timeCostMinutes: 15,
    tag: '老闆推薦',
    description:
      '以巴西與哥倫比亞豆自家小批烘焙，虹吸壺現煮出焦糖堅果香與乾淨微苦尾韻。',
    feedbackText:
      '玻璃虹吸壺在暖橘吊燈下泛出琥珀微光。你端起溫熱瓷杯輕啜一口，焙烤堅果與微苦焦糖的香氣慢慢在口中散開，整個午後都沉靜了下來。',
  },
  {
    id: 'menu-mandheling',
    category: 'coffee',
    name: '手沖蘇門答臘曼特寧',
    nameEn: 'Pour-Over Mandheling',
    priceYen: 460,
    timeCostMinutes: 15,
    tag: '濃厚醇苦',
    description:
      '帶著可可與雪松木質香氣的厚實口感，放涼後會浮現溫潤回甘，適合慢慢閱讀時品嘗。',
    feedbackText:
      '細長手沖壺畫出緩慢水柱，濃郁的深可可與木質豆香隨蒸氣升起。微苦醇厚的滋味讓人忍不住放慢步調，一口一口細細品味。',
  },
  {
    id: 'menu-iced-cafe-au-lait',
    category: 'coffee',
    name: '昭和懷舊冰咖啡歐蕾',
    nameEn: 'Iced Café au Lait',
    priceYen: 450,
    timeCostMinutes: 15,
    tag: '夏季人氣',
    description:
      '冰鎮深焙咖啡液緩緩倒入低溫鮮乳中，呈現雙層琥珀色澤，清爽順口不甜膩。',
    feedbackText:
      '玻璃杯裡冰塊清脆碰撞，深焙咖啡與冰涼鮮奶交織出溫柔的雙層色澤。吸管輕攪後喝下一口，八月午後的暑氣瞬間消散了大半。',
  },
  {
    id: 'menu-vienna-coffee',
    category: 'coffee',
    name: '維也納鮮奶油熱咖啡',
    nameEn: 'Vienna Coffee',
    priceYen: 480,
    timeCostMinutes: 15,
    tag: '復古經典',
    description:
      '微苦熱黑咖啡上方覆蓋一層現打微甜鮮奶油，入口溫柔滑順，是喫茶店歷久不衰的滋味。',
    feedbackText:
      '綿密微甜的鮮奶油覆蓋在滾燙黑咖啡上緩緩融化。隔著冰涼奶油抿下溫熱咖啡，冷熱交錯的層次充滿濃濃的昭和喫茶店情懷。',
  },
  {
    id: 'menu-caramel-pudding',
    category: 'dessert',
    name: '手作焦糖雞蛋布丁',
    nameEn: 'Classic Caramel Pudding',
    priceYen: 380,
    timeCostMinutes: 15,
    tag: '每日限量',
    description:
      '口感紮實綿密的昭和風烤布丁，淋上帶著淡淡苦甜香氣的手煮琥珀焦糖醬。',
    feedbackText:
      '銀色高腳點心皿上顫巍巍立著一顆金黃烤布丁。小湯匙舀下紮實綿密的蛋香布丁，沾滿微苦琥珀焦糖入口，令人忍不住露出滿足微笑。',
  },
  {
    id: 'menu-thick-toast',
    category: 'dessert',
    name: '厚片奶油蜂蜜吐司',
    nameEn: 'Thick Butter Toast',
    priceYen: 340,
    timeCostMinutes: 15,
    tag: '午後輕食',
    description:
      '烤至外酥內軟的厚切吐司劃上十字刀口，融化著微鹹有鹽奶油與小鎮花蜜。',
    feedbackText:
      '剛出爐的厚片吐司外皮金黃酥脆，融化的有鹽奶油沿著十字切口滲進鬆軟麵包裡，配著溫潤的小鎮花蜜，簡單卻無比療癒。',
  },
  {
    id: 'menu-chiffon-cake',
    category: 'dessert',
    name: '紅茶戚風鮮奶油蛋糕',
    nameEn: 'Earl Grey Chiffon',
    priceYen: 420,
    timeCostMinutes: 15,
    tag: '茶香蓬鬆',
    description:
      '揉入細碎伯爵茶葉烤製的鬆軟戚風，搭配輕盈鮮奶油，與黑咖啡是絕佳拍檔。',
    feedbackText:
      '叉子輕輕切下蓬鬆柔軟的戚風蛋糕，淡雅佛手柑與紅茶香氣隨即散開。搭著輕盈不膩的鮮奶油慢慢享用，讓午後格外悠閒。',
  },
  {
    id: 'menu-coffee-jelly',
    category: 'dessert',
    name: '深焙咖啡凍佐奶精球',
    nameEn: 'Kissaten Coffee Jelly',
    priceYen: 400,
    timeCostMinutes: 15,
    tag: '夏季限定',
    description:
      '以店內自家深焙咖啡手工凝結而成的晶瑩咖啡凍，微苦回甘，冰涼消暑。',
    feedbackText:
      '晶瑩透亮的深焙咖啡凍盛在玻璃小碗中，淋上潔白奶精球後滑出漂亮紋路。冰涼彈嫩的微苦滋味，正是夏末午後最棒的消暑點心。',
  },
];

export const CAFE_VINYL_TRACKS: CafeVinylTrack[] = [
  {
    id: 'vinyl-bossa-afternoon',
    title: 'Afternoon Sunlight in 4/4',
    artist: 'Haruka Trio',
    year: '1989',
    genreLabel: '輕爵士・Bossa Nova',
    labelColor: '#D97838',
    accentColor: '#F5EFE2',
    atmosphereText:
      '唱針輕觸紋路時先傳來一聲溫柔的沙沙底噪，隨後尼龍弦吉他與刷鼓聲緩緩流瀉。節奏不疾不徐，正好與玻璃虹吸壺升騰的蒸氣融成一幅靜謐的午後畫面。',
    listeningReflection:
      '你放慢呼吸，聽著輕快的爵士鋼琴與細微的黑膠炒豆聲在木造空間裡迴盪。十分鐘像是一首歌的尾奏般悄然滑過。',
  },
  {
    id: 'vinyl-coastal-folk',
    title: '海風與八月明信片',
    artist: '南岬木吉他雙人組',
    year: '1984',
    genreLabel: '日系民謠・Acoustic',
    labelColor: '#556B4E',
    accentColor: '#E6D6BE',
    atmosphereText:
      '清澈的木吉他分解和弦伴隨著柔和的口琴旋律響起，宛如把車站外遠方的海風與夏日雲朵都收進了這張 33 轉黑膠裡，讓整間咖啡廳染上懷舊的旅行氣息。',
    listeningReflection:
      '溫潤的木吉他聲在窗邊陽光裡流轉，讓人莫名想起很久以前某個無憂無慮的暑假午後。你靜靜坐著，直到唱針輕輕滑向唱片內圈。',
  },
  {
    id: 'vinyl-solo-piano',
    title: 'Nocturne for a Quiet Corner',
    artist: 'Kenji Takahashi',
    year: '1993',
    genreLabel: '獨奏鋼琴・Ambient',
    labelColor: '#8C6244',
    accentColor: '#FBF7EE',
    atmosphereText:
      '低沉而富有共鳴的鋼琴單音一顆顆落在空氣中，留白極多，彷彿刻意把空間讓給了木桌上的光影與旅人自己的心事。',
    listeningReflection:
      '乾淨沉靜的鋼琴聲將外界喧囂隔絕在門外。你在緩慢的旋律裡整理了自己的心情，起身時腳步都輕盈了許多。',
  },
];

export const CAFE_BOOKSHELF_ITEMS: CafeBookItem[] = [
  {
    id: 'book-town-quarterly',
    category: '地方雜誌',
    title: '《小鎮散步季刊・1996 夏號》',
    issueLabel: '第 14 期 · 1996 年 7 月發行',
    authorNote: '小鎮商店街文化小組 編印',
    excerpt:
      '「沿著北口老電車站往南步行三分鐘，轉角那間掛著橄欖綠條紋遮雨棚的喫茶店，是許多鎮民從學生時代坐到出社會的地方。書頁裡還夾著一張手繪散步地圖，標出公園噴水池、黑膠唱片行與午後光線最美的巷口。」',
    marginNote: '書角貼著一張泛黃紙籤，寫著：「八月下旬噴水池市集別忘了去逛！」',
  },
  {
    id: 'book-railway-photo',
    category: '攝影畫冊',
    title: '《地方鐵道沿線寫真集》',
    issueLabel: '初版 · 1991 年出版',
    authorNote: '攝影：松田 誠',
    excerpt:
      '「翻開略微泛黃的銅版紙，一頁頁記錄著橘白雙節電車穿過稻田、海岸與木造月台的四季景色。其中一張攝於黃昏時分的月台剪影，還能認出那座漆著橄欖綠的候車長椅與熟悉的木框時刻表。」',
    marginNote: '封底內頁印著小鎮舊書店的藍色圓章，紙頁間散發著溫和的舊紙墨香。',
  },
  {
    id: 'book-kissaten-guide',
    category: '生活隨筆',
    title: '《昭和喫茶店器具與珈琲手記》',
    issueLabel: '第 3 刷 · 1988 年出版',
    authorNote: '著：森下 晴子',
    excerpt:
      '「真正讓人願意一再推門走進的咖啡館，靠的從來不只是豆子的產區，而是火焰升起時玻璃虹吸壺裡的微光、杯緣溫熱的厚度，以及允許人們安靜發呆一下午的餘裕。」',
    marginNote: '虹吸沖煮章節被折了一道淡淡的頁角，旁邊用鉛筆畫了一條細線。',
  },
  {
    id: 'book-guest-notebook',
    category: '店內筆記',
    title: '《窗邊留白記事本》',
    issueLabel: '1994 – 1996 旅人與常客留言',
    authorNote: '自由翻閱・請溫柔對待',
    excerpt:
      '「1996.08.11 晴：等車空檔走進來喝了冰歐蕾，窗外的雲慢慢飄過去，差點忘了下一班車的時間。\n1996.08.19 午後微風：唱片行的老闆推薦了這間店的布丁，焦糖微苦，果然名不虛傳。」',
    marginNote: '往後還有許多空白頁，彷彿靜靜等待著下一位旅人留下的片刻記憶。',
  },
];

export const CAFE_COUNTER_EQUIPMENT: CafeEquipmentNote[] = [
  {
    id: 'equip-siphon',
    title: '雙組玻璃虹吸壺',
    detail: '擦拭得晶瑩剔透的玻璃上下座整齊列在吧台前，隨時準備以溫柔火力萃出清澈深焙香氣。',
  },
  {
    id: 'equip-jars',
    title: '木架咖啡豆罐與瓷杯',
    detail: '後牆深木架整齊排著裝滿深淺焙咖啡豆的玻璃罐，以及帶著細緻釉色的手握陶瓷杯盤。',
  },
  {
    id: 'equip-lamps',
    title: '暖橘琉璃吊燈',
    detail: '三盞柔和的暖橘色吊燈懸掛在吧台上方，將微黃燈影灑在拋光溫潤的木質檯面上。',
  },
];

export const CAFE_COUNTER_DRINKS: CafeCounterDrink[] = [
  {
    id: 'drink-siphon-black',
    name: '招牌虹吸深焙黑咖啡',
    priceYen: 420,
    tempLabel: '熱飲',
    cupColor: '#F5EFE2',
    liquidColor: '#4A2F21',
    accentColor: '#D97838',
    description: '現磨現煮的醇厚黑咖啡，入口帶著焦糖與烘焙堅果香氣，尾韻乾淨回甘。',
    feedbackText:
      '玻璃虹吸壺裡的水柱緩緩升起又落下。老闆端上一只溫熱的白瓷杯，你慢慢啜飲著微苦香醇的黑咖啡，感覺整個午後的步調都沉靜下來。',
  },
  {
    id: 'drink-iced-latte',
    name: '昭和懷舊冰拿鐵',
    priceYen: 450,
    tempLabel: '冰飲',
    cupColor: '#DCE8EB',
    liquidColor: '#B5845B',
    accentColor: '#FBF7EE',
    description: '清脆冰塊與滑順鮮奶融合深焙濃縮咖啡，溫潤順口，是八月午後最受歡迎的一杯。',
    feedbackText:
      '冰塊在玻璃杯壁輕輕撞出清脆聲響。你攪拌開咖啡與鮮奶的漸層，入口冰涼柔和，夏日的暑氣瞬間褪去大半。',
  },
  {
    id: 'drink-royal-tea',
    name: '熟成紅茶歐蕾',
    priceYen: 440,
    tempLabel: '熱飲',
    cupColor: '#E6D6BE',
    liquidColor: '#A8734A',
    accentColor: '#556B4E',
    description: '濃煮錫蘭紅茶與溫熱鮮乳調和，細緻奶泡上灑著一點溫潤的焦糖香氣。',
    feedbackText:
      '雙手捧著微燙的奶茶瓷杯，溫和的茶香與乳香在口中散開。你望著吧台暖橘色的燈光，度過了一段格外安心的十五分鐘。',
  },
  {
    id: 'drink-honey-lemon',
    name: '手漬蜂蜜檸檬氣泡飲',
    priceYen: 400,
    tempLabel: '冰飲',
    cupColor: '#E8F2E8',
    liquidColor: '#E8B84F',
    accentColor: '#556B4E',
    description: '醃漬入味的黃檸檬切片搭上細緻蘇打氣泡，清爽酸甜中透著自然花蜜香。',
    feedbackText:
      '細密氣泡沿著檸檬片不斷往上冒。喝下一口清爽的酸甜氣泡飲，唇齒間留著淡雅柑橘香，精神頓時煥然一新。',
  },
];

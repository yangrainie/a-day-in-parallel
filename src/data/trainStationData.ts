export type StationObjectId =
  | 'timetable'
  | 'bench'
  | 'vendingMachine'
  | 'noticeBoard'
  | 'clock';

export interface StationHotspot {
  id: StationObjectId;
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

export interface TrainDeparture {
  id: string;
  direction: 'north' | 'south';
  timeMinutes: number; // minutes from midnight
  trainType: string;
  destination: string;
  platform: string;
}

export interface VendingDrink {
  id: string;
  name: string;
  priceYen: number;
  tempLabel: '冰涼' | '溫熱';
  canPrimary: string;
  canAccent: string;
  canLabelColor: string;
  description: string;
  feedbackText: string;
}

export interface StationNotice {
  id: string;
  category: string;
  title: string;
  date: string;
  issuer: string;
  body: string;
}

export const TRAIN_STATION_PLATFORM_IMAGE_SRC =
  '/src/assets/images/train_station_platform_1996_1796125323350.jpg';

export const STATION_HOTSPOTS: StationHotspot[] = [
  {
    id: 'timetable',
    nameEn: 'Timetable',
    nameZh: '電車時刻表',
    hoverHint: '查看上行與下行列車班次',
    timeCostNote: '不消耗時間',
    hitbox: { left: 45.6, top: 37, width: 10.4, height: 24.5 },
    pin: { left: 50.8, top: 38.5 },
  },
  {
    id: 'bench',
    nameEn: 'Waiting Bench',
    nameZh: '月台候車椅',
    hoverHint: '坐下來吹風小憩片刻',
    timeCostNote: '休息消耗 15 分鐘',
    hitbox: { left: 52, top: 63, width: 32, height: 21.5 },
    pin: { left: 68, top: 65.5 },
  },
  {
    id: 'vendingMachine',
    nameEn: 'Vending Machine',
    nameZh: '自動販賣機',
    hoverHint: '挑選 1996 年代復古飲料',
    timeCostNote: '購買消耗 15 分鐘',
    hitbox: { left: 85.5, top: 33.5, width: 14, height: 63 },
    pin: { left: 91.5, top: 36 },
  },
  {
    id: 'noticeBoard',
    nameEn: 'Notice Board',
    nameZh: '車站公告欄',
    hoverHint: '閱讀小鎮近期活動與公告',
    timeCostNote: '不消耗時間',
    hitbox: { left: 70.3, top: 39, width: 14.6, height: 21 },
    pin: { left: 77.6, top: 40.5 },
  },
  {
    id: 'clock',
    nameEn: 'Platform Clock',
    nameZh: '月台時鐘',
    hoverHint: '確認目前小鎮午後時間',
    timeCostNote: '不消耗時間',
    hitbox: { left: 62.2, top: 14.5, width: 10.2, height: 18.2 },
    pin: { left: 67.3, top: 15.5 },
    tooltipBelow: true,
  },
];

export const TRAIN_SCHEDULES: TrainDeparture[] = [
  // Northbound (上行 · 往市區方向)
  {
    id: 'n-1',
    direction: 'north',
    timeMinutes: 13 * 60 + 18,
    trainType: '普通區間',
    destination: '櫻丘中央站',
    platform: '1 號月台',
  },
  {
    id: 'n-2',
    direction: 'north',
    timeMinutes: 13 * 60 + 48,
    trainType: '普通區間',
    destination: '櫻丘中央站',
    platform: '1 號月台',
  },
  {
    id: 'n-3',
    direction: 'north',
    timeMinutes: 14 * 60 + 20,
    trainType: '準急列車',
    destination: '都心轉運站',
    platform: '1 號月台',
  },
  {
    id: 'n-4',
    direction: 'north',
    timeMinutes: 15 * 60 + 5,
    trainType: '普通區間',
    destination: '櫻丘中央站',
    platform: '1 號月台',
  },
  {
    id: 'n-5',
    direction: 'north',
    timeMinutes: 15 * 60 + 42,
    trainType: '夕陽特快',
    destination: '都心轉運站',
    platform: '1 號月台',
  },
  // Southbound (下行 · 往海濱方向)
  {
    id: 's-1',
    direction: 'south',
    timeMinutes: 13 * 60 + 26,
    trainType: '普通區間',
    destination: '潮見海濱站',
    platform: '2 號月台',
  },
  {
    id: 's-2',
    direction: 'south',
    timeMinutes: 14 * 60 + 4,
    trainType: '普通區間',
    destination: '潮見海濱站',
    platform: '2 號月台',
  },
  {
    id: 's-3',
    direction: 'south',
    timeMinutes: 14 * 60 + 38,
    trainType: '海風普通',
    destination: '南岬終點站',
    platform: '2 號月台',
  },
  {
    id: 's-4',
    direction: 'south',
    timeMinutes: 15 * 60 + 18,
    trainType: '普通區間',
    destination: '潮見海濱站',
    platform: '2 號月台',
  },
  {
    id: 's-5',
    direction: 'south',
    timeMinutes: 16 * 60 + 2,
    trainType: '海風普通',
    destination: '南岬終點站',
    platform: '2 號月台',
  },
];

export const VENDING_DRINKS: VendingDrink[] = [
  {
    id: 'roasted-coffee',
    name: '微糖炭焙罐裝咖啡',
    priceYen: 110,
    tempLabel: '冰涼',
    canPrimary: '#6B4E3D',
    canAccent: '#E6D6BE',
    canLabelColor: '#D97838',
    description: '1996 年日本通勤族最熟悉的復古小鐵罐，帶著溫潤微苦的深焙香氣。',
    feedbackText:
      '「喀鏘」一聲鐵罐滾落取物口。拉開拉環喝下一口微苦冰咖啡，午後的睏意瞬間被溫柔驅散。',
  },
  {
    id: 'barley-tea',
    name: '沁涼黃金大麥茶',
    priceYen: 110,
    tempLabel: '冰涼',
    canPrimary: '#556B4E',
    canAccent: '#F5EFE2',
    canLabelColor: '#C9A86A',
    description: '無糖清爽的烘焙麥香，最適合在八月晴朗的車站月台慢慢啜飲。',
    feedbackText:
      '冰涼的茶罐在掌心凝出一層細密水珠。淡淡的麥香與月台的夏日微風格外合拍。',
  },
  {
    id: 'peach-soda',
    name: '蜜桃微氣泡蘇打',
    priceYen: 120,
    tempLabel: '冰涼',
    canPrimary: '#D97838',
    canAccent: '#FBF7EE',
    canLabelColor: '#F2B880',
    description: '夏季限定白桃果汁汽水，柔和甜味與細緻氣泡令人心情輕快。',
    feedbackText:
      '細碎氣泡在舌尖輕輕彈開，淡淡的夏日白桃香氣讓這段停留變得像明信片般鮮明。',
  },
  {
    id: 'royal-milktea',
    name: '醇厚紅茶歐蕾',
    priceYen: 120,
    tempLabel: '溫熱',
    canPrimary: '#C6A783',
    canAccent: '#F5EFE2',
    canLabelColor: '#6B4E3D',
    description: '滑順的錫蘭紅茶與鮮乳比例，捧在手裡透著令人安心的溫度。',
    feedbackText:
      '你捧著溫熱的奶茶罐站在屋簷下，望著軌道發了會兒呆，感覺自己漸漸融入了這座小鎮的節奏。',
  },
];

export const BENCH_REST_REFLECTIONS: string[] = [
  '你在被午後陽光曬得微暖的橄欖綠木椅上坐了下來。遠方傳來平交道清脆的警示鈴聲，幾隻麻雀停在電線上短暫歇息。',
  '微風穿過木造月台的屋簷，帶來青草與鐵軌的氣息。沒有趕時間的行程，只是靜靜看著雲影在小鎮屋瓦間緩緩移動。',
  '你靠在溫潤的木質椅背上閉目養神了十五分鐘。再次睜開眼時，斜陽的角度悄悄移動了些許，月台依舊安靜而踏實。',
  '遠處商店街隱約飄來烘豆與烤麵包的氣息。你在候車椅上整理了思緒，準備好繼續探索這座 1996 年的小鎮。',
];

export const STATION_NOTICES: StationNotice[] = [
  {
    id: 'notice-market',
    category: '小鎮活動',
    title: '夏末噴水池手作市集',
    date: '1996.08.24',
    issuer: '小鎮商店街自治會',
    body: '本週末午後於東側「小鎮公園」噴水池廣場舉行夏末露天市集，現場設有舊書攤、手工布包與冰涼彈珠汽水攤位，歡迎居民與來訪旅人自由散步參觀。',
  },
  {
    id: 'notice-records',
    category: '店鋪新訊',
    title: '轉角黑膠唱片行・夏季盤面入庫',
    date: '1996.08.22',
    issuer: 'VINYL RECORDS 店主',
    body: '東南街口唱片行新進 1980–1996 年精選 City Pop、木吉他民謠與獨立爵士黑膠。店內試聽唱盤免費開放，歡迎午後順路來戴上耳機聽一張好唱片。',
  },
  {
    id: 'notice-rail',
    category: '鐵道公告',
    title: '地方線平日午後運行說明',
    date: '1996.08.15',
    issuer: '地方鐵道站務室',
    body: '夏季午後時段每小時約維持兩班區間車雙向行駛，月台候車椅與自動販賣機全天開放。若候車空檔充裕，也推薦前往站前轉角咖啡廳享用現煮虹吸咖啡。',
  },
];

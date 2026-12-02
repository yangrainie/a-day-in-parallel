export type RecordShopObjectId =
  | 'recordShelves'
  | 'listeningStation'
  | 'musicPosters'
  | 'secondhandRecords'
  | 'shopCounter';

export interface RecordShopHotspot {
  id: RecordShopObjectId;
  nameZh: string;
  nameEn: string;
  hoverHint: string;
  timeCostNote: string;
  hitbox: {
    left: number;
    top: number;
    width: number;
    height: number;
  };
  pin: {
    left: number;
    top: number;
  };
  tooltipBelow?: boolean;
}

export const RECORD_SHOP_SCENE_IMAGE_SRC =
  '/src/assets/images/loc_record_shop_1996_1796124541928.jpg';

/**
 * 5 non-overlapping hotspots precisely aligned with loc_record_shop_1996_1796124541928.jpg (16:9).
 * Player stands far-left (x: 1.8%-14.0%), Owner stands middle-aisle (x: 41.5%-51.5%, y: 50.5%-76.5%).
 */
export const RECORD_SHOP_HOTSPOTS: RecordShopHotspot[] = [
  {
    id: 'recordShelves',
    nameZh: '黑膠唱片架',
    nameEn: 'Record Shelves',
    hoverHint: '瀏覽 1970s 至 1990s 不同年代與風格的黑膠唱片',
    timeCostNote: '消耗 5 分鐘',
    hitbox: { left: 15.0, top: 52.0, width: 17.5, height: 35.0 },
    pin: { left: 23.5, top: 56.0 },
  },
  {
    id: 'listeningStation',
    nameZh: '試聽設備',
    nameEn: 'Listening Station',
    hoverHint: '戴上復古耳罩式耳機，在黑膠唱盤前試聽一張專輯',
    timeCostNote: '消耗 10 分鐘',
    hitbox: { left: 55.0, top: 49.5, width: 25.0, height: 29.0 },
    pin: { left: 67.5, top: 53.0 },
  },
  {
    id: 'musicPosters',
    nameZh: '音樂海報',
    nameEn: 'Music Posters',
    hoverHint: '欣賞牆上略微泛黃的九〇年代演出與爵士海報',
    timeCostNote: '消耗 3 分鐘',
    hitbox: { left: 41.5, top: 12.0, width: 31.0, height: 34.0 },
    pin: { left: 57.0, top: 26.0 },
    tooltipBelow: true,
  },
  {
    id: 'secondhandRecords',
    nameZh: '二手唱片區',
    nameEn: 'Secondhand Records',
    hoverHint: '在木箱裡慢慢翻找絕版二手黑膠與手寫夾頁紙條',
    timeCostNote: '消耗 5 分鐘',
    hitbox: { left: 53.5, top: 80.5, width: 31.0, height: 18.0 },
    pin: { left: 69.0, top: 84.5 },
  },
  {
    id: 'shopCounter',
    nameZh: '店內櫃檯',
    nameEn: 'Shop Counter',
    hoverHint: '觀察木質櫃檯旁的音響器具，或向老闆詢問唱片資訊',
    timeCostNote: '不消耗時間',
    hitbox: { left: 82.5, top: 44.0, width: 16.5, height: 34.5 },
    pin: { left: 90.5, top: 50.5 },
  },
];

export interface ShelfVinylItem {
  id: string;
  era: string;
  genre: string;
  title: string;
  artist: string;
  sleeveColor: string;
  accentColor: string;
  summary: string;
  ownerCardNote: string;
}

export const SHELF_VINYL_CATALOG: ShelfVinylItem[] = [
  {
    id: 'shelf-citypop-1983',
    era: '1983',
    genre: 'City Pop',
    title: '《夏日灣岸的微風》',
    artist: '南原律子（Ritsuko Nanbara）',
    sleeveColor: '#5B8898',
    accentColor: '#E88F4F',
    summary:
      '八〇年代初期的都會流行黑膠，封套印著傍晚微橘色的海濱公路。編曲融合清爽電吉他、圓潤貝斯與海浪般的合成器音色，像把整段八月夏風封進唱片溝槽裡。',
    ownerCardNote: '店主推薦小卡：「適合在午後三點陽光斜進窗戶時播放，B 面第一首尤其迷人。」',
  },
  {
    id: 'shelf-folk-1976',
    era: '1976',
    genre: '日本民謠 Folk',
    title: '《木造車站與白日夢》',
    artist: '朝倉健一（Kenichi Asakura）',
    sleeveColor: '#6B8562',
    accentColor: '#F5EFE2',
    summary:
      '七〇年代中期的木吉他民謠專輯，僅以一把尼龍弦吉他、口琴與溫潤人聲錄製而成。歌單寫滿地方線列車、雨後的田埂與年輕時的遠行心情。',
    ownerCardNote: '店主推薦小卡：「歌詞紙已經微微泛黃，唱針落下時的暖度很像這座小鎮本身。」',
  },
  {
    id: 'shelf-jazz-1979',
    era: '1979',
    genre: '爵士三重奏 Jazz',
    title: '《橘燈下的慢步調》',
    artist: '松井四重奏（Matsui Quartet）',
    sleeveColor: '#4A382D',
    accentColor: '#D97838',
    summary:
      '在東京地下小酒館現場收音的經典黑膠，低音提琴厚實沉穩，刷鼓輕柔得像夏末夜晚的細雨，還聽得見聽眾偶爾放輕的杯盤聲。',
    ownerCardNote: '店主推薦小卡：「轉角咖啡廳小林老闆也很常借這張回去放，配深焙咖啡剛好。」',
  },
  {
    id: 'shelf-indie-1994',
    era: '1994',
    genre: '90s 獨立搖滾 Indie',
    title: '《午後兩點的慢板吉他》',
    artist: '青葉車站樂團（Aoba Station）',
    sleeveColor: '#B8693E',
    accentColor: '#E6D6BE',
    summary:
      '九〇年代中期獨立廠牌發行的限量 12 吋黑膠，清亮的雙吉他刷弦帶著微微失真與青春氣息，在學生與年輕上班族之間口耳相傳。',
    ownerCardNote: '店主推薦小卡：「便利商店那位年輕店員下班常來翻這張，聽起來很清爽。」',
  },
];

export interface ListeningTrackItem {
  id: string;
  title: string;
  artist: string;
  styleTag: string;
  sleeveColor: string;
  accentColor: string;
  soundDescription: string;
  atmosphereNote: string;
}

export const LISTENING_STATION_TRACKS: ListeningTrackItem[] = [
  {
    id: 'listen-evening-bossa',
    title: '《夏末黃昏的陽台》',
    artist: '水野晴美 Trio',
    styleTag: '柔和爵士 · Bossa Nova',
    sleeveColor: '#556B4E',
    accentColor: '#E88F4F',
    soundDescription:
      '唱針輕觸黑膠邊緣，先傳來兩聲溫潤的細微沙沙聲，接著是節奏輕盈的尼龍吉他與刷鼓。薩克斯風像傍晚緩慢移動的雲影，音色圓潤而不刺耳。',
    atmosphereNote:
      '戴上老式皮革耳罩的十分鐘裡，店外的蟬鳴與街車聲被隔在玻璃門外，整個人彷彿浮在溫暖的類比旋律之中。',
  },
  {
    id: 'listen-city-night',
    title: '《國道 134 號線的微光》',
    artist: '佐伯亮介',
    styleTag: '80s City Pop · 都會律動',
    sleeveColor: '#486C7A',
    accentColor: '#F2B866',
    soundDescription:
      '俐落而溫暖的電鋼琴前奏滑進耳畔，緊接著是帶點彈性的復古貝斯線與清脆銅管。副歌拉開時，眼前幾乎浮現 1980 年代海邊夕陽與閃爍街燈。',
    atmosphereNote:
      '腳尖不自覺跟著輕輕打起拍子。黑膠特有的中頻厚度讓這首輕快的曲子多了一層懷舊的電影感。',
  },
  {
    id: 'listen-quiet-piano',
    title: '《雨停之後的舊鋼琴》',
    artist: '藤原千鶴',
    styleTag: '獨奏鋼琴 · 環境民謠',
    sleeveColor: '#7A6351',
    accentColor: '#F5EFE2',
    soundDescription:
      '近距離收錄的直立式老鋼琴，連踏板輕踩與指尖落鍵的呼吸感都清晰可聞。旋律簡單留白，每一個和弦都在耳機裡慢慢散開。',
    atmosphereNote:
      '看著防塵蓋下平穩旋轉的黑色唱盤與橘色圓標，時間彷彿也跟著 33⅓ 轉的節奏靜靜放慢下來。',
  },
  {
    id: 'listen-90s-guitar',
    title: '《八月最後一班電車》',
    artist: '玻璃屋樂團',
    styleTag: '90s 獨立吉他 · 舒緩搖滾',
    sleeveColor: '#B55B24',
    accentColor: '#E6D6BE',
    soundDescription:
      '清澈帶點殘響的電吉他分解和弦緩緩堆疊，鼓點克制而溫柔，主唱的聲音像隔著夏末微風輕聲吟唱，尾奏慢慢淡入黑膠溝槽的寂靜裡。',
    atmosphereNote:
      '摘下耳機那一刻，店裡木頭與舊紙套的氣息重新湧上來，耳朵裡還留著一段讓人心情平靜的餘韻。',
  },
];

export interface MusicPosterItem {
  id: string;
  year: string;
  category: string;
  title: string;
  paletteBg: string;
  paletteInk: string;
  paletteAccent: string;
  visualDescription: string;
  detailNote: string;
}

export const MUSIC_POSTERS: MusicPosterItem[] = [
  {
    id: 'poster-jazz-night',
    year: '1988',
    category: '爵士音樂節',
    title: 'AUTUMN JAZZ NIGHT · 海岸線爵士夜',
    paletteBg: '#3B2B22',
    paletteInk: '#F5EFE2',
    paletteAccent: '#D97838',
    visualDescription:
      '以深棕底色與暖橘網點印製的絲網印刷海報，畫面中央是一支簡約幾何線條勾勒的薩克斯風與彎月，四角留著多年膠帶重貼過的微黃摺痕。',
    detailNote:
      '下方小字寫著「入場附一杯冰咖啡，雨天照常演出」，排版充滿八〇年代末手工設計的溫度。',
  },
  {
    id: 'poster-folk-summer',
    year: '1992',
    category: '夏末民謠巡演',
    title: '木造會堂民謠之夜 · 1992 夏',
    paletteBg: '#556B4E',
    paletteInk: '#FBF7EE',
    paletteAccent: '#E6D6BE',
    visualDescription:
      '橄欖綠底色上以奶油白版畫風格刻出吉他剪影與鐵道電線桿，字體工整溫潤，像把夏日午後的蟬鳴都印在粗糙的再生紙上。',
    detailNote:
      '海報角落還有當年小鎮商店街的協力章印，看得出這間唱片行一直是附近音樂活動的窗口。',
  },
  {
    id: 'poster-indie-tour',
    year: '1995',
    category: '獨立樂團發行',
    title: 'NEW VINYL RELEASE · 慢板夏風 EP',
    paletteBg: '#D97838',
    paletteInk: '#3B2B22',
    paletteAccent: '#FBF7EE',
    visualDescription:
      '暗橘與象牙白對比的復古拼貼海報，印著四位年輕樂手站在天台上的顆粒黑白照，手寫英文標題略帶率性筆觸。',
    detailNote:
      '牆邊還夾著一張手寫小紙條：「7 吋黑膠已售完，店內試聽台保留一張供大家自由聆聽」。',
  },
  {
    id: 'poster-vinyl-care',
    year: '1996',
    category: '店內手繪海報',
    title: 'アナログ盤のすすめ · 黑膠慢聽指南',
    paletteBg: '#E6D6BE',
    paletteInk: '#3B2B22',
    paletteAccent: '#556B4E',
    visualDescription:
      '老闆親手以毛筆與彩色色鉛筆畫在牛皮卡紙上的店內小海報，畫著一枚微笑的唱片與唱針，旁邊用細字寫著「別急，把一整面聽完吧」。',
    detailNote:
      '字跡工整平和，沒有半點推銷口氣，彷彿只是安靜邀請走進店裡的客人放慢呼吸。',
  },
];

export interface SecondhandRecordItem {
  id: string;
  tag: string;
  title: string;
  year: string;
  condition: string;
  priceLabel: string;
  sleeveColor: string;
  accentColor: string;
  description: string;
  sleeveNote: string;
  isStoryClue?: boolean;
}

export const SECONDHAND_RECORDS: SecondhandRecordItem[] = [
  {
    id: 'secondhand-soundtrack-1981',
    tag: '電影原聲帶',
    title: '《海邊老戲院的午後》OST',
    year: '1981',
    condition: '盤面良好（VG+）',
    priceLabel: '¥1,400',
    sleeveColor: '#5B7A84',
    accentColor: '#E6D6BE',
    description:
      '八〇年代初日本文藝電影的原聲帶黑膠，封套邊角微微磨白，裡頭還完整夾著當年的折頁劇照與手風琴主旋律譜。',
    sleeveNote: '前一位藏家在保護套內側貼了一枚小小的舊戲院票根，像是替這段旋律留了書籤。',
  },
  {
    id: 'secondhand-acoustic-1978',
    tag: '木吉他精選',
    title: '《山間喫茶店午茶曲集》',
    year: '1978',
    condition: '略有歲月紋（VG）',
    priceLabel: '¥980',
    sleeveColor: '#6D7E5B',
    accentColor: '#D97838',
    description:
      '收錄十二首輕緩的民謠與吉他指彈曲目，封底印著一幅手繪的山中小木屋插畫，紙套摸起來帶著年代久遠的柔軟觸感。',
    sleeveNote: '標籤紙上寫著老闆的鉛筆註記：「輕微底噪不影響聆聽，適合雨天午後」。',
  },
  {
    id: 'secondhand-jazz-1986',
    tag: '深夜爵士',
    title: '《BLUE HOUR IN KYOTO》',
    year: '1986',
    condition: '保存極佳（EX）',
    priceLabel: '¥1,850',
    sleeveColor: '#3F4B59',
    accentColor: '#E88F4F',
    description:
      '冷靜而溫潤的鋼琴與低音提琴二重奏黑膠，深藍封套上只印著一盞路燈與細雨反光，曲風特別適合入夜前聆聽。',
    sleeveNote: '日版原裝側標（Obi）仍保存完好，看得出上一任主人相當愛惜。',
  },
  {
    id: 'secondhand-clue-1984',
    tag: '展示用・非賣品',
    title: '《海岸線的夏末》無標號試壓盤',
    year: '1984',
    condition: '收藏留念（NOT FOR SALE）',
    priceLabel: '不出售',
    sleeveColor: '#EFE6D2',
    accentColor: '#C96B32',
    description:
      '插在二手木箱最深處隔板後方的一張素面象牙白封套黑膠。沒有唱片公司標誌，只在封面右上角以褪色的橘色圓貼標著「展示用・不出售」，封套邊緣已被翻摸得格外平滑。',
    sleeveNote:
      '透明保護套裡夾著一張褪色便條，字跡與店內小海報如出一轍：「B 面第三首有細微雜音，卻還是捨不得換掉。」——或許改天和老闆聊起這張不出售的唱片，他會願意說說它的由來。',
    isStoryClue: true,
  },
];

export interface CounterDetailItem {
  id: string;
  label: string;
  title: string;
  description: string;
  tip: string;
}

export const SHOP_COUNTER_ITEMS: CounterDetailItem[] = [
  {
    id: 'counter-tools',
    label: '櫃檯器具',
    title: '胡桃木唱片刷與老式擴大機',
    description:
      '木質櫃檯一角擺著一把毛色細軟的抗靜電黑膠刷、一瓶唱針清潔液，以及一台面板散發微暖琥珀燈光的七〇年代銀黑擴大機，指針正隨著店內背景樂輕輕擺動。',
    tip: '每張黑膠放上唱盤前，老闆總習慣先順著溝槽輕刷一圈。',
  },
  {
    id: 'counter-shelf',
    label: '櫃檯後方架上',
    title: '木架上的空位與手寫進貨帳本',
    description:
      '櫃檯後方攤開著一本寫滿鉛筆紀錄的進貨簿，旁邊立著幾張老闆私藏的爵士與民謠黑膠；最外側的小木架上還放著一只素色保護套，看得出經常被拿起來擦拭。',
    tip: '如果你對店裡的某張唱片感到好奇，隨時可以直接向老闆開口詢問。',
  },
  {
    id: 'counter-guide',
    label: '購片與試聽須知',
    title: '1996 黑膠小店散步筆記',
    description:
      '店內沒有急促的廣播與促銷牌，只有一張手寫小木牌：「試聽請輕放唱臂；不買也沒關係，歡迎進來躲避午後暑氣、聽完一首歌再走。」',
    tip: '和老闆聊天不消耗遊戲時間，若想進一步了解唱片故事，不妨多聊聊音樂。',
  },
];

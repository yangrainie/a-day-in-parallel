import { TownLocation, TownLocationId } from '../types/game';

export const TOWN_MAP_IMAGE_SRC =
  '/src/assets/images/town_map_1996_1796124534665.jpg';

export const TOWN_LOCATIONS: TownLocation[] = [
  {
    id: 'trainStation',
    nameEn: 'Train Station',
    nameZh: '小鎮電車站',
    districtLabel: '北口鐵道沿線',
    tagline: '老式橘白電車、木造月台與橄欖綠候車椅。',
    atmosphereDescription:
      '午後一點的陽光斜落在木造月台的屋簷上，老式地方線電車靜靜停靠在鐵軌旁。微風吹過懸掛的時刻表，遠處偶爾傳來平交道輕緩的節奏聲。',
    sceneImageSrc:
      '/src/assets/images/train_station_platform_1996_1796125323350.jpg',
    sceneImageAlt:
      '1996 年日本地方小鎮電車站 16-bit 像素場景，包含橘白復古電車、木造月台、候車椅與時刻表',
    hitbox: {
      left: 10,
      top: 4,
      width: 32,
      height: 31,
    },
    pin: {
      left: 25,
      top: 19,
    },
    inspectPoints: [
      {
        id: 'station-train',
        label: '老式地方電車',
        detail:
          '橘白相間的雙節車廂塗裝略帶歲月痕跡，車頭玻璃映照著 1996 年清澈的夏日雲影。',
      },
      {
        id: 'station-bench',
        label: '月台候車椅',
        detail:
          '漆成橄欖綠的木質長椅被陽光曬得微暖，坐在這裡能看見每一班進出小鎮的列車。',
      },
      {
        id: 'station-board',
        label: '木框時刻表',
        detail:
          '每小時僅有一兩班區間車經過，時間在這座小鎮總是走得格外從容。',
      },
    ],
  },
  {
    id: 'cafe',
    nameEn: 'Café',
    nameZh: '復古咖啡廳',
    districtLabel: '站前轉角街道',
    tagline: '橄欖綠遮雨棚、木質桌椅與陽光窗邊座位。',
    atmosphereDescription:
      '推開木框玻璃門，手沖與虹吸咖啡的微苦焙香迎面而來。大片木格窗灑進溫潤的午後光線，坐在窗邊高腳椅上，正好能望見安靜的十字路口。',
    sceneImageSrc: '/src/assets/images/loc_cafe_1996_1796124537313.jpg',
    sceneImageAlt:
      '1996 年日系復古咖啡廳內部 16-bit 像素場景，包含木質桌椅、虹吸咖啡吧台與陽光窗邊座位',
    hitbox: {
      left: 13,
      top: 50,
      width: 23,
      height: 35,
    },
    pin: {
      left: 24.5,
      top: 66,
    },
    inspectPoints: [
      {
        id: 'cafe-window',
        label: '窗邊陽光座位',
        detail:
          '三張圓木凳沿著窗台排開，窗外偶爾有單車緩緩騎過，是觀察小鎮日常的最佳角落。',
      },
      {
        id: 'cafe-counter',
        label: '虹吸咖啡吧台',
        detail:
          '暖橘吊燈映照著整齊排列的陶瓷咖啡杯與玻璃虹吸壺，空氣裡滿是深焙豆子的香氣。',
      },
      {
        id: 'cafe-table',
        label: '復古木質餐桌',
        detail:
          '擦拭得發亮的深棕木桌保留著細膩木紋，非常適合在這裡攤開筆記本度過午後。',
      },
    ],
  },
  {
    id: 'convenienceStore',
    nameEn: 'Convenience Store',
    nameZh: '日式便利商店',
    districtLabel: '中央十字路口',
    tagline: '1990 年代街角超商、窗邊雜誌架與冷飲櫃。',
    atmosphereDescription:
      '位於小鎮中心路口的便利商店，招牌漆著懷舊的橄欖綠與暖橘條紋。明亮的玻璃門內整齊擺放著 1996 年當期雜誌、冰涼罐裝咖啡與剛補貨的點心。',
    sceneImageSrc: '/src/assets/images/loc_konbini_1996_1796124538388.jpg',
    sceneImageAlt:
      '1990 年代日式街角便利商店 16-bit 像素場景，包含橄欖綠與暖橘招牌、雜誌架、飲料櫃與門外郵筒',
    hitbox: {
      left: 38,
      top: 32,
      width: 24,
      height: 33,
    },
    pin: {
      left: 50,
      top: 48,
    },
    inspectPoints: [
      {
        id: 'konbini-magazines',
        label: '窗邊雜誌架',
        detail:
          '一字排開的音樂誌、旅遊特刊與週刊，是 1996 年午後大家站著翻閱的熟悉風景。',
      },
      {
        id: 'konbini-drinks',
        label: '冰涼飲料櫃',
        detail:
          '玻璃櫃裡整齊陳列著鋁罐麥茶、蘇打與微糖牛奶咖啡，散發出沁涼白光。',
      },
      {
        id: 'konbini-postbox',
        label: '門外復古郵筒',
        detail:
          '橘紅色郵筒與銀色腳踏車安靜停在店門前，提醒著這座小鎮仍習慣以書信傳遞消息。',
      },
    ],
  },
  {
    id: 'recordShop',
    nameEn: 'Record Shop',
    nameZh: '黑膠唱片行',
    districtLabel: '東南商店街口',
    tagline: '木箱黑膠唱片、音樂海報與獨立試聽角。',
    atmosphereDescription:
      '一踏進唱片行，木質地板與舊紙套的氣息立刻包圍四周。牆上貼滿獨立樂團與爵士海報，窗邊木箱裝滿等待被翻找的黑膠，唱盤正安靜待命。',
    sceneImageSrc: '/src/assets/images/loc_record_shop_1996_1796124541928.jpg',
    sceneImageAlt:
      '1996 年日系復古黑膠唱片行內部 16-bit 像素場景，包含木箱黑膠、牆面音樂海報與試聽黑膠唱盤',
    hitbox: {
      left: 66,
      top: 53,
      width: 22,
      height: 36,
    },
    pin: {
      left: 77,
      top: 70,
    },
    inspectPoints: [
      {
        id: 'record-bins',
        label: '黑膠木箱區',
        detail:
          '依年代與曲風分類的手寫隔板間，藏著 City Pop、民謠與九〇年代獨立單曲唱片。',
      },
      {
        id: 'record-turntable',
        label: '復古試聽唱盤',
        detail:
          '木桌上擺著附透明防塵蓋的黑膠唱盤與耳罩式耳機，隨時能試聽一張午後旋律。',
      },
      {
        id: 'record-posters',
        label: '牆面音樂海報',
        detail:
          '米白牆面貼滿略微泛黃的演出海報與推薦小卡，記錄著小鎮多年的音樂記憶。',
      },
    ],
  },
  {
    id: 'park',
    nameEn: 'Park',
    nameZh: '小鎮公園',
    districtLabel: '東側林蔭廣場',
    tagline: '蔥鬱林木、木質長椅與午後噴水池。',
    atmosphereDescription:
      '穿過鋪滿細砂的小徑，大片橄欖綠樹蔭為炎熱的夏日午後帶來涼意。中央石造噴水池閃爍著細碎水光，斑駁樹影靜靜落在木質長椅上。',
    sceneImageSrc: '/src/assets/images/loc_park_1996_1796124542602.jpg',
    sceneImageAlt:
      '1996 年日本小鎮公園 16-bit 像素場景，包含石造噴水池、木質長椅、綠蔭大樹與遠方民宅',
    hitbox: {
      left: 60,
      top: 9,
      width: 34,
      height: 35,
    },
    pin: {
      left: 76.5,
      top: 26,
    },
    inspectPoints: [
      {
        id: 'park-fountain',
        label: '中央石造噴水池',
        detail:
          '清澈水柱在陽光下折射出細碎光點，潺潺水聲讓整座廣場顯得格外寧靜。',
      },
      {
        id: 'park-benches',
        label: '樹蔭木長椅',
        detail:
          '三張面向廣場的木長椅被樹葉影子覆蓋，適合坐下來稍作喘息、吹吹微風。',
      },
      {
        id: 'park-trees',
        label: '環繞林木步道',
        detail:
          '沿著木柵欄延伸的小徑望去，能看見鄰近民宅的深色瓦片屋頂與電線桿。',
      },
    ],
  },
];

export function getTownLocationById(
  id: TownLocationId | null
): TownLocation | null {
  if (!id) return null;
  return TOWN_LOCATIONS.find((loc) => loc.id === id) ?? null;
}

export function formatGameTime(totalMinutes: number): string {
  const normalized = ((totalMinutes % (24 * 60)) + 24 * 60) % (24 * 60);
  const hours = Math.floor(normalized / 60);
  const mins = normalized % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

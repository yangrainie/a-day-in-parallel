import { GameModeOption, PrologueScene } from '../types/game';

export const PROLOGUE_SCENES: PrologueScene[] = [
  {
    id: 'scene-1-tracks',
    stepNumber: '01',
    timeLabel: '1996 · 15:24',
    locationLabel: '地方鐵道沿線',
    caption: '1996 年，某個夏日午後。',
    imageSrc: '/src/assets/images/prologue_scene1_tracks_1796044839313.jpg',
    imageAlt: '1996 年夏日午後，復古橘白色日系電車沿著鄉間鐵軌行駛的 16-bit 像素插畫',
    motionStyle: 'tracks',
    autoAdvanceMs: 5200,
  },
  {
    id: 'scene-2-platform',
    stepNumber: '02',
    timeLabel: '1996 · 15:38',
    locationLabel: '小鎮木造月台',
    caption: '你來到了一座陌生的小鎮。',
    imageSrc: '/src/assets/images/prologue_scene2_platform_1796044842315.jpg',
    imageAlt: '復古日系電車緩緩駛入靜謐小鎮木造車站月台的 16-bit 像素插畫',
    motionStyle: 'arrive',
    autoAdvanceMs: 5400,
  },
  {
    id: 'scene-3-stepout',
    stepNumber: '03',
    timeLabel: '1996 · 15:40',
    locationLabel: '南口月台出口',
    caption: '這裡沒有既定行程，你可以自由探索。',
    imageSrc: '/src/assets/images/prologue_scene3_stepout_1796044843629.jpg',
    imageAlt: '電車車門打開，主角背著橄欖綠帆布包走下電車踏上陽光月台的 16-bit 像素插畫',
    motionStyle: 'door',
    autoAdvanceMs: 5800,
  },
  {
    id: 'scene-4-panorama',
    stepNumber: '04',
    timeLabel: '1996 · 15:45',
    locationLabel: '小鎮全景高地',
    caption: '如果換一種生活方式，又會發生什麼事？',
    imageSrc: '/src/assets/images/prologue_scene4_panorama_1796044844555.jpg',
    imageAlt: '午後金黃夕陽下俯瞰整座 1996 年日系小鎮、河川、鐵道與轉角咖啡廳的 16-bit 像素全景插畫',
    motionStyle: 'panorama',
    autoAdvanceMs: 0, // Final scene waits for user to click START JOURNEY
  },
];

export const GAME_MODES: GameModeOption[] = [
  {
    id: 'story',
    indexLabel: '01.',
    titleEn: 'STORY MODE',
    titleZh: '平行雙線故事',
    summary: '以兩種不同身分度過 1996 年的同一個夏日午後，體驗彼此交錯的選擇與多重結局。',
    detailNote: '預定接入：角色建立、雙視角切換、關鍵時刻分支事件。',
    statusLabel: '主要模式',
  },
  {
    id: 'freeExplore',
    indexLabel: '02.',
    titleEn: 'FREE EXPLORE',
    titleZh: '小鎮自由漫步',
    summary: '沒有主線進度壓力，依照自己的節奏走訪電車站、老街、轉角咖啡廳與河堤。',
    detailNote: '預定接入：互動小鎮地圖、午後光影時段變化與自由對話。',
    statusLabel: '悠閒探索',
  },
  {
    id: 'diary',
    indexLabel: '03.',
    titleEn: 'TOWN DIARY',
    titleZh: '1996 記憶手札',
    summary: '整理在平行日常中蒐集到的小鎮明信片、遇見的居民片段與時間線紀錄。',
    detailNote: '預定接入：故事分支圖鑑、NPC 關係筆記與場景收藏。',
    statusLabel: '紀錄預留',
  },
];

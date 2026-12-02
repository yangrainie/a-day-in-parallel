import { PrologueScene } from '../types/game';

export const PROLOGUE_SCENES: PrologueScene[] = [
  {
    id: 'scene-1-tracks',
    stepNumber: '01',
    stepAdvanceMinutes: 0,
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
    stepAdvanceMinutes: 10,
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
    stepAdvanceMinutes: 10,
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
    stepAdvanceMinutes: 10,
    locationLabel: '小鎮全景高地',
    caption: '如果換一種生活方式，又會發生什麼事？',
    imageSrc: '/src/assets/images/prologue_scene4_panorama_1796044844555.jpg',
    imageAlt: '午後金黃夕陽下俯瞰整座 1996 年日系小鎮、河川、鐵道與轉角咖啡廳的 16-bit 像素全景插畫',
    motionStyle: 'panorama',
    autoAdvanceMs: 0, // Final scene waits for user to click START JOURNEY
  },
];

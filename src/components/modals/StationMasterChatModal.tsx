import {
  NpcEmotion,
  StationMasterStoryState,
} from '../../types/game';
import { StationMasterSprite } from '../StationMasterSprite';
import { NpcChatConfig, NpcChatModal } from './NpcChatModal';

interface StationMasterChatModalProps {
  playerName: string;
  gameTime: string;
  storyState: StationMasterStoryState;
  hasDiaryEntry: boolean;
  onUpdateStoryState: (next: StationMasterStoryState) => void;
  onRecordNpcDialogue: (entry: {
    playerMessage: string;
    npcReply: string;
    emotion: NpcEmotion;
  }) => void;
  onUnlockHiddenStory: () => boolean;
  onOpenDiary: () => void;
  onClose: () => void;
}

function buildStationMasterGreeting(
  playerName: string,
  gameTime: string
): string {
  const hour = Number(gameTime.split(':')[0]) || 13;
  const timeGreeting =
    hour < 15
      ? '午後的陽光剛好照進月台，這時候的風最舒服了。'
      : hour < 17
        ? '日頭開始微微西斜了，這座小鎮的傍晚總是特別安靜。'
        : '傍晚的歸途班次快到了，站前商店街的燈也陸續亮起來了呢。';

  return `午安，${playerName}。${timeGreeting}剛到小鎮嗎？想打聽哪裡好玩、問班次，或單純找人聊聊這座小鎮都可以。`;
}

const STATION_MASTER_CHAT_CONFIG: NpcChatConfig = {
  apiEndpoint: '/api/npc/station-master/chat',
  npcNameEn: 'STATION MASTER',
  npcNameZh: '車站管理員',
  headerSubtitle: '車站管理員 · 小鎮電車站',
  portraitSubLabel: '1996 · 地方鐵道月台',
  sceneNameForApi: 'Train Station（小鎮電車站）',
  unlockedStoryTitle: '留守月台的旅人',
  inputPlaceholder:
    '輸入想對車站管理員說的話（例如：聊聊小鎮、列車或這座車站）…',
  stageLabels: {
    0: '月台日常對話',
    1: '聽見些許往事（1 / 3）',
    2: '深入交流中（2 / 3）',
    3: '已解鎖隱藏故事',
  },
  buildInitialGreeting: buildStationMasterGreeting,
  renderPortrait: (emotion) => (
    <StationMasterSprite
      emotion={emotion}
      framing="portrait"
      className="h-[86px] w-[86px] md:h-[168px] md:w-[168px]"
    />
  ),
};

export function StationMasterChatModal(props: StationMasterChatModalProps) {
  return <NpcChatModal config={STATION_MASTER_CHAT_CONFIG} {...props} />;
}

import {
  NpcEmotion,
  StationMasterStoryState,
} from '../../types/game';
import { ParkResidentSprite } from '../ParkResidentSprite';
import { NpcChatConfig, NpcChatModal } from './NpcChatModal';

interface ParkResidentChatModalProps {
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

function buildParkResidentGreeting(playerName: string, gameTime: string): string {
  const hour = Number(gameTime.split(':')[0]) || 13;
  const timeGreeting =
    hour < 15
      ? '這時候的陽光穿過樹葉，照在地面上的影子特別好看呢。'
      : hour < 17
        ? '午後的風慢慢吹起來了，噴水池旁比街上涼快不少。'
        : '太陽快往屋頂那頭落下了，這段時間的公園最安靜溫柔。';

  return `午安呀，${playerName}。${timeGreeting}不用趕時間，如果散步走累了，隨時可以聊聊天，或是聽聽這座小鎮午後的風聲。`;
}

const PARK_RESIDENT_CHAT_CONFIG: NpcChatConfig = {
  apiEndpoint: '/api/npc/park-resident/chat',
  npcNameEn: 'PARK RESIDENT',
  npcNameZh: '午後散步的居民',
  headerSubtitle: '午後散步的居民 · 小鎮公園',
  portraitSubLabel: '1996 · 東側林蔭噴水池廣場',
  sceneNameForApi: 'Park（小鎮公園）',
  unlockedStoryTitle: '樹蔭長椅上的夏末約定',
  inputPlaceholder:
    '輸入想對午後散步的居民說的話（例如：聊聊今天的天氣、公園風景或小鎮回憶）…',
  stageLabels: {
    0: '林蔭日常閒聊',
    1: '輕提午後習慣（1 / 3）',
    2: '緩緩道出往事（2 / 3）',
    3: '已解鎖隱藏故事',
  },
  buildInitialGreeting: buildParkResidentGreeting,
  renderPortrait: (emotion) => (
    <ParkResidentSprite
      emotion={emotion}
      framing="portrait"
      className="h-[86px] w-[86px] md:h-[168px] md:w-[168px]"
    />
  ),
};

export function ParkResidentChatModal(props: ParkResidentChatModalProps) {
  return <NpcChatModal config={PARK_RESIDENT_CHAT_CONFIG} {...props} />;
}

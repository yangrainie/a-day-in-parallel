import {
  NpcEmotion,
  StationMasterStoryState,
} from '../../types/game';
import { CafeOwnerSprite } from '../CafeOwnerSprite';
import { NpcChatConfig, NpcChatModal } from './NpcChatModal';

interface CafeOwnerChatModalProps {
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

function buildCafeOwnerGreeting(playerName: string, gameTime: string): string {
  const hour = Number(gameTime.split(':')[0]) || 13;
  const timeGreeting =
    hour < 15
      ? '剛煮好一壺深焙虹吸咖啡，窗邊的位置正灑著午後陽光呢。'
      : hour < 17
        ? '午後的風涼了些，這時候店裡特別安靜，很適合坐下來喝口熱的。'
        : '外頭的天色慢慢染上橘紅了，店裡的吊燈也剛點亮起來。';

  return `歡迎光臨，${playerName}。${timeGreeting}不用拘束，想聊聊咖啡、問問小鎮附近哪裡好逛，或單純在吧台聊聊天都可以喔。`;
}

const CAFE_OWNER_CHAT_CONFIG: NpcChatConfig = {
  apiEndpoint: '/api/npc/cafe-owner/chat',
  npcNameEn: 'CAFE OWNER',
  npcNameZh: '咖啡廳老闆',
  headerSubtitle: '咖啡廳老闆 · 復古咖啡廳',
  portraitSubLabel: '1996 · 站前轉角喫茶店',
  sceneNameForApi: 'Café（復古咖啡廳）',
  unlockedStoryTitle: '窗邊的橘色吊燈與素描本',
  inputPlaceholder:
    '輸入想對咖啡廳老闆說的話（例如：聊聊咖啡、小鎮生活或這間店）…',
  stageLabels: {
    0: '吧台日常閒聊',
    1: '聽見些許回憶（1 / 3）',
    2: '深入交流中（2 / 3）',
    3: '已解鎖隱藏故事',
  },
  buildInitialGreeting: buildCafeOwnerGreeting,
  renderPortrait: (emotion) => (
    <CafeOwnerSprite
      emotion={emotion}
      framing="portrait"
      className="h-[86px] w-[86px] md:h-[168px] md:w-[168px]"
    />
  ),
};

export function CafeOwnerChatModal(props: CafeOwnerChatModalProps) {
  return <NpcChatModal config={CAFE_OWNER_CHAT_CONFIG} {...props} />;
}

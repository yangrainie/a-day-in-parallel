import { NpcEmotion, StationMasterStoryState } from '../../types/game';
import { RecordShopOwnerSprite } from '../RecordShopOwnerSprite';
import { NpcChatConfig, NpcChatModal } from './NpcChatModal';

interface RecordShopOwnerChatModalProps {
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

function buildRecordShopOwnerGreeting(
  playerName: string,
  gameTime: string
): string {
  const hour = Number(gameTime.split(':')[0]) || 13;
  const timeGreeting =
    hour < 15
      ? '剛過午飯時間，店裡還很安靜，正好適合慢慢翻唱片。'
      : hour < 17
        ? '斜照進來的陽光落在唱片架上，是這間店一天裡最舒服的時段。'
        : '傍晚前換了一張比較輕柔的爵士黑膠，讓耳朵休息一下。';

  return `歡迎光臨，${playerName}。${timeGreeting}不用拘束，想找什麼風格的唱片，或只是想聊聊音樂，隨時都可以問我。`;
}

const RECORD_SHOP_OWNER_CHAT_CONFIG: NpcChatConfig = {
  apiEndpoint: '/api/npc/record-shop-owner/chat',
  npcNameEn: 'RECORD SHOP OWNER',
  npcNameZh: '唱片行老闆',
  headerSubtitle: '唱片行老闆 · 黑膠唱片行',
  portraitSubLabel: '1996 · 東南商店街口黑膠店',
  sceneNameForApi: 'Record Shop（黑膠唱片行）',
  unlockedStoryTitle: '不出售的夏末黑膠',
  inputPlaceholder:
    '輸入想對唱片行老闆說的話（例如：聊聊喜歡的音樂、黑膠唱片或店裡的故事）…',
  stageLabels: {
    0: '安靜音樂閒聊',
    1: '提起珍藏唱片（1 / 3）',
    2: '聊起 1984 往事（2 / 3）',
    3: '已解鎖隱藏故事',
  },
  buildInitialGreeting: buildRecordShopOwnerGreeting,
  renderPortrait: (emotion) => (
    <RecordShopOwnerSprite
      emotion={emotion}
      framing="portrait"
      className="h-[86px] w-[86px] md:h-[168px] md:w-[168px]"
    />
  ),
};

export function RecordShopOwnerChatModal(props: RecordShopOwnerChatModalProps) {
  return <NpcChatModal config={RECORD_SHOP_OWNER_CHAT_CONFIG} {...props} />;
}

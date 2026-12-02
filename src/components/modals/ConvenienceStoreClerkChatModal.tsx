import {
  NpcEmotion,
  StationMasterStoryState,
} from '../../types/game';
import { ConvenienceStoreClerkSprite } from '../ConvenienceStoreClerkSprite';
import { NpcChatConfig, NpcChatModal } from './NpcChatModal';

interface ConvenienceStoreClerkChatModalProps {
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

function buildClerkGreeting(playerName: string, gameTime: string): string {
  const hour = Number(gameTime.split(':')[0]) || 13;
  const timeGreeting =
    hour < 15
      ? '剛補完一輪冰飲料跟今天的便當，店裡冷氣吹起來最舒服了。'
      : hour < 17
        ? '這段時間剛好沒什麼客人，外頭的風感覺也涼了點呢。'
        : '快傍晚了，等等應該會有放學的學生跟下班的鎮民過來買飯糰喔。';

  return `歡迎光臨！啊，是${playerName}對吧？${timeGreeting}隨便看看就好，想問附近有什麼好玩的消息，或找我聊聊天都可以喔！`;
}

const CONVENIENCE_STORE_CLERK_CHAT_CONFIG: NpcChatConfig = {
  apiEndpoint: '/api/npc/convenience-store-clerk/chat',
  npcNameEn: 'STORE CLERK',
  npcNameZh: '年輕店員',
  headerSubtitle: '年輕店員 · 日式便利商店',
  portraitSubLabel: '1996 · 中央路口街角超商',
  sceneNameForApi: 'Convenience Store（日式便利商店）',
  unlockedStoryTitle: '收銀台抽屜裡的未寄出履歷',
  inputPlaceholder:
    '輸入想對年輕店員說的話（例如：聊聊小鎮消息、店內商品或對未來的想法）…',
  stageLabels: {
    0: '店內日常閒聊',
    1: '聊起近況想法（1 / 3）',
    2: '傾聽內心迷惘（2 / 3）',
    3: '已解鎖隱藏故事',
  },
  buildInitialGreeting: buildClerkGreeting,
  renderPortrait: (emotion) => (
    <ConvenienceStoreClerkSprite
      emotion={emotion}
      framing="portrait"
      className="h-[86px] w-[86px] md:h-[168px] md:w-[168px]"
    />
  ),
};

export function ConvenienceStoreClerkChatModal(
  props: ConvenienceStoreClerkChatModalProps
) {
  return (
    <NpcChatModal config={CONVENIENCE_STORE_CLERK_CHAT_CONFIG} {...props} />
  );
}

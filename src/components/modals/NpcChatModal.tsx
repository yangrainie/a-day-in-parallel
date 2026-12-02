import {
  FormEvent,
  KeyboardEvent,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  AlertTriangle,
  BookOpen,
  Clock,
  RefreshCw,
  Send,
  X,
} from 'lucide-react';
import {
  NpcChatMessage,
  NpcEmotion,
  StationMasterChatApiResponse,
  StationMasterStoryState,
  StoryStage,
} from '../../types/game';
import { retroAudio } from '../../utils/retroAudio';
import { sceneAudioManager } from '../../utils/sceneAudioManager';
import { NPC_EMOTION_LABELS } from '../StationMasterSprite';

export interface NpcChatConfig {
  apiEndpoint: string;
  npcNameEn: string;
  npcNameZh: string;
  headerSubtitle: string;
  portraitSubLabel: string;
  sceneNameForApi: string;
  unlockedStoryTitle: string;
  inputPlaceholder: string;
  stageLabels: Record<StoryStage, string>;
  buildInitialGreeting: (playerName: string, gameTime: string) => string;
  renderPortrait: (emotion: NpcEmotion) => ReactNode;
}

export interface NpcChatModalProps {
  config: NpcChatConfig;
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

const VALID_EMOTIONS: NpcEmotion[] = [
  'Happy',
  'Curious',
  'Surprised',
  'Sad',
  'Calm',
];

const MAX_CLIENT_HISTORY_MESSAGES = 8;
const CHAT_REQUEST_TIMEOUT_MS = 48000;
const DEFAULT_COOLDOWN_SEC = 15;

function isValidEmotion(value: unknown): value is NpcEmotion {
  return (
    typeof value === 'string' &&
    VALID_EMOTIONS.includes(value as NpcEmotion)
  );
}

function isValidStoryStage(value: unknown): value is StoryStage {
  return value === 0 || value === 1 || value === 2 || value === 3;
}

export function NpcChatModal({
  config,
  playerName,
  gameTime,
  storyState,
  hasDiaryEntry,
  onUpdateStoryState,
  onRecordNpcDialogue,
  onUnlockHiddenStory,
  onOpenDiary,
  onClose,
}: NpcChatModalProps) {
  const [messages, setMessages] = useState<NpcChatMessage[]>(() => [
    {
      id: 'initial-greeting',
      role: 'npc',
      text: config.buildInitialGreeting(playerName, gameTime),
      emotion: 'Happy',
    },
  ]);
  const [currentEmotion, setCurrentEmotion] = useState<NpcEmotion>('Happy');
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastFailedText, setLastFailedText] = useState<string | null>(null);
  const [failedPlayerMsgId, setFailedPlayerMsgId] = useState<string | null>(
    null
  );
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [justUnlockedInSession, setJustUnlockedInSession] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const isSendingRef = useRef(false);
  const isMountedRef = useRef(true);
  const activeAbortRef = useRef<AbortController | null>(null);

  const abortActiveRequest = () => {
    if (activeAbortRef.current) {
      activeAbortRef.current.abort();
      activeAbortRef.current = null;
    }
    isSendingRef.current = false;
  };

  const handleCloseModal = () => {
    abortActiveRequest();
    retroAudio.playCancel();
    onClose();
  };

  // Track mount lifecycle, duck scene audio during NPC dialogue, and abort in-flight requests on close
  useEffect(() => {
    isMountedRef.current = true;
    sceneAudioManager.setDialogueDucking(true);
    return () => {
      isMountedRef.current = false;
      sceneAudioManager.setDialogueDucking(false);
      abortActiveRequest();
    };
  }, []);

  // Esc closes chat (and aborts any in-flight request cleanly)
  useEffect(() => {
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        abortActiveRequest();
        retroAudio.playCancel();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Cooldown countdown timer for HTTP 429 rate-limit responses
  const isCoolingDown = cooldownSeconds > 0;
  useEffect(() => {
    if (!isCoolingDown) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isCoolingDown]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending, errorMessage, justUnlockedInSession]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const sendMessageToServer = async (
    textToSend: string,
    existingHistory: NpcChatMessage[],
    options: {
      appendPlayerBubble: boolean;
      removeOrphanMsgId?: string | null;
      reusedBubbleId?: string | null;
    }
  ) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSendingRef.current || cooldownSeconds > 0) return;

    // Synchronous lock prevents duplicate clicks / Enter race conditions
    isSendingRef.current = true;
    setErrorMessage(null);
    setLastFailedText(null);
    setFailedPlayerMsgId(null);
    setIsSending(true);
    retroAudio.playConfirm();

    const activeBubbleId = options.appendPlayerBubble
      ? `player-${Date.now()}`
      : (options.reusedBubbleId ?? `player-retry-${Date.now()}`);

    if (options.appendPlayerBubble) {
      const playerMsg: NpcChatMessage = {
        id: activeBubbleId,
        role: 'player',
        text: trimmed,
      };
      setMessages((prev) => {
        const cleaned = options.removeOrphanMsgId
          ? prev.filter((m) => m.id !== options.removeOrphanMsgId)
          : prev;
        return [...cleaned, playerMsg];
      });
      setInputText('');
    }

    // Build concise history excluding the brand-new message and any orphan failed bubble
    const historyPayload = existingHistory
      .slice(-MAX_CLIENT_HISTORY_MESSAGES)
      .map((m) => ({
        role: m.role,
        text: m.text,
      }));

    const controller = new AbortController();
    activeAbortRef.current = controller;
    let didTimeout = false;
    const timeoutId = window.setTimeout(() => {
      didTimeout = true;
      controller.abort();
    }, CHAT_REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(config.apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          context: {
            playerName,
            gameMode: 'freeExplore',
            sceneName: config.sceneNameForApi,
            gameTime,
          },
          storyState,
        }),
      });

      let data: unknown = null;
      try {
        data = await response.json();
      } catch {
        throw new Error('伺服器回傳格式無法解析，請稍後再試。');
      }

      if (!response.ok) {
        const errObj = data as {
          error?: string;
          message?: string;
          retryAfterSec?: number;
        } | null;

        if (
          response.status === 429 ||
          errObj?.error === 'GEMINI_RATE_LIMITED'
        ) {
          const headerRetry = Number(response.headers.get('Retry-After'));
          const bodyRetry =
            typeof errObj?.retryAfterSec === 'number'
              ? errObj.retryAfterSec
              : NaN;
          const resolvedRetrySec =
            Number.isFinite(bodyRetry) && bodyRetry > 0
              ? bodyRetry
              : Number.isFinite(headerRetry) && headerRetry > 0
                ? headerRetry
                : DEFAULT_COOLDOWN_SEC;
          const clampedRetrySec = Math.max(
            5,
            Math.min(60, Math.ceil(resolvedRetrySec))
          );

          if (isMountedRef.current) {
            setCooldownSeconds(clampedRetrySec);
          }
          throw new Error(
            errObj?.message ||
              `目前 AI 請求頻率已達上限，請稍候 ${clampedRetrySec} 秒後再繼續與${config.npcNameZh}聊天。`
          );
        }

        throw new Error(
          errObj?.message ||
            `與${config.npcNameZh}對話時發生錯誤（HTTP ${response.status}）。`
        );
      }

      const parsed = data as Partial<StationMasterChatApiResponse> | null;
      if (
        !parsed ||
        typeof parsed.reply !== 'string' ||
        parsed.reply.trim().length === 0 ||
        !isValidEmotion(parsed.emotion) ||
        !isValidStoryStage(parsed.story_progress) ||
        typeof parsed.story_unlocked !== 'boolean'
      ) {
        throw new Error(`${config.npcNameZh}的回應資料結構異常，請再試一次。`);
      }

      if (!isMountedRef.current) return;

      const nextStoryState: StationMasterStoryState = {
        stage: parsed.story_unlocked ? 3 : parsed.story_progress,
        meaningfulTurns:
          typeof parsed.meaningful_turns === 'number'
            ? parsed.meaningful_turns
            : storyState.meaningfulTurns + 1,
        stageEnteredAtTurn:
          typeof parsed.stage_entered_at_turn === 'number'
            ? parsed.stage_entered_at_turn
            : storyState.stageEnteredAtTurn,
        unlocked: parsed.story_unlocked || storyState.unlocked,
      };

      const cleanReply = parsed.reply.trim();
      setCurrentEmotion(parsed.emotion);
      setMessages((prev) => [
        ...prev,
        {
          id: `npc-${Date.now()}`,
          role: 'npc',
          text: cleanReply,
          emotion: parsed.emotion,
        },
      ]);
      setFailedPlayerMsgId(null);
      setLastFailedText(null);
      onRecordNpcDialogue({
        playerMessage: trimmed,
        npcReply: cleanReply,
        emotion: parsed.emotion,
      });
      onUpdateStoryState(nextStoryState);

      if (parsed.story_unlocked && !hasDiaryEntry) {
        const newlyRecorded = onUnlockHiddenStory();
        if (newlyRecorded) {
          setJustUnlockedInSession(true);
          retroAudio.playToggle(true);
        }
      }
    } catch (err) {
      // Silently ignore user-initiated modal close / unmount abort
      if (controller.signal.aborted && !didTimeout) {
        return;
      }
      if (!isMountedRef.current) return;

      const msg = didTimeout
        ? `${config.npcNameZh}回應逾時，請稍候再點擊「重新發送」。`
        : err instanceof Error
          ? err.message
          : '無法連線至對話伺服器，請確認網路連線後再試。';

      setErrorMessage(msg);
      setLastFailedText(trimmed);
      setFailedPlayerMsgId(activeBubbleId);
      retroAudio.playCancel();
    } finally {
      window.clearTimeout(timeoutId);
      if (activeAbortRef.current === controller) {
        activeAbortRef.current = null;
      }
      isSendingRef.current = false;
      if (isMountedRef.current) {
        setIsSending(false);
        window.setTimeout(() => {
          inputRef.current?.focus();
        }, 30);
      }
    }
  };

  const submitNewMessage = () => {
    const trimmed = inputText.trim();
    if (!trimmed || isSendingRef.current || cooldownSeconds > 0) return;

    // If a previous send failed and the player types a brand-new message instead of retrying,
    // remove the unanswered orphan player bubble from both UI and history payload.
    const orphanId = failedPlayerMsgId;
    const cleanHistory = orphanId
      ? messages.filter((m) => m.id !== orphanId)
      : messages;

    void sendMessageToServer(trimmed, cleanHistory, {
      appendPlayerBubble: true,
      removeOrphanMsgId: orphanId,
    });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    submitNewMessage();
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      if (event.nativeEvent.isComposing) {
        event.preventDefault();
        return;
      }
      event.preventDefault();
      submitNewMessage();
    }
  };

  const handleRetry = () => {
    if (!lastFailedText || isSendingRef.current || cooldownSeconds > 0) return;
    const historyWithoutFailed = failedPlayerMsgId
      ? messages.filter((m) => m.id !== failedPlayerMsgId)
      : messages.length > 0 && messages[messages.length - 1].role === 'player'
        ? messages.slice(0, -1)
        : messages;

    void sendMessageToServer(lastFailedText, historyWithoutFailed, {
      appendPlayerBubble: false,
      reusedBubbleId: failedPlayerMsgId,
    });
  };

  const emotionMeta = NPC_EMOTION_LABELS[currentEmotion];
  const displayStage: StoryStage = storyState.unlocked ? 3 : storyState.stage;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#2B201A]/70 p-3 sm:p-5 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-label={`與${config.npcNameZh}對話`}
      onClick={handleCloseModal}
    >
      <div
        className="retro-panel relative flex w-full max-w-[840px] max-h-[88dvh] flex-col overflow-hidden text-[#3B2B22]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Retro Dialog Header */}
        <div className="flex items-center justify-between gap-3 border-b-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-3 sm:px-5">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 min-w-0">
            <h2 className="font-display text-sm sm:text-base font-bold tracking-[0.08em] text-[#3B2B22] whitespace-nowrap">
              {config.npcNameEn}
            </h2>
            <span className="text-xs sm:text-[13px] font-bold text-[#6B4E3D] whitespace-nowrap">
              {config.headerSubtitle}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-xs text-[#6B4E3D] tabular-nums whitespace-nowrap">
              <Clock className="h-3.5 w-3.5 text-[#D97838]" />
              <span>{gameTime}</span>
              <span className="text-[#A8896C]">·</span>
              <span>對話不消耗時間</span>
            </span>

            <button
              type="button"
              onClick={handleCloseModal}
              aria-label="結束對話"
              className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-[#3B2B22] bg-[#F5EFE2] text-[#3B2B22] transition-all duration-150 hover:bg-[#D97838] hover:text-[#FBF7EE] active:translate-y-[1px] cursor-pointer"
            >
              <X className="h-4 w-4 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* Olive accent strip */}
        <div className="h-[3px] w-full bg-[#556B4E]" aria-hidden="true" />

        {/* Main Split Layout: Portrait Sidebar + Chat Conversation */}
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          {/* Left Column: Live 16-bit NPC Portrait & Expression State */}
          <aside className="flex shrink-0 flex-row md:flex-col items-center md:items-stretch justify-between md:justify-start gap-4 border-b-2 md:border-b-0 md:border-r-2 border-[#3B2B22] bg-[#E6D6BE]/55 p-3.5 sm:p-4 md:w-[225px]">
            {/* Portrait Frame */}
            <div className="relative flex h-[92px] w-[92px] md:h-[184px] md:w-full shrink-0 items-center justify-center overflow-hidden border-2 border-[#3B2B22] bg-[#F5EFE2] shadow-[inset_0_0_0_2px_rgba(168,137,108,0.35)]">
              <div
                className="pointer-events-none absolute inset-0 opacity-35"
                style={{
                  background:
                    'radial-gradient(circle at 50% 35%, #FCE6C4 0%, #E6D6BE 100%)',
                }}
                aria-hidden="true"
              />
              <div className="relative z-10 flex items-center justify-center">
                {config.renderPortrait(currentEmotion)}
              </div>
            </div>

            {/* NPC Info & Live Expression */}
            <div className="flex-1 md:flex-initial space-y-2.5 min-w-0">
              <div>
                <p className="text-sm font-bold text-[#3B2B22]">
                  {config.npcNameZh}
                </p>
                <p className="font-mono text-[11px] text-[#6B4E3D]">
                  {config.portraitSubLabel}
                </p>
              </div>

              <div className="border-t border-[#A8896C]/45 pt-2">
                <p className="text-[11px] text-[#6B4E3D]">目前神情</p>
                <p className="text-xs sm:text-sm font-bold text-[#3B2B22]">
                  {emotionMeta.zh}
                  <span className="ml-1.5 font-mono text-[11px] font-normal text-[#556B4E]">
                    {emotionMeta.en}
                  </span>
                </p>
              </div>

              {/* Subtle 3-Stage Conversation Depth Indicator (No spoilers) */}
              <div className="border-t border-[#A8896C]/45 pt-2 space-y-1.5">
                <p className="text-[11px] font-medium text-[#6B4E3D]">
                  {config.stageLabels[displayStage]}
                </p>
                <div
                  className="grid grid-cols-3 gap-1"
                  aria-label={`故事交流階段 ${displayStage} / 3`}
                >
                  {[1, 2, 3].map((step) => {
                    const reached =
                      storyState.unlocked || storyState.stage >= step;
                    return (
                      <div
                        key={step}
                        className={`h-2 border border-[#3B2B22] transition-colors ${
                          reached ? 'bg-[#556B4E]' : 'bg-[#F5EFE2]'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              {hasDiaryEntry && (
                <button
                  type="button"
                  onClick={() => {
                    retroAudio.playConfirm();
                    onOpenDiary();
                  }}
                  className="inline-flex w-full items-center justify-center gap-1.5 border-2 border-[#3B2B22] bg-[#FBF7EE] px-2.5 py-1.5 text-xs font-bold text-[#3B2B22] transition-colors hover:bg-[#556B4E] hover:text-[#FBF7EE] cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>查看旅人日記</span>
                </button>
              )}
            </div>
          </aside>

          {/* Right Column: Scrollable Chat History + Input */}
          <div className="flex min-h-0 flex-1 flex-col bg-[#F5EFE2]">
            {/* Message Stream */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 min-h-[260px] max-h-[50dvh] md:max-h-[430px]">
              {messages.map((msg) => {
                const isNpc = msg.role === 'npc';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      isNpc ? 'items-start' : 'items-end'
                    }`}
                  >
                    <span className="mb-1 text-[11px] font-medium text-[#6B4E3D]">
                      {isNpc ? config.npcNameZh : playerName}
                      {isNpc && msg.emotion && (
                        <span className="ml-1.5 font-mono text-[10px] text-[#A8896C]">
                          · {NPC_EMOTION_LABELS[msg.emotion].zh}
                        </span>
                      )}
                    </span>
                    <div
                      className={`max-w-[88%] border-2 border-[#3B2B22] px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                        isNpc
                          ? 'bg-[#FBF7EE] text-[#3B2B22] shadow-[0_2px_0_0_rgba(59,43,34,0.2)]'
                          : 'bg-[#E6D6BE] text-[#3B2B22] shadow-[0_2px_0_0_rgba(59,43,34,0.18)]'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })}

              {isSending && (
                <div className="flex flex-col items-start">
                  <span className="mb-1 text-[11px] font-medium text-[#6B4E3D]">
                    {config.npcNameZh}
                  </span>
                  <div className="border-2 border-[#A8896C] bg-[#FBF7EE] px-3.5 py-2.5 text-xs text-[#6B4E3D]">
                    {config.npcNameZh}正在思索回應…
                  </div>
                </div>
              )}

              {/* Diary Auto-Record Notice (Only when hidden story unlocks) */}
              {justUnlockedInSession && (
                <div className="border-2 border-[#3B2B22] bg-[#556B4E] px-4 py-3 text-[#FBF7EE] shadow-[0_3px_0_0_rgba(59,43,34,0.4)]">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#FCE2B8]" />
                      <div className="text-xs leading-relaxed">
                        <p className="font-bold">
                          已解鎖{config.npcNameZh}的故事「
                          {config.unlockedStoryTitle}」
                        </p>
                        <p className="text-[#FBF7EE]/90">
                          這段記憶已自動寫入旅人日記（時間：{gameTime}）。
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        retroAudio.playConfirm();
                        onOpenDiary();
                      }}
                      className="shrink-0 border-2 border-[#FBF7EE] bg-[#3B2B22] px-3 py-1.5 text-xs font-bold text-[#FBF7EE] transition-colors hover:bg-[#D97838] cursor-pointer"
                    >
                      開啟日記
                    </button>
                  </div>
                </div>
              )}

              {/* Resilient Error State (Never fake AI replies) */}
              {errorMessage && (
                <div
                  role="alert"
                  className="border-2 border-[#8C3D2B] bg-[#FBF0EB] px-3.5 py-3 text-xs text-[#6B2B1E] space-y-2"
                >
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B5472E]" />
                    <div className="space-y-1">
                      <p className="leading-relaxed">{errorMessage}</p>
                      {cooldownSeconds > 0 && (
                        <p className="font-mono text-[11px] font-bold text-[#8C3D2B] tabular-nums">
                          冷卻倒數：{cooldownSeconds} 秒後可重新發送
                        </p>
                      )}
                    </div>
                  </div>
                  {lastFailedText && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleRetry}
                        disabled={isSending || cooldownSeconds > 0}
                        className="inline-flex items-center gap-1.5 border border-[#8C3D2B] bg-[#FBF7EE] px-2.5 py-1 text-[11px] font-bold text-[#6B2B1E] transition-colors hover:bg-[#8C3D2B] hover:text-[#FBF7EE] cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>
                          {cooldownSeconds > 0
                            ? `重新發送（${cooldownSeconds}s）`
                            : '重新發送'}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Free-Form Chat Input Footer */}
            <form
              onSubmit={handleSubmit}
              className="border-t-2 border-[#3B2B22] bg-[#E6D6BE]/85 p-3 sm:p-3.5"
            >
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  maxLength={500}
                  disabled={isSending}
                  placeholder={
                    cooldownSeconds > 0
                      ? `冷卻中，請於 ${cooldownSeconds} 秒後再繼續輸入…`
                      : config.inputPlaceholder
                  }
                  aria-label="輸入對話訊息"
                  className="min-h-[42px] flex-1 border-2 border-[#3B2B22] bg-[#FBF7EE] px-3 py-2 text-sm text-[#3B2B22] placeholder:text-[#8E735E] focus:border-[#D97838] focus:outline-none disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={
                    isSending ||
                    cooldownSeconds > 0 ||
                    inputText.trim().length === 0
                  }
                  className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 border-2 border-[#3B2B22] bg-[#D97838] px-4 py-2 text-xs sm:text-sm font-bold text-[#FBF7EE] shadow-[0_2px_0_0_#3B2B22] transition-all hover:bg-[#E88F4F] active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>
                    {cooldownSeconds > 0 ? `冷卻 ${cooldownSeconds}s` : '傳送'}
                  </span>
                </button>
              </div>
              <p className="mt-1.5 text-[11px] text-[#6B4E3D]">
                提示：關閉視窗會結束本次對話段落；已解鎖的故事進度與日記紀錄會自動保留。
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

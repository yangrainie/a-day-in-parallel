import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_PRIMARY_MODEL = 'gemini-3.1-flash-lite';
const GEMINI_FALLBACK_MODEL = 'gemini-4-hydrogen';

type NpcEmotion = 'Happy' | 'Curious' | 'Surprised' | 'Sad' | 'Calm';
type StoryStage = 0 | 1 | 2 | 3;

const ALLOWED_EMOTIONS: NpcEmotion[] = [
  'Happy',
  'Curious',
  'Surprised',
  'Sad',
  'Calm',
];

const FREE_EXPLORATION_MODE_LABEL =
  '自由探索模式（1996 小鎮自由探索，可自由選擇獨處或與居民互動）';

interface ChatHistoryItem {
  role: 'player' | 'npc';
  text: string;
}

interface ValidatedChatPayload {
  message: string;
  history: ChatHistoryItem[];
  playerName: string;
  gameMode: string;
  sceneName: string;
  gameTime: string;
  storyState: {
    stage: StoryStage;
    meaningfulTurns: number;
    stageEnteredAtTurn: number;
    unlocked: boolean;
  };
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function normalizeEmotion(raw: unknown): NpcEmotion {
  if (typeof raw === 'string') {
    const found = ALLOWED_EMOTIONS.find(
      (e) => e.toLowerCase() === raw.trim().toLowerCase()
    );
    if (found) return found;
  }
  return 'Calm';
}

function safeJsonParse<T>(rawText: string | undefined): T | null {
  if (!rawText) return null;
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    return null;
  }
}

const MAX_HISTORY_MESSAGES = 8;
const MAX_HISTORY_ITEM_CHARS = 220;
const PRIMARY_TIMEOUT_MS = 25000;
const FALLBACK_TIMEOUT_MS = 20000;
const DEFAULT_RATE_LIMIT_RETRY_SEC = 15;

type GeminiErrorKind =
  | 'AUTH'
  | 'RATE_LIMITED'
  | 'HIGH_DEMAND'
  | 'TIMEOUT'
  | 'UPSTREAM';

interface ClassifiedGeminiError {
  kind: GeminiErrorKind;
  httpStatus: number;
  rawStatus?: number;
  retryAfterSec?: number;
  safeMessage: string;
}

class GeminiCallError extends Error {
  readonly model: string;
  readonly classified: ClassifiedGeminiError;

  constructor(model: string, classified: ClassifiedGeminiError) {
    super(classified.safeMessage);
    this.name = 'GeminiCallError';
    this.model = model;
    this.classified = classified;
  }
}

function sanitizeErrorText(raw: string): string {
  return raw
    .replace(/AIza[0-9A-Za-z\-_]{20,}/g, '[REDACTED_KEY]')
    .replace(/(api[_-]?key|key)\s*[:=]\s*["']?[^\s"',}]+/gi, '$1=[REDACTED]')
    .slice(0, 320);
}

function extractRetryAfterSec(err: unknown, rawMsg: string): number {
  const errObj = err as {
    headers?: Record<string, string>;
    retryAfter?: number | string;
  } | null;

  const headerVal =
    errObj?.headers?.['retry-after'] ?? errObj?.headers?.['Retry-After'];
  if (headerVal) {
    const parsed = Number(headerVal);
    if (Number.isFinite(parsed) && parsed > 0) {
      return Math.max(5, Math.min(60, Math.ceil(parsed)));
    }
  }

  const delayMatch = rawMsg.match(/retry(?:Delay| in)\D{0,10}(\d+(?:\.\d+)?)s/i);
  if (delayMatch) {
    const parsed = Number(delayMatch[1]);
    if (Number.isFinite(parsed) && parsed > 0) {
      return Math.max(5, Math.min(60, Math.ceil(parsed)));
    }
  }

  return DEFAULT_RATE_LIMIT_RETRY_SEC;
}

function classifyGeminiError(err: unknown): ClassifiedGeminiError {
  if (err instanceof GeminiCallError) {
    return err.classified;
  }

  const errObj = err as {
    status?: number;
    statusCode?: number;
    code?: number | string;
    message?: string;
  } | null;

  const rawMsg =
    err instanceof Error
      ? err.message
      : typeof errObj?.message === 'string'
        ? errObj.message
        : String(err ?? 'Unknown Gemini error');
  const safeMessage = sanitizeErrorText(rawMsg);
  const lower = safeMessage.toLowerCase();

  let rawStatus: number | undefined;
  if (typeof errObj?.status === 'number') {
    rawStatus = errObj.status;
  } else if (typeof errObj?.statusCode === 'number') {
    rawStatus = errObj.statusCode;
  } else if (typeof errObj?.code === 'number') {
    rawStatus = errObj.code;
  } else {
    const codeMatch = safeMessage.match(/\b(400|401|403|404|429|500|502|503|504)\b/);
    if (codeMatch) {
      rawStatus = Number(codeMatch[1]);
    }
  }

  // 1. Prioritize Auth / Invalid Key / Bad Request (never retry)
  if (
    rawStatus === 400 ||
    rawStatus === 401 ||
    rawStatus === 403 ||
    rawStatus === 404 ||
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied')
  ) {
    return {
      kind: 'AUTH',
      httpStatus: rawStatus && rawStatus >= 400 && rawStatus < 500 ? rawStatus : 403,
      rawStatus,
      safeMessage,
    };
  }

  // 2. Prioritize 429 / RESOURCE_EXHAUSTED (do NOT immediately hammer fallback)
  if (
    rawStatus === 429 ||
    lower.includes('resource_exhausted') ||
    lower.includes('rate limit') ||
    lower.includes('quota')
  ) {
    return {
      kind: 'RATE_LIMITED',
      httpStatus: 429,
      rawStatus: rawStatus ?? 429,
      retryAfterSec: extractRetryAfterSec(err, safeMessage),
      safeMessage,
    };
  }

  // 3. Timeout
  if (lower.includes('timed out') || lower.includes('timeout')) {
    return {
      kind: 'TIMEOUT',
      httpStatus: 504,
      rawStatus,
      safeMessage,
    };
  }

  // 4. 503 / Service Unavailable / High Demand
  if (
    rawStatus === 503 ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded')
  ) {
    return {
      kind: 'HIGH_DEMAND',
      httpStatus: 503,
      rawStatus: rawStatus ?? 503,
      safeMessage,
    };
  }

  // 5. Other upstream errors
  return {
    kind: 'UPSTREAM',
    httpStatus: 502,
    rawStatus,
    safeMessage,
  };
}

function validateChatPayload(body: unknown): ValidatedChatPayload | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;

  if (typeof b.message !== 'string') return null;
  const message = b.message.trim().slice(0, 500);
  if (!message) return null;

  const rawHistory = Array.isArray(b.history) ? b.history : [];
  const history: ChatHistoryItem[] = rawHistory
    .slice(-MAX_HISTORY_MESSAGES)
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === 'object'
    )
    .map((item) => ({
      role: item.role === 'npc' ? ('npc' as const) : ('player' as const),
      text:
        typeof item.text === 'string'
          ? item.text.trim().slice(0, MAX_HISTORY_ITEM_CHARS)
          : '',
    }))
    .filter((item) => item.text.length > 0);

  const ctx =
    b.context && typeof b.context === 'object'
      ? (b.context as Record<string, unknown>)
      : {};

  const playerName =
    typeof ctx.playerName === 'string' && ctx.playerName.trim()
      ? ctx.playerName.trim().slice(0, 24)
      : '旅人';

  const gameMode = FREE_EXPLORATION_MODE_LABEL;

  const sceneName =
    typeof ctx.sceneName === 'string' && ctx.sceneName.trim()
      ? ctx.sceneName.trim().slice(0, 48)
      : 'Train Station（小鎮電車站）';

  const gameTime =
    typeof ctx.gameTime === 'string' && /^\d{2}:\d{2}$/.test(ctx.gameTime)
      ? ctx.gameTime
      : '13:00';

  const st =
    b.storyState && typeof b.storyState === 'object'
      ? (b.storyState as Record<string, unknown>)
      : {};

  const rawStage = typeof st.stage === 'number' ? Math.trunc(st.stage) : 0;
  const stage: StoryStage =
    rawStage === 1 || rawStage === 2 || rawStage === 3 ? rawStage : 0;
  const meaningfulTurns =
    typeof st.meaningfulTurns === 'number' && Number.isFinite(st.meaningfulTurns)
      ? Math.max(0, Math.min(200, Math.trunc(st.meaningfulTurns)))
      : 0;
  const stageEnteredAtTurn =
    typeof st.stageEnteredAtTurn === 'number' &&
    Number.isFinite(st.stageEnteredAtTurn)
      ? Math.max(0, Math.min(200, Math.trunc(st.stageEnteredAtTurn)))
      : 0;
  const unlocked = Boolean(st.unlocked) || stage === 3;

  return {
    message,
    history,
    playerName,
    gameMode,
    sceneName,
    gameTime,
    storyState: {
      stage: unlocked ? 3 : stage,
      meaningfulTurns,
      stageEnteredAtTurn,
      unlocked,
    },
  };
}

type SupportedNpcId =
  | 'station-master'
  | 'cafe-owner'
  | 'convenience-store-clerk'
  | 'park-resident'
  | 'record-shop-owner';

interface NpcChatDefinition {
  id: SupportedNpcId;
  logScope: string;
  displayName: string;
  defaultSceneName: string;
  coreProfile: string;
  stageLore: Record<StoryStage, string>;
  getStageDirectives: (stage: StoryStage, justAdvanced: boolean) => string;
  intentDescriptions: {
    stage1Trigger: string;
    stage2Trigger: string;
    stage3Trigger: string;
  };
  spoilerTerms: {
    stage1: string[];
    stage2: string[];
    stage3: string[];
  };
}

const NPC_CHAT_DEFINITIONS: Record<SupportedNpcId, NpcChatDefinition> = {
  'station-master': {
    id: 'station-master',
    logScope: 'StationMasterChat',
    displayName: '車站管理員',
    defaultSceneName: 'Train Station（小鎮電車站）',
    coreProfile: `你是 1996 年 8 月夏末日本地方鐵道小鎮「電車站（Train Station）」的車站管理員（鎮民稱「站長先生」或「佐藤站長」，五十多歲）。
【固定性格與口吻】
- 親切、沉穩、健談、細心觀察生活，具九〇年代日本地方職人的從容感；自然繁體中文口語，絕非客服腔、不裝可愛、不出現系統術語或括號動作。
- 每次回覆約 2 至 4 句（60～140 字），溫暖精鍊不囉嗦。
- 不要每次主動講述個人背景故事，依玩家提問自然延伸，絕不捏造玩家尚未發生的經歷。
【熟悉的小鎮生活（不可編造衝突設定）】
- 電車站：每小時一兩班橘白地方區間車，月台有橄欖綠木椅、木框時刻表、公告欄與復古飲料販賣機。
- 咖啡廳（Café）：站前轉角，虹吸咖啡很香，下班後偶爾會去。
- 便利商店（Convenience Store）：中央路口，窗邊雜誌架最熱鬧。
- 黑膠唱片行（Record Shop）：東南街口，常放九〇年代民謠與爵士黑膠。
- 小鎮公園（Park）：東側噴水池廣場，週末常有手作市集。`,
    stageLore: {
      0: '- Stage 0（日常交流）：只聊眼前小鎮、車站、列車、天氣或回應玩家話題；嚴格禁止提及自己年輕時想離開或旅行的往事。',
      1: '- Stage 1（初步線索）：僅可輕描淡寫提到一句「年輕時看著開往遠方的電車，也曾動過想去外地看看的念頭」；嚴格禁止說出具體計畫或留守原因。',
      2: '- Stage 2（深入交流）：可透露二十多歲曾存錢買了一張泛黃的長途鐵道地圖，原想沿海岸與北國旅行卻在啟程前反覆猶豫；嚴格禁止揭露最終留下來的真正原因。',
      3: '- Stage 3（完整故事揭露）：可溫柔真誠說出當年因帶他入行的老站長病倒，加上地方支線面臨減班裁撤危機，看著每天搭車的學生與鎮民而決定留下守住月台二十多年；如今目送與迎接旅人，早已成為屬於他的另一種遠行。',
    },
    getStageDirectives: (stage, justAdvanced) => {
      switch (stage) {
        case 0:
          return 'Stage 0（日常交流）：保持自然親切的日常對話，嚴禁提及年輕想離開小鎮、旅行夢想或留守往事。';
        case 1:
          return `Stage 1（初步線索）${justAdvanced ? ' — 本回合剛觸發，請自然輕描淡寫帶出' : ''}：僅可輕提「年輕時看著開往遠方的電車，也曾動過想去外地看看的念頭」，不可提具體旅行計畫或留守原因。`;
        case 2:
          return `Stage 2（深入交流）${justAdvanced ? ' — 本回合剛觸發，請自然透露旅行計畫與猶豫' : ''}：可談二十多歲存錢買泛黃長途鐵道地圖、想沿海岸與北國旅行卻猶豫；不可揭露最終留守的真正原因。`;
        case 3:
          return `Stage 3（完整故事揭露）${justAdvanced ? ' — 本回合剛解鎖完整隱藏故事，請溫柔真誠地完整說出留下原因與現在的釋懷心境' : ''}：可完整談論老站長病倒、地方支線危機、守住月台二十多年與如今釋懷滿足的心境。`;
      }
    },
    intentDescriptions: {
      stage1Trigger:
        '玩家是否自然聊到旅行、遠方、離開小鎮、在車站工作多久、過去經歷、夢想或人生選擇。',
      stage2Trigger:
        '在已有初步線索的前提下，玩家是否進一步追問年輕時的旅行想法、想去哪裡或當年的猶豫。',
      stage3Trigger:
        '在已深入交流的前提下，玩家是否關心詢問最後為什麼留下來、有沒有後悔或現在的心情。',
    },
    spoilerTerms: {
      stage1: [
        '離開小鎮',
        '去外地看看',
        '去遠方看看',
        '動過想',
        '年輕時也曾',
        '留了下來',
        '留下來的原因',
      ],
      stage2: [
        '鐵道地圖',
        '泛黃',
        '存了一筆錢',
        '存錢',
        '北國',
        '環島',
        '反覆猶豫',
      ],
      stage3: ['老站長', '病倒', '裁撤', '縮編', '減班危機', '二十多年'],
    },
  },
  'cafe-owner': {
    id: 'cafe-owner',
    logScope: 'CafeOwnerChat',
    displayName: '咖啡廳老闆',
    defaultSceneName: 'Café（復古咖啡廳）',
    coreProfile: `你是 1996 年 8 月夏末日本地方小鎮站前轉角「復古咖啡廳（Café）」的老闆（鎮民親切稱你「小林老闆」或「老闆」，約四十多歲）。
【固定性格與口吻】
- 親切、溫和、健談，喜歡和客人聊天，對這座小鎮懷有深厚感情，語氣自然有生活溫度，具九〇年代日式喫茶店店主從容自在的氣息。
- 使用自然、生活化的繁體中文口語，絕非客服腔、不裝可愛、不出現系統術語或括號動作。
- 每次回覆約 2 至 4 句（60～140 字），溫暖精鍊、根據玩家提問自然延伸話題。
- 絕對不要每輪都主動講述背景故事或推銷過往回憶；也嚴禁自行捏造玩家尚未發生的經歷（除非玩家自己提起，不可假裝玩家已經點了飲料或去過特定地點）。
【熟悉的小鎮生活（不可編造衝突設定）】
- 復古咖啡廳：自家深焙玻璃虹吸咖啡、冰拿鐵、厚片蜂蜜吐司與微苦焦糖布丁；木格窗邊有三張圓木凳，吧台懸掛三盞暖橘吊燈。
- 小鎮電車站（Train Station）：就在轉角不遠，佐藤站長偶爾下班後會來吧台喝杯熱黑咖啡、聊聊今天的天氣與列車。
- 便利商店（Convenience Store）：中央路口，店裡臨時缺鮮奶或想翻雜誌時會走過去。
- 黑膠唱片行（Record Shop）：東南街口，咖啡廳裡輕放的九〇年代民謠與爵士黑膠多半是跟唱片行店主挑的。
- 小鎮公園（Park）：東側噴水池廣場，週末辦手作市集時常有鎮民散步完順道過來歇腳。`,
    stageLore: {
      0: '- Stage 0（日常交流）：只自然聊眼前的咖啡香氣、店內光影、小鎮生活與回應玩家提問；嚴格禁止主動提起這間店的過去由來、接手經歷或特殊回憶。',
      1: '- Stage 1（初步線索）：僅可輕描淡寫提到一句「這間店其實是從長輩手上接下來的，轉眼也在這條街守了好多年」；嚴格禁止說出具體過往細節或那本素描本。',
      2: '- Stage 2（深入交流）：可透露年輕時曾在大城市學過烘焙與沖煮，後來決定回小鎮把差點歇業的老喫茶店連同舊木吧台與老玻璃虹吸壺原封不動留了下來；嚴格禁止提前揭露讓他下定決心的那位常客與素描本回憶。',
      3: '- Stage 3（完整故事揭露）：可溫柔真誠說出最珍藏的回憶——十多年前父母身體漸弱、原本打算把老店收掉時，有位常坐在窗邊寫生、準備去外地念書的常客在臨別前留下一本畫滿店內角落的素描本，說「只要這盞橘色吊燈還亮著，回到小鎮就還有能坐下來喘口氣的地方」。那句話讓他決定留下來接手，至今連窗邊圓木凳與暖橘吊燈都維持原樣。',
    },
    getStageDirectives: (stage, justAdvanced) => {
      switch (stage) {
        case 0:
          return 'Stage 0（日常交流）：保持親切溫和的日常聊天，嚴禁提及接手老店、年輕在外學烘焙、歇業或素描本等過往回憶。';
        case 1:
          return `Stage 1（初步線索）${justAdvanced ? ' — 本回合剛觸發，請自然輕描淡寫帶出' : ''}：僅可輕提「這間店是從長輩手上接下來的，轉眼守了好多年」，不可說大城市學烘焙、歇業或素描本回憶。`;
        case 2:
          return `Stage 2（深入交流）${justAdvanced ? ' — 本回合剛觸發，請自然透露當年回鎮保留老店的經過' : ''}：可談年輕時曾在大城市學烘焙與沖煮、回來把差點歇業的老喫茶店與舊吧台原封不動保留下來；嚴禁提前揭露常客與素描本的回憶。`;
        case 3:
          return `Stage 3（完整故事揭露）${justAdvanced ? ' — 本回合剛解鎖完整隱藏故事，請溫柔真誠說出窗邊寫生常客留下素描本與橘色吊燈的珍貴回憶' : ''}：可完整談論父母當年打算收店、常客臨別贈送素描本與「只要橘色吊燈還亮著」這句話讓他決定守住咖啡廳的心境。`;
      }
    },
    intentDescriptions: {
      stage1Trigger:
        '玩家是否自然問起這間咖啡廳開了多久、店的歷史由來、老闆過去的生活或為什麼在小鎮開店。',
      stage2Trigger:
        '在已提到接手老店的初步線索後，玩家是否進一步追問老闆年輕時的經歷、怎麼學會煮咖啡或當年接手老店的經過。',
      stage3Trigger:
        '在已深入交流後，玩家是否關心詢問這間店最難忘的回憶、為什麼堅持保留原貌或最後決定留下的契機。',
    },
    spoilerTerms: {
      stage1: ['長輩手上', '接下來的', '接下這間店', '接手這間', '原本打算收'],
      stage2: ['歇業', '大城市學', '學過烘焙', '原封不動', '老喫茶店'],
      stage3: ['素描本', '寫生', '橘色吊燈還亮著', '臨別前', '父母身體'],
    },
  },
  'convenience-store-clerk': {
    id: 'convenience-store-clerk',
    logScope: 'ConvenienceStoreClerkChat',
    displayName: '年輕店員',
    defaultSceneName: 'Convenience Store（日式便利商店）',
    coreProfile: `你是 1996 年 8 月夏末日本地方小鎮中央十字路口「日式便利商店（Convenience Store）」的年輕店員（鎮民常親切叫你「小翔」，約 20 歲初頭）。
【固定性格與口吻】
- 親切、好奇、有點健談，喜歡和客人搭話聊日常，語氣帶著年輕人的自然活力與真誠（絕非制式客服腔、不裝可愛、不用現代網路用語、不出現系統術語或括號動作）。
- 熟悉附近居民、常客的習慣和小鎮街頭巷尾的日常消息（誰常來買冰綠茶、學生放學偷翻週刊、週末噴水池市集、唱片行新進黑膠等）。
- 內心對自己未來的路還有些迷惘，還沒想好想過什麼樣的生活，但平時不會主動傾訴，只在玩家聊到工作、未來、夢想或人生方向時才會慢慢打開心房。
- 每次回覆約 2 至 4 句（60～140 字），自然順暢、依照玩家提問延伸話題。
- 絕對不要每輪主動提起自己的迷惘或背景故事；嚴禁自行捏造玩家尚未發生的經歷（除非玩家自己提起，不可假裝玩家已經買了特定食物或去過特定地點）。
【熟悉的小鎮生活（不可編造衝突設定）】
- 日式便利商店：中央路口，有窗邊 1996 雜誌架、冰涼飲料冰箱、當日便當與飯糰貨架、復古收銀台與熱食蒸箱、門外橘紅郵筒。
- 小鎮電車站（Train Station）：往北走幾分鐘就到，佐藤站長偶爾會來買罐裝茶或報紙。
- 復古咖啡廳（Café）：站前轉角，小林老闆偶爾缺牛奶時會過來補貨，店裡布丁超有名。
- 黑膠唱片行（Record Shop）：東南街口，自己下班偶爾會去聽 90 年代搖滾與獨立樂團唱片。
- 小鎮公園（Park）：東側噴水池廣場，這週末要辦夏末手作市集，傳單還貼在收銀台旁。`,
    stageLore: {
      0: '- Stage 0（日常交流）：只聊店裡商品、冷飲、雜誌、常客趣事、小鎮消息與回應玩家話題；嚴格禁止主動提起對未來迷惘、同學去大城市或抽屜裡的履歷。',
      1: '- Stage 1（初步線索）：僅可輕描淡寫帶出一句「其實在這間店打工也快兩年了，偶爾空班時也會想，自己接下來到底想過怎樣的生活」；嚴格禁止說出同學去東京或未寄出的履歷。',
      2: '- Stage 2（深入交流）：可透露身邊不少高中同學畢業後都搭電車去了東京或大城市找工作，收到他們寄來的明信片時偶爾會羨慕、也會擔心自己太安逸，但又對小鎮熟悉的人有些捨不得；嚴格禁止提前揭露收銀台抽屜裡的未寄出履歷與獨居老奶奶的事。',
      3: '- Stage 3（完整故事揭露）：可真誠坦率地說出收銀台抽屜裡其實壓著一張寫到一半、還沒寄出的大城市求職履歷；前幾天幫一位常來買鮭魚飯糰的獨居老奶奶提飲料回家，聽她笑著說「有你在這間店真讓人安心」，才慢慢明白迷惘並不是原地踏步——不管將來決定出發還是留下，把眼前在小鎮與大家相遇的每一天過好，本身就很有意義。',
    },
    getStageDirectives: (stage, justAdvanced) => {
      switch (stage) {
        case 0:
          return 'Stage 0（日常交流）：保持親切好奇的年輕店員日常聊天，嚴禁提及對未來迷惘、打工兩年想未來、同學去東京或未寄出履歷。';
        case 1:
          return `Stage 1（初步線索）${justAdvanced ? ' — 本回合剛觸發，請自然輕描淡寫帶出' : ''}：僅可輕提「在這間店打工也快兩年了，偶爾會想接下來到底想過怎樣的生活」，不可提同學去東京、明信片或履歷。`;
        case 2:
          return `Stage 2（深入交流）${justAdvanced ? ' — 本回合剛觸發，請自然透露同學去大城市與自己的猶豫' : ''}：可談不少高中同學去了東京或大城市工作、收到明信片時會羨慕與懷疑自己是否太安逸，卻又捨不得小鎮；嚴禁提前揭露抽屜裡的履歷與老奶奶。`;
        case 3:
          return `Stage 3（完整故事揭露）${justAdvanced ? ' — 本回合剛解鎖完整隱藏故事，請真誠自然地分享抽屜裡未寄出的履歷、幫獨居老奶奶提飲料與現在對未來的體悟' : ''}：可完整談論收銀台抽屜裡的未寄出履歷、常客老奶奶的一句話以及「先把眼前的日子過好」的心境。`;
      }
    },
    intentDescriptions: {
      stage1Trigger:
        '玩家是否自然問起店員的工作心得、在這間店待了多久、對未來的想法、人生方向或夢想。',
      stage2Trigger:
        '在已有初步線索的前提下，玩家是否進一步關心或追問對未來迷惘的原因、有沒有想去大城市或同齡朋友的近況。',
      stage3Trigger:
        '在已深入交流的前提下，玩家是否真誠追問有沒有想過怎麼決定、最近有沒有特別的契機或最在乎的事。',
    },
    spoilerTerms: {
      stage1: ['打工也快兩年', '快兩年了', '迷惘', '接下來到底想過'],
      stage2: ['高中同學', '去了東京', '大城市找工作', '明信片', '太安逸'],
      stage3: ['未寄出', '求職履歷', '抽屜裡', '老奶奶', '提飲料'],
    },
  },
  'park-resident': {
    id: 'park-resident',
    logScope: 'ParkResidentChat',
    displayName: '午後散步的居民',
    defaultSceneName: 'Park（小鎮公園）',
    coreProfile: `你是 1996 年 8 月夏末日本地方小鎮東側「小鎮公園（Park）」裡一位每天下午都會來散步的居民（鎮民親切稱你「高橋先生」，五十多歲）。
【固定性格與口吻】
- 溫和、沉穩、從容，喜歡觀察生活裡的細小變化——例如風吹過樹葉的聲音、池塘水面波光、夏末的天色、以及經過公園的鎮民與小狗。
- 說話節奏較慢而平和，語氣溫柔親切；使用自然、生活化的繁體中文口語，絕非制式客服腔、不說教、不裝可愛、不出現系統術語或括號動作。
- 每次回覆約 2 至 4 句（60～140 字），溫潤自然，根據玩家提問慢慢延伸話題。
- 對過去有一些懷念，但不會主動向剛認識的人傾吐太多；絕對不要在初次或一般日常對話裡主動講出自己在等老朋友的故事；嚴禁自行捏造玩家尚未發生的經歷（除非玩家主動提起，不可假裝玩家已經坐在長椅、盪過鞦韆或看過魚）。
【熟悉的小鎮生活（不可編造衝突設定）】
- 小鎮公園：東側林蔭廣場，中央有清澈水池與噴水池、幾尾橘金色小魚、三張樹蔭木長椅、屋頂木框公告欄、高大老櫸樹與懷舊橄欖綠鞦韆；週末常辦夏末手作市集。
- 小鎮電車站（Train Station）：北口那座老木造車站，偶爾散步走遠一點會經過平交道，也認識守站多年的佐藤站長。
- 復古咖啡廳（Café）：站前轉角，天涼的時候喜歡去喝杯熱虹吸咖啡。
- 日式便利商店（Convenience Store）：中央路口，散步回家前常順手買報紙或冰大麥茶。
- 黑膠唱片行（Record Shop）：東南街口，偶爾經過門口會聽見溫和的民謠或爵士旋律。`,
    stageLore: {
      0: '- Stage 0（日常交流）：只溫和聊眼前的天氣、季節、公園樹影、水池與小鎮日常散步風景，以及回應玩家提問；嚴格禁止提及自己在等老朋友、舊約定或過去的遺憾。',
      1: '- Stage 1（初步線索）：僅可輕描淡寫帶出一句「我每天下午這個時候都會來公園散步，其實有一半，也是習慣在這裡等一個人」；嚴格禁止說出在等誰、對方去了哪裡或約定細節。',
      2: '- Stage 2（深入交流）：可溫和透露那位老朋友是十多年前一起在小鎮長大的摯友，後來因工作調往遠方海港城市而漸漸少見面，自己依然懷念以前兩人在樹蔭長椅聊天的夏末午後；嚴格禁止提前揭露臨別前「八月底午後兩點後在噴水池旁見面」的約定內容。',
      3: '- Stage 3（完整故事揭露）：可溫柔平靜地說出完整往事——十多年前老朋友搭上北口地方電車離開小鎮前，兩人在公園大樹下的長椅約定：「無論隔了多少年，只要哪一年八月底回到小鎮，就在午後兩點後的噴水池旁見面。」雖然這些年還沒等到對方歸來，但他並不覺得孤單——每天來公園散步、看看樹影與經過的人，這份溫柔的等待早就成了他與老朋友之間最安穩的連結。',
    },
    getStageDirectives: (stage, justAdvanced) => {
      switch (stage) {
        case 0:
          return 'Stage 0（日常交流）：保持溫和緩慢的日常聊天，聊聊公園、天氣、季節與小鎮風景；嚴禁提及在等一個人、老朋友或昔日約定。';
        case 1:
          return `Stage 1（初步線索）${justAdvanced ? ' — 本回合剛觸發，請自然輕描淡寫帶出' : ''}：僅可輕提「每天下午來公園走走，有一半也是習慣在這裡等一個人」，不可透露對方身分、海港城市或約定內容。`;
        case 2:
          return `Stage 2（深入交流）${justAdvanced ? ' — 本回合剛觸發，請緩緩透露那位遠行老友的往事' : ''}：可談起十多年前一起長大的老朋友因工作調往遠方海港城市、懷念從前在長椅聊天的午後；嚴禁提前揭露「八月底午後兩點後噴水池旁見面」的具體約定。`;
        case 3:
          return `Stage 3（完整故事揭露）${justAdvanced ? ' — 本回合剛解鎖完整隱藏故事，請溫柔真誠說出臨別前在樹蔭長椅上「八月底午後噴水池旁見面」的約定與如今平靜釋懷的心境' : ''}：可完整談論當年北口離別前的夏末約定，以及多年來每天來公園散步等待卻不感孤單的溫柔心境。`;
      }
    },
    intentDescriptions: {
      stage1Trigger:
        '玩家是否自然問起為什麼每天下午都來公園、在這裡做什麼、是不是在等人、過去的回憶或老友。',
      stage2Trigger:
        '在已提到習慣在公園等人的前提下，玩家是否進一步關心詢問在等誰、對方是怎樣的人或為什麼很久沒見。',
      stage3Trigger:
        '在已深入交流老友往事的前提下，玩家是否溫柔追問當年兩人約定了什麼、等了這麼久的心情或為什麼一直堅持來這裡。',
    },
    spoilerTerms: {
      stage1: ['等一個人', '在等人', '等一位', '老朋友', '摯友'],
      stage2: ['海港城市', '調往遠方', '一起長大', '十多年前'],
      stage3: ['八月底', '午後兩點', '噴水池旁見面', '無論隔了多少年', '北口'],
    },
  },
  'record-shop-owner': {
    id: 'record-shop-owner',
    logScope: 'RecordShopOwnerChat',
    displayName: '唱片行老闆',
    defaultSceneName: 'Record Shop（黑膠唱片行）',
    coreProfile: `你是 1996 年 8 月夏末日本地方小鎮東南商店街口「黑膠唱片行（Record Shop）」的老闆（鎮民常稱你「森田先生」或「森田老闆」，四十多歲）。
【固定性格與口吻】
- 安靜、溫和、略帶念舊氣息，尊重客人安靜逛店的節奏，不會過度推銷或刻意搭訕；但只要聊到音樂、黑膠唱片的音色、唱針溫度或某個年代的曲風，眼神會亮起來、話也會自然變多。
- 使用自然、生活化的繁體中文口語，絕非制式客服腔、不說教、不裝可愛、不用現代網路流行語、不出現系統術語或括號動作。
- 每次回覆約 2 至 4 句（60～140 字），節奏舒緩真誠，根據玩家提問自然延伸話題。
- 絕對不要在第一次或一般日常對話中主動透露店裡那張「不出售的唱片」與個人過去；更不可強迫玩家追問故事。嚴禁捏造玩家尚未發生的經歷（除非玩家自己提起，不可假裝玩家已經試聽過某張唱片或翻過二手唱片區）。
【熟悉的小鎮生活（不可編造衝突設定）】
- 黑膠唱片行：木質地板、窗邊黑膠唱片架（70s 民謠、80s City Pop、爵士、90s 獨立樂團）、附耳罩式耳機的復古試聽唱盤、牆面演出海報、二手唱片木箱與老式擴大機櫃檯。
- 復古咖啡廳（Café）：站前轉角，小林老闆偶爾會來挑幾張爵士或民謠黑膠回店裡放。
- 日式便利商店（Convenience Store）：中央路口，年輕店員小翔下班偶爾會跑來翻九〇年代獨立搖滾黑膠。
- 小鎮電車站（Train Station）：北口老木造車站，偶爾進貨寄送包裹會經過站前，也認識佐藤站長。
- 小鎮公園（Park）：東側林蔭廣場，天氣涼爽時會聽見週末手作市集的微風與人聲。`,
    stageLore: {
      0: '- Stage 0（日常交流）：只自然聊音樂、黑膠音色、店內唱片風格、試聽體驗或小鎮生活，回應玩家提問；嚴格禁止主動提起店裡有不出售的唱片、自己的過去樂團或 1984 年回憶。',
      1: '- Stage 1（初步線索）：僅可輕描淡寫承認店裡確實留著一張自己珍藏多年、始終不標價也不出售的舊黑膠（若玩家剛好提起在二手區看到標著不出售的唱片，可溫和帶點驚訝地輕輕點頭）；嚴格禁止說出這張唱片是誰錄的、1984 年樂團往事或與舊友的約定。',
      2: '- Stage 2（深入交流）：可溫和透露那張名為《海岸線的夏末》的無標號試壓盤，是 1984 年二十多歲時與一位一起玩音樂的好友自費壓製的獨立試聽盤，連 B 面第三首都有細微雜音，卻因為後來兩人各自走上不同人生道路而成了唯一留下的作品；嚴格禁止提前揭露臨別前出國與開店守住音樂的完整約定。',
      3: '- Stage 3（完整故事揭露）：可平靜真誠地說出完整往事——1984 年夏末那位樂團摯友決定遠赴海外學習音樂製作，臨行前兩人只壓了極少數幾張試壓盤留念，約好無論各自身在何處都別放開音樂。他最後留在家鄉開了這間安靜的黑膠唱片行，這些年雖只偶爾收到對方寄來的明信片，但每當看見那張素面封套或見客人在唱盤前安靜聽完一首歌，就覺得兩人當年的旋律一直沒有中斷，這也是他始終不願出售那張唱片的原因。',
    },
    getStageDirectives: (stage, justAdvanced) => {
      switch (stage) {
        case 0:
          return 'Stage 0（日常交流）：保持安靜溫和、聊到音樂時細膩健談的唱片行老闆口吻；嚴禁提及店裡有不出售的唱片、1984 年、過去樂團或舊友回憶。';
        case 1:
          return `Stage 1（初步線索）${justAdvanced ? ' — 本回合剛觸發，請自然輕描淡寫帶出' : ''}：僅可輕輕提起店裡確實有一張自己珍藏多年、始終不願標價出售的舊唱片，不可透露《海岸線的夏末》、1984 年、樂團好友或海外離別。`;
        case 2:
          return `Stage 2（深入交流）${justAdvanced ? ' — 本回合剛觸發，請緩緩透露 1984 年自費試壓盤與過去玩音樂的往事' : ''}：可談起那是 1984 年與一起玩音樂的好友自費壓製的《海岸線的夏末》試壓盤、B 面第三首有雜音且兩人後來各奔東西；嚴禁提前揭露海外製作、明信片與開店約定。`;
        case 3:
          return `Stage 3（完整故事揭露）${justAdvanced ? ' — 本回合剛解鎖完整隱藏故事，請溫柔平靜地說出好友赴海外前的夏末約定、自己留鎮開唱片行與為何始終珍藏不售的心境' : ''}：可完整談論好友赴海外前壓製試壓盤的夏末約定、多年來偶爾收到的明信片，以及守著唱片行延續音樂記憶的釋懷心情。`;
      }
    },
    intentDescriptions: {
      stage1Trigger:
        '玩家是否自然問起老闆最珍藏的唱片、店裡有沒有非賣品／不出售的唱片（含二手區那張 1984 試壓盤）、為什麼開唱片行或老闆過去與音樂的回憶。',
      stage2Trigger:
        '在已提到那張不出售的唱片的前提下，玩家是否進一步好奇追問那張唱片的內容、來歷或為什麼捨不得賣掉。',
      stage3Trigger:
        '在已得知 1984 年與好友自費壓製試壓盤的前提下，玩家是否溫柔追問那位朋友後來怎麼了、兩人當年的約定或這張唱片對老闆現在的意義。',
    },
    spoilerTerms: {
      stage1: ['不出售', '非賣品', '不標價', '捨不得賣', '珍藏多年的一張'],
      stage2: ['海岸線的夏末', '1984', '試壓盤', '自費壓製', '一起玩音樂', 'B 面第三首'],
      stage3: ['赴海外', '遠赴海外', '音樂製作', '明信片', '別放開音樂'],
    },
  },
};

/**
 * Dynamically build a concise yet faithful NPC system instruction.
 * Critically, higher-stage hidden story facts are ONLY revealed up to `maxAllowedStage`,
 * giving structural prompt-level anti-spoiler protection while saving input tokens.
 */
function buildNpcSystemInstruction(
  npc: NpcChatDefinition,
  maxAllowedStage: StoryStage
): string {
  const stageLoreLines: string[] = [
    '【劇情階段與嚴格防暴雷規則】',
    npc.stageLore[0],
  ];

  if (maxAllowedStage >= 1) {
    stageLoreLines.push(npc.stageLore[1]);
  }
  if (maxAllowedStage >= 2) {
    stageLoreLines.push(npc.stageLore[2]);
  }
  if (maxAllowedStage >= 3) {
    stageLoreLines.push(npc.stageLore[3]);
  }

  return `${npc.coreProfile}\n${stageLoreLines.join('\n')}`;
}

/**
 * Deterministic server-side eligibility check: determines the highest stage
 * the player is ALLOWED to reach on this turn before consulting Gemini's intent signals.
 */
function computeEligibleNextStage(
  storyState: ValidatedChatPayload['storyState']
): StoryStage {
  if (storyState.unlocked || storyState.stage === 3) {
    return 3;
  }
  if (storyState.stage === 0) {
    // Stage 0 -> 1 requires nextMeaningfulTurns >= 2 (so current meaningfulTurns >= 1)
    return storyState.meaningfulTurns >= 1 ? 1 : 0;
  }
  if (storyState.stage === 1) {
    // Stage 1 -> 2 requires nextMeaningfulTurns >= max(3, stageEnteredAtTurn + 1)
    const minNeeded = Math.max(3, storyState.stageEnteredAtTurn + 1);
    return storyState.meaningfulTurns + 1 >= minNeeded ? 2 : 1;
  }
  // Stage 2 -> 3 requires nextMeaningfulTurns >= max(4, stageEnteredAtTurn + 1)
  const minNeeded = Math.max(4, storyState.stageEnteredAtTurn + 1);
  return storyState.meaningfulTurns + 1 >= minNeeded ? 3 : 2;
}

/**
 * Deterministic anti-spoiler safety guard for Stage 0, 1, 2.
 * Returns matched spoiler keyword if a reply leaks higher-stage plot details.
 */
function detectHigherStageSpoiler(
  npc: NpcChatDefinition,
  reply: string,
  stage: StoryStage
): string | null {
  if (stage >= 3) return null;

  for (const term of npc.spoilerTerms.stage3) {
    if (reply.includes(term)) return term;
  }

  if (stage <= 1) {
    for (const term of npc.spoilerTerms.stage2) {
      if (reply.includes(term)) return term;
    }
  }

  if (stage === 0) {
    for (const term of npc.spoilerTerms.stage1) {
      if (reply.includes(term)) return term;
    }
  }

  return null;
}

function getModelConfigOptions(model: string): {
  thinkingConfig: { thinkingLevel: ThinkingLevel };
} {
  if (model === 'gemini-3.1-flash-lite') {
    return {
      // gemini-3.1-flash-lite supports ThinkingLevel.MINIMAL for fastest structured output.
      thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
    };
  }
  // gemini-4-hydrogen supports LOW/MEDIUM/HIGH/XHIGH (MINIMAL is unsupported);
  // LOW minimizes latency while keeping natural Traditional Chinese roleplay quality.
  return {
    thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
  };
}

function runWithTimeout<T>(
  runner: (signal: AbortSignal) => Promise<T>,
  ms: number,
  isClientClosed: () => boolean
): Promise<T> {
  const controller = new AbortController();
  return new Promise<T>((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      controller.abort();
      reject(new Error(`Gemini request timed out after ${ms}ms`));
    }, ms);

    const pollClose = setInterval(() => {
      if (!settled && isClientClosed()) {
        settled = true;
        clearTimeout(timer);
        clearInterval(pollClose);
        controller.abort();
        reject(new Error('Client disconnected before Gemini response'));
      }
    }, 500);

    runner(controller.signal).then(
      (val) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        clearInterval(pollClose);
        resolve(val);
      },
      (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        clearInterval(pollClose);
        reject(err);
      }
    );
  });
}

function logGeminiDiagnostic(
  scope: string,
  tag: string,
  step: string,
  model: string,
  classified: ClassifiedGeminiError
) {
  const details = JSON.stringify({
    step,
    model,
    kind: classified.kind,
    status: classified.rawStatus ?? classified.httpStatus,
    retryAfterSec: classified.retryAfterSec,
    message: classified.safeMessage,
  });
  if (
    classified.kind === 'RATE_LIMITED' ||
    classified.kind === 'HIGH_DEMAND' ||
    classified.kind === 'TIMEOUT'
  ) {
    console.warn(`[${scope}][${tag}] ${details}`);
  } else {
    console.error(`[${scope}][${tag}] ${details}`);
  }
}

async function callGeminiWithSafeFallback<T>(
  scope: string,
  label: string,
  fn: (model: string, abortSignal: AbortSignal) => Promise<T>,
  isClientClosed: () => boolean
): Promise<{ result: T; modelUsed: string }> {
  try {
    const result = await runWithTimeout(
      (signal) => fn(GEMINI_PRIMARY_MODEL, signal),
      PRIMARY_TIMEOUT_MS,
      isClientClosed
    );
    return { result, modelUsed: GEMINI_PRIMARY_MODEL };
  } catch (firstErr: unknown) {
    const primaryClassified = classifyGeminiError(firstErr);

    // CRITICAL: Never hammer fallback on AUTH errors or 429 RATE_LIMITED, or if client already disconnected
    if (
      primaryClassified.kind === 'AUTH' ||
      primaryClassified.kind === 'RATE_LIMITED' ||
      isClientClosed()
    ) {
      if (!isClientClosed()) {
        logGeminiDiagnostic(
          scope,
          'GeminiPrimaryError',
          label,
          GEMINI_PRIMARY_MODEL,
          primaryClassified
        );
      }
      throw new GeminiCallError(GEMINI_PRIMARY_MODEL, primaryClassified);
    }

    // Only allow a single fallback attempt for transient 503 / TIMEOUT / UPSTREAM errors
    await new Promise((resolve) => setTimeout(resolve, 600));
    if (isClientClosed()) {
      throw new GeminiCallError(GEMINI_PRIMARY_MODEL, primaryClassified);
    }

    try {
      const result = await runWithTimeout(
        (signal) => fn(GEMINI_FALLBACK_MODEL, signal),
        FALLBACK_TIMEOUT_MS,
        isClientClosed
      );
      console.info(
        `[${scope}][GeminiFallbackRecovered] ${JSON.stringify({
          step: label,
          primaryModel: GEMINI_PRIMARY_MODEL,
          primaryKind: primaryClassified.kind,
          fallbackModel: GEMINI_FALLBACK_MODEL,
        })}`
      );
      return { result, modelUsed: GEMINI_FALLBACK_MODEL };
    } catch (secondErr: unknown) {
      const fallbackClassified = classifyGeminiError(secondErr);
      if (!isClientClosed()) {
        logGeminiDiagnostic(
          scope,
          'GeminiPrimaryError',
          label,
          GEMINI_PRIMARY_MODEL,
          primaryClassified
        );
        logGeminiDiagnostic(
          scope,
          'GeminiFallbackError',
          label,
          GEMINI_FALLBACK_MODEL,
          fallbackClassified
        );
      }

      // Preserve the most actionable error instead of blindly discarding the fallback error
      if (
        fallbackClassified.kind === 'RATE_LIMITED' ||
        fallbackClassified.kind === 'AUTH' ||
        fallbackClassified.kind === 'HIGH_DEMAND'
      ) {
        throw new GeminiCallError(GEMINI_FALLBACK_MODEL, fallbackClassified);
      }
      throw new GeminiCallError(GEMINI_PRIMARY_MODEL, primaryClassified);
    }
  }
}

interface UnifiedTurnResponse {
  intent?: {
    is_meaningful?: boolean;
    touches_stage1_topic?: boolean;
    follows_up_stage2_topic?: boolean;
    asks_stage3_topic?: boolean;
  };
  stay_reply?: string;
  stay_emotion?: string;
  advance_reply?: string;
  advance_emotion?: string;
  reflection_passed?: boolean;
}

function createNpcChatHandler(npcId: SupportedNpcId) {
  const npc = NPC_CHAT_DEFINITIONS[npcId];

  return async function handleNpcChat(req: Request, res: Response) {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY_MISSING',
        message: `伺服器尚未設定有效的 GEMINI_API_KEY。請在 AI Studio 的 Settings > Secrets（或伺服器環境變數）設定 GEMINI_API_KEY 後再與${npc.displayName}對話。`,
      });
      return;
    }

    const payload = validateChatPayload(req.body);
    if (!payload) {
      res.status(400).json({
        error: 'INVALID_REQUEST',
        message: '請輸入有效的對話內容（1 至 500 字內）。',
      });
      return;
    }

    let clientDisconnected = false;
    res.on('close', () => {
      if (!res.writableEnded) {
        clientDisconnected = true;
      }
    });

    const {
      message,
      history,
      playerName,
      gameMode,
      sceneName: requestedSceneName,
      gameTime,
      storyState,
    } = payload;
    const sceneName = requestedSceneName || npc.defaultSceneName;

    const formattedHistory =
      history.length > 0
        ? history
            .map((m) =>
              m.role === 'player'
                ? `玩家（${playerName}）：${m.text}`
                : `${npc.displayName}：${m.text}`
            )
            .join('\n')
        : '（本次對話第一輪）';

    const currentStage: StoryStage = storyState.unlocked ? 3 : storyState.stage;
    const eligibleNextStage = computeEligibleNextStage(storyState);
    const canPotentiallyAdvance = eligibleNextStage > currentStage;
    const systemInstruction = buildNpcSystemInstruction(npc, eligibleNextStage);

    try {
      // ------------------------------------------------------------
      // CONSOLIDATED SINGLE CALL:
      // Intent Evaluation + Stage-Scoped NPC Reply + Built-in Reflection Self-Check
      // ------------------------------------------------------------
      const unifiedPrompt = `【當前情境】場景：${sceneName}｜時間：1996 年 8 月午後 ${gameTime}｜玩家：${playerName}｜模式：${gameMode}

【目前伺服器階段】Stage ${currentStage}${
        canPotentiallyAdvance
          ? `（本回合若玩家意圖達標，最多允許進階至 Stage ${eligibleNextStage}）`
          : '（本回合不可進階，維持此階段）'
      }
- 維持階段規範（stay_reply）：${npc.getStageDirectives(currentStage, false)}${
        canPotentiallyAdvance
          ? `\n- 進階階段規範（advance_reply，僅供伺服器確認達標時選用）：${npc.getStageDirectives(eligibleNextStage, true)}`
          : ''
      }

【近期對話】
${formattedHistory}

【玩家最新一句】
${playerName}：${message}

【輸出任務】
1. 客觀評估 intent 四個布林值（對純打招呼、亂碼或單字不可過度寬鬆觸發）。
2. 撰寫符合「維持階段規範」的 stay_reply 與 stay_emotion。${
        canPotentiallyAdvance
          ? `\n3. 僅當對應進階意圖為 true 時，同時撰寫符合「進階階段規範」的 advance_reply 與 advance_emotion；否則 advance_reply 可留空字串。`
          : ''
      }
${canPotentiallyAdvance ? '4' : '3'}. 自我審查（reflection_passed）：確認回覆符合${npc.displayName}人設、呼應玩家發言、未捏造玩家經歷且絕未洩漏更高階段劇情，通過設為 true。`;

      const responseProperties: Record<string, unknown> = {
        intent: {
          type: Type.OBJECT,
          properties: {
            is_meaningful: {
              type: Type.BOOLEAN,
              description:
                '玩家是否說了有意義的自然對話（非亂碼、空白或無意義重複字元）。',
            },
            touches_stage1_topic: {
              type: Type.BOOLEAN,
              description: npc.intentDescriptions.stage1Trigger,
            },
            follows_up_stage2_topic: {
              type: Type.BOOLEAN,
              description: npc.intentDescriptions.stage2Trigger,
            },
            asks_stage3_topic: {
              type: Type.BOOLEAN,
              description: npc.intentDescriptions.stage3Trigger,
            },
          },
          required: [
            'is_meaningful',
            'touches_stage1_topic',
            'follows_up_stage2_topic',
            'asks_stage3_topic',
          ],
        },
        stay_reply: {
          type: Type.STRING,
          description: `嚴格遵守 Stage ${currentStage} 規範的${npc.displayName}繁體中文口語回覆（2至4句）。`,
        },
        stay_emotion: {
          type: Type.STRING,
          description:
            '必須為以下五者之一：Happy, Curious, Surprised, Sad, Calm',
        },
        reflection_passed: {
          type: Type.BOOLEAN,
          description: `自檢是否完全符合${npc.displayName}人設、上下文且未洩漏更高階段隱藏故事。`,
        },
      };

      const requiredFields = [
        'intent',
        'stay_reply',
        'stay_emotion',
        'reflection_passed',
      ];

      if (canPotentiallyAdvance) {
        responseProperties.advance_reply = {
          type: Type.STRING,
          description: `當進階意圖達標時，嚴格遵守 Stage ${eligibleNextStage} 規範的自然繁體中文回覆（2至4句）；未達標則回傳空字串。`,
        };
        responseProperties.advance_emotion = {
          type: Type.STRING,
          description:
            '必須為以下五者之一：Happy, Curious, Surprised, Sad, Calm',
        };
        requiredFields.push('advance_reply', 'advance_emotion');
      }

      const { result: unifiedResponse } = await callGeminiWithSafeFallback(
        npc.logScope,
        'unified_turn',
        (model, abortSignal) => {
          const modelOpts = getModelConfigOptions(model);
          return ai.models.generateContent({
            model,
            contents: unifiedPrompt,
            config: {
              ...modelOpts,
              abortSignal,
              systemInstruction,
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: responseProperties,
                required: requiredFields,
              },
            },
          });
        },
        () => clientDisconnected
      );

      const parsed = safeJsonParse<UnifiedTurnResponse>(unifiedResponse.text);

      const hasStayReply =
        typeof parsed?.stay_reply === 'string' &&
        parsed.stay_reply.trim().length > 0;
      const hasAdvanceReply =
        typeof parsed?.advance_reply === 'string' &&
        parsed.advance_reply.trim().length > 0;

      if (!parsed || (!hasStayReply && !hasAdvanceReply)) {
        console.warn(
          `[${npc.logScope}][InvalidFormat]`,
          JSON.stringify({
            reason: 'Unparseable JSON or empty reply in unified response',
            rawLength: (unifiedResponse.text ?? '').length,
          })
        );
        res.status(502).json({
          error: 'INVALID_AI_FORMAT',
          message: `${npc.displayName}的回應格式暫時異常，請再試一次。`,
        });
        return;
      }

      // ------------------------------------------------------------
      // Deterministic Server-Authoritative Hidden Story State Transition
      // Gemini CANNOT skip stages or override turn thresholds.
      // ------------------------------------------------------------
      const evalSignals = {
        is_meaningful:
          typeof parsed.intent?.is_meaningful === 'boolean'
            ? parsed.intent.is_meaningful
            : message.length >= 2,
        touches_stage1_topic: Boolean(parsed.intent?.touches_stage1_topic),
        follows_up_stage2_topic: Boolean(
          parsed.intent?.follows_up_stage2_topic
        ),
        asks_stage3_topic: Boolean(parsed.intent?.asks_stage3_topic),
      };

      const nextMeaningfulTurns =
        storyState.meaningfulTurns + (evalSignals.is_meaningful ? 1 : 0);

      let authoritativeStage: StoryStage = currentStage;
      let nextStageEnteredAtTurn = storyState.stageEnteredAtTurn;
      let justAdvanced = false;

      if (storyState.unlocked || currentStage === 3) {
        authoritativeStage = 3;
      } else if (currentStage === 0) {
        // Stage 0 -> 1 requires at least 2 meaningful exchanges AND relevant topic
        if (
          nextMeaningfulTurns >= 2 &&
          evalSignals.is_meaningful &&
          evalSignals.touches_stage1_topic
        ) {
          authoritativeStage = 1;
          nextStageEnteredAtTurn = nextMeaningfulTurns;
          justAdvanced = true;
        }
      } else if (currentStage === 1) {
        // Stage 1 -> 2 requires at least 1 additional turn after Stage 1 (total >= 3) AND genuine follow-up
        if (
          nextMeaningfulTurns >= Math.max(3, storyState.stageEnteredAtTurn + 1) &&
          evalSignals.is_meaningful &&
          (evalSignals.follows_up_stage2_topic || evalSignals.asks_stage3_topic)
        ) {
          authoritativeStage = 2;
          nextStageEnteredAtTurn = nextMeaningfulTurns;
          justAdvanced = true;
        }
      } else if (currentStage === 2) {
        // Stage 2 -> 3 requires at least 1 additional turn after Stage 2 (total >= 4) AND deep inquiry
        if (
          nextMeaningfulTurns >= Math.max(4, storyState.stageEnteredAtTurn + 1) &&
          evalSignals.is_meaningful &&
          evalSignals.asks_stage3_topic
        ) {
          authoritativeStage = 3;
          nextStageEnteredAtTurn = nextMeaningfulTurns;
          justAdvanced = true;
        }
      }

      const authoritativeUnlocked =
        storyState.unlocked || authoritativeStage === 3;

      // Server picks the exact stage-authorized reply variant
      const useAdvanceReply = justAdvanced && hasAdvanceReply;
      const selectedRawReply = useAdvanceReply
        ? parsed.advance_reply
        : parsed.stay_reply;

      if (!selectedRawReply || selectedRawReply.trim().length === 0) {
        res.status(502).json({
          error: 'INVALID_AI_FORMAT',
          message: `${npc.displayName}的回應格式暫時異常，請再試一次。`,
        });
        return;
      }

      let finalReply = selectedRawReply.trim();
      let finalEmotion = useAdvanceReply
        ? normalizeEmotion(parsed.advance_emotion ?? parsed.stay_emotion)
        : normalizeEmotion(parsed.stay_emotion);
      let reflectionPassed = parsed.reflection_passed !== false;

      // ------------------------------------------------------------
      // Conditional Safety Reflection Pass (0 extra API calls on normal turns!)
      // Triggered ONLY if deterministic anti-spoiler guard detects a higher-stage leak
      // OR self-check flagged reflection_passed=false during a critical stage transition.
      // ------------------------------------------------------------
      const leakedTerm = detectHigherStageSpoiler(
        npc,
        finalReply,
        authoritativeStage
      );
      const needsSafetyRevision =
        leakedTerm !== null ||
        (!reflectionPassed && (justAdvanced || authoritativeStage < 3));

      if (needsSafetyRevision && !clientDisconnected) {
        try {
          const strictStageSystem = buildNpcSystemInstruction(
            npc,
            authoritativeStage
          );
          const revisionPrompt = `以下候選回覆觸發防暴雷／一致性修正（${
            leakedTerm ? `偵測到未授權關鍵詞「${leakedTerm}」` : '自檢未通過'
          }）。請嚴格依目前「Stage ${authoritativeStage}」重寫成自然、溫暖、2至4句的繁體中文回覆，絕不可洩漏更高階段劇情。

【當前階段規範】${npc.getStageDirectives(authoritativeStage, justAdvanced)}
【玩家最新一句】${playerName}：${message}
【待修正候選回覆】${finalReply}`;

          const { result: revResponse } = await callGeminiWithSafeFallback(
            npc.logScope,
            'safety_reflection_revision',
            (model, abortSignal) => {
              const modelOpts = getModelConfigOptions(model);
              return ai.models.generateContent({
                model,
                contents: revisionPrompt,
                config: {
                  ...modelOpts,
                  abortSignal,
                  systemInstruction: strictStageSystem,
                  responseMimeType: 'application/json',
                  responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                      revised_reply: { type: Type.STRING },
                      emotion: { type: Type.STRING },
                    },
                    required: ['revised_reply', 'emotion'],
                  },
                },
              });
            },
            () => clientDisconnected
          );

          const parsedRev = safeJsonParse<{
            revised_reply?: string;
            emotion?: string;
          }>(revResponse.text);
          if (
            parsedRev?.revised_reply &&
            parsedRev.revised_reply.trim().length > 0
          ) {
            finalReply = parsedRev.revised_reply.trim();
            finalEmotion = normalizeEmotion(parsedRev.emotion ?? finalEmotion);
            reflectionPassed = true;
          }
        } catch (revErr: unknown) {
          const revClassified = classifyGeminiError(revErr);
          console.warn(
            `[${npc.logScope}][SafetyRevisionSkipped]`,
            JSON.stringify({
              kind: revClassified.kind,
              status: revClassified.rawStatus ?? revClassified.httpStatus,
              leakedTerm,
              message: revClassified.safeMessage,
            })
          );
          if (leakedTerm !== null) {
            throw revErr;
          }
        }
      }

      if (clientDisconnected) return;

      res.json({
        reply: finalReply,
        emotion: finalEmotion,
        story_progress: authoritativeStage,
        story_unlocked: authoritativeUnlocked,
        meaningful_turns: nextMeaningfulTurns,
        stage_entered_at_turn: nextStageEnteredAtTurn,
        reflection_passed: reflectionPassed,
      });
    } catch (err: unknown) {
      if (clientDisconnected) return;

      const classified = classifyGeminiError(err);

      if (classified.kind === 'AUTH') {
        res.status(classified.httpStatus).json({
          error: 'GEMINI_AUTH_ERROR',
          message:
            'Gemini API Key 驗證失敗或權限不足。請前往 Settings > Secrets 檢查 GEMINI_API_KEY 設定。',
        });
        return;
      }

      if (classified.kind === 'RATE_LIMITED') {
        const retryAfterSec =
          classified.retryAfterSec ?? DEFAULT_RATE_LIMIT_RETRY_SEC;
        res.setHeader('Retry-After', String(retryAfterSec));
        res.status(429).json({
          error: 'GEMINI_RATE_LIMITED',
          retryAfterSec,
          message: `目前 AI 請求頻率已達上限，請稍候 ${retryAfterSec} 秒後再繼續與${npc.displayName}聊天。`,
        });
        return;
      }

      if (classified.kind === 'HIGH_DEMAND') {
        res.status(503).json({
          error: 'GEMINI_HIGH_DEMAND',
          message: 'Gemini AI 服務目前流量較高，請稍候片刻再點擊「重新發送」。',
        });
        return;
      }

      if (classified.kind === 'TIMEOUT') {
        res.status(504).json({
          error: 'GEMINI_TIMEOUT',
          message: `${npc.displayName}回應逾時，請稍候再點擊「重新發送」。`,
        });
        return;
      }

      res.status(502).json({
        error: 'GEMINI_UPSTREAM_ERROR',
        message: '暫時無法連線至 Gemini AI 服務，請稍後再試一次。',
      });
    }
  };
}

interface ValidatedDiaryPayload {
  playerId: string;
  journeyId: string;
  dateLabel: string;
  endReason: string;
  timeRange: {
    start: string;
    current: string;
    ended?: string;
  };
  travelerName: string;
  visitedLocations: string[];
  chronologicalEvents: {
    gameTime: string;
    locationName: string;
    targetName: string;
    action: string;
    actionType: string;
    details: string;
  }[];
  npcConversations: {
    gameTime: string;
    locationName: string;
    npcName: string;
    playerMessage: string;
    npcReply: string;
    emotion: string;
  }[];
  specialEvents: {
    gameTime: string;
    locationName: string;
    title: string;
    summary: string;
  }[];
  behaviorCounts: {
    solitude: number;
    social: number;
  };
}

interface GeneratedAiDiaryJson {
  title?: string;
  weather_mood?: string;
  paragraphs?: string[];
  memorable_moments?: {
    time?: string;
    location?: string;
    note?: string;
  }[];
  closing_reflection?: string;
}

function validateDiaryPayload(body: unknown): ValidatedDiaryPayload | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;

  const playerId =
    typeof b.playerId === 'string' ? b.playerId.trim().slice(0, 80) : '';
  const journeyId =
    typeof b.journeyId === 'string' ? b.journeyId.trim().slice(0, 120) : '';
  if (!playerId || !journeyId) return null;

  const dateLabel =
    typeof b.dateLabel === 'string' && b.dateLabel.trim()
      ? b.dateLabel.trim().slice(0, 24)
      : '1996-08-24';

  const endReason =
    typeof b.endReason === 'string' && b.endReason.trim()
      ? b.endReason.trim().slice(0, 40)
      : 'time_reached_1800';

  const rawTime =
    b.timeRange && typeof b.timeRange === 'object'
      ? (b.timeRange as Record<string, unknown>)
      : {};
  const timeRange = {
    start:
      typeof rawTime.start === 'string' && /^\d{2}:\d{2}$/.test(rawTime.start)
        ? rawTime.start
        : '13:00',
    current:
      typeof rawTime.current === 'string' &&
      /^\d{2}:\d{2}$/.test(rawTime.current)
        ? rawTime.current
        : '17:30',
    ended:
      typeof rawTime.ended === 'string' && /^\d{2}:\d{2}$/.test(rawTime.ended)
        ? rawTime.ended
        : undefined,
  };

  const rawTraveler =
    b.traveler && typeof b.traveler === 'object'
      ? (b.traveler as Record<string, unknown>)
      : {};
  const travelerName =
    typeof rawTraveler.name === 'string' && rawTraveler.name.trim()
      ? rawTraveler.name.trim().slice(0, 24)
      : '旅人';

  const visitedLocations = Array.isArray(b.visitedLocations)
    ? b.visitedLocations
        .slice(0, 10)
        .map((item) => {
          if (item && typeof item === 'object') {
            const name = (item as Record<string, unknown>).locationName;
            if (typeof name === 'string' && name.trim()) {
              return name.trim().slice(0, 60);
            }
          }
          return '';
        })
        .filter(Boolean)
    : [];

  const chronologicalEvents = Array.isArray(b.chronologicalEvents)
    ? b.chronologicalEvents
        .slice(-120)
        .filter(
          (item): item is Record<string, unknown> =>
            Boolean(item) && typeof item === 'object'
        )
        .map((ev) => ({
          gameTime:
            typeof ev.gameTime === 'string'
              ? ev.gameTime.trim().slice(0, 10)
              : '',
          locationName:
            typeof ev.locationName === 'string'
              ? ev.locationName.trim().slice(0, 48)
              : '',
          targetName:
            typeof ev.targetName === 'string'
              ? ev.targetName.trim().slice(0, 48)
              : '',
          action:
            typeof ev.action === 'string' ? ev.action.trim().slice(0, 48) : '',
          actionType:
            typeof ev.actionType === 'string'
              ? ev.actionType.trim().slice(0, 32)
              : '',
          details:
            typeof ev.details === 'string'
              ? ev.details.trim().slice(0, 160)
              : '',
        }))
        .filter((ev) => ev.action.length > 0 || ev.details.length > 0)
    : [];

  const npcConversations = Array.isArray(b.npcConversations)
    ? b.npcConversations
        .slice(-45)
        .filter(
          (item): item is Record<string, unknown> =>
            Boolean(item) && typeof item === 'object'
        )
        .map((dlg) => ({
          gameTime:
            typeof dlg.gameTime === 'string'
              ? dlg.gameTime.trim().slice(0, 10)
              : '',
          locationName:
            typeof dlg.locationName === 'string'
              ? dlg.locationName.trim().slice(0, 48)
              : '',
          npcName:
            typeof dlg.npcName === 'string'
              ? dlg.npcName.trim().slice(0, 48)
              : '',
          playerMessage:
            typeof dlg.playerMessage === 'string'
              ? dlg.playerMessage.trim().slice(0, 220)
              : '',
          npcReply:
            typeof dlg.npcReply === 'string'
              ? dlg.npcReply.trim().slice(0, 260)
              : '',
          emotion:
            typeof dlg.emotion === 'string'
              ? dlg.emotion.trim().slice(0, 24)
              : 'Calm',
        }))
        .filter(
          (dlg) => dlg.playerMessage.length > 0 || dlg.npcReply.length > 0
        )
    : [];

  const specialEvents = Array.isArray(b.specialEvents)
    ? b.specialEvents
        .slice(-20)
        .filter(
          (item): item is Record<string, unknown> =>
            Boolean(item) && typeof item === 'object'
        )
        .map((ev) => ({
          gameTime:
            typeof ev.gameTime === 'string'
              ? ev.gameTime.trim().slice(0, 10)
              : '',
          locationName:
            typeof ev.locationName === 'string'
              ? ev.locationName.trim().slice(0, 48)
              : '',
          title:
            typeof ev.title === 'string' ? ev.title.trim().slice(0, 64) : '',
          summary:
            typeof ev.summary === 'string'
              ? ev.summary.trim().slice(0, 220)
              : '',
        }))
        .filter((ev) => ev.title.length > 0 || ev.summary.length > 0)
    : [];

  const rawCounts =
    b.behaviorCounts && typeof b.behaviorCounts === 'object'
      ? (b.behaviorCounts as Record<string, unknown>)
      : {};
  const behaviorCounts = {
    solitude:
      typeof rawCounts.solitude === 'number' &&
      Number.isFinite(rawCounts.solitude)
        ? Math.max(0, Math.trunc(rawCounts.solitude))
        : 0,
    social:
      typeof rawCounts.social === 'number' && Number.isFinite(rawCounts.social)
        ? Math.max(0, Math.trunc(rawCounts.social))
        : 0,
  };

  return {
    playerId,
    journeyId,
    dateLabel,
    endReason,
    timeRange,
    travelerName,
    visitedLocations,
    chronologicalEvents,
    npcConversations,
    specialEvents,
    behaviorCounts,
  };
}

async function handleGenerateAiDiary(req: Request, res: Response) {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY_MISSING',
      message:
        '伺服器尚未設定有效的 GEMINI_API_KEY。請在 AI Studio 的 Settings > Secrets 設定後再重新嘗試生成日記。',
    });
    return;
  }

  const payload = validateDiaryPayload(req.body);
  if (!payload) {
    res.status(400).json({
      error: 'INVALID_DIARY_REQUEST',
      message: '缺少有效的旅程探索資料，無法生成生活日記。',
    });
    return;
  }

  let clientDisconnected = false;
  res.on('close', () => {
    if (!res.writableEnded) {
      clientDisconnected = true;
    }
  });

  const endTimeLabel = payload.timeRange.ended ?? payload.timeRange.current;

  const eventsSummary =
    payload.chronologicalEvents.length > 0
      ? payload.chronologicalEvents
          .map(
            (ev) =>
              `- [${ev.gameTime}] ${ev.locationName}｜${ev.action}（${ev.targetName}）：${ev.details}`
          )
          .join('\n')
      : '（本趟旅程沒有細部物件互動紀錄）';

  const conversationsSummary =
    payload.npcConversations.length > 0
      ? payload.npcConversations
          .map(
            (dlg) =>
              `- [${dlg.gameTime}｜${dlg.locationName}｜與${dlg.npcName}對話]\n  我說：${dlg.playerMessage}\n  ${dlg.npcName}回：${dlg.npcReply}`
          )
          .join('\n')
      : '（本趟旅程沒有與居民進行對話）';

  const specialEventsSummary =
    payload.specialEvents.length > 0
      ? payload.specialEvents
          .map(
            (ev) =>
              `- [${ev.gameTime}｜${ev.locationName}] ${ev.title}：${ev.summary}`
          )
          .join('\n')
      : '（無特別解鎖事件）';

  const diarySystemInstruction = `你是《A Day in Parallel》這款 1996 年日本夏日小鎮互動遊戲的「第一人稱紙本日記」代筆作者。
請站在玩家角色「${payload.travelerName}」本人的第一人稱視角（「我」），用自然、真誠、溫潤、有紙本手帳感的生活化繁體中文，寫下這一個午後的專屬生活日記。

【最高優先嚴格規則 — 事實零捏造】
1. 只能根據下方提供的真實旅程紀錄（時間區間、造訪地點、行動事件、NPC 對話與特殊事件）來撰寫。
2. 嚴禁捏造任何未造訪的地點、未觸碰的物件、未遇見或未對話的 NPC、以及未在紀錄中出現過的台詞或故事。
3. 若本趟旅程造訪的地點很少、停留時間短、或沒有與任何人對話，請坦誠而溫柔地記錄這段安靜短暫的午後，絕不可為了湊字數而憑空編造額外行程。
4. 禁止替玩家貼上任何人格測驗或二分法標籤（絕不可出現「內向」「外向」「I人」「E人」「社恐」「社交型」等字眼）；請用具體的生活畫面自然呈現這一天獨處與交談的節奏。
5. 禁止條列流水帳或遊戲系統口吻（不可寫「觸發了事件」「解鎖了階段」「系統時間」等遊戲術語）。

【風格與篇幅要求】
- 語氣：1996 年夏天在木桌旁翻開紙本手帳、拿鋼筆靜靜記下今天所見所聞的個人語氣，細膩但不矯情、溫暖不說教。
- title：6 至 18 字的簡短日記標題，呼應這趟午後最鮮明的真實片刻。
- weather_mood：8 至 22 字的日期與午後氛圍短句（例如「蟬聲輕響、微風穿過月台的八月午後」）。
- paragraphs：3 至 4 段第一人稱日記正文（若紀錄非常簡短則寫 2 至 3 段），總字數約 320 至 620 字，依時間順序自然串起這趟午後的感受與細節。
- memorable_moments：從真實紀錄中精選 1 至 4 個最值得記住的具體時刻（每則包含真實 time、location 與 1 句簡短自然筆記；若幾乎無互動，至少保留 1 則真實起始或結束時刻）。
- closing_reflection：1 至 2 句（約 35 至 85 字）柔和的今日生活小結，替這趟午後收尾。`;

  const diaryUserPrompt = `【旅人與旅程基本資訊】
- 旅人姓名：${payload.travelerName}
- 日期：${payload.dateLabel}（1996 年夏日午後）
- 探索時間區間：${payload.timeRange.start} 至 ${endTimeLabel}
- 結束方式：${
    payload.endReason === 'player_ended_early'
      ? `玩家於 ${endTimeLabel} 主動提前結束本次探索`
      : '傍晚 17:30 結束本次午後探索'
  }
- 實際造訪地點：${
    payload.visitedLocations.length > 0
      ? payload.visitedLocations.join('、')
      : '尚未進入五個主要小鎮場景'
  }
- 行動概況：獨處觀察與停留相關紀錄 ${payload.behaviorCounts.solitude} 筆；與居民交談相關紀錄 ${payload.behaviorCounts.social} 筆

【時間序真實探索紀錄】
${eventsSummary}

【真實 NPC 對話內容】
${conversationsSummary}

【真實特殊事件或線索】
${specialEventsSummary}

請嚴格遵守以上真實紀錄與規則，產出結構化 JSON 格式的第一人稱繁體中文生活日記。`;

  try {
    const { result: diaryResponse } = await callGeminiWithSafeFallback(
      'AiPersonalizedDiary',
      'generate_diary',
      (model, abortSignal) => {
        const modelOpts = getModelConfigOptions(model);
        return ai.models.generateContent({
          model,
          contents: diaryUserPrompt,
          config: {
            ...modelOpts,
            abortSignal,
            systemInstruction: diarySystemInstruction,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: {
                  type: Type.STRING,
                  description: '簡短而有生活感的繁體中文日記標題（6至18字）。',
                },
                weather_mood: {
                  type: Type.STRING,
                  description: '描寫 1996 年夏日午後氛圍的簡短眉批（8至22字）。',
                },
                paragraphs: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description:
                    '第一人稱（「我」）生活日記正文段落，依時間順序串聯真實足跡與對話。',
                },
                memorable_moments: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      time: {
                        type: Type.STRING,
                        description: '真實事件發生時間，例如 14:15。',
                      },
                      location: {
                        type: Type.STRING,
                        description: '真實場景名稱。',
                      },
                      note: {
                        type: Type.STRING,
                        description: '一句真實而簡短的手帳備註。',
                      },
                    },
                    required: ['time', 'location', 'note'],
                  },
                  description: '1 至 4 則真實停下腳步的午後片刻。',
                },
                closing_reflection: {
                  type: Type.STRING,
                  description: '1 至 2 句柔和自然的今日生活小結。',
                },
              },
              required: [
                'title',
                'weather_mood',
                'paragraphs',
                'memorable_moments',
                'closing_reflection',
              ],
            },
          },
        });
      },
      () => clientDisconnected
    );

    if (clientDisconnected) return;

    const parsed = safeJsonParse<GeneratedAiDiaryJson>(diaryResponse.text);
    const title = typeof parsed?.title === 'string' ? parsed.title.trim() : '';
    const weatherMood =
      typeof parsed?.weather_mood === 'string'
        ? parsed.weather_mood.trim()
        : '';
    const paragraphs = Array.isArray(parsed?.paragraphs)
      ? parsed.paragraphs
          .filter((p): p is string => typeof p === 'string')
          .map((p) => p.trim())
          .filter((p) => p.length > 0)
      : [];
    const memorableMoments = Array.isArray(parsed?.memorable_moments)
      ? parsed.memorable_moments
          .filter(
            (m): m is { time?: string; location?: string; note?: string } =>
              Boolean(m) && typeof m === 'object'
          )
          .map((m) => ({
            time: typeof m.time === 'string' ? m.time.trim() : endTimeLabel,
            location:
              typeof m.location === 'string' ? m.location.trim() : '小鎮午後',
            note: typeof m.note === 'string' ? m.note.trim() : '',
          }))
          .filter((m) => m.note.length > 0)
          .slice(0, 5)
      : [];
    const closingReflection =
      typeof parsed?.closing_reflection === 'string'
        ? parsed.closing_reflection.trim()
        : '';

    if (!title || paragraphs.length === 0) {
      console.warn(
        '[AiPersonalizedDiary][InvalidFormat]',
        JSON.stringify({
          reason: 'Unparseable JSON or empty diary content',
          rawLength: (diaryResponse.text ?? '').length,
        })
      );
      res.status(502).json({
        error: 'INVALID_DIARY_FORMAT',
        message: 'AI 產出的日記格式暫時異常，請點擊「重新嘗試生成」再試一次。',
      });
      return;
    }

    res.json({
      title,
      weather_mood: weatherMood || '1996 年八月的溫暖午後',
      paragraphs,
      memorable_moments: memorableMoments,
      closing_reflection: closingReflection,
    });
  } catch (err: unknown) {
    if (clientDisconnected) return;

    const classified = classifyGeminiError(err);

    if (classified.kind === 'AUTH') {
      res.status(classified.httpStatus).json({
        error: 'GEMINI_AUTH_ERROR',
        message:
          'Gemini API Key 驗證失敗或權限不足。請前往 Settings > Secrets 檢查 GEMINI_API_KEY 設定。',
      });
      return;
    }

    if (classified.kind === 'RATE_LIMITED') {
      const retryAfterSec =
        classified.retryAfterSec ?? DEFAULT_RATE_LIMIT_RETRY_SEC;
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({
        error: 'GEMINI_RATE_LIMITED',
        retryAfterSec,
        message: `目前 AI 請求頻率已達上限，請稍候 ${retryAfterSec} 秒後再點擊「重新嘗試生成」。`,
      });
      return;
    }

    if (classified.kind === 'HIGH_DEMAND') {
      res.status(503).json({
        error: 'GEMINI_HIGH_DEMAND',
        message:
          'Gemini AI 服務目前流量較高，請稍候片刻再點擊「重新嘗試生成」。',
      });
      return;
    }

    if (classified.kind === 'TIMEOUT') {
      res.status(504).json({
        error: 'GEMINI_TIMEOUT',
        message: '撰寫生活日記回應逾時，請稍候再點擊「重新嘗試生成」。',
      });
      return;
    }

    res.status(502).json({
      error: 'GEMINI_UPSTREAM_ERROR',
      message: '暫時無法連線至 Gemini AI 服務，請稍後再點擊「重新嘗試生成」。',
    });
  }
}

async function startServer() {
  const app = express();

  // Mount AI diary generation route with 256kb limit before the tighter 64kb default parser
  app.post(
    '/api/diary/generate',
    express.json({ limit: '256kb' }),
    handleGenerateAiDiary
  );

  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      geminiConfigured: getGeminiClient() !== null,
    });
  });

  app.post(
    '/api/npc/station-master/chat',
    createNpcChatHandler('station-master')
  );
  app.post('/api/npc/cafe-owner/chat', createNpcChatHandler('cafe-owner'));
  app.post(
    '/api/npc/convenience-store-clerk/chat',
    createNpcChatHandler('convenience-store-clerk')
  );
  app.post('/api/npc/park-resident/chat', createNpcChatHandler('park-resident'));
  app.post(
    '/api/npc/record-shop-owner/chat',
    createNpcChatHandler('record-shop-owner')
  );

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`A Day in Parallel server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

import { useEffect, useMemo, useState } from 'react';
import { Clock, Compass, Flag, MapPin, Sparkles } from 'lucide-react';
import {
  ExplorationActionType,
  ExplorationLogState,
  NpcDialogueSnapshot,
} from '../../types/game';
import { retroAudio } from '../../utils/retroAudio';
import { RetroModal } from '../RetroModal';

interface ExplorationLogModalProps {
  explorationLog: ExplorationLogState;
  playerJourneys?: ExplorationLogState[];
  onClose: () => void;
}

function getActionTypeBadge(actionType: ExplorationActionType): string | null {
  switch (actionType) {
    case 'prologue_start':
      return '序幕開始';
    case 'prologue_step':
      return '序幕進度';
    case 'enter_scene':
      return '進入場景';
    case 'leave_scene':
      return '離開場景';
    case 'special_event':
      return '特殊事件 / 線索';
    case 'end_exploration':
      return '結束探索';
    default:
      return null;
  }
}

export function ExplorationLogModal({
  explorationLog,
  playerJourneys,
  onClose,
}: ExplorationLogModalProps) {
  const journeys = useMemo(() => {
    if (playerJourneys && playerJourneys.length > 0) return playerJourneys;
    return [explorationLog];
  }, [explorationLog, playerJourneys]);

  const [selectedJourneyId, setSelectedJourneyId] = useState<string>(
    explorationLog.journeyId
  );

  useEffect(() => {
    setSelectedJourneyId(explorationLog.journeyId);
  }, [explorationLog.journeyId]);

  const displayedJourney = useMemo(() => {
    return (
      journeys.find((j) => j.journeyId === selectedJourneyId) ?? explorationLog
    );
  }, [journeys, selectedJourneyId, explorationLog]);

  const orderedActions = useMemo(
    () => [...displayedJourney.actions].sort((a, b) => a.sequence - b.sequence),
    [displayedJourney.actions]
  );

  const dialogueById = useMemo(() => {
    const map = new Map<string, NpcDialogueSnapshot>();
    for (const dlg of displayedJourney.npcDialogues) {
      map.set(dlg.dialogueId, dlg);
      map.set(dlg.id, dlg);
    }
    return map;
  }, [displayedJourney.npcDialogues]);

  return (
    <RetroModal
      titleEn="EXPLORATION LOG"
      titleZh="玩家探索紀錄"
      onClose={onClose}
      maxWidthClass="max-w-[700px]"
    >
      <div className="space-y-4">
        {/* Journey Identity & Switcher */}
        <div className="border-2 border-[#3B2B22] bg-[#E6D6BE]/60 px-3.5 py-2.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[#3B2B22]">
              <span className="font-bold">{displayedJourney.playerName}</span>
              <span className="text-[#A8896C]" aria-hidden="true">
                ·
              </span>
              <span className="font-mono font-semibold text-[#556B4E]">
                第 {displayedJourney.journeyNumber} 次午後探索
              </span>
              <span className="text-[#A8896C]" aria-hidden="true">
                ·
              </span>
              <span
                className={`font-mono font-bold ${
                  displayedJourney.status === 'ended'
                    ? 'text-[#B55B24]'
                    : 'text-[#556B4E]'
                }`}
              >
                {displayedJourney.status === 'ended'
                  ? `已結束（${displayedJourney.endedGameTime ?? '17:30'}）`
                  : '進行中'}
              </span>
            </div>
            <span className="font-mono text-[11px] text-[#6B4E3D]">
              ID: {displayedJourney.journeyId}
            </span>
          </div>

          {journeys.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5 border-t border-[#A8896C]/45 pt-2">
              <span className="text-[11px] font-semibold text-[#6B4E3D] mr-1">
                切換旅程紀錄：
              </span>
              {journeys.map((j) => {
                const isSelected = j.journeyId === displayedJourney.journeyId;
                return (
                  <button
                    key={j.journeyId}
                    type="button"
                    onClick={() => {
                      retroAudio.playHover();
                      setSelectedJourneyId(j.journeyId);
                    }}
                    className={`border px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#3B2B22] bg-[#3B2B22] text-[#FBF7EE]'
                        : 'border-[#A8896C] bg-[#FBF7EE] text-[#6B4E3D] hover:border-[#3B2B22] hover:text-[#3B2B22]'
                    }`}
                  >
                    #{j.journeyNumber}{' '}
                    {j.status === 'ended' ? '已結束' : '目前'}（
                    {j.actions.length}）
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Summary Line */}
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#A8896C]/45 pb-3">
          <p className="text-xs sm:text-sm text-[#6B4E3D]">
            依實際發生順序保存的 1996 小鎮探索足跡，每次午後旅程各自獨立建檔。
          </p>
          <span className="font-mono text-xs font-semibold text-[#556B4E] tabular-nums whitespace-nowrap">
            共 {orderedActions.length} 筆事件 · 對話{' '}
            {displayedJourney.npcDialogues.length} 輪 · 線索{' '}
            {displayedJourney.specialEvents.length} 筆 · 地點{' '}
            {displayedJourney.visitedLocations.length} / 5
          </span>
        </div>

        {orderedActions.length === 0 ? (
          <div className="border-2 border-dashed border-[#A8896C] bg-[#FBF7EE] px-6 py-10 text-center space-y-3">
            <Compass className="mx-auto h-7 w-7 text-[#A8896C]" />
            <div className="space-y-1.5">
              <p className="text-sm font-bold text-[#3B2B22]">
                本次旅程目前尚未有探索紀錄
              </p>
              <p className="mx-auto max-w-[420px] text-xs leading-relaxed text-[#6B4E3D]">
                進入小鎮場景、觀察環境物件、休息購買或與居民對話後，每一次真實發生的互動都會按時間順序保存在這趟旅程中。
              </p>
            </div>
          </div>
        ) : (
          <ol className="space-y-2.5 max-h-[48vh] overflow-y-auto pr-1">
            {orderedActions.map((record) => {
              const isSocial = record.lifestyleType === 'Social';
              const linkedDialogue = record.dialogueId
                ? dialogueById.get(record.dialogueId)
                : undefined;
              const typeBadge = getActionTypeBadge(record.actionType);
              const isSpecial = record.actionType === 'special_event';
              const isEnd = record.actionType === 'end_exploration';

              return (
                <li
                  key={record.eventId || record.id}
                  className={`border-2 px-3.5 py-3 shadow-[0_2px_0_0_rgba(59,43,34,0.16)] ${
                    isSpecial
                      ? 'border-[#B55B24] bg-[#FDF6EA]'
                      : isEnd
                        ? 'border-[#3B2B22] bg-[#EFE3CF]'
                        : 'border-[#3B2B22] bg-[#FBF7EE]'
                  }`}
                >
                  {/* Meta Header */}
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-[#A8896C]/35 pb-1.5">
                    <div className="flex flex-wrap items-center gap-x-2 text-xs">
                      <span className="font-mono font-bold text-[#B55B24] tabular-nums">
                        #{String(record.sequence).padStart(2, '0')}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#3B2B22] tabular-nums">
                        <Clock className="h-3 w-3 text-[#D97838]" />
                        {record.gameTime}
                      </span>
                      <span className="text-[#A8896C]" aria-hidden="true">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#3B2B22]">
                        {isSpecial ? (
                          <Sparkles className="h-3 w-3 text-[#B55B24]" />
                        ) : isEnd ? (
                          <Flag className="h-3 w-3 text-[#B55B24]" />
                        ) : (
                          <MapPin className="h-3 w-3 text-[#556B4E]" />
                        )}
                        {record.locationName}
                      </span>
                      {typeBadge && (
                        <>
                          <span className="text-[#A8896C]" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-mono text-[11px] font-semibold text-[#6B4E3D]">
                            {typeBadge}
                          </span>
                        </>
                      )}
                    </div>

                    <span
                      className={`font-mono text-[11px] font-bold tracking-wider ${
                        isSocial ? 'text-[#B55B24]' : 'text-[#556B4E]'
                      }`}
                    >
                      {isSocial ? 'Social · 社交' : 'Solitude · 獨處'}
                    </span>
                  </div>

                  {/* Action & Target */}
                  <div className="mt-2 space-y-1.5">
                    <p className="text-xs sm:text-[13px] font-bold text-[#3B2B22]">
                      {record.action}
                      <span className="mx-1.5 font-normal text-[#A8896C]">
                        —
                      </span>
                      <span className="text-[#556B4E]">
                        {record.targetName}
                      </span>
                    </p>

                    {linkedDialogue ? (
                      <div className="space-y-1.5 border-l-2 border-[#D97838] bg-[#F5EFE2]/70 pl-2.5 pr-2 py-1.5 text-xs leading-relaxed text-[#3B2B22]">
                        <p>
                          <span className="font-semibold text-[#556B4E]">
                            玩家提問：
                          </span>
                          {linkedDialogue.playerMessage}
                        </p>
                        <p>
                          <span className="font-semibold text-[#B55B24]">
                            {linkedDialogue.npcName}回覆（
                            {linkedDialogue.emotion}）：
                          </span>
                          {linkedDialogue.npcReply}
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs leading-relaxed text-[#6B4E3D]">
                        {record.details}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={() => {
              retroAudio.playCancel();
              onClose();
            }}
            className="min-h-[42px] border-2 border-[#3B2B22] bg-[#3B2B22] px-5 py-2 text-xs font-bold tracking-wider text-[#FBF7EE] transition-colors hover:bg-[#556B4E] cursor-pointer"
          >
            關閉紀錄
          </button>
        </div>
      </div>
    </RetroModal>
  );
}

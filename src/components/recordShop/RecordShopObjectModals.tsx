import { useState } from 'react';
import {
  Check,
  Disc3,
  Frame,
  Headphones,
  MessageSquare,
  PackageSearch,
  Store,
} from 'lucide-react';
import {
  CounterDetailItem,
  LISTENING_STATION_TRACKS,
  ListeningTrackItem,
  MUSIC_POSTERS,
  MusicPosterItem,
  RecordShopObjectId,
  SECONDHAND_RECORDS,
  SHELF_VINYL_CATALOG,
  SHOP_COUNTER_ITEMS,
  SecondhandRecordItem,
  ShelfVinylItem,
} from '../../data/recordShopData';
import { formatGameTime } from '../../data/townLocations';
import { END_GAME_TIME_MINUTES } from '../../hooks/useGlobalGameTime';
import { retroAudio } from '../../utils/retroAudio';
import { RetroModal } from '../RetroModal';
import {
  PixelTurntableModalSvg,
  PixelVinylSleeveSvg,
} from './RecordShopPropsSvg';

interface RecordShopObjectModalProps {
  activeObject: RecordShopObjectId;
  characterName: string;
  gameTimeMinutes: number;
  isJourneyEnded?: boolean;
  browsedShelfIds: string[];
  listenedTrackIds: string[];
  viewedPosterIds: string[];
  checkedSecondhandIds: string[];
  onBrowseShelfRecord: (record: ShelfVinylItem) => void;
  onListenTrack: (track: ListeningTrackItem) => void;
  onViewPoster: (poster: MusicPosterItem) => void;
  onInspectSecondhandRecord: (record: SecondhandRecordItem) => void;
  onInspectCounterDetail: (detail: CounterDetailItem) => void;
  onAskOwnerAtCounter: () => void;
  onClose: () => void;
}

export function RecordShopObjectModal({
  activeObject,
  characterName,
  gameTimeMinutes,
  isJourneyEnded = false,
  browsedShelfIds,
  listenedTrackIds,
  viewedPosterIds,
  checkedSecondhandIds,
  onBrowseShelfRecord,
  onListenTrack,
  onViewPoster,
  onInspectSecondhandRecord,
  onInspectCounterDetail,
  onAskOwnerAtCounter,
  onClose,
}: RecordShopObjectModalProps) {
  const isTimeLocked = isJourneyEnded || gameTimeMinutes >= END_GAME_TIME_MINUTES;
  const [selectedShelfId, setSelectedShelfId] = useState<string>(
    SHELF_VINYL_CATALOG[0].id
  );
  const [justBrowsedShelf, setJustBrowsedShelf] = useState<{
    record: ShelfVinylItem;
    beforeTime: string;
    afterTime: string;
  } | null>(null);

  const [selectedTrackId, setSelectedTrackId] = useState<string>(
    LISTENING_STATION_TRACKS[0].id
  );
  const [justListenedInfo, setJustListenedInfo] = useState<{
    track: ListeningTrackItem;
    beforeTime: string;
    afterTime: string;
  } | null>(null);

  const [selectedPosterId, setSelectedPosterId] = useState<string>(
    MUSIC_POSTERS[0].id
  );
  const [justViewedPoster, setJustViewedPoster] = useState<{
    poster: MusicPosterItem;
    beforeTime: string;
    afterTime: string;
  } | null>(null);

  const [selectedSecondhandId, setSelectedSecondhandId] = useState<string>(
    SECONDHAND_RECORDS[0].id
  );
  const [justCheckedSecondhand, setJustCheckedSecondhand] = useState<{
    record: SecondhandRecordItem;
    beforeTime: string;
    afterTime: string;
  } | null>(null);

  const [selectedCounterId, setSelectedCounterId] = useState<string>(
    SHOP_COUNTER_ITEMS[0].id
  );

  // ==================== 1. RECORD SHELVES (+5m) ====================
  if (activeObject === 'recordShelves') {
    const selectedRecord =
      SHELF_VINYL_CATALOG.find((item) => item.id === selectedShelfId) ??
      SHELF_VINYL_CATALOG[0];
    const alreadyBrowsed = browsedShelfIds.includes(selectedRecord.id);
    const nextTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 5));

    const handleConfirmBrowse = () => {
      if (isTimeLocked) return;
      const beforeTime = formatGameTime(gameTimeMinutes);
      const afterTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 5));
      retroAudio.playStationChime();
      onBrowseShelfRecord(selectedRecord);
      setJustBrowsedShelf({
        record: selectedRecord,
        beforeTime,
        afterTime,
      });
    };

    return (
      <RetroModal
        titleEn="RECORD SHELVES"
        titleZh="黑膠唱片架"
        onClose={onClose}
        maxWidthClass="max-w-[620px]"
      >
        <div className="space-y-4">
          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
            role="radiogroup"
            aria-label="選擇要瀏覽的黑膠唱片"
          >
            {SHELF_VINYL_CATALOG.map((item) => {
              const isSelected = item.id === selectedRecord.id;
              const isBrowsed = browsedShelfIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    retroAudio.playHover();
                    setSelectedShelfId(item.id);
                    setJustBrowsedShelf(null);
                  }}
                  className={`p-3 border-2 text-left transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-[#E6D6BE] border-[#3B2B22] shadow-[inset_0_0_0_2px_#D97838,0_2px_0_0_#3B2B22]'
                      : 'bg-[#FBF7EE] border-[#A8896C] hover:border-[#3B2B22]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#3B2B22] truncate">
                      {item.title}
                    </span>
                    {isBrowsed && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#556B4E] stroke-[2.5]" />
                    )}
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-[#6B4E3D] tabular-nums">
                    {item.era} · {item.genre}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 border-2 border-[#3B2B22] bg-[#FBF7EE] p-4">
            <PixelVinylSleeveSvg
              sleeveColor={selectedRecord.sleeveColor}
              accentColor={selectedRecord.accentColor}
              className="h-20 w-24"
            />
            <div className="space-y-1.5 text-center sm:text-left min-w-0">
              <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
                <h3 className="text-sm sm:text-base font-bold text-[#3B2B22]">
                  {selectedRecord.title}
                </h3>
                <span className="font-mono text-xs text-[#6B4E3D] tabular-nums">
                  {selectedRecord.era} · {selectedRecord.genre}
                </span>
              </div>
              <p className="text-xs text-[#556B4E] font-medium">
                演唱／演奏：{selectedRecord.artist}
              </p>
              {alreadyBrowsed ||
              justBrowsedShelf?.record.id === selectedRecord.id ? (
                <div className="space-y-2 pt-1">
                  <p className="text-sm leading-relaxed text-[#3B2B22]">
                    {selectedRecord.summary}
                  </p>
                  <p className="border border-[#A8896C]/60 bg-[#E6D6BE]/55 px-3 py-2 text-xs leading-relaxed text-[#3E5138]">
                    {selectedRecord.ownerCardNote}
                  </p>
                </div>
              ) : (
                <p className="text-xs sm:text-sm leading-relaxed text-[#6B4E3D]">
                  這張黑膠靜靜立在手寫分類木板之間。抽出封套細看解說與店主小卡，將花上 5 分鐘的午後時光。
                </p>
              )}
            </div>
          </div>

          {justBrowsedShelf ? (
            <div className="border-2 border-[#556B4E] bg-[#E6D6BE]/70 px-4 py-3 text-xs sm:text-sm text-[#3E5138] font-mono tabular-nums">
              已瀏覽 {justBrowsedShelf.record.title} · 時間前進 5 分鐘（
              {justBrowsedShelf.beforeTime} → {justBrowsedShelf.afterTime}）
            </div>
          ) : (
            <div className="border-y border-[#A8896C]/45 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm">
              <span className="text-[#6B4E3D]">
                {alreadyBrowsed
                  ? '本次造訪已翻閱過這張唱片，可切換其他年代繼續探索'
                  : '抽出唱片細看封套與音樂介紹將消耗 5 分鐘'}
              </span>
              {!alreadyBrowsed && (
                <span className="font-mono font-bold text-[#B55B24] tabular-nums shrink-0">
                  {formatGameTime(gameTimeMinutes)} → {nextTime}
                </span>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-2 text-xs sm:text-sm font-medium text-[#3B2B22] hover:bg-[#D5C0A2] cursor-pointer whitespace-nowrap"
            >
              放回唱片架
            </button>
            {!alreadyBrowsed && (
              <button
                type="button"
                disabled={isTimeLocked}
                onClick={handleConfirmBrowse}
                className={`inline-flex min-h-[42px] items-center gap-2 border-2 border-[#3B2B22] px-5 py-2 font-display text-xs font-bold tracking-[0.05em] whitespace-nowrap ${
                  isTimeLocked
                    ? 'bg-[#A8896C] text-[#F5EFE2]/80 cursor-not-allowed opacity-70'
                    : 'bg-[#D97838] text-[#FBF7EE] shadow-[0_3px_0_0_#3B2B22] hover:bg-[#E88F4F] active:translate-y-[2px] cursor-pointer'
                }`}
              >
                <Disc3 className="h-4 w-4" />
                <span>{isTimeLocked ? '今日探索已結束' : '抽出細看介紹（+5 分鐘）'}</span>
              </button>
            )}
          </div>
        </div>
      </RetroModal>
    );
  }

  // ==================== 2. LISTENING STATION (+10m) ====================
  if (activeObject === 'listeningStation') {
    const selectedTrack =
      LISTENING_STATION_TRACKS.find((t) => t.id === selectedTrackId) ??
      LISTENING_STATION_TRACKS[0];
    const isPlayingThis = justListenedInfo?.track.id === selectedTrack.id;
    const hasListenedBefore = listenedTrackIds.includes(selectedTrack.id);
    const nextTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 10));

    const handleConfirmListen = () => {
      if (isTimeLocked) return;
      const beforeTime = formatGameTime(gameTimeMinutes);
      const afterTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 10));
      retroAudio.playStationChime();
      onListenTrack(selectedTrack);
      setJustListenedInfo({
        track: selectedTrack,
        beforeTime,
        afterTime,
      });
    };

    return (
      <RetroModal
        titleEn="LISTENING STATION"
        titleZh="黑膠試聽設備"
        onClose={onClose}
        maxWidthClass="max-w-[620px]"
      >
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center gap-4 border-2 border-[#3B2B22] bg-[#FBF7EE] p-4">
            <PixelTurntableModalSvg
              accentColor={selectedTrack.accentColor}
              spinning={isPlayingThis}
              className="h-24 w-32"
            />
            <div className="space-y-1.5 text-center sm:text-left">
              <p className="font-mono text-xs text-[#556B4E] font-bold">
                33⅓ RPM · 木桌黑膠唱盤與耳罩式耳機
              </p>
              <p className="text-sm leading-relaxed text-[#3B2B22]">
                {characterName} 在木桌前坐下，透明防塵蓋微微掀開。從試聽架挑一張喜歡的黑膠放上唱盤，戴上耳機享受十分鐘安靜的類比音色。
              </p>
            </div>
          </div>

          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
            role="radiogroup"
            aria-label="選擇試聽唱片"
          >
            {LISTENING_STATION_TRACKS.map((track) => {
              const isSelected = track.id === selectedTrack.id;
              const isDone = listenedTrackIds.includes(track.id);
              return (
                <button
                  key={track.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    retroAudio.playHover();
                    setSelectedTrackId(track.id);
                    setJustListenedInfo(null);
                  }}
                  className={`p-3 border-2 text-left transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-[#E6D6BE] border-[#3B2B22] shadow-[inset_0_0_0_2px_#556B4E,0_2px_0_0_#3B2B22]'
                      : 'bg-[#FBF7EE] border-[#A8896C] hover:border-[#3B2B22]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#3B2B22] truncate">
                      {track.title}
                    </span>
                    {isDone && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#556B4E] stroke-[2.5]" />
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#6B4E3D] truncate">
                    {track.artist} · {track.styleTag}
                  </p>
                </button>
              );
            })}
          </div>

          {justListenedInfo ? (
            <div className="border-2 border-[#556B4E] bg-[#E6D6BE]/75 p-4 space-y-2">
              <p className="font-mono text-xs font-bold text-[#3E5138] tabular-nums">
                試聽完成：{justListenedInfo.track.title} ·{' '}
                {justListenedInfo.beforeTime} → {justListenedInfo.afterTime}
                （+10 分鐘）
              </p>
              <p className="text-sm leading-relaxed text-[#3B2B22]">
                {justListenedInfo.track.soundDescription}
              </p>
              <p className="text-xs leading-relaxed text-[#556B4E]">
                {justListenedInfo.track.atmosphereNote}
              </p>
            </div>
          ) : (
            <div className="border-y border-[#A8896C]/45 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm">
              <span className="text-[#6B4E3D]">
                {hasListenedBefore
                  ? `已聽過 ${selectedTrack.title}，可再次重溫或更換別張唱片（+10 分鐘）`
                  : `放上 ${selectedTrack.title} 並戴上耳機試聽將消耗 10 分鐘`}
              </span>
              <span className="font-mono font-bold text-[#B55B24] tabular-nums shrink-0">
                {formatGameTime(gameTimeMinutes)} → {nextTime}
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-2 text-xs sm:text-sm font-medium text-[#3B2B22] hover:bg-[#D5C0A2] cursor-pointer whitespace-nowrap"
            >
              {justListenedInfo ? '收起唱臂離開' : '先不試聽'}
            </button>
            <button
              type="button"
              disabled={isTimeLocked}
              onClick={handleConfirmListen}
              className={`inline-flex min-h-[42px] items-center gap-2 border-2 border-[#3B2B22] px-5 py-2 font-display text-xs font-bold tracking-[0.05em] whitespace-nowrap ${
                isTimeLocked
                  ? 'bg-[#A8896C] text-[#F5EFE2]/80 cursor-not-allowed opacity-70'
                  : 'bg-[#556B4E] text-[#FBF7EE] shadow-[0_3px_0_0_#3B2B22] hover:bg-[#3E5138] active:translate-y-[2px] cursor-pointer'
              }`}
            >
              <Headphones className="h-4 w-4" />
              <span>
                {isTimeLocked
                  ? '今日探索已結束'
                  : justListenedInfo
                  ? '再聽一次（+10 分鐘）'
                  : '戴上耳機試聽（+10 分鐘）'}
              </span>
            </button>
          </div>
        </div>
      </RetroModal>
    );
  }

  // ==================== 3. MUSIC POSTERS (+3m) ====================
  if (activeObject === 'musicPosters') {
    const selectedPoster =
      MUSIC_POSTERS.find((p) => p.id === selectedPosterId) ?? MUSIC_POSTERS[0];
    const alreadyViewed = viewedPosterIds.includes(selectedPoster.id);
    const nextTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 3));

    const handleConfirmPoster = () => {
      if (isTimeLocked) return;
      const beforeTime = formatGameTime(gameTimeMinutes);
      const afterTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 3));
      retroAudio.playStationChime();
      onViewPoster(selectedPoster);
      setJustViewedPoster({
        poster: selectedPoster,
        beforeTime,
        afterTime,
      });
    };

    return (
      <RetroModal
        titleEn="MUSIC POSTERS"
        titleZh="牆面音樂海報"
        onClose={onClose}
        maxWidthClass="max-w-[610px]"
      >
        <div className="space-y-4">
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="店內復古音樂海報"
          >
            {MUSIC_POSTERS.map((poster) => {
              const isSelected = poster.id === selectedPoster.id;
              const isSeen = viewedPosterIds.includes(poster.id);
              return (
                <button
                  key={poster.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    retroAudio.playHover();
                    setSelectedPosterId(poster.id);
                    setJustViewedPoster(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border-2 transition-colors whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'bg-[#D97838] text-[#FBF7EE] border-[#3B2B22] shadow-[0_2px_0_0_#3B2B22]'
                      : 'bg-[#FBF7EE] text-[#3B2B22] border-[#A8896C] hover:border-[#3B2B22]'
                  }`}
                >
                  <span>
                    {poster.year} · {poster.category}
                  </span>
                  {isSeen && <Check className="h-3 w-3 stroke-[2.5]" />}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 border-2 border-[#3B2B22] bg-[#FBF7EE] p-4">
            {/* Hand-styled 16-bit Poster Thumbnail */}
            <div
              className="flex h-28 w-22 shrink-0 flex-col justify-between border-2 border-[#3B2B22] p-2.5 shadow-[0_3px_0_0_rgba(59,43,34,0.4)]"
              style={{
                backgroundColor: selectedPoster.paletteBg,
                color: selectedPoster.paletteInk,
              }}
              aria-hidden="true"
            >
              <span className="font-mono text-[10px] font-bold tracking-wider">
                {selectedPoster.year}
              </span>
              <div
                className="h-8 w-full border border-current/40"
                style={{ backgroundColor: selectedPoster.paletteAccent }}
              />
              <span className="font-mono text-[9px] truncate opacity-85">
                1996 SHOP WALL
              </span>
            </div>

            <div className="space-y-2 text-center sm:text-left min-w-0">
              <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
                <h3 className="text-sm sm:text-base font-bold text-[#3B2B22]">
                  {selectedPoster.title}
                </h3>
                <span className="font-mono text-xs text-[#6B4E3D] tabular-nums">
                  {selectedPoster.year} · {selectedPoster.category}
                </span>
              </div>

              {alreadyViewed ||
              justViewedPoster?.poster.id === selectedPoster.id ? (
                <div className="space-y-2">
                  <p className="text-sm leading-relaxed text-[#3B2B22]">
                    {selectedPoster.visualDescription}
                  </p>
                  <p className="border border-[#A8896C]/60 bg-[#E6D6BE]/50 px-3 py-2 text-xs leading-relaxed text-[#6B4E3D]">
                    {selectedPoster.detailNote}
                  </p>
                </div>
              ) : (
                <p className="text-xs sm:text-sm leading-relaxed text-[#6B4E3D]">
                  米白牆面貼滿略帶歲月痕跡的印刷海報。停下腳步仔細端詳這張海報的畫面與細節，將花上 3 分鐘。
                </p>
              )}
            </div>
          </div>

          {justViewedPoster ? (
            <div className="border-2 border-[#556B4E] bg-[#E6D6BE]/70 px-4 py-3 text-xs sm:text-sm text-[#3E5138] font-mono tabular-nums">
              已欣賞「{justViewedPoster.poster.title}」 · 時間前進 3 分鐘（
              {justViewedPoster.beforeTime} → {justViewedPoster.afterTime}）
            </div>
          ) : (
            <div className="border-y border-[#A8896C]/45 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm">
              <span className="text-[#6B4E3D]">
                {alreadyViewed
                  ? '本次造訪已細看過這張海報，可切換其他海報瀏覽'
                  : '駐足細看這張海報的印刷與文字將消耗 3 分鐘'}
              </span>
              {!alreadyViewed && (
                <span className="font-mono font-bold text-[#B55B24] tabular-nums shrink-0">
                  {formatGameTime(gameTimeMinutes)} → {nextTime}
                </span>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-2 text-xs sm:text-sm font-medium text-[#3B2B22] hover:bg-[#D5C0A2] cursor-pointer whitespace-nowrap"
            >
              移開視線
            </button>
            {!alreadyViewed && (
              <button
                type="button"
                disabled={isTimeLocked}
                onClick={handleConfirmPoster}
                className={`inline-flex min-h-[42px] items-center gap-2 border-2 border-[#3B2B22] px-5 py-2 font-display text-xs font-bold tracking-[0.05em] whitespace-nowrap ${
                  isTimeLocked
                    ? 'bg-[#A8896C] text-[#F5EFE2]/80 cursor-not-allowed opacity-70'
                    : 'bg-[#D97838] text-[#FBF7EE] shadow-[0_3px_0_0_#3B2B22] hover:bg-[#E88F4F] active:translate-y-[2px] cursor-pointer'
                }`}
              >
                <Frame className="h-4 w-4" />
                <span>{isTimeLocked ? '今日探索已結束' : '細看這張海報（+3 分鐘）'}</span>
              </button>
            )}
          </div>
        </div>
      </RetroModal>
    );
  }

  // ==================== 4. SECONDHAND RECORDS (+5m) ====================
  if (activeObject === 'secondhandRecords') {
    const selectedRecord =
      SECONDHAND_RECORDS.find((r) => r.id === selectedSecondhandId) ??
      SECONDHAND_RECORDS[0];
    const alreadyChecked = checkedSecondhandIds.includes(selectedRecord.id);
    const nextTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 5));

    const handleConfirmSecondhand = () => {
      if (isTimeLocked) return;
      const beforeTime = formatGameTime(gameTimeMinutes);
      const afterTime = formatGameTime(Math.min(END_GAME_TIME_MINUTES, gameTimeMinutes + 5));
      retroAudio.playStationChime();
      onInspectSecondhandRecord(selectedRecord);
      setJustCheckedSecondhand({
        record: selectedRecord,
        beforeTime,
        afterTime,
      });
    };

    return (
      <RetroModal
        titleEn="SECONDHAND RECORDS"
        titleZh="二手唱片區"
        onClose={onClose}
        maxWidthClass="max-w-[630px]"
      >
        <div className="space-y-4">
          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
            role="radiogroup"
            aria-label="選擇要翻找的二手黑膠"
          >
            {SECONDHAND_RECORDS.map((item) => {
              const isSelected = item.id === selectedRecord.id;
              const isDone = checkedSecondhandIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    retroAudio.playHover();
                    setSelectedSecondhandId(item.id);
                    setJustCheckedSecondhand(null);
                  }}
                  className={`p-3 border-2 text-left transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-[#E6D6BE] border-[#3B2B22] shadow-[inset_0_0_0_2px_#D97838,0_2px_0_0_#3B2B22]'
                      : 'bg-[#FBF7EE] border-[#A8896C] hover:border-[#3B2B22]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#3B2B22] truncate">
                      {item.title}
                    </span>
                    {isDone && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#556B4E] stroke-[2.5]" />
                    )}
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-[#6B4E3D] tabular-nums">
                    {item.year} · {item.tag} · {item.priceLabel}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 border-2 border-[#3B2B22] bg-[#FBF7EE] p-4">
            <PixelVinylSleeveSvg
              sleeveColor={selectedRecord.sleeveColor}
              accentColor={selectedRecord.accentColor}
              className="h-20 w-24"
            />
            <div className="space-y-1.5 text-center sm:text-left min-w-0">
              <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
                <h3 className="text-sm sm:text-base font-bold text-[#3B2B22]">
                  {selectedRecord.title}
                </h3>
                <span className="font-mono text-xs font-bold text-[#B55B24] tabular-nums">
                  {selectedRecord.priceLabel}
                </span>
              </div>
              <p className="font-mono text-[11px] text-[#6B4E3D] tabular-nums">
                {selectedRecord.year} · {selectedRecord.condition}
              </p>

              {alreadyChecked ||
              justCheckedSecondhand?.record.id === selectedRecord.id ? (
                <div className="space-y-2 pt-1">
                  <p className="text-sm leading-relaxed text-[#3B2B22]">
                    {selectedRecord.description}
                  </p>
                  <p
                    className={`border px-3 py-2 text-xs leading-relaxed ${
                      selectedRecord.isStoryClue
                        ? 'border-[#D97838] bg-[#F6E4CE]/70 text-[#3B2B22]'
                        : 'border-[#A8896C]/60 bg-[#E6D6BE]/55 text-[#556B4E]'
                    }`}
                  >
                    {selectedRecord.sleeveNote}
                  </p>
                </div>
              ) : (
                <p className="text-xs sm:text-sm leading-relaxed text-[#6B4E3D]">
                  木箱裡的二手黑膠依年份與手寫隔板排開。伸手翻檢這張唱片的盤況與內頁紙條，將花上 5 分鐘。
                </p>
              )}
            </div>
          </div>

          {justCheckedSecondhand ? (
            <div className="border-2 border-[#556B4E] bg-[#E6D6BE]/70 px-4 py-3 text-xs sm:text-sm text-[#3E5138] font-mono tabular-nums">
              已翻看二手唱片 {justCheckedSecondhand.record.title} · 時間前進 5 分鐘（
              {justCheckedSecondhand.beforeTime} →{' '}
              {justCheckedSecondhand.afterTime}）
            </div>
          ) : (
            <div className="border-y border-[#A8896C]/45 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm">
              <span className="text-[#6B4E3D]">
                {alreadyChecked
                  ? '本次造訪已查看過這張二手黑膠，可繼續翻找箱內其他唱片'
                  : '在二手木箱翻檢唱片封套與標籤將消耗 5 分鐘'}
              </span>
              {!alreadyChecked && (
                <span className="font-mono font-bold text-[#B55B24] tabular-nums shrink-0">
                  {formatGameTime(gameTimeMinutes)} → {nextTime}
                </span>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-2 text-xs sm:text-sm font-medium text-[#3B2B22] hover:bg-[#D5C0A2] cursor-pointer whitespace-nowrap"
            >
              放回木箱
            </button>
            {!alreadyChecked && (
              <button
                type="button"
                disabled={isTimeLocked}
                onClick={handleConfirmSecondhand}
                className={`inline-flex min-h-[42px] items-center gap-2 border-2 border-[#3B2B22] px-5 py-2 font-display text-xs font-bold tracking-[0.05em] whitespace-nowrap ${
                  isTimeLocked
                    ? 'bg-[#A8896C] text-[#F5EFE2]/80 cursor-not-allowed opacity-70'
                    : 'bg-[#D97838] text-[#FBF7EE] shadow-[0_3px_0_0_#3B2B22] hover:bg-[#E88F4F] active:translate-y-[2px] cursor-pointer'
                }`}
              >
                <PackageSearch className="h-4 w-4" />
                <span>{isTimeLocked ? '今日探索已結束' : '翻看這張二手唱片（+5 分鐘）'}</span>
              </button>
            )}
          </div>
        </div>
      </RetroModal>
    );
  }

  // ==================== 5. SHOP COUNTER (0m) ====================
  const activeCounterDetail =
    SHOP_COUNTER_ITEMS.find((item) => item.id === selectedCounterId) ??
    SHOP_COUNTER_ITEMS[0];

  return (
    <RetroModal
      titleEn="SHOP COUNTER"
      titleZh="店內櫃檯（不消耗時間）"
      onClose={onClose}
      maxWidthClass="max-w-[600px]"
    >
      <div className="space-y-4">
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="店內櫃檯觀察項目"
        >
          {SHOP_COUNTER_ITEMS.map((item) => {
            const isSelected = item.id === activeCounterDetail.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  retroAudio.playHover();
                  setSelectedCounterId(item.id);
                  onInspectCounterDetail(item);
                }}
                className={`px-3.5 py-1.5 text-xs font-medium border-2 transition-colors whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-[#556B4E] text-[#FBF7EE] border-[#3B2B22] shadow-[0_2px_0_0_#3B2B22]'
                    : 'bg-[#E6D6BE]/70 text-[#3B2B22] border-[#A8896C] hover:border-[#3B2B22]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="border-2 border-[#3B2B22] bg-[#FBF7EE] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-[#A8896C]/45 pb-2">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-[#3B2B22]">
              <Store className="h-4 w-4 text-[#556B4E] shrink-0" />
              <span>{activeCounterDetail.title}</span>
            </span>
            <span className="font-mono text-xs text-[#6B4E3D] tabular-nums shrink-0">
              {formatGameTime(gameTimeMinutes)}
            </span>
          </div>

          <p className="text-sm sm:text-[15px] leading-relaxed text-[#3B2B22]">
            {activeCounterDetail.description}
          </p>

          <p className="border border-[#A8896C]/60 bg-[#E6D6BE]/45 px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#3E5138]">
            {activeCounterDetail.tip}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] border-2 border-[#3B2B22] bg-[#E6D6BE] px-4 py-2 text-xs sm:text-sm font-medium text-[#3B2B22] hover:bg-[#D5C0A2] cursor-pointer whitespace-nowrap"
          >
            離開櫃檯
          </button>
          <button
            type="button"
            onClick={onAskOwnerAtCounter}
            className="inline-flex min-h-[42px] items-center gap-2 border-2 border-[#3B2B22] bg-[#556B4E] px-5 py-2 font-display text-xs font-bold tracking-[0.05em] text-[#FBF7EE] shadow-[0_3px_0_0_#3B2B22] hover:bg-[#3E5138] active:translate-y-[2px] cursor-pointer whitespace-nowrap"
          >
            <MessageSquare className="h-4 w-4" />
            <span>向老闆詢問唱片資訊</span>
          </button>
        </div>
      </div>
    </RetroModal>
  );
}

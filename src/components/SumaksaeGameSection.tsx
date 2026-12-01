import { useEffect, useRef, useState } from 'react';
import { Check, Clock, RotateCcw, ShoppingBag, Ticket, Volume2, VolumeX } from 'lucide-react';
import { SUMAKSAE_MOTIFS, SumaksaeMotif } from '../data/sumaksaeGame';
import { formatKRW } from '../data/edition';
import {
  AppDiscountCoupon,
  DailyPlayRecord,
  formatCountdown,
  getScheduleStatus,
  issueTodayAppCoupon,
  loadDailyPlayRecord,
  saveDailyPlayRecord,
} from '../utils/sumaksaeReward';
import { ResilientImage } from './ResilientImage';

type GamePhase = 'TITLE' | 'PLAYING' | 'WON';

interface BoardCard {
  uid: string;
  motif: SumaksaeMotif;
  isFlipped: boolean;
  isMatched: boolean;
}

interface SumaksaeGameSectionProps {
  appCoupon: AppDiscountCoupon | null;
  onIssueAppCoupon: (coupon: AppDiscountCoupon) => void;
  onApplyAppCouponToCart: () => void;
}

function createShuffledDeck(): BoardCard[] {
  const doubled = [...SUMAKSAE_MOTIFS, ...SUMAKSAE_MOTIFS];
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled.map((motif, index) => ({
    uid: `${motif.id}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    motif,
    isFlipped: false,
    isMatched: false,
  }));
}

function playTone(
  audioCtxRef: React.MutableRefObject<AudioContext | null>,
  muted: boolean,
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  delaySec = 0,
  volume = 0.06
) {
  if (muted) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const startTime = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.02);
  } catch {
    // Ignore audio context restrictions
  }
}

export function SumaksaeGameSection({
  appCoupon,
  onIssueAppCoupon,
  onApplyAppCouponToCart,
}: SumaksaeGameSectionProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [playRecord, setPlayRecord] = useState<DailyPlayRecord>(() => loadDailyPlayRecord());
  const [phase, setPhase] = useState<GamePhase>('TITLE');
  const [isPracticeRun, setIsPracticeRun] = useState<boolean>(false);
  const [cards, setCards] = useState<BoardCard[]>(() => createShuffledDeck());
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [isResolving, setIsResolving] = useState<boolean>(false);
  const [moves, setMoves] = useState<number>(0);
  const [matchedPairs, setMatchedPairs] = useState<number>(0);
  const [muted, setMuted] = useState<boolean>(false);

  const resolveTimerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = new Date();
      setNowMs(now.getTime());
      setPlayRecord((prev) => {
        const loaded = loadDailyPlayRecord(now);
        if (
          prev.dateKey !== loaded.dateKey ||
          prev.morningUsed !== loaded.morningUsed ||
          prev.eveningUsed !== loaded.eveningUsed
        ) {
          return loaded;
        }
        return prev;
      });
    }, 1000);

    return () => {
      window.clearInterval(interval);
      if (resolveTimerRef.current) {
        window.clearTimeout(resolveTimerRef.current);
      }
    };
  }, []);

  const nowDate = new Date(nowMs);
  const schedule = getScheduleStatus(nowDate, playRecord);

  const startBoard = (practice: boolean) => {
    if (resolveTimerRef.current) {
      window.clearTimeout(resolveTimerRef.current);
      resolveTimerRef.current = null;
    }

    if (!practice) {
      if (!schedule.activeSlot) return;
      const updatedRecord: DailyPlayRecord = {
        ...playRecord,
        dateKey: loadDailyPlayRecord(nowDate).dateKey,
        morningUsed:
          schedule.activeSlot === 'morning' ? true : playRecord.morningUsed,
        eveningUsed:
          schedule.activeSlot === 'evening' ? true : playRecord.eveningUsed,
      };
      saveDailyPlayRecord(updatedRecord);
      setPlayRecord(updatedRecord);
    }

    setIsPracticeRun(practice);
    setCards(createShuffledDeck());
    setSelectedIndices([]);
    setIsResolving(false);
    setMoves(0);
    setMatchedPairs(0);
    setPhase('PLAYING');
    playTone(audioCtxRef, muted, 523.25, 0.14, 'triangle', 0, 0.05);
  };

  const handleCardClick = (index: number) => {
    if (phase !== 'PLAYING' || isResolving) return;
    const target = cards[index];
    if (!target || target.isFlipped || target.isMatched) return;

    playTone(audioCtxRef, muted, 392, 0.09, 'sine', 0, 0.045);

    const nextCards = cards.map((card, i) =>
      i === index ? { ...card, isFlipped: true } : card
    );
    const nextSelected = [...selectedIndices, index];
    setCards(nextCards);
    setSelectedIndices(nextSelected);

    if (nextSelected.length < 2) return;

    const [firstIdx, secondIdx] = nextSelected;
    const firstCard = nextCards[firstIdx];
    const secondCard = nextCards[secondIdx];
    setMoves((m) => m + 1);

    if (firstCard.motif.id === secondCard.motif.id) {
      const updatedMatched = matchedPairs + 1;
      playTone(audioCtxRef, muted, 587.33, 0.16, 'triangle', 0.04, 0.05);
      playTone(audioCtxRef, muted, 783.99, 0.2, 'triangle', 0.12, 0.05);

      setCards((prev) =>
        prev.map((card, i) =>
          i === firstIdx || i === secondIdx ? { ...card, isMatched: true } : card
        )
      );
      setSelectedIndices([]);
      setMatchedPairs(updatedMatched);

      if (updatedMatched === SUMAKSAE_MOTIFS.length) {
        if (!isPracticeRun) {
          const freshCoupon = issueTodayAppCoupon(new Date());
          onIssueAppCoupon(freshCoupon);
        }
        playTone(audioCtxRef, muted, 523.25, 0.18, 'triangle', 0.08, 0.06);
        playTone(audioCtxRef, muted, 659.25, 0.18, 'triangle', 0.18, 0.06);
        playTone(audioCtxRef, muted, 783.99, 0.28, 'triangle', 0.28, 0.065);
        setPhase('WON');
      }
    } else {
      setIsResolving(true);
      resolveTimerRef.current = window.setTimeout(() => {
        setCards((prev) =>
          prev.map((card, i) =>
            i === firstIdx || i === secondIdx ? { ...card, isFlipped: false } : card
          )
        );
        setSelectedIndices([]);
        setIsResolving(false);
        resolveTimerRef.current = null;
      }, 650);
    }
  };

  const statusBadgeText = (status: 'waiting' | 'available' | 'completed' | 'missed') => {
    if (status === 'available') return '참여 가능 (1회)';
    if (status === 'completed') return '참여 완료';
    if (status === 'missed') return '회차 마감';
    return '오픈 대기';
  };

  return (
    <section
      id="sumaksae-game"
      className="border-t border-[#E8E3D9] bg-[#F5F2EC] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E4DEC9] pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[#4E6B66]">
              매일 오전 10시 · 오후 9시 각 1회 · 한 면 완성 시 APP 2,000원 할인
            </p>
            <h2 className="font-serif-display mt-1.5 text-2xl font-semibold text-[#1A1917] sm:text-3xl text-balance">
              수막새 같은 무늬 맞추기
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#524F4A]">
              전통 수막새 일러스트 카드를 뒤집어 6쌍의 무늬를 모두 맞추면{' '}
              <span className="font-medium text-[#1A1917]">APP 2,000원 할인 쿠폰</span>을
              드립니다. 발급받은 쿠폰은 당일 자정까지 사용하지 않으면 자동 소멸됩니다.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setMuted((prev) => !prev)}
            aria-label={muted ? '게임 효과음 켜기' : '게임 효과음 끄기'}
            className="inline-flex min-h-[40px] w-fit shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[#DDD6C9] bg-[#FDFCF9] px-3 py-2 text-xs font-medium whitespace-nowrap text-[#524F4A] transition-colors hover:border-[#9E978B] hover:text-[#1A1917]"
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{muted ? '효과음 꺼짐' : '효과음 켜짐'}</span>
          </button>
        </div>

        {/* Daily schedule + Today coupon status strip */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex items-center justify-between rounded-md border border-[#E4DEC9] bg-[#FDFCF9] px-4 py-3">
            <div>
              <p className="text-xs text-[#6B6760]">1회차 오픈</p>
              <p className="mt-0.5 text-sm font-semibold tabular-nums text-[#1A1917]">
                오전 10:00
              </p>
            </div>
            <span
              className={`text-xs font-medium ${
                schedule.morningStatus === 'available'
                  ? 'text-[#4E6B66]'
                  : 'text-[#6B6760]'
              }`}
            >
              {statusBadgeText(schedule.morningStatus)}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-md border border-[#E4DEC9] bg-[#FDFCF9] px-4 py-3">
            <div>
              <p className="text-xs text-[#6B6760]">2회차 오픈</p>
              <p className="mt-0.5 text-sm font-semibold tabular-nums text-[#1A1917]">
                오후 09:00
              </p>
            </div>
            <span
              className={`text-xs font-medium ${
                schedule.eveningStatus === 'available'
                  ? 'text-[#4E6B66]'
                  : 'text-[#6B6760]'
              }`}
            >
              {statusBadgeText(schedule.eveningStatus)}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-md border border-[#E4DEC9] bg-[#FDFCF9] px-4 py-3">
            <div>
              <p className="text-xs text-[#6B6760]">오늘의 APP 할인 쿠폰</p>
              {appCoupon ? (
                <p className="mt-0.5 text-sm font-semibold tabular-nums text-[#1A1917]">
                  {formatKRW(appCoupon.amount)} {appCoupon.used ? '(사용 완료)' : '보유 중'}
                </p>
              ) : (
                <p className="mt-0.5 text-sm font-medium text-[#524F4A]">미발급</p>
              )}
            </div>
            {appCoupon && !appCoupon.used ? (
              <span className="text-xs font-medium tabular-nums text-[#4E6B66]">
                {formatCountdown(appCoupon.expiresAt, nowMs)} 후 소멸
              </span>
            ) : (
              <span className="text-xs text-[#6B6760]">당일 24:00 소멸</span>
            )}
          </div>
        </div>

        {/* Game Arena */}
        <div className="mt-6 rounded-lg border border-[#E4DEC9] bg-[#FDFCF9] p-5 sm:p-7">
          {phase === 'TITLE' && (
            <div className="flex flex-col items-center py-8 text-center sm:py-10">
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 sm:gap-3">
                {SUMAKSAE_MOTIFS.map((motif) => (
                  <div
                    key={motif.id}
                    className="w-16 overflow-hidden rounded-md border border-[#E8E3D9] bg-[#FAF8F3] p-1 sm:w-20"
                  >
                    <div className="aspect-square w-full overflow-hidden rounded-sm">
                      <ResilientImage
                        src={motif.image}
                        alt={motif.name}
                        fallbackTitle={motif.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <h3 className="font-serif-display mt-6 text-xl font-semibold text-[#1A1917]">
                같은 수막새 무늬 6쌍 찾기
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-[#524F4A]">
                12장의 수막새 카드를 두 장씩 뒤집어 한 면을 모두 맞추면 오늘 바로 쓸 수 있는{' '}
                <span className="font-semibold text-[#1A1917]">APP 2,000원 할인 쿠폰</span>이
                지급됩니다.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                {schedule.activeSlot ? (
                  <button
                    type="button"
                    onClick={() => startBoard(false)}
                    className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-md bg-[#1E1D1B] px-6 py-3 text-sm font-medium whitespace-nowrap text-[#FDFCF9] transition-colors hover:bg-[#35332F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E6B66]"
                  >
                    <Ticket className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {schedule.activeSlot === 'morning'
                        ? '오전 10시 회차 도전하기'
                        : '오후 9시 회차 도전하기'}
                    </span>
                  </button>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <div className="inline-flex items-center gap-2 rounded-md border border-[#E4DEC9] bg-[#F5F2EC] px-4 py-2.5 text-xs font-medium text-[#524F4A]">
                      <Clock className="h-4 w-4 text-[#4E6B66]" aria-hidden="true" />
                      <span>
                        {schedule.nextOpenLabel}
                        {schedule.nextOpenTarget
                          ? ` · ${formatCountdown(schedule.nextOpenTarget, nowMs)} 남음`
                          : ''}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => startBoard(true)}
                      className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-md border border-[#DDD6C9] bg-[#FAF8F3] px-5 py-2.5 text-xs font-medium whitespace-nowrap text-[#1E1D1B] transition-colors hover:bg-[#EFECE4]"
                    >
                      <span>연습 게임 해보기 (쿠폰 미발급)</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {phase === 'PLAYING' && (
            <div>
              {/* HUD Bar */}
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#EFECE4] pb-4 text-xs">
                <div className="flex items-center gap-4">
                  <span className="font-medium text-[#4E6B66]">
                    {isPracticeRun ? '연습 모드 (쿠폰 미발급)' : '쿠폰 도전 진행 중 · 1회 기회'}
                  </span>
                  <span className="text-[#9E978B]" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-semibold tabular-nums text-[#1A1917]">
                    맞춘 짝 {matchedPairs} / {SUMAKSAE_MOTIFS.length}
                  </span>
                  <span className="text-[#9E978B]" aria-hidden="true">
                    ·
                  </span>
                  <span className="tabular-nums text-[#524F4A]">시도 {moves}회</span>
                </div>

                {isPracticeRun && (
                  <button
                    type="button"
                    onClick={() => startBoard(true)}
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded border border-[#DDD6C9] bg-[#FAF8F3] px-3 py-1.5 text-xs font-medium whitespace-nowrap text-[#1E1D1B] transition-colors hover:bg-[#EFECE4]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>다시 섞기</span>
                  </button>
                )}
              </div>

              {/* 4x3 Card Grid */}
              <div className="mx-auto grid max-w-2xl grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3.5">
                {cards.map((card, index) => {
                  const revealed = card.isFlipped || card.isMatched;
                  return (
                    <button
                      key={card.uid}
                      type="button"
                      onClick={() => handleCardClick(index)}
                      disabled={revealed || isResolving}
                      aria-label={
                        revealed
                          ? `${card.motif.name} ${card.isMatched ? '짝 맞춤 완료' : '열림'}`
                          : `${index + 1}번 수막새 카드 뒤집기`
                      }
                      className="card-perspective group relative aspect-square w-full cursor-pointer rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E6B66] disabled:cursor-default"
                    >
                      <div
                        className={`card-preserve-3d relative h-full w-full transition-transform duration-300 ease-out ${
                          revealed ? 'card-rotate-y-180' : 'group-hover:-translate-y-0.5'
                        }`}
                      >
                        {/* Card Back (Sumaksae Seal) */}
                        <div className="card-backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-md border border-[#324944] bg-[#425D58] p-3 text-[#EAF0EE] shadow-xs">
                          <svg
                            viewBox="0 0 64 64"
                            className="h-10 w-10 text-[#C9D8D4]/85 sm:h-12 sm:w-12"
                            fill="none"
                            aria-hidden="true"
                          >
                            <circle
                              cx="32"
                              cy="32"
                              r="26"
                              stroke="currentColor"
                              strokeWidth="1.5"
                            />
                            <circle
                              cx="32"
                              cy="32"
                              r="19"
                              stroke="currentColor"
                              strokeWidth="1"
                              strokeDasharray="3 3"
                            />
                            <path
                              d="M32 13C34.5 19 37 22 43 24C37 26 34.5 29 32 35C29.5 29 27 26 21 24C27 22 29.5 19 32 13Z"
                              stroke="currentColor"
                              strokeWidth="1.3"
                            />
                            <circle cx="32" cy="41" r="3.5" stroke="currentColor" strokeWidth="1.3" />
                          </svg>
                          <span className="font-gungsuh mt-1.5 text-[11px] tracking-[0.2em] text-[#DDE7E4]">
                            수막새
                          </span>
                        </div>

                        {/* Card Front (Sumaksae Illustration) */}
                        <div
                          className={`card-backface-hidden card-rotate-y-180 absolute inset-0 flex flex-col overflow-hidden rounded-md border bg-[#FAF8F3] transition-colors ${
                            card.isMatched
                              ? 'border-[#4E6B66] ring-1 ring-[#4E6B66]'
                              : 'border-[#DDD6C9]'
                          }`}
                        >
                          <div className="relative flex-1 overflow-hidden">
                            <ResilientImage
                              src={card.motif.image}
                              alt={card.motif.name}
                              fallbackTitle={card.motif.name}
                              className="h-full w-full object-cover"
                            />
                            {card.isMatched && (
                              <span
                                aria-hidden="true"
                                className="absolute top-1.5 right-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#4E6B66] text-white"
                              >
                                <Check className="h-3 w-3" />
                              </span>
                            )}
                          </div>
                          <div className="border-t border-[#ECE6DA] bg-[#FDFCF9] px-1.5 py-1 text-center">
                            <p className="truncate text-[10px] font-medium text-[#1A1917] sm:text-[11px]">
                              {card.motif.name}
                            </p>
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {phase === 'WON' && (
            <div className="flex flex-col items-center py-8 text-center sm:py-10">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#4E6B66]/12 text-[#4E6B66]">
                <Check className="h-6 w-6" aria-hidden="true" />
              </div>

              <h3 className="font-serif-display mt-4 text-2xl font-semibold text-[#1A1917]">
                {isPracticeRun ? '연습 게임 한 면 완성!' : '한 면 완성! APP 2,000원 할인 쿠폰 발급'}
              </h3>

              <p className="mt-2 max-w-md text-sm leading-relaxed text-[#524F4A]">
                <span className="font-semibold tabular-nums text-[#1A1917]">{moves}회</span> 만에
                수막새 6쌍의 무늬를 모두 맞추셨습니다.
                {!isPracticeRun &&
                  ' 발급된 쿠폰은 오늘 자정(24:00)이 지나면 자동으로 사라집니다.'}
              </p>

              {!isPracticeRun && appCoupon && !appCoupon.used && (
                <div className="mt-6 w-full max-w-md rounded-md border border-[#DCE5E2] bg-[#F3F7F6] p-5">
                  <p className="text-xs font-medium text-[#4E6B66]">
                    오늘만 사용 가능한 APP 전용 쿠폰
                  </p>
                  <p className="mt-1 text-xl font-semibold tabular-nums text-[#1A1917]">
                    {formatKRW(appCoupon.amount)} 할인
                  </p>
                  <p className="mt-1 text-xs tabular-nums text-[#524F4A]">
                    쿠폰 코드 <span className="font-semibold text-[#1A1917]">{appCoupon.code}</span>{' '}
                    · 소멸까지 {formatCountdown(appCoupon.expiresAt, nowMs)}
                  </p>

                  <button
                    type="button"
                    onClick={onApplyAppCouponToCart}
                    className="mt-4 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#1E1D1B] px-5 py-2.5 text-sm font-medium whitespace-nowrap text-[#FDFCF9] transition-colors hover:bg-[#35332F]"
                  >
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>장바구니에 2,000원 할인 적용하기</span>
                  </button>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setPhase('TITLE')}
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-md border border-[#DDD6C9] bg-[#FAF8F3] px-4 py-2 text-xs font-medium whitespace-nowrap text-[#1E1D1B] transition-colors hover:bg-[#EFECE4]"
                >
                  <span>회차 안내로 돌아가기</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

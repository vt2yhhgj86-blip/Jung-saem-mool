import { useEffect, useRef, useState } from 'react';
import { Check, Clock, ShoppingBag, Ticket } from 'lucide-react';
import {
  extractSumaksaeGameMotifImages,
  SUMAKSAE_MOTIFS,
  SumaksaeMotif,
} from '../data/sumaksaeGame';
import { formatKRW } from '../data/edition';
import {
  AppDiscountCoupon,
  DailyPlayRecord,
  formatCountdown,
  getNextMidnightTimestamp,
  issueTodayAppCoupon,
  loadDailyPlayRecord,
  saveDailyPlayRecord,
} from '../utils/sumaksaeReward';
import { ResilientImage } from './ResilientImage';

type GamePhase = 'TITLE' | 'PLAYING' | 'WON' | 'LOST';

const GAME_TIME_LIMIT_SEC = 30;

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

export function SumaksaeGameSection({
  appCoupon,
  onIssueAppCoupon,
  onApplyAppCouponToCart,
}: SumaksaeGameSectionProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [playRecord, setPlayRecord] = useState<DailyPlayRecord>(() => loadDailyPlayRecord());
  const [phase, setPhase] = useState<GamePhase>('TITLE');
  const [cards, setCards] = useState<BoardCard[]>(() => createShuffledDeck());
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [isResolving, setIsResolving] = useState<boolean>(false);
  const [moves, setMoves] = useState<number>(0);
  const [matchedPairs, setMatchedPairs] = useState<number>(0);
  const [timeLeftSec, setTimeLeftSec] = useState<number>(GAME_TIME_LIMIT_SEC);
  const [motifImages, setMotifImages] = useState<Record<string, string>>({});

  const resolveTimerRef = useRef<number | null>(null);
  const deadlineRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    void extractSumaksaeGameMotifImages().then((images) => {
      if (active) {
        setMotifImages(images);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = new Date();
      setNowMs(now.getTime());
      setPlayRecord((prev) => {
        const loaded = loadDailyPlayRecord(now);
        if (prev.dateKey !== loaded.dateKey || prev.playedToday !== loaded.playedToday) {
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

  useEffect(() => {
    if (phase !== 'PLAYING') return;

    const timer = window.setInterval(() => {
      if (deadlineRef.current === null) return;
      const msRemaining = deadlineRef.current - Date.now();
      const nextSec = Math.max(0, Math.ceil(msRemaining / 1000));
      setTimeLeftSec(nextSec);

      if (msRemaining <= 0) {
        deadlineRef.current = null;
        if (resolveTimerRef.current) {
          window.clearTimeout(resolveTimerRef.current);
          resolveTimerRef.current = null;
        }
        setIsResolving(false);
        setSelectedIndices([]);
        setPhase('LOST');
      }
    }, 100);

    return () => {
      window.clearInterval(timer);
    };
  }, [phase]);

  const nowDate = new Date(nowMs);
  const canPlayToday = !playRecord.playedToday;
  const nextMidnightMs = getNextMidnightTimestamp(nowDate);

  const startBoard = () => {
    if (!canPlayToday) return;
    if (resolveTimerRef.current) {
      window.clearTimeout(resolveTimerRef.current);
      resolveTimerRef.current = null;
    }

    const updatedRecord: DailyPlayRecord = {
      dateKey: loadDailyPlayRecord(nowDate).dateKey,
      playedToday: true,
    };
    saveDailyPlayRecord(updatedRecord);
    setPlayRecord(updatedRecord);

    deadlineRef.current = Date.now() + GAME_TIME_LIMIT_SEC * 1000;
    setCards(createShuffledDeck());
    setSelectedIndices([]);
    setIsResolving(false);
    setMoves(0);
    setMatchedPairs(0);
    setTimeLeftSec(GAME_TIME_LIMIT_SEC);
    setPhase('PLAYING');
  };

  const handleCardClick = (index: number) => {
    if (phase !== 'PLAYING' || isResolving) return;
    if (deadlineRef.current !== null && Date.now() >= deadlineRef.current) return;
    const target = cards[index];
    if (!target || target.isFlipped || target.isMatched) return;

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

      setCards((prev) =>
        prev.map((card, i) =>
          i === firstIdx || i === secondIdx ? { ...card, isMatched: true } : card
        )
      );
      setSelectedIndices([]);
      setMatchedPairs(updatedMatched);

      if (updatedMatched === SUMAKSAE_MOTIFS.length) {
        deadlineRef.current = null;
        const freshCoupon = issueTodayAppCoupon(new Date());
        onIssueAppCoupon(freshCoupon);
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

  return (
    <section
      id="sumaksae-game"
      className="border-t border-[#EAEAEA] bg-[#FAFAFA] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-[#E5E5E5] pb-6">
          <h2 className="font-modern-display text-2xl font-bold text-[#111111] sm:text-3xl">
            수막새 무늬 맞추기
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed break-keep text-[#555555]">
            <span className="font-semibold whitespace-nowrap text-[#111111]">제한 시간 30초</span>{' '}
            안에 수막새 카드를 뒤집어 6쌍의 무늬를 모두 맞추면{' '}
            <span className="font-semibold whitespace-nowrap text-[#111111]">
              APP 2,000원 할인 쿠폰
            </span>
            을 드립니다.
            <br className="hidden md:inline" /> 하루에 한 번만 참여할 수 있으며, 발급받은 쿠폰은
            당일 자정까지 사용하지 않으면 자동 소멸됩니다.
          </p>
        </div>

        {/* Daily 1-play + Today coupon status strip */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-center justify-between border border-[#E5E5E5] bg-white px-4 py-3">
            <div>
              <p className="text-xs text-[#666666]">참여 안내</p>
              <p className="mt-0.5 text-sm font-semibold text-[#111111]">하루 1회 참여 가능</p>
            </div>
            <span
              className={`text-xs font-semibold whitespace-nowrap ${
                canPlayToday ? 'text-[#111111]' : 'text-[#737373]'
              }`}
            >
              {canPlayToday ? '오늘 참여 가능' : '오늘 참여 완료'}
            </span>
          </div>

          <div className="flex items-center justify-between border border-[#E5E5E5] bg-white px-4 py-3">
            <div>
              <p className="text-xs text-[#666666]">오늘의 APP 할인 쿠폰</p>
              {appCoupon ? (
                <p className="mt-0.5 text-sm font-semibold tabular-nums text-[#111111]">
                  {formatKRW(appCoupon.amount)} {appCoupon.used ? '(사용 완료)' : '보유 중'}
                </p>
              ) : (
                <p className="mt-0.5 text-sm font-medium text-[#737373]">미발급</p>
              )}
            </div>
            {appCoupon && !appCoupon.used ? (
              <span className="text-xs font-semibold whitespace-nowrap tabular-nums text-[#111111]">
                {formatCountdown(appCoupon.expiresAt, nowMs)} 후 소멸
              </span>
            ) : (
              <span className="text-xs whitespace-nowrap text-[#737373]">당일 24:00 소멸</span>
            )}
          </div>
        </div>

        {/* Game Arena */}
        <div className="mt-6 border border-[#E5E5E5] bg-white p-5 sm:p-7">
          {phase === 'TITLE' && (
            <div className="flex flex-col items-center py-8 text-center sm:py-10">
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 sm:gap-3">
                {SUMAKSAE_MOTIFS.map((motif) => {
                  const motifSrc = motifImages[motif.id];
                  return (
                    <div
                      key={motif.id}
                      className="w-16 overflow-hidden border border-[#E5E5E5] bg-[#FAFAFA] p-1 sm:w-20"
                    >
                      <div className="flex aspect-square w-full items-center justify-center overflow-hidden">
                        {motifSrc ? (
                          <ResilientImage
                            key={motifSrc}
                            src={motifSrc}
                            alt={motif.name}
                            fallbackTitle={motif.name}
                            className="h-full w-full object-contain p-1"
                          />
                        ) : (
                          <span
                            className="h-7 w-7 rounded-full border border-[#D4D4D4]"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <h3 className="font-modern-display mt-6 text-xl font-bold break-keep text-[#111111]">
                30초 안에 같은 수막새 무늬 6쌍 찾기
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-relaxed break-keep text-[#555555]">
                카드 12장을 두 장씩 뒤집어{' '}
                <span className="font-semibold whitespace-nowrap text-[#111111]">
                  제한 시간 30초
                </span>{' '}
                안에 모두 맞추면{' '}
                <span className="font-semibold whitespace-nowrap text-[#111111]">
                  APP 2,000원 할인 쿠폰
                </span>
                이 바로 발급됩니다.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                {canPlayToday ? (
                  <button
                    type="button"
                    onClick={startBoard}
                    className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 bg-[#111111] px-6 py-3 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#333333] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
                  >
                    <Ticket className="h-4 w-4" aria-hidden="true" />
                    <span>수막새 무늬 맞추기 시작하기</span>
                  </button>
                ) : (
                  <div className="inline-flex items-center gap-2 border border-[#E5E5E5] bg-[#FAFAFA] px-5 py-3 text-xs font-medium break-keep text-[#333333]">
                    <Clock className="h-4 w-4 shrink-0 text-[#111111]" aria-hidden="true" />
                    <span>
                      오늘 참여 기회를 사용했습니다 · 내일 다시 참여 가능 (
                      <span className="tabular-nums">
                        {formatCountdown(nextMidnightMs, nowMs)}
                      </span>{' '}
                      남음)
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {phase === 'PLAYING' && (
            <div>
              {/* HUD Bar */}
              <div className="mb-4 space-y-2.5 border-b border-[#EAEAEA] pb-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                    <span className="font-semibold whitespace-nowrap text-[#111111]">
                      오늘의 도전 · 1일 1회
                    </span>
                    <span className="text-[#CCCCCC]" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-semibold whitespace-nowrap tabular-nums text-[#111111]">
                      맞춘 짝 {matchedPairs} / {SUMAKSAE_MOTIFS.length}
                    </span>
                    <span className="text-[#CCCCCC]" aria-hidden="true">
                      ·
                    </span>
                    <span className="whitespace-nowrap tabular-nums text-[#666666]">
                      시도 {moves}회
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 font-semibold whitespace-nowrap tabular-nums ${
                      timeLeftSec <= 10 ? 'text-[#DC2626]' : 'text-[#111111]'
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>남은 시간 {timeLeftSec}초</span>
                  </span>
                </div>

                <svg
                  viewBox="0 0 100 2"
                  preserveAspectRatio="none"
                  className="block h-1.5 w-full overflow-hidden rounded-full"
                  aria-hidden="true"
                >
                  <rect width="100" height="2" fill="#E5E5E5" />
                  <rect
                    width={Math.max(0, Math.min(100, (timeLeftSec / GAME_TIME_LIMIT_SEC) * 100))}
                    height="2"
                    fill={timeLeftSec <= 10 ? '#DC2626' : '#111111'}
                  />
                </svg>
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
                          : `${index + 1}번 카드 뒤집기`
                      }
                      className="card-perspective group relative aspect-square w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] disabled:cursor-default"
                    >
                      <div
                        className={`card-preserve-3d relative h-full w-full transition-transform duration-300 ease-out ${
                          revealed ? 'card-rotate-y-180' : 'group-hover:-translate-y-0.5'
                        }`}
                      >
                        {/* Card Back (Plain Matte Black / 무지) */}
                        <div
                          aria-hidden="true"
                          className="card-backface-hidden absolute inset-0 border border-[#111111] bg-[#111111] shadow-xs transition-colors group-hover:bg-[#2A2A2A]"
                        />

                        {/* Card Front (Sumaksae Illustration) */}
                        <div
                          className={`card-backface-hidden card-rotate-y-180 absolute inset-0 flex flex-col overflow-hidden border bg-white transition-colors ${
                            card.isMatched
                              ? 'border-[#111111] ring-2 ring-[#111111]'
                              : 'border-[#DCDCDC]'
                          }`}
                        >
                          <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-[#FAFAFA] p-2 sm:p-2.5">
                            {motifImages[card.motif.id] ? (
                              <ResilientImage
                                key={motifImages[card.motif.id]}
                                src={motifImages[card.motif.id]}
                                alt={card.motif.name}
                                fallbackTitle={card.motif.name}
                                className="h-full w-full object-contain"
                              />
                            ) : (
                              <span
                                className="h-10 w-10 rounded-full border border-[#CCCCCC]"
                                aria-hidden="true"
                              />
                            )}
                            {card.isMatched && (
                              <span
                                aria-hidden="true"
                                className="absolute top-1.5 right-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#111111] text-white"
                              >
                                <Check className="h-3 w-3" />
                              </span>
                            )}
                          </div>
                          <div className="border-t border-[#EAEAEA] bg-white px-1.5 py-1 text-center">
                            <p className="truncate text-[10px] font-semibold text-[#111111] sm:text-[11px]">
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
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#111111] text-white">
                <Check className="h-6 w-6" aria-hidden="true" />
              </div>

              <h3 className="font-modern-display mt-4 text-2xl font-bold break-keep text-[#111111]">
                한 면 완성! APP 2,000원 할인 쿠폰 발급
              </h3>

              <p className="mt-2 max-w-lg text-sm leading-relaxed break-keep text-[#555555]">
                <span className="font-semibold tabular-nums text-[#111111]">{moves}회</span> 만에
                수막새 6쌍의 무늬를 모두 맞추셨습니다. 발급된 쿠폰은 오늘 자정(24:00)이 지나면
                자동으로 사라집니다.
              </p>

              {appCoupon && !appCoupon.used && (
                <div className="mt-6 w-full max-w-md border border-[#E5E5E5] bg-[#FAFAFA] p-5">
                  <p className="text-xs font-semibold text-[#555555]">
                    오늘만 사용 가능한 APP 전용 쿠폰
                  </p>
                  <p className="mt-1 text-xl font-bold tabular-nums text-[#111111]">
                    {formatKRW(appCoupon.amount)} 할인
                  </p>
                  <p className="mt-1 text-xs tabular-nums text-[#666666]">
                    쿠폰 코드 <span className="font-semibold text-[#111111]">{appCoupon.code}</span>{' '}
                    · 소멸까지 {formatCountdown(appCoupon.expiresAt, nowMs)}
                  </p>

                  <button
                    type="button"
                    onClick={onApplyAppCouponToCart}
                    className="mt-4 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 bg-[#111111] px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#333333]"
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
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 border border-[#D4D4D4] bg-white px-4 py-2 text-xs font-medium whitespace-nowrap text-[#111111] transition-colors hover:border-[#111111]"
                >
                  <span>안내 화면으로 돌아가기</span>
                </button>
              </div>
            </div>
          )}

          {phase === 'LOST' && (
            <div className="flex flex-col items-center py-8 text-center sm:py-10">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626]">
                <Clock className="h-6 w-6" aria-hidden="true" />
              </div>

              <h3 className="font-modern-display mt-4 text-2xl font-bold break-keep text-[#111111]">
                30초 제한 시간이 종료되었습니다
              </h3>

              <p className="mt-2 max-w-lg text-sm leading-relaxed break-keep text-[#555555]">
                총{' '}
                <span className="font-semibold tabular-nums text-[#111111]">
                  {SUMAKSAE_MOTIFS.length}쌍
                </span>{' '}
                중{' '}
                <span className="font-semibold tabular-nums text-[#111111]">
                  {matchedPairs}쌍
                </span>
                을 맞추셨습니다. 오늘 참여 기회를 모두 사용하셨으니 내일 다시 도전해 주세요.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setPhase('TITLE')}
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 border border-[#D4D4D4] bg-white px-4 py-2 text-xs font-medium whitespace-nowrap text-[#111111] transition-colors hover:border-[#111111]"
                >
                  <span>안내 화면으로 돌아가기</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

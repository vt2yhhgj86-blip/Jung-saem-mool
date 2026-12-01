import { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import {
  COLOR_PROFILES,
  ColorProfile,
  PRODUCTS,
  QUIZ_QUESTIONS,
  formatKRW,
} from '../data/edition';
import { ResilientImage } from './ResilientImage';

interface ColorQuizSectionProps {
  onApplyRecommendation: (productId: string, optionId: string, couponCode: string) => void;
  appliedCoupon: string | null;
}

export function ColorQuizSection({
  onApplyRecommendation,
  appliedCoupon,
}: ColorQuizSectionProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [votes, setVotes] = useState<ColorProfile['id'][]>([]);
  const [resultId, setResultId] = useState<ColorProfile['id'] | null>(null);

  const handleSelectChoice = (profileVote: ColorProfile['id']) => {
    const nextVotes = [...votes, profileVote];
    if (stepIndex + 1 < QUIZ_QUESTIONS.length) {
      setVotes(nextVotes);
      setStepIndex(stepIndex + 1);
    } else {
      // Determine matched profile from selections
      const counts: Record<ColorProfile['id'], number> = {
        'saeroi-pink': 0,
        'asrai-coral': 0,
        'iseul-celadon': 0,
      };
      nextVotes.forEach((v) => {
        counts[v] += 1;
      });
      const winner =
        counts['saeroi-pink'] >= 2
          ? 'saeroi-pink'
          : counts['asrai-coral'] >= 2
            ? 'asrai-coral'
            : counts['iseul-celadon'] >= 2
              ? 'iseul-celadon'
              : profileVote;
      setVotes(nextVotes);
      setResultId(winner);
    }
  };

  const handleQuickMatch = () => {
    const profileKeys: ColorProfile['id'][] = ['saeroi-pink', 'asrai-coral', 'iseul-celadon'];
    const randomKey = profileKeys[Math.floor(Math.random() * profileKeys.length)];
    setResultId(randomKey);
  };

  const handleReset = () => {
    setStepIndex(0);
    setVotes([]);
    setResultId(null);
  };

  const activeQuestion = QUIZ_QUESTIONS[stepIndex];
  const matchedProfile = resultId ? COLOR_PROFILES[resultId] : null;
  const matchedProduct = matchedProfile
    ? PRODUCTS.find((p) => p.id === matchedProfile.recommendedProductId)
    : null;

  return (
    <section
      id="color-quiz"
      className="border-t border-b border-[#E8E3D9] bg-[#F5F2EC] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-medium tracking-wide text-[#4E6B66]">
            한글날 색채 큐레이션 · 10% 특별 할인 혜택
          </p>
          <h2 className="font-serif-display mt-2 text-2xl font-semibold text-[#1A1917] sm:text-3xl text-balance">
            나에게 어울리는 우리말 색채 찾기
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#5E5A54]">
            두 가지 질문으로 나의 피부 톤과 결에 어울리는 전통 색채를 확인하고,
            장바구니에서 바로 사용할 수 있는 한글날 10% 할인 쿠폰을 받아보세요.
          </p>
        </div>

        <div className="mt-10 rounded-lg border border-[#E4DEC9] bg-[#FDFCF9] p-6 sm:p-10">
          {!matchedProfile ? (
            <div>
              <div className="flex items-center justify-between border-b border-[#EFECE4] pb-4 text-xs text-[#6B6760]">
                <span className="font-medium text-[#4E6B66]">{activeQuestion.stepLabel}</span>
                <span className="tabular-nums">
                  {stepIndex + 1} / {QUIZ_QUESTIONS.length}
                </span>
              </div>

              <h3 className="font-serif-display mt-6 text-lg font-medium text-[#1A1917] sm:text-xl">
                {activeQuestion.question}
              </h3>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {activeQuestion.choices.map((choice) => (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => handleSelectChoice(choice.profileVote)}
                    className="flex min-h-[64px] cursor-pointer flex-col items-start justify-center rounded-md border border-[#E4DEC9] bg-[#FAF8F3] px-4 py-3 text-left text-sm font-medium text-[#2D2B28] transition-all duration-150 hover:border-[#4E6B66] hover:bg-[#F1F5F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E6B66]"
                  >
                    <span>{choice.label}</span>
                  </button>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#EFECE4] pt-4">
                <span className="text-xs text-[#6B6760]">
                  선택 즉시 나만의 우리말 색채가 매칭됩니다.
                </span>
                <button
                  type="button"
                  onClick={handleQuickMatch}
                  className="cursor-pointer text-xs font-medium text-[#4E6B66] underline underline-offset-4 hover:text-[#3A534E]"
                >
                  바로 추천 색채 확인하기
                </button>
              </div>
            </div>
          ) : (
            <div className="grid items-center gap-8 md:grid-cols-12">
              <div className="md:col-span-7">
                <div className="flex items-center gap-3">
                  <span
                    className="h-5 w-5 shrink-0 rounded-full border border-black/10"
                    style={{ backgroundColor: matchedProfile.swatchHex }}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-medium text-[#4E6B66]">
                    추천 색채 매칭 완료
                  </span>
                </div>

                <h3 className="font-serif-display mt-3 text-2xl font-semibold text-[#1A1917]">
                  {matchedProfile.koreanTitle}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#4E6B66]">
                  {matchedProfile.toneSummary}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#45423E]">
                  {matchedProfile.description}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-3 rounded-md border border-[#DCE5E2] bg-[#F3F7F6] px-4 py-3">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4E6B66]" aria-hidden="true" />
                  <span className="text-xs font-medium text-[#2D3B38]">
                    한글날 10% 할인 쿠폰 발급:{' '}
                    <strong className="font-semibold tracking-wider text-[#1A1917]">
                      {matchedProfile.couponCode}
                    </strong>
                  </span>
                  {appliedCoupon === matchedProfile.couponCode && (
                    <span className="text-xs text-[#4E6B66]">· 장바구니 적용됨</span>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {matchedProduct && (
                    <button
                      type="button"
                      onClick={() =>
                        onApplyRecommendation(
                          matchedProduct.id,
                          matchedProfile.recommendedOptionId,
                          matchedProfile.couponCode
                        )
                      }
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md bg-[#4E6B66] px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-[#3F5854] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E6B66]"
                    >
                      <span>쿠폰 적용하고 추천 상품 담기</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md border border-[#DDD6C9] bg-[#FDFCF9] px-4 py-2.5 text-xs font-medium text-[#524F4A] whitespace-nowrap transition-colors hover:bg-[#F5F2EC]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>다시 테스트</span>
                  </button>
                </div>
              </div>

              {matchedProduct && (
                <div className="md:col-span-5">
                  <div className="overflow-hidden rounded-md border border-[#E8E3D9] bg-[#FAF8F3] p-4">
                    <div className="aspect-[4/3] overflow-hidden rounded bg-[#EFECE4]">
                      <ResilientImage
                        src={matchedProduct.image}
                        alt={matchedProduct.imageAlt}
                        fallbackTitle={matchedProduct.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="mt-3 text-xs text-[#4E6B66]">{matchedProduct.metadataLine}</p>
                    <p className="mt-1 text-sm font-semibold text-[#1A1917]">
                      {matchedProduct.name}
                    </p>
                    <p className="mt-1 text-sm font-medium tabular-nums text-[#45423E]">
                      {formatKRW(matchedProduct.price)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

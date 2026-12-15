import { CRAFT_MEDIA, PRODUCTS, Product } from '../data/edition';
import { ResilientImage } from './ResilientImage';

interface EditorialStoryBandsProps {
  onOpenModal: (product: Product) => void;
}

export function EditorialStoryBands({ onOpenModal }: EditorialStoryBandsProps) {
  const cushionProduct = PRODUCTS[0];
  const ampouleProduct = PRODUCTS[2];

  return (
    <div id="craft" className="border-t border-[#EAEAEA] bg-white">
      {/* 1. 수막새 쿠션 설명 (텍스트 좌 · 이미지 우) */}
      <section className="border-b border-[#EAEAEA] bg-[#D8DCE0]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center md:grid-cols-2">
          <div className="order-2 flex flex-col items-start justify-center px-6 py-12 sm:px-10 md:order-1 md:py-16 lg:px-14">
            <h2 className="font-modern-display text-2xl font-bold tracking-[0.04em] text-[#111111] sm:text-3xl">
              SUMAKSAE CUSHION
            </h2>
            <p className="mt-4 max-w-md text-sm leading-[1.8] text-[#2F3236]">
              천 년을 이어온 신라 연화문 수막새의 양각을 정교하게 담아낸 한정 쿠션입니다.
              피부에 촘촘히 밀착되는 더 커버 포뮬러와 맑은 윤광을 전하는 스킨 누더 포뮬러로
              시간이 지나도 흐트러짐 없는 피부 결을 완성합니다.
            </p>
            {cushionProduct && (
              <button
                type="button"
                onClick={() => onOpenModal(cushionProduct)}
                className="mt-6 cursor-pointer border-b border-[#111111] pb-1 text-[13px] font-medium text-[#111111] transition-opacity hover:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111111]"
              >
                수막새 쿠션 자세히 보기
              </button>
            )}
          </div>

          <div className="order-1 aspect-square w-full overflow-hidden bg-[#D8DCE0] md:order-2 md:aspect-auto md:h-[420px] lg:h-[460px]">
            <ResilientImage
              src={cushionProduct?.image || ''}
              alt="정샘물 수막새 쿠션 에디션"
              fallbackTitle="SUMAKSAE CUSHION"
              className="h-full w-full object-contain"
            />
          </div>
        </div>
      </section>

      {/* 2. 앰플 설명 (이미지 좌 · 텍스트 우) */}
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F7]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center md:grid-cols-2">
          <div className="aspect-square w-full overflow-hidden bg-[#F7F7F7] md:aspect-auto md:h-[420px] lg:h-[460px]">
            <ResilientImage
              src={ampouleProduct?.image || ''}
              alt="정샘물 달항아리 앰플 세럼"
              fallbackTitle="MOON-JAR AMPOULE"
              className="h-full w-full object-contain"
            />
          </div>

          <div className="flex flex-col items-start justify-center px-6 py-12 sm:px-10 md:py-16 lg:px-14">
            <h2 className="font-modern-display text-2xl font-bold tracking-[0.04em] text-[#111111] sm:text-3xl">
              MOON-JAR AMPOULE
            </h2>
            <p className="mt-4 max-w-md text-sm leading-[1.8] text-[#444444]">
              고려 청자의 비색과 조선 백자 달항아리의 유려한 곡선을 담은 스페셜 앰플입니다.
              고농축 보습과 맑은 광채 에센스가 피부 바탕을 촘촘히 채워 메이크업이 가장
              아름답게 밀착되는 상태로 정돈해 줍니다.
            </p>
            {ampouleProduct && (
              <button
                type="button"
                onClick={() => onOpenModal(ampouleProduct)}
                className="mt-6 cursor-pointer border-b border-[#111111] pb-1 text-[13px] font-medium text-[#111111] transition-opacity hover:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111111]"
              >
                달항아리 앰플 자세히 보기
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 3. 패키지 설명 (텍스트 좌 · 이미지 우) */}
      <section className="bg-[#EDEDED]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center md:grid-cols-2">
          <div className="order-2 flex flex-col items-start justify-center px-6 py-12 sm:px-10 md:order-1 md:py-16 lg:px-14">
            <h2 className="font-modern-display text-2xl font-bold tracking-[0.04em] text-[#111111] sm:text-3xl">
              GIFT PACKAGE
            </h2>
            <p className="mt-4 max-w-md text-sm leading-[1.8] text-[#3B3B3B]">
              정샘물의 백호 일러스트와 입체적인 물결 양각이 어우러진 한글날 한정 기프트
              패키지입니다. 전용 지함 박스와 쇼핑백 구성으로 여는 순간부터 한국적 미감과
              선물의 품격이 고스란히 전해집니다.
            </p>
            <a
              href="#collection"
              className="mt-6 inline-block border-b border-[#111111] pb-1 text-[13px] font-medium text-[#111111] transition-opacity hover:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111111]"
            >
              한정 에디션 전체 보기
            </a>
          </div>

          <div className="order-1 aspect-[4/3] w-full overflow-hidden bg-[#EAEAEF] md:order-2 md:aspect-auto md:h-[420px] lg:h-[460px]">
            <ResilientImage
              src={CRAFT_MEDIA.image}
              alt={CRAFT_MEDIA.alt}
              fallbackTitle="GIFT PACKAGE"
              className="h-full w-full object-cover object-[50%_44%]"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

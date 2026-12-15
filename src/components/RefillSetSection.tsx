import { Product, formatKRW } from '../data/edition';
import { ResilientImage } from './ResilientImage';

interface RefillSetSectionProps {
  products: Product[];
  onOpenModal: (product: Product) => void;
  onAddToCart: (product: Product, optionId: string) => void;
  onBuyNow: (product: Product, optionId: string) => void;
}

export function RefillSetSection({
  products,
  onOpenModal,
  onAddToCart,
  onBuyNow,
}: RefillSetSectionProps) {
  return (
    <section
      id="refill-set"
      aria-label="리필 기획세트"
      className="border-t border-[#EAEAEA] bg-[#FAFAFA] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="font-modern-display text-2xl font-bold tracking-[0.06em] text-[#111111] sm:text-[28px]">
            REFILL GIFT SET
          </h2>
          <p className="mt-2 text-sm text-[#555555]">
            달항아리 세럼 리필 기획세트 · 본품 50ml + 리필 + 에센셜 물 토너 2종
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:gap-10">
          {products.map((product) => {
            const defaultOptionId = product.options[0]?.id || '';
            const isDarkSurface = product.id === 'baekja-serum-refill-set';

            return (
              <article
                key={product.id}
                className="group flex flex-col justify-between border border-[#EAEAEA] bg-white p-5 sm:p-6"
              >
                <div>
                  <div
                    className={`relative aspect-square w-full overflow-hidden ${
                      isDarkSurface ? 'bg-[#1C1D1F]' : 'bg-[#F5F3EE]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenModal(product)}
                      aria-label={`${product.name} 상세 보기`}
                      className="block h-full w-full cursor-pointer overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
                    >
                      <ResilientImage
                        src={product.image}
                        alt={product.imageAlt}
                        fallbackTitle={product.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </button>
                  </div>

                  <h3 className="mt-5 text-[16px] font-semibold leading-snug text-[#111111]">
                    <button
                      type="button"
                      onClick={() => onOpenModal(product)}
                      className="cursor-pointer text-left hover:underline hover:underline-offset-4"
                    >
                      {product.name}
                    </button>
                  </h3>

                  <p className="mt-1.5 text-xs leading-relaxed text-[#666666]">
                    {product.craftNote}
                  </p>

                  <p className="mt-2 text-base font-semibold tabular-nums text-[#111111]">
                    {formatKRW(product.price)}
                  </p>
                </div>

                <div className="mt-5 flex gap-2 border-t border-[#EAEAEA] pt-4">
                  <button
                    type="button"
                    onClick={() => onAddToCart(product, defaultOptionId)}
                    className="flex-1 min-h-[42px] cursor-pointer border border-[#CCCCCC] bg-white px-4 py-2 text-xs font-medium text-[#111111] whitespace-nowrap transition-colors hover:border-[#111111]"
                  >
                    장바구니
                  </button>
                  <button
                    type="button"
                    onClick={() => onBuyNow(product, defaultOptionId)}
                    className="flex-1 min-h-[42px] cursor-pointer bg-[#111111] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#333333]"
                  >
                    바로구매
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

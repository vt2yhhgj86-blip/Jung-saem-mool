import { AnimatePresence, motion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { Product, formatKRW } from '../data/edition';
import { ResilientImage } from './ResilientImage';

interface BestSellerSectionProps {
  products: Product[];
  selectedOptions: Record<string, string>;
  cushionOpenMap: Record<string, boolean>;
  cushionSlideStepMap: Record<string, number>;
  onChangeOption: (productId: string, optionId: string) => void;
  onChangeCushionOpen: (productId: string, isOpen: boolean) => void;
  onOpenModal: (product: Product) => void;
  onAddToCart: (product: Product, optionId: string) => void;
  onBuyNow: (product: Product, optionId: string) => void;
}

const CUSHION_SHADE_SWITCH_IDS = new Set([
  'cover-cushion-sumaksae',
  'nudy-cushion-sumaksae',
]);

export function BestSellerSection({
  products,
  selectedOptions,
  cushionOpenMap,
  cushionSlideStepMap,
  onChangeOption,
  onChangeCushionOpen,
  onOpenModal,
  onAddToCart,
  onBuyNow,
}: BestSellerSectionProps) {
  return (
    <section id="collection" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="font-modern-display text-2xl font-bold tracking-[0.06em] text-[#111111] sm:text-[28px]">
            NEW EDITION
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => {
            const activeOptionId =
              selectedOptions[product.id] || product.options[0]?.id || '';
            const activeOption =
              product.options.find((opt) => opt.id === activeOptionId) || product.options[0];
            const supportsOpenCushion = CUSHION_SHADE_SWITCH_IDS.has(product.id);
            const isCushionOpen = supportsOpenCushion && Boolean(cushionOpenMap[product.id]);

            const displayImage = supportsOpenCushion
              ? isCushionOpen && activeOption?.image
                ? activeOption.image
                : product.image
              : activeOption?.image || product.image;

            const displayAlt = supportsOpenCushion
              ? isCushionOpen && activeOption?.imageAlt
                ? activeOption.imageAlt
                : product.imageAlt
              : activeOption?.imageAlt || product.imageAlt;

            const isCeladonBottleZoom = product.id === 'celadon-serum-sumaksae';
            const slideStep = cushionSlideStepMap[product.id] || 0;
            const slideKey = supportsOpenCushion
              ? `${product.id}-${isCushionOpen ? activeOptionId : 'closed'}-${slideStep}`
              : `${product.id}-${activeOptionId}`;

            return (
              <article key={product.id} className="group flex flex-col justify-between">
                <div>
                  {/* Clean Square Product Frame Without Overlapping Text/Numbers */}
                  <div
                    className={`relative aspect-square w-full overflow-hidden ${
                      product.id === 'nudy-cushion-sumaksae'
                        ? 'bg-[#151515]'
                        : product.id === 'cover-cushion-sumaksae'
                          ? 'bg-[#CFD5DA]'
                          : 'bg-[#F5F5F5]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenModal(product)}
                      aria-label={`${product.name} 상세 보기`}
                      className="relative block h-full w-full cursor-pointer overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
                    >
                      {supportsOpenCushion ? (
                        <AnimatePresence initial={false}>
                          <motion.div
                            key={slideKey}
                            initial={{ x: '100%' }}
                            animate={{ x: '0%' }}
                            exit={{ x: '-100%' }}
                            transition={{
                              duration: 0.45,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="absolute inset-0 h-full w-full will-change-transform"
                          >
                            <ResilientImage
                              src={displayImage}
                              alt={displayAlt}
                              fallbackTitle={product.name}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          </motion.div>
                        </AnimatePresence>
                      ) : (
                        <div
                          className={`h-full w-full ${
                            isCeladonBottleZoom ? 'scale-[1.12]' : ''
                          }`}
                        >
                          <ResilientImage
                            src={displayImage}
                            alt={displayAlt}
                            fallbackTitle={product.name}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </div>
                      )}
                    </button>

                    {isCushionOpen && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onChangeCushionOpen(product.id, false);
                        }}
                        aria-label={`${product.name} 닫힌 외관 보기`}
                        className="absolute right-2.5 bottom-2.5 z-10 inline-flex cursor-pointer items-center gap-1 border border-[#D4D4D4] bg-white/95 px-2 py-1 text-[11px] font-medium text-[#111111] shadow-xs transition-colors hover:border-[#111111]"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        <span>외관</span>
                      </button>
                    )}
                  </div>

                  <h3 className="mt-4 text-[15px] font-semibold leading-snug text-[#111111]">
                    <button
                      type="button"
                      onClick={() => onOpenModal(product)}
                      className="cursor-pointer text-left hover:underline hover:underline-offset-4"
                    >
                      {product.name}
                    </button>
                  </h3>

                  <p className="mt-1 text-sm font-medium tabular-nums text-[#555555]">
                    {formatKRW(product.price)}
                  </p>

                  <div className="mt-3 flex min-h-[30px] flex-wrap items-center gap-1.5">
                    {product.options.length > 1 ? (
                      <>
                        {product.options.map((option) => {
                          const isSelected = supportsOpenCushion
                            ? isCushionOpen && option.id === activeOptionId
                            : option.id === activeOptionId;

                          return (
                            <button
                              key={option.id}
                              type="button"
                              title={option.label}
                              aria-label={option.label}
                              aria-pressed={isSelected}
                              onClick={() => {
                                onChangeOption(product.id, option.id);
                                if (supportsOpenCushion) {
                                  onChangeCushionOpen(product.id, true);
                                }
                              }}
                              className={`inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border transition-transform hover:scale-105 ${
                                isSelected
                                  ? 'border-[#111111] ring-1 ring-[#111111] ring-offset-1 ring-offset-white'
                                  : 'border-[#D4D4D4]'
                              }`}
                            >
                              <span
                                className="h-4 w-4 rounded-full border border-black/10"
                                style={{ backgroundColor: option.swatchHex || '#EAD0BD' }}
                              />
                            </button>
                          );
                        })}
                        <span className="ml-1 truncate text-xs text-[#666666]">
                          {supportsOpenCushion && !isCushionOpen ? '색상 선택' : activeOption.label}
                        </span>
                      </>
                    ) : (
                      <span className="text-xs text-[#666666]">{activeOption.label}</span>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex gap-2 border-t border-[#EAEAEA] pt-4">
                  <button
                    type="button"
                    onClick={() => onAddToCart(product, activeOptionId)}
                    className="flex-1 min-h-[40px] cursor-pointer border border-[#CCCCCC] bg-white px-3 py-2 text-xs font-medium text-[#111111] whitespace-nowrap transition-colors hover:border-[#111111]"
                  >
                    장바구니
                  </button>
                  <button
                    type="button"
                    onClick={() => onBuyNow(product, activeOptionId)}
                    className="flex-1 min-h-[40px] cursor-pointer bg-[#111111] px-3 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#333333]"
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

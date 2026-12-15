import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Minus, Plus, RotateCcw, X } from 'lucide-react';
import { Product, formatKRW } from '../data/edition';
import { ResilientImage } from './ResilientImage';

interface ProductDetailModalProps {
  product: Product | null;
  initialOptionId?: string;
  cushionOpenMap: Record<string, boolean>;
  onChangeCushionOpen: (productId: string, isOpen: boolean) => void;
  onClose: () => void;
  onAddToCart: (product: Product, optionId: string, quantity: number) => void;
  onBuyNow: (product: Product, optionId: string, quantity: number) => void;
}

const CUSHION_SHADE_SWITCH_IDS = new Set([
  'cover-cushion-sumaksae',
  'nudy-cushion-sumaksae',
]);

export function ProductDetailModal({
  product,
  initialOptionId,
  cushionOpenMap,
  onChangeCushionOpen,
  onClose,
  onAddToCart,
  onBuyNow,
}: ProductDetailModalProps) {
  const [selectedOptionId, setSelectedOptionId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [modalSlideStep, setModalSlideStep] = useState<number>(0);

  useEffect(() => {
    if (product) {
      setSelectedOptionId(initialOptionId || product.options[0]?.id || '');
      setQuantity(1);
      setModalSlideStep(0);
    }
  }, [product, initialOptionId]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const activeOptionId = selectedOptionId || product.options[0].id;
  const activeOption =
    product.options.find((opt) => opt.id === activeOptionId) || product.options[0];
  const supportsOpenCushion = CUSHION_SHADE_SWITCH_IDS.has(product.id);
  const showingCushionOpen =
    supportsOpenCushion && Boolean(cushionOpenMap[product.id]) && Boolean(activeOption?.image);

  const modalImage = supportsOpenCushion
    ? showingCushionOpen && activeOption.image
      ? activeOption.image
      : product.image
    : activeOption?.image || product.image;
  const modalAlt = supportsOpenCushion
    ? showingCushionOpen && activeOption.imageAlt
      ? activeOption.imageAlt
      : product.imageAlt
    : activeOption?.imageAlt || product.imageAlt;

  const slideKey = supportsOpenCushion
    ? `${product.id}-${showingCushionOpen ? activeOptionId : 'closed'}-${modalSlideStep}`
    : `${product.id}-${activeOptionId}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      onClick={onClose}
    >
      <div
        className="relative grid max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-[#E5E5E5] bg-white text-[#111111] shadow-xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="상품 상세 닫기"
          className="absolute top-3 right-3 z-20 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#111111] transition-colors hover:bg-[#F2F2F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center justify-center bg-[#FAFAFA] p-6 sm:p-8">
          <div
            className={`relative aspect-square w-full overflow-hidden border border-[#EAEAEA] ${
              product.id === 'nudy-cushion-sumaksae'
                ? 'bg-[#151515]'
                : product.id === 'cover-cushion-sumaksae'
                  ? 'bg-[#CFD5DA]'
                  : 'bg-[#F5F5F5]'
            }`}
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
                    src={modalImage}
                    alt={modalAlt}
                    fallbackTitle={product.name}
                    className="h-full w-full object-cover"
                  />
                </motion.div>
              </AnimatePresence>
            ) : (
              <ResilientImage
                src={modalImage}
                alt={modalAlt}
                fallbackTitle={product.name}
                className="h-full w-full object-cover"
              />
            )}
            {showingCushionOpen && (
              <button
                type="button"
                onClick={() => {
                  setModalSlideStep((s) => s + 1);
                  onChangeCushionOpen(product.id, false);
                }}
                className="absolute right-3 bottom-3 z-10 inline-flex min-h-[32px] cursor-pointer items-center gap-1 border border-[#D4D4D4] bg-white/95 px-2.5 py-1 text-[11px] font-medium text-[#111111] shadow-xs transition-colors hover:border-[#111111]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>외관 사진</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <p className="text-xs font-semibold text-[#555555]">
              {product.metadataLine} · {product.availability}
            </p>

            <h2
              id="pdp-modal-title"
              className="font-modern-display mt-2 text-xl font-bold leading-snug text-[#111111]"
            >
              {product.name}
            </h2>
            <p className="mt-1 text-xs text-[#666666]">{product.englishSubtitle}</p>

            <div className="mt-4 flex flex-wrap items-baseline gap-2.5 border-b border-[#EAEAEA] pb-4">
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-[#888888] line-through tabular-nums">
                  {formatKRW(product.originalPrice)}
                </span>
              )}
              <span className="text-xl font-semibold tabular-nums text-[#111111]">
                {formatKRW(product.price)}
              </span>
              <span className="text-xs text-[#666666] tabular-nums">용량 {product.volume}</span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#444444]">{product.description}</p>
            <p className="mt-2 text-xs font-medium text-[#111111]">{product.craftNote}</p>

            <div className="mt-6">
              <span className="block text-xs font-medium text-[#555555]">
                {supportsOpenCushion ? '옵션 · 호수 선택' : '구성 선택'}
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.options.map((option) => {
                  const isSelected = supportsOpenCushion
                    ? showingCushionOpen && option.id === activeOptionId
                    : option.id === activeOptionId;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        setSelectedOptionId(option.id);
                        if (supportsOpenCushion) {
                          setModalSlideStep((s) => s + 1);
                          onChangeCushionOpen(product.id, true);
                        }
                      }}
                      className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                        isSelected
                          ? 'border-[#111111] bg-[#111111] text-white'
                          : 'border-[#D4D4D4] bg-white text-[#111111] hover:border-[#111111]'
                      }`}
                    >
                      {option.swatchHex && (
                        <span
                          className="h-3 w-3 rounded-full border border-black/15"
                          style={{ backgroundColor: option.swatchHex }}
                          aria-hidden="true"
                        />
                      )}
                      <span>{option.label}</span>
                      {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <span className="text-xs font-medium text-[#555555]">수량</span>
              <div className="inline-flex items-center border border-[#D4D4D4] bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="수량 감소"
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-[#111111] transition-colors hover:bg-[#F5F5F5]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-medium tabular-nums text-[#111111]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="수량 증가"
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-[#111111] transition-colors hover:bg-[#F5F5F5]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 flex gap-3 border-t border-[#EAEAEA] pt-4">
            <button
              type="button"
              onClick={() => {
                onAddToCart(product, activeOptionId, quantity);
                onClose();
              }}
              className="flex-1 min-h-[44px] cursor-pointer border border-[#CCCCCC] bg-white px-4 py-2.5 text-sm font-medium text-[#111111] whitespace-nowrap transition-colors hover:border-[#111111]"
            >
              장바구니 담기
            </button>
            <button
              type="button"
              onClick={() => {
                onBuyNow(product, activeOptionId, quantity);
                onClose();
              }}
              className="flex-1 min-h-[44px] cursor-pointer bg-[#111111] px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#333333]"
            >
              바로구매
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

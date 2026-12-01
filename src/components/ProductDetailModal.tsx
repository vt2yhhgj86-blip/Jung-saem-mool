import { useEffect, useState } from 'react';
import { Check, Minus, Plus, RotateCcw, X } from 'lucide-react';
import { Product, formatKRW } from '../data/edition';
import { CushionVisual } from './CushionVisual';
import { ResilientImage } from './ResilientImage';

interface ProductDetailModalProps {
  product: Product | null;
  initialOptionId?: string;
  lipShowShade: boolean;
  onChangeLipShowShade: (showShade: boolean) => void;
  onClose: () => void;
  onAddToCart: (product: Product, optionId: string, quantity: number) => void;
  onBuyNow: (product: Product, optionId: string, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  initialOptionId,
  lipShowShade,
  onChangeLipShowShade,
  onClose,
  onAddToCart,
  onBuyNow,
}: ProductDetailModalProps) {
  const [selectedOptionId, setSelectedOptionId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    if (product) {
      setSelectedOptionId(initialOptionId || product.options[0]?.id || '');
      setQuantity(1);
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
  const isCushion = product.id === 'nudy-cushion-sumaksae';
  const isLipstick = product.id === 'lip-glow-goun';
  const showingLipOpenPhoto = isLipstick && lipShowShade && Boolean(activeOption?.image);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1917]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      onClick={onClose}
    >
      <div
        className="relative grid max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-[#E8E3D9] bg-[#FDFCF9] shadow-xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="상품 상세 닫기"
          className="absolute top-3 right-3 z-20 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#FDFCF9]/90 text-[#1E1D1B] transition-colors hover:bg-[#EFECE4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E6B66]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center justify-center bg-[#F5F2EC] p-6 sm:p-8">
          <div className="relative aspect-square w-full overflow-hidden rounded-md bg-[#EFECE4]">
            {isCushion ? (
              <CushionVisual
                mode="open"
                src={product.image}
                alt={product.imageAlt}
                shadeId={activeOptionId}
              />
            ) : (
              <>
                <ResilientImage
                  src={showingLipOpenPhoto && activeOption.image ? activeOption.image : product.image}
                  alt={
                    showingLipOpenPhoto && activeOption.imageAlt
                      ? activeOption.imageAlt
                      : product.imageAlt
                  }
                  fallbackTitle={product.name}
                  className="h-full w-full object-cover"
                />
                {showingLipOpenPhoto && (
                  <button
                    type="button"
                    onClick={() => onChangeLipShowShade(false)}
                    className="absolute right-3 bottom-3 inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded bg-[#FDFCF9]/95 px-2.5 py-1 text-[11px] font-medium text-[#1A1917] shadow-xs transition-colors hover:bg-white"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>외관 사진</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <p className="text-xs font-medium text-[#4E6B66]">
              {product.metadataLine} · {product.availability}
            </p>

            <h2
              id="pdp-modal-title"
              className="font-serif-display mt-2 text-xl font-semibold leading-snug text-[#1A1917]"
            >
              {product.name}
            </h2>
            <p className="mt-1 text-xs text-[#6B6760]">{product.englishSubtitle}</p>

            <div className="mt-4 flex items-baseline gap-3 border-b border-[#E8E3D9] pb-4">
              <span className="text-xl font-semibold tabular-nums text-[#1A1917]">
                {formatKRW(product.price)}
              </span>
              <span className="text-xs text-[#6B6760] tabular-nums">용량 {product.volume}</span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#45423E]">{product.description}</p>
            <p className="mt-2 text-xs font-medium text-[#4E6B66]">{product.craftNote}</p>

            <div className="mt-6">
              <span className="block text-xs font-medium text-[#524F4A]">옵션 · 호수 선택</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.options.map((option) => {
                  const isSelected = option.id === activeOptionId;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        setSelectedOptionId(option.id);
                        if (isLipstick) {
                          onChangeLipShowShade(true);
                        }
                      }}
                      className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                        isSelected
                          ? 'border-[#1E1D1B] bg-[#1E1D1B] text-[#FDFCF9]'
                          : 'border-[#DDD6C9] bg-[#FAF8F3] text-[#2D2B28] hover:border-[#9E978B]'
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
              <span className="text-xs font-medium text-[#524F4A]">수량</span>
              <div className="inline-flex items-center rounded-md border border-[#DDD6C9] bg-[#FAF8F3]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="수량 감소"
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-[#1E1D1B] transition-colors hover:bg-[#EFECE4]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-medium tabular-nums text-[#1A1917]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="수량 증가"
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-[#1E1D1B] transition-colors hover:bg-[#EFECE4]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 flex gap-3 border-t border-[#E8E3D9] pt-4">
            <button
              type="button"
              onClick={() => {
                onAddToCart(product, activeOptionId, quantity);
                onClose();
              }}
              className="flex-1 min-h-[44px] cursor-pointer rounded-md border border-[#D4CCC0] bg-[#EFECE4] px-4 py-2.5 text-sm font-medium text-[#1E1D1B] whitespace-nowrap transition-colors hover:bg-[#E5E0D5]"
            >
              장바구니 담기
            </button>
            <button
              type="button"
              onClick={() => {
                onBuyNow(product, activeOptionId, quantity);
                onClose();
              }}
              className="flex-1 min-h-[44px] cursor-pointer rounded-md bg-[#1E1D1B] px-4 py-2.5 text-sm font-medium text-[#FDFCF9] whitespace-nowrap transition-colors hover:bg-[#35332F]"
            >
              바로구매
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

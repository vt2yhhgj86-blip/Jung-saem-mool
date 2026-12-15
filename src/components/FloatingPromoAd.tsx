import { X } from 'lucide-react';
import { PROMO_DUO_PRODUCT, Product, formatKRW } from '../data/edition';
import { ResilientImage } from './ResilientImage';

interface FloatingPromoAdProps {
  visible: boolean;
  onClose: () => void;
  onSelectPromo: (product: Product) => void;
}

export function FloatingPromoAd({
  visible,
  onClose,
  onSelectPromo,
}: FloatingPromoAdProps) {
  if (!visible) return null;

  return (
    <aside
      aria-label="달항아리 세럼 듀오세트 기획전 광고"
      className="fixed bottom-4 left-4 z-40 w-[184px] border border-black/15 bg-[#F5F5F5] shadow-[0_14px_38px_rgba(0,0,0,0.2)] sm:bottom-6 sm:left-6 sm:w-[236px]"
    >
      <div className="relative">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          aria-label="광고 닫기"
          className="absolute top-2 right-2 z-10 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#111111]/85 text-white transition-colors hover:bg-[#111111] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onSelectPromo(PROMO_DUO_PRODUCT)}
          aria-label="달항아리 세럼 50ml + 듀오세트 기획세트 자세히 보기"
          className="group block w-full cursor-pointer overflow-hidden bg-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
        >
          <div className="aspect-square w-full overflow-hidden">
            <ResilientImage
              src={PROMO_DUO_PRODUCT.image}
              alt={PROMO_DUO_PRODUCT.imageAlt}
              fallbackTitle={PROMO_DUO_PRODUCT.name}
              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </div>
          <div className="flex items-baseline justify-center gap-2 border-t border-black/10 bg-[#F5F5F5] px-2.5 py-2 text-center">
            {PROMO_DUO_PRODUCT.originalPrice && (
              <span className="text-[11px] text-[#777777] line-through tabular-nums">
                {formatKRW(PROMO_DUO_PRODUCT.originalPrice)}
              </span>
            )}
            <span className="text-xs font-bold text-[#111111] tabular-nums sm:text-[13px]">
              {formatKRW(PROMO_DUO_PRODUCT.price)}
            </span>
          </div>
        </button>
      </div>
    </aside>
  );
}

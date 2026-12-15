import { useEffect, useRef, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { BestSellerSection } from './components/BestSellerSection';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { EditorialStoryBands } from './components/EditorialStoryBands';
import { FloatingPromoAd } from './components/FloatingPromoAd';
import { Header } from './components/Header';
import { HeroCarousel } from './components/HeroCarousel';
import { ProductDetailModal } from './components/ProductDetailModal';
import { RefillSetSection } from './components/RefillSetSection';
import { ResilientImage } from './components/ResilientImage';
import { SumaksaeGameSection } from './components/SumaksaeGameSection';
import {
  AWARD_PLACARD,
  HERO_GALLERY,
  OFFICIAL_COMPANY,
  OFFICIAL_STORE_URL,
  PRODUCTS,
  PROMO_DUO_PRODUCT,
  REFILL_SET_PRODUCTS,
  Product,
} from './data/edition';
import {
  AppDiscountCoupon,
  loadValidAppCoupon,
  markAppCouponUsed,
} from './utils/sumaksaeReward';

export default function App() {
  const [cushionOpenMap, setCushionOpenMap] = useState<Record<string, boolean>>({});
  const [cushionSlideStepMap, setCushionSlideStepMap] = useState<Record<string, number>>({});
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    PRODUCTS.forEach((p) => {
      initial[p.id] = p.options[0]?.id || '';
    });
    REFILL_SET_PRODUCTS.forEach((p) => {
      initial[p.id] = p.options[0]?.id || '';
    });
    initial[PROMO_DUO_PRODUCT.id] = PROMO_DUO_PRODUCT.options[0]?.id || '';
    return initial;
  });

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [appCoupon, setAppCoupon] = useState<AppDiscountCoupon | null>(() => loadValidAppCoupon());
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(() => {
    const valid = loadValidAppCoupon();
    return valid && !valid.used ? valid.code : null;
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [cartInitialView, setCartInitialView] = useState<'cart' | 'checkout'>('cart');
  const [activeModalProduct, setActiveModalProduct] = useState<Product | null>(null);
  const [promoAdVisible, setPromoAdVisible] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const syncCouponExpiration = () => {
      const valid = loadValidAppCoupon();
      setAppCoupon(valid);
      if (!valid || valid.used) {
        setAppliedCoupon((prev) => (prev === 'APP2000' ? null : prev));
      }
    };

    const timer = window.setInterval(syncCouponExpiration, 10000);
    window.addEventListener('focus', syncCouponExpiration);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', syncCouponExpiration);
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  };

  const upsertCartItem = (product: Product, optionId: string, quantity = 1) => {
    const option = product.options.find((o) => o.id === optionId) || product.options[0];

    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.productId === product.id && item.optionId === option.id
      );
      if (existingIndex >= 0) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: Math.min(10, next[existingIndex].quantity + quantity),
        };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          optionId: option.id,
          optionLabel: option.label,
          name: product.name,
          price: product.price,
          image: option.image || product.image,
          quantity,
        },
      ];
    });
  };

  const handleAddToCart = (product: Product, optionId: string, quantity = 1) => {
    upsertCartItem(product, optionId, quantity);
    showToast(`'${product.name}'이(가) 장바구니에 담겼습니다.`);
  };

  const handleBuyNow = (product: Product, optionId: string, quantity = 1) => {
    upsertCartItem(product, optionId, quantity);
    setCartInitialView('checkout');
    setCartOpen(true);
  };

  const handleUpdateQuantity = (productId: string, optionId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.optionId === optionId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, optionId: string) => {
    setCartItems((prev) =>
      prev.filter((item) => !(item.productId === productId && item.optionId === optionId))
    );
  };

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      <Header
        cartCount={totalCartCount}
        onOpenCart={() => {
          setCartInitialView('cart');
          setCartOpen(true);
        }}
      />

      <main>
        {/* Full-Bleed Continuous Slow-Moving Photo Ribbon */}
        <HeroCarousel slides={HERO_GALLERY} />

        {/* HERA-style Ranked Best Seller Grid */}
        <BestSellerSection
          products={PRODUCTS}
          selectedOptions={selectedOptions}
          cushionOpenMap={cushionOpenMap}
          cushionSlideStepMap={cushionSlideStepMap}
          onChangeOption={(productId, optionId) =>
            setSelectedOptions((prev) => ({ ...prev, [productId]: optionId }))
          }
          onChangeCushionOpen={(productId, isOpen) => {
            setCushionSlideStepMap((prev) => ({
              ...prev,
              [productId]: (prev[productId] || 0) + 1,
            }));
            setCushionOpenMap((prev) => ({ ...prev, [productId]: isOpen }));
          }}
          onOpenModal={setActiveModalProduct}
          onAddToCart={(product, optionId) => handleAddToCart(product, optionId, 1)}
          onBuyNow={(product, optionId) => handleBuyNow(product, optionId, 1)}
        />

        {/* Dedicated Refill Gift Set Section */}
        <RefillSetSection
          products={REFILL_SET_PRODUCTS}
          onOpenModal={setActiveModalProduct}
          onAddToCart={(product, optionId) => handleAddToCart(product, optionId, 1)}
          onBuyNow={(product, optionId) => handleBuyNow(product, optionId, 1)}
        />

        {/* HERA-style Alternating Editorial Product Story Bands */}
        <EditorialStoryBands onOpenModal={setActiveModalProduct} />

        {/* 2025 Forbes Brand Award Placard */}
        <section
          aria-label="브랜드 수상 안내"
          className="border-t border-[#EAEAEA] bg-white py-12 sm:py-14"
        >
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="aspect-[2360/822] w-full overflow-hidden border border-[#E5E5E5] bg-[#152437]">
              <ResilientImage
                src={AWARD_PLACARD.image}
                alt={AWARD_PLACARD.alt}
                fallbackTitle="JUNG SAEM MOOL · 2025년 고객신뢰도 1위 프리미엄 브랜드 대상"
                className="block h-auto w-full -translate-y-[25.73%]"
              />
            </div>
          </div>
        </section>

        {/* Sumaksae Matching Mini-Game */}
        <SumaksaeGameSection
          appCoupon={appCoupon}
          onIssueAppCoupon={(coupon) => {
            setAppCoupon(coupon);
            setAppliedCoupon(coupon.code);
            showToast('한 면 완성! 오늘 자정까지 사용 가능한 APP 2,000원 쿠폰이 발급되었습니다.');
          }}
          onApplyAppCouponToCart={() => {
            if (!appCoupon || appCoupon.used) return;
            setAppliedCoupon(appCoupon.code);
            if (cartItems.length > 0) {
              setCartInitialView('cart');
              setCartOpen(true);
            } else {
              document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
              showToast('APP 2,000원 할인이 적용되었습니다. 원하는 제품을 담아 주세요.');
            }
          }}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-[#1F1F1F] bg-[#0B0B0B] py-12 text-center text-xs leading-relaxed text-[#A3A3A3]">
        <div className="mx-auto flex max-w-6xl flex-col items-center px-4 sm:px-6 lg:px-8">
          <p className="font-gungsuh text-2xl font-semibold tracking-[0.26em] text-white">
            정샘물
          </p>
          <p className="mt-3">
            {OFFICIAL_COMPANY.name} · 대표이사 : {OFFICIAL_COMPANY.ceo} · 사업자등록번호 :{' '}
            <span className="tabular-nums">{OFFICIAL_COMPANY.businessNumber}</span>
          </p>
          <p className="mt-1">
            {OFFICIAL_COMPANY.address} · 고객센터 :{' '}
            <span className="tabular-nums">{OFFICIAL_COMPANY.csPhone}</span> (
            {OFFICIAL_COMPANY.csHours})
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-4">
            <a
              href={OFFICIAL_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#E5E5E5] underline underline-offset-4 hover:text-white"
            >
              <span>정샘물뷰티 공식몰 (jsmbeauty.com)</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <span className="text-[#525252]" aria-hidden="true">
              ·
            </span>
            <span className="text-[#737373]">
              Copyright © JUNG SAEM MOOL Beauty All Rights Reserved.
            </span>
          </div>
        </div>
      </footer>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={activeModalProduct}
        initialOptionId={
          activeModalProduct ? selectedOptions[activeModalProduct.id] : undefined
        }
        cushionOpenMap={cushionOpenMap}
        onChangeCushionOpen={(productId, isOpen) => {
          setCushionSlideStepMap((prev) => ({
            ...prev,
            [productId]: (prev[productId] || 0) + 1,
          }));
          setCushionOpenMap((prev) => ({ ...prev, [productId]: isOpen }));
        }}
        onClose={() => setActiveModalProduct(null)}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
      />

      {/* Slide-Over Cart & Checkout Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        initialView={cartInitialView}
        items={cartItems}
        appliedCoupon={appliedCoupon}
        appCoupon={appCoupon}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onApplyCoupon={setAppliedCoupon}
        onConsumeAppCoupon={() => {
          markAppCouponUsed();
          setAppCoupon(loadValidAppCoupon());
        }}
        onClearCart={() => {
          setCartItems([]);
          setAppliedCoupon(null);
        }}
      />

      {/* Left Floating Promo Ad */}
      <FloatingPromoAd
        visible={promoAdVisible}
        onClose={() => setPromoAdVisible(false)}
        onSelectPromo={(product) => setActiveModalProduct(product)}
      />

      {/* Non-intrusive Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2 border border-black/15 bg-[#111111] px-5 py-2.5 text-xs font-medium text-white shadow-lg transition-all duration-200 ${
          toastMessage ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        }`}
      >
        {toastMessage}
      </div>
    </div>
  );
}

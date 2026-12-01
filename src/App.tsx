import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, ExternalLink, RotateCcw } from 'lucide-react';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { CushionVisual } from './components/CushionVisual';
import { Header } from './components/Header';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ResilientImage } from './components/ResilientImage';
import { SumaksaeGameSection } from './components/SumaksaeGameSection';
import {
  CRAFT_MEDIA,
  HERO_GALLERY,
  OFFICIAL_COMPANY,
  OFFICIAL_STORE_URL,
  PRODUCTS,
  Product,
  ProductCategory,
  formatKRW,
} from './data/edition';
import {
  AppDiscountCoupon,
  loadValidAppCoupon,
  markAppCouponUsed,
} from './utils/sumaksaeReward';

export default function App() {
  const [activeHeroIndex, setActiveHeroIndex] = useState(0);
  const [lipShowShade, setLipShowShade] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<ProductCategory>('all');
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    PRODUCTS.forEach((p) => {
      initial[p.id] = p.options[0]?.id || '';
    });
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
          image: product.image,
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

  const filteredProducts =
    categoryFilter === 'all'
      ? PRODUCTS
      : PRODUCTS.filter((product) => product.category === categoryFilter);

  return (
    <div className="min-h-screen bg-[#FDFCF9] text-[#1E1D1B]">
      <Header
        cartCount={totalCartCount}
        onOpenCart={() => {
          setCartInitialView('cart');
          setCartOpen(true);
        }}
      />

      <main>
        {/* Hero Section */}
        <section
          id="hero"
          className="border-b border-[#E8E3D9] bg-gradient-to-b from-[#F5F2EC] to-[#FDFCF9] py-12 sm:py-16 lg:py-20"
        >
          <div className="mx-auto grid max-w-6xl items-stretch gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-medium tracking-wide text-[#4E6B66]">
                10월 9일 한글날 한정 출시 · 수막새 에디션
              </p>

              <h1
                className="font-serif-display mt-4 font-semibold leading-[1.32] text-[#1A1917] text-balance"
                style={{ fontSize: 'clamp(2rem, 3.6vw, 3.125rem)' }}
              >
                피부 결, 고운
                <br />
                우리말의 결에 스며들다
              </h1>

              <div className="mt-8 flex flex-wrap items-center gap-5">
                <a
                  href="#collection"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#1E1D1B] px-6 py-3 text-sm font-medium text-[#FDFCF9] whitespace-nowrap transition-colors duration-150 hover:bg-[#35332F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E6B66]"
                >
                  <span>한정 컬렉션 보기</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-square w-full overflow-hidden rounded-lg border border-[#E4DEC9] bg-[#EFECE4]">
                {activeHeroIndex === 0 ? (
                  <CushionVisual
                    mode="closed"
                    src={HERO_GALLERY[0].image}
                    alt={HERO_GALLERY[0].alt}
                    shadeId={selectedOptions['nudy-cushion-sumaksae'] || '21-nudy'}
                  />
                ) : (
                  <ResilientImage
                    src={HERO_GALLERY[activeHeroIndex].image}
                    alt={HERO_GALLERY[activeHeroIndex].alt}
                    fallbackTitle={HERO_GALLERY[activeHeroIndex].label}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>

              <div
                role="tablist"
                aria-label="에디션 비주얼 전환"
                className="mt-3 flex flex-wrap items-center justify-end gap-2"
              >
                {HERO_GALLERY.map((item, idx) => {
                  const isActive = idx === activeHeroIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveHeroIndex(idx)}
                      className={`inline-flex min-h-[36px] cursor-pointer items-center rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                        isActive
                          ? 'border-[#1E1D1B] bg-[#1E1D1B] text-[#FDFCF9]'
                          : 'border-[#DDD6C9] bg-[#FAF8F3] text-[#524F4A] hover:border-[#9E978B]'
                      }`}
                    >
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Featured Collection Grid */}
        <section id="collection" className="py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 border-b border-[#E8E3D9] pb-6 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-medium text-[#4E6B66]">
                  10월 9일 리미티드 컬렉션
                </p>
                <h2 className="font-serif-display mt-1.5 text-2xl font-semibold text-[#1A1917] sm:text-3xl">
                  한글날 한정 기획 세트
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="컬렉션 카테고리 필터"
                className="inline-flex w-fit items-center gap-1 rounded-md border border-[#E4DEC9] bg-[#F5F2EC] p-1"
              >
                {[
                  { id: 'all' as const, label: '전체' },
                  { id: 'base' as const, label: '베이스 메이크업' },
                  { id: 'care' as const, label: '립 케어' },
                ].map((tab) => {
                  const isActive = categoryFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setCategoryFilter(tab.id)}
                      className={`min-h-[36px] cursor-pointer rounded px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                        isActive
                          ? 'bg-[#FDFCF9] text-[#1A1917] shadow-xs'
                          : 'text-[#5E5A54] hover:text-[#1A1917]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-2">
              {filteredProducts.map((product) => {
                const activeOptionId =
                  selectedOptions[product.id] || product.options[0]?.id || '';
                const activeOption =
                  product.options.find((opt) => opt.id === activeOptionId) || product.options[0];
                const showingLipOpenPhoto =
                  product.id === 'lip-glow-goun' && lipShowShade && Boolean(activeOption?.image);

                return (
                  <article
                    key={product.id}
                    className="group flex flex-col justify-between rounded-lg border border-[#E8E3D9] bg-[#FAF8F3] p-5 transition-transform duration-150 hover:-translate-y-0.5"
                  >
                    <div>
                      <div className="relative aspect-square w-full overflow-hidden rounded-md bg-[#EFECE4]">
                        <button
                          type="button"
                          onClick={() => setActiveModalProduct(product)}
                          className="block h-full w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E6B66]"
                          aria-label={`${product.name} 상세 보기`}
                        >
                          {product.id === 'nudy-cushion-sumaksae' ? (
                            <CushionVisual
                              mode="open"
                              src={product.image}
                              alt={product.imageAlt}
                              shadeId={activeOptionId}
                            />
                          ) : (
                            <ResilientImage
                              src={
                                showingLipOpenPhoto && activeOption.image
                                  ? activeOption.image
                                  : product.image
                              }
                              alt={
                                showingLipOpenPhoto && activeOption.imageAlt
                                  ? activeOption.imageAlt
                                  : product.imageAlt
                              }
                              fallbackTitle={product.name}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          )}
                        </button>

                        {showingLipOpenPhoto && (
                          <button
                            type="button"
                            onClick={() => setLipShowShade(false)}
                            className="absolute right-3 bottom-3 inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded bg-[#FDFCF9]/95 px-2.5 py-1 text-[11px] font-medium text-[#1A1917] shadow-xs transition-colors hover:bg-white"
                          >
                            <RotateCcw className="h-3 w-3" aria-hidden="true" />
                            <span>외관 사진</span>
                          </button>
                        )}
                      </div>

                      <div className="mt-5">
                        <p className="text-xs font-medium text-[#4E6B66]">
                          {product.metadataLine} · {product.availability}
                        </p>

                        <h3 className="mt-1.5 text-base font-semibold leading-snug text-[#1A1917]">
                          <button
                            type="button"
                            onClick={() => setActiveModalProduct(product)}
                            className="cursor-pointer text-left hover:underline hover:underline-offset-4"
                          >
                            {product.name}
                          </button>
                        </h3>

                        <p className="mt-2 text-[15px] font-semibold tabular-nums text-[#1A1917]">
                          {formatKRW(product.price)}
                        </p>
                      </div>

                      <div className="mt-4">
                        <div className="flex flex-wrap gap-1.5">
                          {product.options.map((option) => {
                            const isSelected =
                              product.id === 'lip-glow-goun'
                                ? lipShowShade && option.id === activeOptionId
                                : option.id === activeOptionId;
                            return (
                              <button
                                key={option.id}
                                type="button"
                                onClick={() => {
                                  setSelectedOptions((prev) => ({
                                    ...prev,
                                    [product.id]: option.id,
                                  }));
                                  if (product.id === 'lip-glow-goun') {
                                    setLipShowShade(true);
                                  }
                                }}
                                className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded border px-2.5 py-1 text-xs whitespace-nowrap transition-colors ${
                                  isSelected
                                    ? 'border-[#1E1D1B] bg-[#1E1D1B] font-medium text-[#FDFCF9]'
                                    : 'border-[#DDD6C9] bg-[#FDFCF9] text-[#524F4A] hover:border-[#9E978B]'
                                }`}
                              >
                                {option.swatchHex && (
                                  <span
                                    className="h-2.5 w-2.5 rounded-full border border-black/15"
                                    style={{ backgroundColor: option.swatchHex }}
                                    aria-hidden="true"
                                  />
                                )}
                                <span>{option.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 flex gap-2.5 pt-4 border-t border-[#ECE6DA]">
                      <button
                        type="button"
                        onClick={() => handleAddToCart(product, activeOptionId, 1)}
                        className="flex-1 min-h-[42px] cursor-pointer rounded-md bg-[#EAE3D9] px-3 py-2 text-xs font-medium text-[#222222] whitespace-nowrap transition-colors hover:bg-[#DFD6C9]"
                      >
                        장바구니
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBuyNow(product, activeOptionId, 1)}
                        className="flex-1 min-h-[42px] cursor-pointer rounded-md bg-[#1A1A1A] px-3 py-2 text-xs font-medium text-[#FDFCF9] whitespace-nowrap transition-colors hover:bg-[#35332F]"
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

        {/* Craftsmanship Story */}
        <section id="craft" className="border-t border-[#E8E3D9] py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-6">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-[#E4DEC9] bg-[#EFECE4] lg:h-full">
                  <ResilientImage
                    src={CRAFT_MEDIA.image}
                    alt={CRAFT_MEDIA.alt}
                    fallbackTitle="수막새와 청자, 한지의 미학"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              <div className="flex flex-col justify-center lg:col-span-6">
                <p className="text-xs font-medium text-[#4E6B66]">장인정신 · 에디션 스토리</p>
                <h2 className="font-serif-display mt-2 text-2xl font-semibold leading-snug text-[#1A1917] sm:text-3xl text-balance">
                  천년의 미소를 빚어낸
                  <br />
                  수막새 연화문의 온기
                </h2>
                <p className="mt-4 text-sm leading-[1.8] text-[#524F4A]">
                  처마 끝에서 비바람을 막아내며 천 년의 시간을 견딘 신라 수막새처럼, 피부가
                  타고난 고유의 결을 단단히 지키면서도 맑은 빛을 잃지 않도록 설계했습니다.
                  고려 청자의 은은한 비색과 전통 한지의 포근한 질감을 패키지 전반에 담아
                  한글날의 품격을 전합니다.
                </p>

                <dl className="mt-8 grid grid-cols-1 gap-5 border-t border-[#E8E3D9] pt-6 sm:grid-cols-3">
                  <div>
                    <dt className="text-xs text-[#6B6760]">한정 생산</dt>
                    <dd className="mt-1 text-sm font-semibold tabular-nums text-[#1A1917]">
                      1,009 세트
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6B6760]">문양 모티브</dt>
                    <dd className="mt-1 text-sm font-semibold text-[#1A1917]">
                      신라 연화문 수막새
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6B6760]">지함 공예</dt>
                    <dd className="mt-1 text-sm font-semibold text-[#1A1917]">
                      친환경 전통 한지
                    </dd>
                  </div>
                </dl>

                <div className="mt-6">
                  <a
                    href={OFFICIAL_STORE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[#4E6B66] underline underline-offset-4 transition-colors hover:text-[#1A1917]"
                  >
                    <span>정샘물뷰티 공식 온라인몰 (jsmbeauty.com) 전체 라인업 보기</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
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
      <footer className="border-t border-[#E8E3D9] bg-[#F5F2EC] py-10 text-center text-xs leading-relaxed text-[#5E5A54]">
        <div className="mx-auto flex max-w-6xl flex-col items-center px-4 sm:px-6 lg:px-8">
          <p className="font-gungsuh text-2xl font-normal tracking-[0.22em] text-[#1A1917]">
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
              className="inline-flex items-center gap-1 font-medium text-[#4E6B66] underline underline-offset-4 hover:text-[#1A1917]"
            >
              <span>정샘물뷰티 공식몰 (jsmbeauty.com)</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <span className="text-[#9E978B]" aria-hidden="true">
              ·
            </span>
            <span className="text-[#7D7870]">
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
        lipShowShade={lipShowShade}
        onChangeLipShowShade={setLipShowShade}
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

      {/* Non-intrusive Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-md bg-[#1E1D1B] px-5 py-2.5 text-xs font-medium text-[#FDFCF9] shadow-lg transition-all duration-200 ${
          toastMessage ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        }`}
      >
        {toastMessage}
      </div>
    </div>
  );
}

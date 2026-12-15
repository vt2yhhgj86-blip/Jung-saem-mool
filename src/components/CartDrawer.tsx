import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Minus,
  Plus,
  ShoppingBag,
  Ticket,
  Trash2,
  X,
} from 'lucide-react';
import { OFFICIAL_STORE_URL, formatKRW } from '../data/edition';
import { AppDiscountCoupon } from '../utils/sumaksaeReward';
import { ResilientImage } from './ResilientImage';

export interface CartItem {
  productId: string;
  optionId: string;
  optionLabel: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

export type PaymentMethod = 'naverpay' | 'card' | 'cod';

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  naverpay: '네이버페이 (N Pay)',
  card: '신용 · 체크카드',
  cod: '무통장 입금 · 안심 착불',
};

export interface OrderReceipt {
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: PaymentMethod;
  items: CartItem[];
  subtotal: number;
  discount: number;
  discountLabel: string;
  shippingFee: number;
  total: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  initialView: 'cart' | 'checkout';
  items: CartItem[];
  appliedCoupon: string | null;
  appCoupon: AppDiscountCoupon | null;
  onClose: () => void;
  onUpdateQuantity: (productId: string, optionId: string, delta: number) => void;
  onRemoveItem: (productId: string, optionId: string) => void;
  onApplyCoupon: (code: string | null) => void;
  onConsumeAppCoupon: () => void;
  onClearCart: () => void;
}

const FREE_SHIPPING_THRESHOLD = 50000;
const SHIPPING_FEE = 3000;

export function CartDrawer({
  isOpen,
  initialView,
  items,
  appliedCoupon,
  appCoupon,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onApplyCoupon,
  onConsumeAppCoupon,
  onClearCart,
}: CartDrawerProps) {
  const [view, setView] = useState<'cart' | 'checkout' | 'confirmed'>(initialView);
  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('naverpay');
  const [formError, setFormError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  useEffect(() => {
    if (isOpen) {
      setView(receipt ? 'confirmed' : initialView);
      setFormError(null);
    }
  }, [isOpen, initialView, receipt]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const hasValidAppCoupon = Boolean(appCoupon && !appCoupon.used && Date.now() <= appCoupon.expiresAt);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  let discount = 0;
  let discountLabel = '';
  if (appliedCoupon === 'APP2000' && hasValidAppCoupon && appCoupon) {
    discount = Math.min(subtotal, appCoupon.amount);
    discountLabel = '수막새 무늬 맞추기 APP 할인 (오늘 자정 소멸)';
  } else if (appliedCoupon === 'HANGUL10') {
    discount = Math.round(subtotal * 0.1);
    discountLabel = '한글날 10% 쿠폰 할인';
  }

  const discountedSubtotal = subtotal - discount;
  const shippingFee =
    items.length === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = discountedSubtotal + shippingFee;

  const applyEnteredCouponCode = () => {
    const normalized = couponInput.trim().toUpperCase();
    if (normalized === 'APP2000') {
      if (hasValidAppCoupon) {
        onApplyCoupon('APP2000');
        setCouponMessage('수막새 무늬 맞추기 APP 2,000원 할인이 적용되었습니다.');
        setCouponInput('');
      } else {
        setCouponMessage('오늘 획득한 미사용 APP 2,000원 쿠폰이 없거나 만료되었습니다.');
      }
    } else if (normalized === 'HANGUL10') {
      onApplyCoupon('HANGUL10');
      setCouponMessage('한글날 10% 할인 쿠폰이 적용되었습니다.');
      setCouponInput('');
    } else {
      setCouponMessage('유효하지 않은 쿠폰 코드입니다. (예: APP2000, HANGUL10)');
    }
  };

  const renderSumaksaeCouponBox = (allowCodeForm: boolean) => (
    <div className="border border-[#EAEAEA] bg-[#FAFAFA] p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Ticket className="h-4 w-4 text-[#111111]" aria-hidden="true" />
          <span className="text-xs font-semibold text-[#111111]">수막새 무늬 맞추기 쿠폰</span>
        </div>
        {hasValidAppCoupon && appCoupon ? (
          <span className="text-[11px] font-semibold text-[#111111]">보유 중 (2,000원)</span>
        ) : appCoupon?.used ? (
          <span className="text-[11px] font-medium text-[#737373]">오늘 사용 완료</span>
        ) : (
          <span className="text-[11px] font-medium text-[#737373]">미보유</span>
        )}
      </div>

      {hasValidAppCoupon && appCoupon ? (
        <div className="mt-2.5 flex items-center justify-between gap-3 border border-[#E5E5E5] bg-white px-3 py-2.5 text-xs">
          <div>
            <p className="font-semibold text-[#111111]">
              수막새 무늬 맞추기 {formatKRW(appCoupon.amount)} 할인 쿠폰
            </p>
            <p className="mt-0.5 text-[11px] text-[#555555]">
              코드 <span className="font-medium text-[#111111]">{appCoupon.code}</span> · 오늘
              24:00까지 사용 가능
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const next = appliedCoupon === 'APP2000' ? null : 'APP2000';
              onApplyCoupon(next);
              setCouponMessage(
                next ? '수막새 무늬 맞추기 2,000원 쿠폰이 적용되었습니다.' : null
              );
            }}
            className={`min-h-[34px] shrink-0 cursor-pointer px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
              appliedCoupon === 'APP2000'
                ? 'bg-[#111111] text-white'
                : 'border border-[#111111] bg-white text-[#111111] hover:bg-[#111111] hover:text-white'
            }`}
          >
            {appliedCoupon === 'APP2000' ? '적용됨 · 해제' : '쿠폰 적용'}
          </button>
        </div>
      ) : (
        <div className="mt-2.5 flex items-center justify-between gap-3 border border-[#E5E5E5] bg-white px-3 py-2.5 text-xs">
          <p className="text-[11px] leading-relaxed text-[#555555]">
            {appCoupon?.used
              ? '오늘 발급받은 수막새 무늬 맞추기 쿠폰을 이미 사용하셨습니다.'
              : '수막새 무늬 맞추기 30초 성공 시 2,000원 할인 쿠폰이 지급됩니다.'}
          </p>
          {!appCoupon?.used && (
            <button
              type="button"
              onClick={() => {
                handleCloseDrawer();
                document.getElementById('sumaksae-game')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="shrink-0 cursor-pointer border border-[#111111] bg-white px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
            >
              게임하기
            </button>
          )}
        </div>
      )}

      {allowCodeForm && (
        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={couponInput}
            onChange={(e) => setCouponInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                applyEnteredCouponCode();
              }
            }}
            placeholder="쿠폰 코드 입력 (예: APP2000)"
            aria-label="수막새 무늬 맞추기 및 할인 쿠폰 코드"
            className="flex-1 border border-[#D4D4D4] bg-white px-3 py-2 text-xs text-[#111111] placeholder:text-[#8C8C8C] focus:border-[#111111] focus:outline-none"
          />
          <button
            type="button"
            onClick={applyEnteredCouponCode}
            className="cursor-pointer border border-[#CCCCCC] bg-white px-3.5 py-2 text-xs font-medium text-[#111111] whitespace-nowrap hover:border-[#111111]"
          >
            적용
          </button>
        </div>
      )}

      {appliedCoupon && (
        <div className="mt-2.5 flex items-center justify-between text-xs font-medium text-[#111111]">
          <span>
            적용 중인 쿠폰: {appliedCoupon} (
            {appliedCoupon === 'APP2000' ? '수막새 2,000원 할인' : '10% 할인'})
          </span>
          <button
            type="button"
            onClick={() => onApplyCoupon(null)}
            className="cursor-pointer text-[#555555] underline hover:text-[#111111]"
          >
            해제
          </button>
        </div>
      )}
      {couponMessage && !appliedCoupon && (
        <p className="mt-1.5 text-xs text-[#DC2626]">{couponMessage}</p>
      )}
    </div>
  );

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setFormError('수령인 성함, 연락처, 배송지 주소를 모두 입력해주세요.');
      return;
    }

    const usedAppDiscount = appliedCoupon === 'APP2000' && hasValidAppCoupon;
    const orderNum = `JSM-1009-${Math.floor(100 + Math.random() * 900)}`;
    setReceipt({
      orderNumber: orderNum,
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: postalCode.trim() ? `[${postalCode.trim()}] ${address.trim()}` : address.trim(),
      paymentMethod,
      items: [...items],
      subtotal,
      discount,
      discountLabel: discountLabel || '쿠폰 할인',
      shippingFee,
      total,
    });
    if (usedAppDiscount) {
      onConsumeAppCoupon();
    }
    onClearCart();
    setView('confirmed');
  };

  const handleCloseDrawer = () => {
    if (view === 'confirmed') {
      setReceipt(null);
      setView('cart');
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="장바구니 및 주문 결제"
      onClick={handleCloseDrawer}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[#E5E5E5] bg-white text-[#111111] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#EAEAEA] px-6 py-4">
          <h2 className="font-modern-display text-lg font-bold text-[#111111]">
            {view === 'cart' && '장바구니'}
            {view === 'checkout' && '한글날 에디션 주문하기'}
            {view === 'confirmed' && '주문 확정 내역'}
          </h2>
          <button
            type="button"
            onClick={handleCloseDrawer}
            aria-label="장바구니 닫기"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-[#555555] transition-colors hover:bg-[#F5F5F5] hover:text-[#111111]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {view === 'confirmed' && receipt ? (
            <div className="space-y-6">
              <div className="border border-[#E5E5E5] bg-[#FAFAFA] p-5">
                <div className="flex items-center gap-2 text-[#111111]">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  <span className="text-sm font-semibold">
                    주문번호 #{receipt.orderNumber} 확정 — 배송 준비 중
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#555555]">
                  한지 포장 및 수막새 감사 엽서를 함께 동봉하여 정성껏 발송해 드립니다.
                </p>
              </div>

              <div className="space-y-2 border-b border-[#EAEAEA] pb-4 text-xs text-[#555555]">
                <p>
                  <span className="font-medium text-[#111111]">수령인:</span>{' '}
                  {receipt.customerName} ({receipt.phone})
                </p>
                <p>
                  <span className="font-medium text-[#111111]">배송지:</span> {receipt.address}
                </p>
                <p>
                  <span className="font-medium text-[#111111]">결제 수단:</span>{' '}
                  {PAYMENT_LABELS[receipt.paymentMethod]}
                </p>
              </div>

              <ul className="space-y-3 border-b border-[#EAEAEA] pb-4">
                {receipt.items.map((item) => (
                  <li
                    key={`${item.productId}-${item.optionId}`}
                    className="flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-medium text-[#111111]">{item.name}</p>
                      <p className="text-[#666666]">
                        {item.optionLabel} · {item.quantity}개
                      </p>
                    </div>
                    <span className="font-medium tabular-nums text-[#111111]">
                      {formatKRW(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-[#555555]">
                  <span>상품 합계</span>
                  <span className="tabular-nums">{formatKRW(receipt.subtotal)}</span>
                </div>
                {receipt.discount > 0 && (
                  <div className="flex justify-between font-medium text-[#111111]">
                    <span>{receipt.discountLabel}</span>
                    <span className="tabular-nums">-{formatKRW(receipt.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#555555]">
                  <span>배송비</span>
                  <span className="tabular-nums">
                    {receipt.shippingFee === 0 ? '무료' : formatKRW(receipt.shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#EAEAEA] pt-3 font-semibold text-[#111111]">
                  <span>총 결제 금액</span>
                  <span className="tabular-nums">{formatKRW(receipt.total)}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleCloseDrawer}
                  className="w-full min-h-[44px] cursor-pointer bg-[#111111] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#333333]"
                >
                  쇼핑 계속하기
                </button>
                <a
                  href={OFFICIAL_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full min-h-[44px] items-center justify-center gap-1.5 border border-[#D4D4D4] bg-white py-3 text-xs font-medium text-[#111111] transition-colors hover:border-[#111111]"
                >
                  <span>정샘물뷰티 공식몰 (jsmbeauty.com) 바로가기</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col justify-between py-6">
              <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
                <ShoppingBag className="mb-3 h-8 w-8 text-[#999999]" aria-hidden="true" />
                <p className="font-modern-display text-base font-semibold text-[#111111]">
                  장바구니가 비어 있습니다
                </p>
                <p className="mt-1.5 text-xs text-[#666666]">
                  한글날 한정 수막새 에디션 제품을 담아보세요.
                </p>
              </div>
              {renderSumaksaeCouponBox(false)}
            </div>
          ) : view === 'cart' ? (
            <div className="space-y-6">
              <div className="border border-[#EAEAEA] bg-[#FAFAFA] px-4 py-2.5 text-xs text-[#555555]">
                {shippingFee === 0 ? (
                  <span className="font-semibold text-[#111111]">
                    50,000원 이상 구매로 무료 배송이 적용되었습니다.
                  </span>
                ) : (
                  <span className="tabular-nums">
                    {formatKRW(FREE_SHIPPING_THRESHOLD - discountedSubtotal)} 추가 구매 시 무료 배송
                  </span>
                )}
              </div>

              <ul className="divide-y divide-[#EAEAEA]">
                {items.map((item) => (
                  <li
                    key={`${item.productId}-${item.optionId}`}
                    className="flex gap-4 py-4 first:pt-0"
                  >
                    <div className="h-20 w-20 shrink-0 overflow-hidden border border-[#EAEAEA] bg-[#F5F5F5]">
                      <ResilientImage
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium text-[#111111] leading-snug">
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-xs text-[#666666]">{item.optionLabel}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.productId, item.optionId)}
                          aria-label={`${item.name} 삭제`}
                          className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center text-[#737373] hover:bg-[#F5F5F5] hover:text-[#111111]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#D4D4D4] bg-white">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.productId, item.optionId, -1)}
                            aria-label="수량 줄이기"
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-[#111111] hover:bg-[#F5F5F5]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-medium tabular-nums text-[#111111]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.productId, item.optionId, 1)}
                            aria-label="수량 늘리기"
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-[#111111] hover:bg-[#F5F5F5]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold tabular-nums text-[#111111]">
                          {formatKRW(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="border-t border-[#EAEAEA] pt-4">
                {renderSumaksaeCouponBox(true)}
              </div>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div className="border border-[#EAEAEA] bg-[#FAFAFA] p-4 text-xs text-[#555555]">
                <p className="font-semibold text-[#111111]">주문 상품 {items.length}건</p>
                <p className="mt-1 text-[#666666]">
                  신용카드 · 간편결제 · 착불/안심배송 지원 (한글날 특별 한지 포장 무료)
                </p>
              </div>

              {renderSumaksaeCouponBox(true)}

              <div>
                <label className="block text-xs font-medium text-[#444444]" htmlFor="checkout-name">
                  수령인 성함
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="홍길동"
                  className="mt-1 w-full border border-[#D4D4D4] bg-white px-3 py-2.5 text-sm text-[#111111] placeholder:text-[#8C8C8C] focus:border-[#111111] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#444444]" htmlFor="checkout-phone">
                  연락처
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="010-0000-0000"
                  className="mt-1 w-full border border-[#D4D4D4] bg-white px-3 py-2.5 text-sm text-[#111111] placeholder:text-[#8C8C8C] focus:border-[#111111] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-1">
                  <label
                    className="block text-xs font-medium text-[#444444]"
                    htmlFor="checkout-postal"
                  >
                    우편번호
                  </label>
                  <input
                    id="checkout-postal"
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="06035"
                    className="mt-1 w-full border border-[#D4D4D4] bg-white px-3 py-2.5 text-sm tabular-nums text-[#111111] placeholder:text-[#8C8C8C] focus:border-[#111111] focus:outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label
                    className="block text-xs font-medium text-[#444444]"
                    htmlFor="checkout-address"
                  >
                    배송지 주소
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="서울시 강남구 도산대로 123"
                    className="mt-1 w-full border border-[#D4D4D4] bg-white px-3 py-2.5 text-sm text-[#111111] placeholder:text-[#8C8C8C] focus:border-[#111111] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-[#444444]">결제 수단 선택</span>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(['naverpay', 'card', 'cod'] as const).map((method) => {
                    const isSelected = paymentMethod === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`min-h-[40px] cursor-pointer border px-2 py-2 text-xs font-medium transition-colors ${
                          isSelected
                            ? 'border-[#111111] bg-[#111111] text-white'
                            : 'border-[#D4D4D4] bg-white text-[#111111] hover:border-[#111111]'
                        }`}
                      >
                        {method === 'naverpay' && 'N Pay'}
                        {method === 'card' && '신용카드'}
                        {method === 'cod' && '안심착불'}
                      </button>
                    );
                  })}
                </div>
              </div>

              {formError && <p className="text-xs font-medium text-[#DC2626]">{formError}</p>}

              <button
                type="button"
                onClick={() => setView('cart')}
                className="cursor-pointer text-xs font-medium text-[#555555] underline underline-offset-4 hover:text-[#111111]"
              >
                ← 장바구니로 돌아가기
              </button>
            </form>
          )}
        </div>

        {items.length > 0 && view !== 'confirmed' && (
          <div className="border-t border-[#EAEAEA] bg-[#FAFAFA] px-6 py-5">
            <div className="space-y-1.5 text-xs text-[#555555]">
              <div className="flex justify-between">
                <span>상품 금액</span>
                <span className="tabular-nums">{formatKRW(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between font-medium text-[#111111]">
                  <span>{discountLabel}</span>
                  <span className="tabular-nums">-{formatKRW(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>배송비</span>
                <span className="tabular-nums">
                  {shippingFee === 0 ? '무료' : formatKRW(shippingFee)}
                </span>
              </div>
            </div>

            <div className="mt-3 flex items-baseline justify-between border-t border-[#EAEAEA] pt-3">
              <span className="text-sm font-medium text-[#111111]">결제 예정 금액</span>
              <span className="text-lg font-semibold tabular-nums text-[#111111]">
                {formatKRW(total)}
              </span>
            </div>

            {view === 'cart' ? (
              <button
                type="button"
                onClick={() => setView('checkout')}
                className="mt-4 w-full min-h-[44px] cursor-pointer bg-[#111111] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#333333]"
              >
                주문하기
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                className="mt-4 w-full min-h-[44px] cursor-pointer bg-[#111111] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#333333]"
              >
                {formatKRW(total)} 결제 확정하기
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

import { ShoppingBag } from 'lucide-react';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
}

export function Header({ cartCount, onOpenCart }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#222222] bg-[#0B0B0B] text-[#FFFFFF]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#hero"
          className="font-gungsuh shrink-0 whitespace-nowrap text-2xl font-semibold tracking-[0.26em] text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:text-[26px]"
        >
          정샘물
        </a>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`장바구니 (${cartCount}개)`}
            className="relative inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-white transition-colors duration-150 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ShoppingBag className="h-5 w-5" strokeWidth={1.65} aria-hidden="true" />
            {cartCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute top-1.5 right-1.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold tabular-nums text-[#0D0D0D]"
              >
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

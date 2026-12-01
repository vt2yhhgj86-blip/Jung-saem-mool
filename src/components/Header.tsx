import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { href: '#hero', label: '에디션' },
  { href: '#collection', label: '한정 컬렉션' },
  { href: '#craft', label: '수막새 이야기' },
  { href: '#sumaksae-game', label: '수막새 게임' },
];

export function Header({ cartCount, onOpenCart }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E8E3D9] bg-[#FDFCF9]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[#1E1D1B] transition-colors hover:bg-[#F3EFE7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E6B66] md:hidden"
            aria-label={mobileMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <a
            href="#hero"
            className="font-gungsuh shrink-0 whitespace-nowrap text-2xl font-normal tracking-[0.22em] text-[#1A1917] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4E6B66] sm:text-[26px]"
          >
            정샘물
          </a>
        </div>

        <nav
          aria-label="주요 메뉴"
          className="hidden items-center gap-7 text-sm font-medium text-[#524F4A] md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="shrink-0 whitespace-nowrap py-1 transition-colors hover:text-[#1A1917] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4E6B66]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-md bg-[#1E1D1B] px-4 py-2 text-xs font-medium text-[#FDFCF9] transition-colors duration-150 hover:bg-[#35332F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E6B66]"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>장바구니</span>
            <span className="tabular-nums text-[#C9D8D4]">({cartCount})</span>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="모바일 메뉴"
          className="border-t border-[#E8E3D9] bg-[#FDFCF9] px-4 py-3 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-md px-3 py-2.5 text-sm font-medium text-[#2D2B28] transition-colors hover:bg-[#F3EFE7]"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

import { LogOut, Receipt, ShoppingBag } from 'lucide-react';
import { ProductCategory } from '../types/shop';

interface HeaderProps {
  cartCount: number;
  activeCategory: ProductCategory | 'Wszystkie';
  isCatalogActive: boolean;
  onSelectCategory: (category: ProductCategory | 'Wszystkie') => void;
  onOpenCart: () => void;
  userEmail: string | null;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onOpenOrders: () => void;
}

const NAV_ITEMS: Array<{ label: string; category: ProductCategory | 'Wszystkie' }> = [
  { label: 'Katalog', category: 'Wszystkie' },
  { label: 'Notion', category: 'Notion' },
  { label: 'Second Brain', category: 'Second Brain' },
  { label: 'Agenci AI', category: 'Agenci AI' },
];

export function Header({
  cartCount,
  activeCategory,
  isCatalogActive,
  onSelectCategory,
  onOpenCart,
  userEmail,
  onOpenAuth,
  onSignOut,
  onOpenOrders,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#050505]/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-8">
        <button
          type="button"
          onClick={() => onSelectCategory('Wszystkie')}
          className="text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded-sm"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Forma Digital
          <span className="ml-1.5 sm:ml-2 align-middle text-[10px] font-mono tracking-widest text-amber-300 border border-amber-300/40 rounded px-1.5 py-0.5">
            SYMULACJA
          </span>
        </button>

        <nav
          aria-label="Główna nawigacja"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = isCatalogActive && activeCategory === item.category;
            return (
              <button
                key={item.category}
                type="button"
                onClick={() => onSelectCategory(item.category)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors duration-150 border-b-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                  isActive
                    ? 'text-white border-[#3A0CA3]'
                    : 'text-zinc-400 border-transparent hover:text-white hover:border-white/25'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {userEmail ? (
            <>
              <span className="hidden lg:inline max-w-[180px] truncate text-xs text-zinc-400" title={userEmail}>
                {userEmail}
              </span>
              <button
                type="button"
                onClick={onOpenOrders}
                aria-label="Zamówienia"
                className="inline-flex items-center p-2 sm:p-0 text-sm font-medium text-zinc-400 hover:text-white whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded-sm"
              >
                <Receipt className="w-4 h-4 sm:hidden" aria-hidden="true" />
                <span className="hidden sm:inline">Zamówienia</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="Wyloguj"
                className="inline-flex items-center p-2 sm:p-0 text-sm font-medium text-zinc-400 hover:text-white whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded-sm"
              >
                <LogOut className="w-4 h-4 sm:hidden" aria-hidden="true" />
                <span className="hidden sm:inline">Wyloguj</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="text-sm font-medium text-zinc-400 hover:text-white whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded-sm"
            >
              Zaloguj
            </button>
          )}
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Otwórz koszyk, liczba produktów: ${cartCount}`}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 text-sm font-medium text-white bg-[#3A0CA3] hover:bg-[#4C1D95] rounded-lg shadow-[0_0_24px_rgba(58,12,163,0.45)] active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505]"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Koszyk</span>
            <span className="tabular-nums font-mono text-xs text-violet-200">({cartCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}

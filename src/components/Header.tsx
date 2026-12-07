import { ShoppingBag } from 'lucide-react';
import { ProductCategory } from '../types/shop';

interface HeaderProps {
  cartCount: number;
  activeCategory: ProductCategory | 'Wszystkie';
  isCatalogActive: boolean;
  onSelectCategory: (category: ProductCategory | 'Wszystkie') => void;
  onOpenCart: () => void;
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
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#050505]/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onSelectCategory('Wszystkie')}
          className="text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded-sm"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Forma Digital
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

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Otwórz koszyk, liczba produktów: ${cartCount}`}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#3A0CA3] hover:bg-[#4C1D95] rounded-lg shadow-[0_0_24px_rgba(58,12,163,0.45)] active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505]"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Koszyk</span>
            <span className="tabular-nums font-mono text-xs text-violet-200">({cartCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}

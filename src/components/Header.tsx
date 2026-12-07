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
  { label: 'Biurko', category: 'Biurko' },
  { label: 'Stół', category: 'Stół' },
  { label: 'Wnętrze', category: 'Wnętrze' },
];

export function Header({
  cartCount,
  activeCategory,
  isCatalogActive,
  onSelectCategory,
  onOpenCart,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#F7F7F5]/95 backdrop-blur-sm border-b border-zinc-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onSelectCategory('Wszystkie')}
          className="text-xl font-semibold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-sm"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Forma
        </button>

        <nav
          aria-label="Główna nawigacja"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = isCatalogActive && activeCategory === item.category;
            return (
              <button
                key={item.category}
                type="button"
                onClick={() => onSelectCategory(item.category)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors duration-150 border-b-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                  isActive
                    ? 'text-zinc-900 border-zinc-900'
                    : 'text-zinc-600 border-transparent hover:text-zinc-900 hover:border-zinc-300'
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
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-zinc-900 rounded-lg hover:bg-zinc-800 active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Koszyk</span>
            <span className="tabular-nums font-mono text-xs text-zinc-300">({cartCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}

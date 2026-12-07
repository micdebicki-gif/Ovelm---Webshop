import { Check, Search, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { formatPricePLN } from '../services/catalogService';
import { Product, ProductCategory } from '../types/shop';
import { ProductImage } from './ProductImage';

export type SortOption = 'default' | 'price-asc' | 'price-desc';

interface CatalogViewProps {
  products: Product[];
  totalCount: number;
  isLoading: boolean;
  errorMessage: string | null;
  activeCategory: ProductCategory | 'Wszystkie';
  searchQuery: string;
  sortBy: SortOption;
  onCategoryChange: (category: ProductCategory | 'Wszystkie') => void;
  onSearchChange: (value: string) => void;
  onSortChange: (sort: SortOption) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, quantity?: number) => void;
  onRetryFetch: () => void;
}

const CATEGORIES: Array<ProductCategory | 'Wszystkie'> = [
  'Wszystkie',
  'Biurko',
  'Stół',
  'Wnętrze',
];

export function CatalogView({
  products,
  totalCount,
  isLoading,
  errorMessage,
  activeCategory,
  searchQuery,
  sortBy,
  onCategoryChange,
  onSearchChange,
  onSortChange,
  onSelectProduct,
  onAddToCart,
  onRetryFetch,
}: CatalogViewProps) {
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const handleQuickAdd = (product: Product) => {
    onAddToCart(product, 1);
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === product.id ? null : prev));
    }, 1100);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-10">
      {/* Compact Storefront Intro */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-8 border-b border-zinc-200/80">
        <div className="lg:col-span-8 space-y-3">
          <p className="text-xs font-medium tracking-wide text-zinc-500 uppercase">
            Kolekcja studyjna · 6 produktów
          </p>
          <h1
            className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-zinc-900"
            style={{ textWrap: 'balance' }}
          >
            Przedmioty codziennego użytku z naturalnych materiałów
          </h1>
        </div>
        <div className="lg:col-span-4 lg:text-right space-y-1">
          <p className="text-sm text-zinc-600 leading-relaxed">
            Symulator sklepu prezentujący pełną ścieżkę zakupową: od przeglądania katalogu i szczegółów produktu po koszyk oraz potwierdzenie zamówienia testowego.
          </p>
        </div>
      </section>

      {/* Filter, Search & Sort Controls */}
      <section
        aria-label="Filtrowanie katalogu"
        className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
      >
        <div className="flex flex-wrap items-center gap-1 p-1 bg-zinc-200/60 rounded-lg w-fit">
          {CATEGORIES.map((category) => {
            const isSelected = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onCategoryChange(category)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                  isSelected
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Szukaj w katalogu..."
              aria-label="Szukaj produktu"
              className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
            />
          </div>

          <div className="relative flex items-center">
            <SlidersHorizontal
              className="w-4 h-4 text-zinc-400 absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              aria-label="Sortuj produkty"
              className="w-full sm:w-auto pl-9 pr-8 py-2 text-sm bg-white border border-zinc-200 rounded-lg text-zinc-800 focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
            >
              <option value="default">Sortowanie: Domyślne</option>
              <option value="price-asc">Cena: od najniższej</option>
              <option value="price-desc">Cena: od najwyższej</option>
            </select>
          </div>
        </div>
      </section>

      {/* Catalog Grid States */}
      {errorMessage ? (
        <div className="bg-white border border-zinc-200 rounded-xl p-10 text-center space-y-4">
          <p className="text-base font-medium text-zinc-900">
            Nie udało się wczytać katalogu produktów
          </p>
          <p className="text-sm text-zinc-600">{errorMessage}</p>
          <button
            type="button"
            onClick={onRetryFetch}
            className="px-4 py-2 text-sm font-medium text-white bg-zinc-900 rounded-lg hover:bg-zinc-800 transition-colors"
          >
            Spróbuj ponownie
          </button>
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white border border-zinc-200/80 rounded-xl overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-zinc-200/70" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-24 bg-zinc-200 rounded" />
                <div className="h-5 w-3/4 bg-zinc-200 rounded" />
                <div className="h-4 w-full bg-zinc-100 rounded" />
                <div className="pt-3 flex items-center justify-between">
                  <div className="h-5 w-20 bg-zinc-200 rounded" />
                  <div className="h-9 w-28 bg-zinc-200 rounded-lg" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-xl p-12 text-center space-y-4">
          <p className="text-lg font-medium text-zinc-900">
            Brak produktów pasujących do kryteriów
          </p>
          <p className="text-sm text-zinc-600">
            Zmień frazę wyszukiwania lub przywróć wszystkie kategorie ({totalCount} produktów w katalogu).
          </p>
          <button
            type="button"
            onClick={() => {
              onCategoryChange('Wszystkie');
              onSearchChange('');
            }}
            className="px-4 py-2 text-sm font-medium text-white bg-zinc-900 rounded-lg hover:bg-zinc-800 transition-colors"
          >
            Pokaż cały katalog
          </button>
        </div>
      ) : (
        <section aria-label="Lista produktów">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {products.map((product) => {
              const isJustAdded = recentlyAddedId === product.id;

              return (
                <article
                  key={product.id}
                  className="group bg-white border border-zinc-200/90 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="block w-full aspect-[4/3] bg-[#EFEEEC] overflow-hidden text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                    aria-label={`Zobacz szczegóły: ${product.name}`}
                  >
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      className="transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs text-zinc-500">
                        <span className="uppercase tracking-wider font-medium">
                          {product.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {product.inStock ? 'Dostępny' : 'Chwilowo brak'}
                        </span>
                      </div>

                      <h2 className="text-base font-semibold text-zinc-900 leading-snug">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="text-left hover:text-blue-800 transition-colors focus:outline-none focus-visible:underline"
                        >
                          {product.name}
                        </button>
                      </h2>

                      <p className="text-sm text-zinc-600 leading-relaxed line-clamp-2">
                        {product.shortDescription}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-3">
                      <span className="text-base font-semibold text-zinc-900 tabular-nums font-mono whitespace-nowrap">
                        {formatPricePLN(product.price)}
                      </span>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="px-3 py-2 text-xs font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                        >
                          Szczegóły
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(product)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                            isJustAdded
                              ? 'bg-emerald-700 text-white'
                              : 'bg-zinc-900 text-white hover:bg-zinc-800'
                          }`}
                        >
                          {isJustAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Dodano</span>
                            </>
                          ) : (
                            <span>Do koszyka</span>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

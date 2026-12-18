import { ArrowRight, Check, Compass, Search, SlidersHorizontal } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { formatPricePLN } from '../services/catalogService';
import { Product, ProductCategory } from '../types/shop';
import { DigitalArtwork } from './DigitalArtwork';

export type SortOption = 'default' | 'price-asc' | 'price-desc';

interface CatalogViewProps {
  products: Product[];
  /** Najtańszy produkt z całego katalogu, niezależnie od filtra. */
  starterProduct: Product | null;
  totalCount: number;
  isLoading: boolean;
  errorMessage: string | null;
  activeCategory: ProductCategory | 'Wszystkie';
  searchQuery: string;
  sortBy: SortOption;
  exploredCount: number;
  cartCount: number;
  onCategoryChange: (category: ProductCategory | 'Wszystkie') => void;
  onSearchChange: (value: string) => void;
  onSortChange: (sort: SortOption) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, quantity?: number) => void;
  onRetryFetch: () => void;
}

const CATEGORIES: Array<ProductCategory | 'Wszystkie'> = [
  'Wszystkie',
  'Notion',
  'Second Brain',
  'Agenci AI',
];

const QUEST_PATHS: Array<{
  step: string;
  title: string;
  subtitle: string;
  category: ProductCategory;
}> = [
  {
    step: '01',
    title: 'Uporządkuj Notion',
    subtitle: 'Ikony startowe (10 zł) i system CRM dla projektów.',
    category: 'Notion',
  },
  {
    step: '02',
    title: 'Zbuduj Second Brain',
    subtitle: 'Architektura wiedzy PARA oraz sieć notatek Zettelkasten.',
    category: 'Second Brain',
  },
  {
    step: '03',
    title: 'Deleguj Agentom AI',
    subtitle: 'Autonomiczny research, synteza i automatyzacja operacji.',
    category: 'Agenci AI',
  },
];

export function CatalogView({
  products,
  starterProduct,
  totalCount,
  isLoading,
  errorMessage,
  activeCategory,
  searchQuery,
  sortBy,
  exploredCount,
  cartCount,
  onCategoryChange,
  onSearchChange,
  onSortChange,
  onSelectProduct,
  onAddToCart,
  onRetryFetch,
}: CatalogViewProps) {
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [heroTilt, setHeroTilt] = useState({ x: 0, y: 0 });

  const handleQuickAdd = (product: Product) => {
    onAddToCart(product, 1);
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === product.id ? null : prev));
    }, 1100);
  };

  const handleHeroMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setHeroTilt({ x: px * 14, y: py * -14 });
  };

  const handlePathSelect = (category: ProductCategory) => {
    onCategoryChange(category);
    const el = document.getElementById('katalog-systemow');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const journeyStage =
    cartCount > 0 ? 3 : exploredCount > 0 ? 2 : 1;

  return (
    <div className="obsidian-hero-glow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 space-y-16">
        {/* Metalab-inspired Split Editorial Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
            <div className="space-y-5">
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-violet-300">
                Obsidian Glow · Kolekcja Cyfrowa
              </p>

              <h1
                className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-white leading-[1.05]"
                style={{ textWrap: 'balance' }}
              >
                Projektujemy systemy, które zamieniają chaos w klarowność
              </h1>

              <p className="text-base sm:text-lg text-zinc-400 max-w-2xl leading-relaxed">
                Odkryj sześć autorskich narzędzi cyfrowych: od minimalistycznych szablonów Notion od 10 zł, przez pełny Second Brain, po wyspecjalizowanych agentów AI.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  document.getElementById('katalog-systemow')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-medium text-white bg-[#3A0CA3] hover:bg-[#4C1D95] rounded-lg shadow-[0_0_32px_rgba(58,12,163,0.55)] transition-all duration-150 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                <span>Rozpocznij eksplorację</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (starterProduct) onSelectProduct(starterProduct);
                }}
                disabled={!starterProduct}
                className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-zinc-200 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                <span>
                  Zobacz pakiet startowy
                  {starterProduct ? ` (${formatPricePLN(starterProduct.price)})` : ''}
                </span>
              </button>
            </div>
          </div>

          {/* Interactive Spatial Geometric Showcase */}
          <div
            onMouseMove={handleHeroMove}
            onMouseLeave={() => setHeroTilt({ x: 0, y: 0 })}
            className="lg:col-span-5 min-h-[300px] lg:min-h-[380px] rounded-2xl border border-white/10 obsidian-gradient-surface relative overflow-hidden flex items-center justify-center p-8 cursor-crosshair"
          >
            <div
              className="absolute inset-0 opacity-20 pointer-events-none"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
              aria-hidden="true"
            />

            <motion.div
              animate={{
                rotateX: heroTilt.y,
                rotateY: heroTilt.x,
              }}
              transition={{ type: 'spring', stiffness: 180, damping: 20 }}
              style={{ transformStyle: 'preserve-3d' }}
              className="relative w-56 h-56 flex items-center justify-center"
            >
              <svg viewBox="0 0 220 220" className="w-full h-full overflow-visible" aria-hidden="true">
                <circle
                  cx="110"
                  cy="110"
                  r="96"
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
                <polygon
                  points="110,20 188,65 188,155 110,200 32,155 32,65"
                  fill="rgba(58, 12, 163, 0.18)"
                  stroke="#8B5CF6"
                  strokeWidth="1.5"
                />
                <polygon
                  points="110,48 164,79 164,141 110,172 56,141 56,79"
                  fill="rgba(5, 5, 5, 0.72)"
                  stroke="rgba(255,255,255,0.45)"
                  strokeWidth="1.2"
                />
                <path
                  d="M110 20 L110 110 M188 155 L110 110 M32 155 L110 110"
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth="1"
                />
                <circle cx="110" cy="110" r="9" fill="#FFFFFF" />
              </svg>
            </motion.div>

            <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs text-zinc-400 font-mono">
              <span>Interaktywna bryła</span>
              <span>Porusz kursorem</span>
            </div>
          </div>
        </section>

        {/* Interactive Quest Paths Strip (Full-Width Row Below Hero) */}
        <section aria-label="Wybierz ścieżkę przygody" className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-zinc-400">
              <Compass className="w-4 h-4 text-violet-400" aria-hidden="true" />
              <span>Wybierz ścieżkę wdrożenia</span>
            </div>
            <span className="text-xs text-zinc-500 hidden sm:inline">
              Kliknij etap, aby przefiltrować systemy
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {QUEST_PATHS.map((path) => {
              const isSelected = activeCategory === path.category;
              return (
                <button
                  key={path.step}
                  type="button"
                  onClick={() => handlePathSelect(path.category)}
                  className={`text-left p-5 rounded-xl border transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                    isSelected
                      ? 'bg-[#3A0CA3]/25 border-[#5B21B6] shadow-[0_0_24px_rgba(58,12,163,0.3)]'
                      : 'bg-[#0D0D12] border-white/10 hover:border-white/25 hover:bg-[#13131B]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-mono text-violet-300">{path.step}. Ścieżka</span>
                    <ArrowRight
                      className={`w-4 h-4 transition-transform ${
                        isSelected ? 'text-white translate-x-0.5' : 'text-zinc-500'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <h2 className="text-base font-semibold text-white">{path.title}</h2>
                  <p className="mt-1 text-sm text-zinc-400 leading-relaxed">{path.subtitle}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Catalog Anchor + Subtle Journey Progress */}
        <section id="katalog-systemow" className="space-y-6 pt-4 border-t border-white/10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                01. Katalog systemów cyfrowych
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                Zbadaj architekturę każdego produktu przed dodaniem do koszyka.
              </p>
            </div>

            {/* Clean unboxed Journey Progress indicator */}
            <div className="flex items-center gap-3 text-xs text-zinc-400 font-mono tabular-nums">
              <span className={journeyStage >= 1 ? 'text-white' : ''}>1. Odkrycie</span>
              <span aria-hidden="true">/</span>
              <span className={journeyStage >= 2 ? 'text-violet-300 font-medium' : ''}>
                2. Inspekcja ({exploredCount})
              </span>
              <span aria-hidden="true">/</span>
              <span className={journeyStage >= 3 ? 'text-violet-300 font-medium' : ''}>
                3. Koszyk ({cartCount})
              </span>
            </div>
          </div>

          {/* Filter, Search & Sort Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0D0D12] border border-white/10 rounded-lg w-fit">
              {CATEGORIES.map((category) => {
                const isSelected = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => onCategoryChange(category)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                      isSelected
                        ? 'bg-[#3A0CA3] text-white shadow-sm'
                        : 'text-zinc-400 hover:text-white'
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
                  className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Szukaj szablonu lub agenta..."
                  aria-label="Szukaj produktu"
                  className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm bg-[#0D0D12] border border-white/10 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                />
              </div>

              <div className="relative flex items-center">
                <SlidersHorizontal
                  className="w-4 h-4 text-zinc-500 absolute left-3 pointer-events-none"
                  aria-hidden="true"
                />
                <select
                  value={sortBy}
                  onChange={(e) => onSortChange(e.target.value as SortOption)}
                  aria-label="Sortuj produkty"
                  className="w-full sm:w-auto pl-9 pr-8 py-2 text-sm bg-[#0D0D12] border border-white/10 rounded-lg text-zinc-200 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                >
                  <option value="default">Sortowanie: Domyślne</option>
                  <option value="price-asc">Cena: od najniższej</option>
                  <option value="price-desc">Cena: od najwyższej</option>
                </select>
              </div>
            </div>
          </div>

          {/* Grid States */}
          {errorMessage ? (
            <div className="bg-[#0D0D12] border border-white/10 rounded-xl p-10 text-center space-y-4">
              <p className="text-base font-medium text-white">
                Nie udało się wczytać katalogu produktów
              </p>
              <p className="text-sm text-zinc-400">{errorMessage}</p>
              <button
                type="button"
                onClick={onRetryFetch}
                className="px-4 py-2 text-sm font-medium text-white bg-[#3A0CA3] rounded-lg hover:bg-[#4C1D95] transition-colors"
              >
                Spróbuj ponownie
              </button>
            </div>
          ) : isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-[#0D0D12] border border-white/10 rounded-xl overflow-hidden animate-pulse"
                >
                  <div className="aspect-[4/3] bg-white/5" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 w-24 bg-white/10 rounded" />
                    <div className="h-5 w-3/4 bg-white/10 rounded" />
                    <div className="h-4 w-full bg-white/5 rounded" />
                    <div className="pt-3 flex items-center justify-between">
                      <div className="h-5 w-20 bg-white/10 rounded" />
                      <div className="h-9 w-28 bg-white/10 rounded-lg" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-[#0D0D12] border border-white/10 rounded-xl p-12 text-center space-y-4">
              <p className="text-lg font-medium text-white">
                Brak produktów pasujących do kryteriów
              </p>
              <p className="text-sm text-zinc-400">
                Zmień frazę wyszukiwania lub przywróć wszystkie kategorie ({totalCount} systemów w katalogu).
              </p>
              <button
                type="button"
                onClick={() => {
                  onCategoryChange('Wszystkie');
                  onSearchChange('');
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-[#3A0CA3] rounded-lg hover:bg-[#4C1D95] transition-colors"
              >
                Pokaż cały katalog
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {products.map((product) => {
                const isJustAdded = recentlyAddedId === product.id;

                return (
                  <article
                    key={product.id}
                    className="group bg-[#0D0D12] border border-white/10 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[#5B21B6]/70 hover:shadow-[0_12px_40px_rgba(58,12,163,0.18)]"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="block w-full aspect-[4/3] overflow-hidden text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                      aria-label={`Otwórz szczegóły: ${product.name}`}
                    >
                      <DigitalArtwork
                        variant={product.artworkVariant}
                        title={product.name}
                        interactive
                      />
                    </button>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs text-zinc-400">
                          <span className="uppercase tracking-wider font-medium text-violet-300">
                            {product.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{product.questTag}</span>
                        </div>

                        <h3 className="text-base font-semibold text-white leading-snug">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product)}
                            className="text-left hover:text-violet-300 transition-colors focus:outline-none focus-visible:underline"
                          >
                            {product.name}
                          </button>
                        </h3>

                        <p className="text-sm text-zinc-400 leading-relaxed line-clamp-2">
                          {product.shortDescription}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                        <span className="text-base font-semibold text-white tabular-nums font-mono whitespace-nowrap">
                          {formatPricePLN(product.price)}
                        </span>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product)}
                            className="px-3 py-2 text-xs font-medium text-zinc-200 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                          >
                            Zbadaj
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(product)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                              isJustAdded
                                ? 'bg-emerald-700 text-white'
                                : 'bg-[#3A0CA3] text-white hover:bg-[#4C1D95]'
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
          )}
        </section>
      </div>
    </div>
  );
}

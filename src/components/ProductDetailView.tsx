import { ArrowLeft, Check, Layers, Minus, Plus, Zap } from 'lucide-react';
import { useState } from 'react';
import { formatPricePLN } from '../services/catalogService';
import { MAX_QUANTITY_PER_ITEM } from '../services/orderService';
import { Product } from '../types/shop';
import { DigitalArtwork } from './DigitalArtwork';

interface ProductDetailViewProps {
  product: Product;
  relatedProducts: Product[];
  /** Ile sztuk tego produktu jest już w koszyku. */
  quantityInCart: number;
  onBack: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow: (product: Product, quantity: number) => void;
  onOpenCart: () => void;
  onSelectProduct: (product: Product) => void;
}

export function ProductDetailView({
  product,
  relatedProducts,
  quantityInCart,
  onBack,
  onAddToCart,
  onBuyNow,
  onOpenCart,
  onSelectProduct,
}: ProductDetailViewProps) {
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [activeLayerIndex, setActiveLayerIndex] = useState(0);

  const handleDecrease = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleIncrease = () => {
    setQuantity((prev) => Math.min(product.stockCount, MAX_QUANTITY_PER_ITEM, prev + 1));
  };

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1200);
  };

  // Gdy produkt jest już w koszyku, drugi przycisk tylko otwiera koszyk (bez ponownego dodawania).
  const handleSecondary = () => {
    if (quantityInCart > 0) onOpenCart();
    else onBuyNow(product, quantity);
  };
  const secondaryLabel =
    quantityInCart > 0 ? `Przejdź do koszyka (${quantityInCart})` : 'Kup teraz';

  const activeLayer = product.layers[activeLayerIndex] ?? product.layers[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-14">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-white transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded-sm"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Wróć do katalogu</span>
        </button>
      </div>

      {/* Contiguous PDP Split Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Interactive Blueprint & Layer Inspector */}
        <div className="lg:col-span-7 space-y-6">
          <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden border border-white/10 shadow-[0_0_50px_rgba(58,12,163,0.18)]">
            <DigitalArtwork
              variant={product.artworkVariant}
              title={product.name}
              interactive
            />
          </div>

          {/* Interactive Blueprint Layer Explorer */}
          <div className="bg-[#0D0D12] border border-white/10 rounded-xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-violet-300">
                <Layers className="w-4 h-4" aria-hidden="true" />
                <span>Inspektor architektury systemu</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {product.layers.map((layer, index) => (
                  <button
                    key={layer.title}
                    type="button"
                    onClick={() => setActiveLayerIndex(index)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      activeLayerIndex === index
                        ? 'bg-[#3A0CA3] text-white'
                        : 'bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    0{index + 1}. Warstwa
                  </button>
                ))}
              </div>
            </div>

            {activeLayer && (
              <div className="space-y-3 pt-2 border-t border-white/10">
                <h2 className="text-lg font-semibold text-white">{activeLayer.title}</h2>
                <p className="text-sm text-zinc-400 leading-relaxed">{activeLayer.summary}</p>
                <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  {activeLayer.items.map((item) => (
                    <li
                      key={item}
                      className="p-3 rounded-lg bg-[#050505] border border-white/10 text-xs text-zinc-200 leading-relaxed"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-white/10">
            <div className="py-2">
              <dt className="text-xs uppercase tracking-wider text-zinc-500">Format</dt>
              <dd className="mt-1 text-sm font-medium text-white">{product.format}</dd>
            </div>
            <div className="py-2">
              <dt className="text-xs uppercase tracking-wider text-zinc-500">Kompatybilność</dt>
              <dd className="mt-1 text-sm font-medium text-white">{product.compatibility}</dd>
            </div>
            <div className="py-2">
              <dt className="text-xs uppercase tracking-wider text-zinc-500">Aktualizacje</dt>
              <dd className="mt-1 text-sm font-medium text-white">{product.updates}</dd>
            </div>
          </dl>
        </div>

        {/* Right Sticky Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 bg-[#0D0D12] border border-white/10 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <span className="uppercase tracking-wider font-medium text-violet-300">
                {product.category}
              </span>
              <span aria-hidden="true">·</span>
              <span>{product.questTag}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.sku}</span>
            </div>

            <h1
              className="text-2xl sm:text-3xl font-semibold tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              {product.name}
            </h1>

            <p className="text-2xl font-semibold text-white tabular-nums font-mono">
              {formatPricePLN(product.price)}
            </p>
          </div>

          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
            {product.description}
          </p>

          <div className="pt-4 border-t border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-zinc-300">Liczba licencji</span>
              <div className="inline-flex items-center border border-white/15 rounded-lg bg-[#050505]">
                <button
                  type="button"
                  onClick={handleDecrease}
                  disabled={quantity <= 1}
                  aria-label="Zmniejsz ilość"
                  className="p-2.5 text-zinc-300 hover:text-white disabled:opacity-40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded-l-lg"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="w-10 text-center text-sm font-medium tabular-nums font-mono text-white">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={handleIncrease}
                  disabled={quantity >= Math.min(product.stockCount, MAX_QUANTITY_PER_ITEM)}
                  aria-label="Zwiększ ilość"
                  className="p-2.5 text-zinc-300 hover:text-white disabled:opacity-40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded-r-lg"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleAdd}
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium rounded-lg transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                  addedFeedback
                    ? 'bg-emerald-700 text-white'
                    : 'bg-[#3A0CA3] text-white hover:bg-[#4C1D95] shadow-[0_0_24px_rgba(58,12,163,0.45)]'
                }`}
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Dodano do koszyka</span>
                  </>
                ) : (
                  <span>Dodaj do koszyka</span>
                )}
              </button>

              <button
                type="button"
                onClick={handleSecondary}
                className="w-full px-4 py-3 text-sm font-medium text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                {secondaryLabel}
              </button>
            </div>

            <div className="pt-2 flex items-start gap-2.5 text-xs text-zinc-400 leading-relaxed">
              <Zap className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Natychmiastowa symulacja dostawy cyfrowej wraz z wygenerowanym kluczem dostępowym po potwierdzeniu zamówienia.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Systems */}
      {relatedProducts.length > 0 && (
        <section className="pt-10 border-t border-white/10 space-y-6">
          <h2 className="text-xl font-semibold text-white">Rozbuduj swój ekosystem</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedProducts.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectProduct(item)}
                className="group text-left bg-[#0D0D12] border border-white/10 rounded-xl overflow-hidden hover:-translate-y-0.5 hover:border-[#5B21B6]/70 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <DigitalArtwork variant={item.artworkVariant} title={item.name} />
                </div>
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-violet-300 uppercase tracking-wider">
                      {item.category}
                    </p>
                    <p className="text-sm font-semibold text-white truncate">{item.name}</p>
                  </div>
                  <span className="text-sm font-semibold text-white tabular-nums font-mono shrink-0">
                    {formatPricePLN(item.price)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Pasek zakupu na telefonie: cena i przycisk zawsze pod ręką */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-[#0B0B10]/95 backdrop-blur-md px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-zinc-400 truncate">{product.name}</p>
            <p className="text-base font-semibold text-white tabular-nums font-mono">
              {formatPricePLN(product.price * quantity)}
              {quantity > 1 && (
                <span className="ml-1.5 text-xs font-normal text-zinc-400">({quantity} szt.)</span>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            className={`shrink-0 inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium rounded-lg transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
              addedFeedback ? 'bg-emerald-700 text-white' : 'bg-[#3A0CA3] text-white hover:bg-[#4C1D95]'
            }`}
          >
            {addedFeedback ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Dodano</span>
              </>
            ) : (
              <span>Dodaj do koszyka</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

import { ArrowLeft, Check, Minus, Plus, Truck } from 'lucide-react';
import { useState } from 'react';
import { FREE_SHIPPING_THRESHOLD } from '../data/products';
import { formatPricePLN } from '../services/catalogService';
import { Product } from '../types/shop';
import { ProductImage } from './ProductImage';

interface ProductDetailViewProps {
  product: Product;
  relatedProducts: Product[];
  onBack: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow: (product: Product, quantity: number) => void;
  onSelectProduct: (product: Product) => void;
}

export function ProductDetailView({
  product,
  relatedProducts,
  onBack,
  onAddToCart,
  onBuyNow,
  onSelectProduct,
}: ProductDetailViewProps) {
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const handleDecrease = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleIncrease = () => {
    setQuantity((prev) => Math.min(product.stockCount, prev + 1));
  };

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1200);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-14">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-sm"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Wróć do katalogu</span>
        </button>
      </div>

      {/* Contiguous PDP Split Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Gallery & Specifications */}
        <div className="lg:col-span-7 space-y-6">
          <div className="aspect-[4/3] w-full bg-[#EFEEEC] rounded-xl overflow-hidden border border-zinc-200/80">
            <ProductImage src={product.image} alt={product.name} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-zinc-200">
            <div className="py-2">
              <dt className="text-xs uppercase tracking-wider text-zinc-500">Materiał</dt>
              <dd className="mt-1 text-sm font-medium text-zinc-900">{product.material}</dd>
            </div>
            <div className="py-2">
              <dt className="text-xs uppercase tracking-wider text-zinc-500">Wymiary</dt>
              <dd className="mt-1 text-sm font-medium text-zinc-900">{product.dimensions}</dd>
            </div>
            <div className="py-2">
              <dt className="text-xs uppercase tracking-wider text-zinc-500">Pochodzenie</dt>
              <dd className="mt-1 text-sm font-medium text-zinc-900">{product.origin}</dd>
            </div>
          </div>
        </div>

        {/* Right Sticky Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-zinc-200/90 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
              <span className="uppercase tracking-wider font-medium">{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>Kod: {product.sku}</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-800 font-medium">
                Dostępny ({product.stockCount} szt.)
              </span>
            </div>

            <h1
              className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900"
              style={{ textWrap: 'balance' }}
            >
              {product.name}
            </h1>

            <p className="text-2xl font-semibold text-zinc-900 tabular-nums font-mono">
              {formatPricePLN(product.price)}
            </p>
          </div>

          <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
            {product.description}
          </p>

          <div className="pt-4 border-t border-zinc-100 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-zinc-700">Ilość</span>
              <div className="inline-flex items-center border border-zinc-200 rounded-lg bg-zinc-50">
                <button
                  type="button"
                  onClick={handleDecrease}
                  disabled={quantity <= 1}
                  aria-label="Zmniejsz ilość"
                  className="p-2.5 text-zinc-700 hover:text-zinc-900 disabled:opacity-40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-l-lg"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="w-10 text-center text-sm font-medium tabular-nums font-mono text-zinc-900">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={handleIncrease}
                  disabled={quantity >= product.stockCount}
                  aria-label="Zwiększ ilość"
                  className="p-2.5 text-zinc-700 hover:text-zinc-900 disabled:opacity-40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-r-lg"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleAdd}
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium rounded-lg transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                  addedFeedback
                    ? 'bg-emerald-700 text-white'
                    : 'bg-zinc-900 text-white hover:bg-zinc-800'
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
                onClick={() => onBuyNow(product, quantity)}
                className="w-full px-4 py-3 text-sm font-medium text-zinc-900 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
              >
                Przejdź do koszyka
              </button>
            </div>

            <div className="pt-2 flex items-start gap-2.5 text-xs text-zinc-500 leading-relaxed">
              <Truck className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Darmowa dostawa symulowana od {formatPricePLN(FREE_SHIPPING_THRESHOLD)}. Odbiór osobisty w pracowni bez opłat.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Items */}
      {relatedProducts.length > 0 && (
        <section className="pt-10 border-t border-zinc-200 space-y-6">
          <h2 className="text-xl font-semibold text-zinc-900">Pozostałe produkty z katalogu</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedProducts.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectProduct(item)}
                className="group text-left bg-white border border-zinc-200/80 rounded-xl overflow-hidden hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
              >
                <div className="aspect-[4/3] bg-[#EFEEEC] overflow-hidden">
                  <ProductImage
                    src={item.image}
                    alt={item.name}
                    className="transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-zinc-500 uppercase tracking-wider">{item.category}</p>
                    <p className="text-sm font-semibold text-zinc-900 truncate">{item.name}</p>
                  </div>
                  <span className="text-sm font-semibold text-zinc-900 tabular-nums font-mono shrink-0">
                    {formatPricePLN(item.price)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

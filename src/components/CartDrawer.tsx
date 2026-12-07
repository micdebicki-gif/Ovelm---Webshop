import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_OPTIONS } from '../data/products';
import { formatPricePLN } from '../services/catalogService';
import { CartItem, Product, ShippingMethod, ShippingOption } from '../types/shop';
import { ProductImage } from './ProductImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, nextQuantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onSelectProduct: (product: Product) => void;
  onConfirmSimulation: (payload: {
    customerName: string;
    customerEmail: string;
    shippingMethod: ShippingOption;
    shippingCost: number;
    note?: string;
  }) => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onSelectProduct,
  onConfirmSimulation,
}: CartDrawerProps) {
  const [selectedShipping, setSelectedShipping] = useState<ShippingMethod>('paczkomat');
  const [customerName, setCustomerName] = useState('Anna Nowak');
  const [customerEmail, setCustomerEmail] = useState('anna.nowak@przyklad.pl');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shippingOption =
    SHIPPING_OPTIONS.find((opt) => opt.id === selectedShipping) ?? SHIPPING_OPTIONS[0];
  const qualifiesForFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
  const effectiveShippingCost =
    items.length === 0
      ? 0
      : shippingOption.cost === 0 || qualifiesForFreeShipping
        ? 0
        : shippingOption.cost;
  const total = subtotal + effectiveShippingCost;
  const missingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (!customerName.trim() || !customerEmail.trim() || !customerEmail.includes('@')) {
      setFormError('Podaj poprawne imię i adres e-mail do podsumowania symulacji.');
      return;
    }

    setFormError(null);
    onConfirmSimulation({
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      shippingMethod: shippingOption,
      shippingCost: effectiveShippingCost,
      note: note.trim() || undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      <div
        className="fixed inset-0 bg-zinc-950/40 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-zinc-200">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <h2 id="cart-drawer-title" className="text-lg font-semibold text-zinc-900">
              Koszyk
            </h2>
            <span className="text-xs text-zinc-500 tabular-nums font-mono">
              ({items.reduce((acc, i) => acc + i.quantity, 0)} szt.)
            </span>
          </div>
          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="text-xs font-medium text-zinc-500 hover:text-zinc-900 px-2 py-1 transition-colors whitespace-nowrap"
              >
                Wyczyść
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Zamknij koszyk"
              className="p-2 text-zinc-500 hover:text-zinc-900 rounded-lg hover:bg-zinc-100 transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Drawer Body */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-400">
              <ShoppingBag className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="text-base font-medium text-zinc-900">Twój koszyk jest pusty</p>
              <p className="text-sm text-zinc-500">
                Dodaj wybrany produkt z katalogu, aby przetestować koszyk i symulację zakupu.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-white bg-zinc-900 rounded-lg hover:bg-zinc-800 transition-colors"
            >
              Wróć do katalogu
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Free shipping note */}
              <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200/80 text-xs text-zinc-600">
                {qualifiesForFreeShipping ? (
                  <span className="font-medium text-emerald-800">
                    Kwalifikujesz się do darmowej dostawy w symulacji.
                  </span>
                ) : (
                  <span>
                    Brakuje{' '}
                    <strong className="font-mono tabular-nums text-zinc-900">
                      {formatPricePLN(missingForFreeShipping)}
                    </strong>{' '}
                    do darmowej dostawy kurierem lub do Paczkomatu.
                  </span>
                )}
              </div>

              {/* Cart Items */}
              <ul className="divide-y divide-zinc-200/80">
                {items.map(({ product, quantity }) => (
                  <li key={product.id} className="py-4 first:pt-0 flex gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectProduct(product);
                        onClose();
                      }}
                      className="w-24 aspect-[4/3] bg-[#EFEEEC] rounded-lg overflow-hidden shrink-0 border border-zinc-200/70"
                    >
                      <ProductImage src={product.image} alt={product.name} />
                    </button>

                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectProduct(product);
                              onClose();
                            }}
                            className="text-sm font-semibold text-zinc-900 hover:text-blue-800 text-left line-clamp-1"
                          >
                            {product.name}
                          </button>
                          <p className="text-xs text-zinc-500 tabular-nums font-mono mt-0.5">
                            {formatPricePLN(product.price)} / szt.
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id)}
                          aria-label={`Usuń ${product.name} z koszyka`}
                          className="p-1.5 text-zinc-400 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors shrink-0"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-zinc-200 rounded-md bg-zinc-50">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                            aria-label={`Zmniejsz ilość produktu ${product.name}`}
                            className="p-1.5 text-zinc-700 hover:text-zinc-900 transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="w-8 text-center text-xs font-medium tabular-nums font-mono text-zinc-900">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                            disabled={quantity >= product.stockCount}
                            aria-label={`Zwiększ ilość produktu ${product.name}`}
                            className="p-1.5 text-zinc-700 hover:text-zinc-900 disabled:opacity-40 transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-zinc-900 tabular-nums font-mono">
                          {formatPricePLN(product.price * quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Shipping Method */}
              <div className="pt-4 border-t border-zinc-200 space-y-3">
                <h3 className="text-xs uppercase tracking-wider font-medium text-zinc-500">
                  Sposób dostawy (symulacja)
                </h3>
                <div className="space-y-2">
                  {SHIPPING_OPTIONS.map((option) => {
                    const isSelected = selectedShipping === option.id;
                    const displayCost =
                      option.cost === 0 || qualifiesForFreeShipping ? 0 : option.cost;
                    return (
                      <label
                        key={option.id}
                        className={`flex items-center justify-between gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                          isSelected
                            ? 'border-zinc-900 bg-zinc-50'
                            : 'border-zinc-200 hover:border-zinc-300'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <input
                            type="radio"
                            name="shippingMethod"
                            value={option.id}
                            checked={isSelected}
                            onChange={() => setSelectedShipping(option.id)}
                            className="accent-zinc-900"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-zinc-900 truncate">
                              {option.label}
                            </p>
                            <p className="text-xs text-zinc-500">{option.eta}</p>
                          </div>
                        </div>
                        <span className="text-xs font-semibold tabular-nums font-mono text-zinc-900 shrink-0">
                          {formatPricePLN(displayCost)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Simulation Buyer Details */}
              <div className="pt-4 border-t border-zinc-200 space-y-3">
                <h3 className="text-xs uppercase tracking-wider font-medium text-zinc-500">
                  Dane do potwierdzenia symulacji
                </h3>
                <div className="space-y-2.5">
                  <div>
                    <label htmlFor="sim-name" className="block text-xs font-medium text-zinc-700 mb-1">
                      Imię i nazwisko
                    </label>
                    <input
                      id="sim-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      required
                      className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                    />
                  </div>
                  <div>
                    <label htmlFor="sim-email" className="block text-xs font-medium text-zinc-700 mb-1">
                      Adres e-mail
                    </label>
                    <input
                      id="sim-email"
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      required
                      className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                    />
                  </div>
                  <div>
                    <label htmlFor="sim-note" className="block text-xs font-medium text-zinc-700 mb-1">
                      Uwagi (opcjonalnie)
                    </label>
                    <input
                      id="sim-note"
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Np. kod do domofonu lub preferowana godzina"
                      className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900"
                    />
                  </div>
                </div>
                {formError && (
                  <p className="text-xs text-red-700 font-medium" role="alert">
                    {formError}
                  </p>
                )}
              </div>
            </div>

            {/* Summary Footer */}
            <div className="px-6 py-5 border-t border-zinc-200 bg-zinc-50/80 space-y-4">
              <div className="space-y-1.5 text-sm">
                <div className="flex items-center justify-between text-zinc-600">
                  <span>Wartość produktów</span>
                  <span className="tabular-nums font-mono">{formatPricePLN(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-zinc-600">
                  <span>Dostawa ({shippingOption.label})</span>
                  <span className="tabular-nums font-mono">
                    {formatPricePLN(effectiveShippingCost)}
                  </span>
                </div>
                <div className="pt-2 border-t border-zinc-200 flex items-center justify-between text-base font-semibold text-zinc-900">
                  <span>Suma</span>
                  <span className="tabular-nums font-mono">{formatPricePLN(total)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 text-sm font-medium text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
              >
                Potwierdź symulację zakupu
              </button>
            </div>
          </form>
        )}
      </aside>
    </div>
  );
}

import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useModal } from '../lib/useModal';
import { formatPricePLN } from '../services/catalogService';
import { MAX_QUANTITY_PER_ITEM } from '../services/orderService';
import { CartItem, DeliveryTierId, Product, ShippingOption } from '../types/shop';
import { DigitalArtwork } from './DigitalArtwork';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  shippingOptions: ShippingOption[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, nextQuantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onSelectProduct: (product: Product) => void;
  userEmail: string | null;
  onRequireLogin: () => void;
  onConfirmSimulation: (payload: {
    customerName: string;
    customerEmail: string;
    shippingMethod: ShippingOption;
    note?: string;
  }) => Promise<void>;
}

export function CartDrawer({
  isOpen,
  items,
  shippingOptions,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onSelectProduct,
  userEmail,
  onRequireLogin,
  onConfirmSimulation,
}: CartDrawerProps) {
  const [selectedShipping, setSelectedShipping] = useState<DeliveryTierId>('instant');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState(userEmail ?? '');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const dialogRef = useModal(isOpen, onClose);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shippingOption =
    shippingOptions.find((opt) => opt.id === selectedShipping) ?? shippingOptions[0];
  const effectiveShippingCost = items.length === 0 ? 0 : (shippingOption?.cost ?? 0);
  const total = subtotal + effectiveShippingCost;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || isSubmitting) return;

    if (!userEmail) {
      onRequireLogin();
      return;
    }

    if (!shippingOption) {
      setFormError('Nie udało się wczytać wariantów dostawy. Odśwież stronę i spróbuj ponownie.');
      return;
    }

    if (!customerName.trim() || !customerEmail.trim() || !customerEmail.includes('@')) {
      setFormError('Podaj poprawne imię i adres e-mail do potwierdzenia symulacji.');
      return;
    }

    setFormError(null);
    setIsSubmitting(true);
    try {
      await onConfirmSimulation({
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        shippingMethod: shippingOption,
        note: selectedShipping === 'onboarding' ? note.trim() || undefined : undefined,
      });
      setNote('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Nie udało się zapisać zamówienia.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      ref={dialogRef}
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-md bg-[#0B0B10] h-full flex flex-col shadow-2xl border-l border-white/10">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <h2 id="cart-drawer-title" className="text-lg font-semibold text-white">
              Koszyk
            </h2>
            <span className="text-xs text-zinc-400 tabular-nums font-mono">
              ({items.reduce((acc, i) => acc + i.quantity, 0)} szt.)
            </span>
          </div>
          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="text-xs font-medium text-zinc-400 hover:text-white px-2 py-1 transition-colors whitespace-nowrap"
              >
                Wyczyść
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              data-autofocus
              aria-label="Zamknij koszyk"
              className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Drawer Body */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-violet-300">
              <ShoppingBag className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="text-base font-medium text-white">Twój koszyk jest pusty</p>
              <p className="text-sm text-zinc-400">
                Dodaj szablon Notion, system Second Brain lub agenta AI, aby przetestować zakup.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-white bg-[#3A0CA3] hover:bg-[#4C1D95] rounded-lg transition-colors"
            >
              Wróć do katalogu
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Cart Items */}
              <ul className="divide-y divide-white/10">
                {items.map(({ product, quantity }) => (
                  <li key={product.id} className="py-4 first:pt-0 flex gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectProduct(product);
                        onClose();
                      }}
                      className="w-24 aspect-[4/3] rounded-lg overflow-hidden shrink-0 border border-white/10"
                    >
                      <DigitalArtwork variant={product.artworkVariant} title={product.name} />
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
                            className="text-sm font-semibold text-white hover:text-violet-300 text-left line-clamp-1"
                          >
                            {product.name}
                          </button>
                          <p className="text-xs text-zinc-400 tabular-nums font-mono mt-0.5">
                            {formatPricePLN(product.price)} / licencja
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id)}
                          aria-label={`Usuń ${product.name} z koszyka`}
                          className="p-1.5 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-md transition-colors shrink-0"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-white/15 rounded-md bg-[#050505]">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                            aria-label={`Zmniejsz ilość produktu ${product.name}`}
                            className="p-1.5 text-zinc-300 hover:text-white transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="w-8 text-center text-xs font-medium tabular-nums font-mono text-white">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                            disabled={quantity >= Math.min(product.stockCount, MAX_QUANTITY_PER_ITEM)}
                            aria-label={`Zwiększ ilość produktu ${product.name}`}
                            className="p-1.5 text-zinc-300 hover:text-white disabled:opacity-40 transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-white tabular-nums font-mono">
                          {formatPricePLN(product.price * quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Delivery Tier */}
              <div className="pt-4 border-t border-white/10 space-y-3">
                <h3 className="text-xs uppercase tracking-wider font-medium text-zinc-400">
                  Forma dostępu cyfrowego
                </h3>
                <div className="space-y-2">
                  {shippingOptions.map((option) => {
                    const isSelected = selectedShipping === option.id;
                    return (
                      <label
                        key={option.id}
                        className={`flex items-start justify-between gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                          isSelected
                            ? 'border-[#5B21B6] bg-[#3A0CA3]/20'
                            : 'border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <input
                            type="radio"
                            name="shippingMethod"
                            value={option.id}
                            checked={isSelected}
                            onChange={() => setSelectedShipping(option.id)}
                            className="accent-violet-500 mt-1 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-white leading-snug break-words">
                              {option.label}
                            </p>
                            <p className="text-xs text-zinc-400 mt-0.5">{option.eta}</p>
                          </div>
                        </div>
                        <span className="text-xs font-semibold tabular-nums font-mono text-white text-right shrink-0 pt-0.5">
                          {formatPricePLN(option.cost)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Buyer Details (logged-in users only) */}
              {userEmail && (
                <div className="pt-4 border-t border-white/10 space-y-3">
                  <h3 className="text-xs uppercase tracking-wider font-medium text-zinc-400">
                    Dane do symulacji dostępu
                  </h3>
                  <div className="space-y-2.5">
                    <div>
                      <label htmlFor="sim-name" className="block text-xs font-medium text-zinc-300 mb-1">
                        Imię i nazwisko
                      </label>
                      <input
                        id="sim-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        required
                        className="w-full px-3 py-2 text-sm bg-[#050505] border border-white/15 rounded-lg text-white focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="sim-email" className="block text-xs font-medium text-zinc-300 mb-1">
                        Adres e-mail
                      </label>
                      <input
                        id="sim-email"
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        required
                        className="w-full px-3 py-2 text-sm bg-[#050505] border border-white/15 rounded-lg text-white focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    {selectedShipping === 'onboarding' && (
                      <div>
                        <label htmlFor="sim-note" className="block text-xs font-medium text-zinc-300 mb-1">
                          Uwagi (opcjonalnie)
                        </label>
                        <input
                          id="sim-note"
                          type="text"
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          placeholder="Np. preferowany termin sesji wdrożeniowej"
                          className="w-full px-3 py-2 text-sm bg-[#050505] border border-white/15 rounded-lg text-white placeholder:text-zinc-400 focus:outline-none focus:border-violet-500"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Summary Footer */}
            <div className="px-6 py-5 border-t border-white/10 bg-[#050505] space-y-4">
              <div className="space-y-1.5 text-sm">
                <div className="flex items-center justify-between text-zinc-400">
                  <span>Wartość licencji</span>
                  <span className="tabular-nums font-mono">{formatPricePLN(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-zinc-400">
                  <span>Dostęp / wdrożenie</span>
                  <span className="tabular-nums font-mono">
                    {formatPricePLN(effectiveShippingCost)}
                  </span>
                </div>
                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-base font-semibold text-white">
                  <span>Suma</span>
                  <span className="tabular-nums font-mono">{formatPricePLN(total)}</span>
                </div>
              </div>

              {formError && (
                <p className="text-xs text-red-400 font-medium" role="alert">
                  {formError}
                </p>
              )}

              <p className="text-xs text-amber-300 font-mono">SYMULACJA — nie pobieramy płatności.</p>

              {userEmail ? (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 px-4 text-sm font-medium text-white bg-[#3A0CA3] hover:bg-[#4C1D95] rounded-lg shadow-[0_0_24px_rgba(58,12,163,0.45)] disabled:opacity-60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                >
                  {isSubmitting ? 'Zapisuję zamówienie…' : 'Potwierdź symulację zakupu'}
                </button>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-zinc-300">Zaloguj się, aby potwierdzić zakup.</p>
                  <button
                    type="button"
                    onClick={onRequireLogin}
                    className="w-full py-3 px-4 text-sm font-medium text-white bg-[#3A0CA3] hover:bg-[#4C1D95] rounded-lg shadow-[0_0_24px_rgba(58,12,163,0.45)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                  >
                    Zaloguj się
                  </button>
                </div>
              )}
            </div>
          </form>
        )}
      </aside>
    </div>
  );
}

import { ArrowLeft, Check, CheckCircle2, Copy, KeyRound, Receipt } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { formatPricePLN } from '../services/catalogService';
import { SimulationOrder } from '../types/shop';
import { DigitalArtwork } from './DigitalArtwork';

interface SimulationConfirmationViewProps {
  order: SimulationOrder;
  onReturnToCatalog: () => void;
  onShowOrders: () => void;
}

export function SimulationConfirmationView({
  order,
  onReturnToCatalog,
  onShowOrders,
}: SimulationConfirmationViewProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopyKey = async () => {
    try {
      await navigator.clipboard.writeText(order.licenseKey);
      setCopied(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <div className="bg-[#0D0D12] border border-white/10 rounded-2xl p-6 sm:p-10 space-y-8 shadow-[0_0_60px_rgba(58,12,163,0.2)]">
        {/* Confirmation Header */}
        <div className="space-y-3 pb-6 border-b border-white/10">
          <div className="inline-flex items-center gap-2 text-emerald-400 text-sm font-medium">
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>SYMULACJA — potwierdzenie zamówienia cyfrowego</span>
          </div>

          <h1
            className="text-2xl sm:text-3xl font-semibold tracking-tight text-white"
            style={{ textWrap: 'balance' }}
          >
            Gotowe, {order.customerName}. Twój zestaw narzędzi został odblokowany w symulacji.
          </h1>

          <p className="text-sm text-zinc-400 leading-relaxed">
            To jest symulacja sklepu — nie pobrano żadnej płatności. Poniżej znajduje się podsumowanie zamówienia oraz wygenerowany klucz testowy do produktów.
          </p>
        </div>

        {/* Simulated Digital Key Box */}
        <div className="p-4 rounded-xl obsidian-gradient-surface border border-[#5B21B6]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <KeyRound className="w-5 h-5 text-violet-300 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-wider text-violet-300">
                Testowy klucz dostępu
              </p>
              <p className="font-mono text-sm font-medium text-white tabular-nums break-all">
                {order.licenseKey}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleCopyKey()}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-100 bg-white/10 hover:bg-white/15 border border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Skopiowano</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kopiuj klucz</span>
              </>
            )}
          </button>
        </div>

        {/* Order Metadata Grid */}
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-6 border-b border-white/10 text-sm">
          <div>
            <dt className="text-xs uppercase tracking-wider text-zinc-400">Numer symulacji</dt>
            <dd className="mt-1 font-mono font-medium text-white tabular-nums">
              {order.orderNumber}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-zinc-400">Data utworzenia</dt>
            <dd className="mt-1 text-zinc-200 tabular-nums">{order.createdAt}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-zinc-400">Adres dostępu</dt>
            <dd className="mt-1 text-zinc-200 truncate">{order.customerEmail}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-zinc-400">Wariant</dt>
            <dd className="mt-1 text-zinc-200">{order.shippingMethod.label}</dd>
          </div>
        </dl>

        {order.note && (
          <div className="p-3.5 rounded-lg bg-[#050505] border border-white/10 text-sm text-zinc-300">
            <span className="font-medium text-white">Uwagi:</span> {order.note}
          </div>
        )}

        {/* Itemized Receipt */}
        <div className="space-y-4">
          <h2 className="text-sm uppercase tracking-wider font-medium text-zinc-400">
            Odblokowane systemy cyfrowe
          </h2>
          <ul className="divide-y divide-white/10">
            {order.items.map(({ product, quantity }) => (
              <li key={product.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-16 aspect-[4/3] rounded-md overflow-hidden shrink-0 border border-white/10">
                    <DigitalArtwork variant={product.artworkVariant} title={product.name} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{product.name}</p>
                    <p className="text-xs text-zinc-400 tabular-nums font-mono">
                      {quantity} × {formatPricePLN(product.price)}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-white tabular-nums font-mono shrink-0">
                  {formatPricePLN(product.price * quantity)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Totals */}
        <div className="pt-5 border-t border-white/10 space-y-2 text-sm">
          <div className="flex items-center justify-between text-zinc-400">
            <span>Suma licencji</span>
            <span className="tabular-nums font-mono">{formatPricePLN(order.subtotal)}</span>
          </div>
          <div className="flex items-center justify-between text-zinc-400">
            <span>Dostęp / wdrożenie</span>
            <span className="tabular-nums font-mono">{formatPricePLN(order.shippingCost)}</span>
          </div>
          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-lg font-semibold text-white">
            <span>Suma końcowa</span>
            <span className="tabular-nums font-mono">{formatPricePLN(order.total)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={onShowOrders}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#3A0CA3] hover:bg-[#4C1D95] rounded-lg transition-colors whitespace-nowrap"
          >
            <Receipt className="w-4 h-4" aria-hidden="true" />
            <span>Zobacz moje zamówienia</span>
          </button>
          <button
            type="button"
            onClick={onReturnToCatalog}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-zinc-200 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Wróć do katalogu</span>
          </button>
        </div>
      </div>
    </div>
  );
}

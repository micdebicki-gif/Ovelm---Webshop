import { ArrowLeft, CheckCircle2, RotateCcw } from 'lucide-react';
import { formatPricePLN } from '../services/catalogService';
import { SimulationOrder } from '../types/shop';
import { ProductImage } from './ProductImage';

interface SimulationConfirmationViewProps {
  order: SimulationOrder;
  onReturnToCatalog: () => void;
}

export function SimulationConfirmationView({
  order,
  onReturnToCatalog,
}: SimulationConfirmationViewProps) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <div className="bg-white border border-zinc-200/90 rounded-2xl p-6 sm:p-10 space-y-8 shadow-sm">
        {/* Confirmation Header */}
        <div className="space-y-3 pb-6 border-b border-zinc-200">
          <div className="inline-flex items-center gap-2 text-emerald-800 text-sm font-medium">
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Potwierdzenie symulacji zamówienia</span>
          </div>

          <h1
            className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900"
            style={{ textWrap: 'balance' }}
          >
            Dziękujemy, {order.customerName}. Zamówienie testowe zostało zapisane.
          </h1>

          <p className="text-sm text-zinc-600 leading-relaxed">
            To jest symulacja sklepu — żadna płatność nie została pobrana ani przesyłka nadana. Poniżej znajduje się pełne zestawienie zrealizowanego testu.
          </p>
        </div>

        {/* Order Metadata Grid */}
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-6 border-b border-zinc-200 text-sm">
          <div>
            <dt className="text-xs uppercase tracking-wider text-zinc-500">Numer symulacji</dt>
            <dd className="mt-1 font-mono font-medium text-zinc-900 tabular-nums">
              {order.orderNumber}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-zinc-500">Data utworzenia</dt>
            <dd className="mt-1 text-zinc-900 tabular-nums">{order.createdAt}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-zinc-500">Kontakt</dt>
            <dd className="mt-1 text-zinc-900 truncate">{order.customerEmail}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-zinc-500">Dostawa</dt>
            <dd className="mt-1 text-zinc-900">{order.shippingMethod.label}</dd>
          </div>
        </dl>

        {order.note && (
          <div className="p-3.5 rounded-lg bg-zinc-50 border border-zinc-200/80 text-sm text-zinc-700">
            <span className="font-medium text-zinc-900">Uwagi:</span> {order.note}
          </div>
        )}

        {/* Itemized Receipt */}
        <div className="space-y-4">
          <h2 className="text-sm uppercase tracking-wider font-medium text-zinc-500">
            Pozycje zamówienia
          </h2>
          <ul className="divide-y divide-zinc-200/80">
            {order.items.map(({ product, quantity }) => (
              <li key={product.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-16 aspect-[4/3] bg-[#EFEEEC] rounded-md overflow-hidden shrink-0 border border-zinc-200/60">
                    <ProductImage src={product.image} alt={product.name} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-zinc-900 truncate">{product.name}</p>
                    <p className="text-xs text-zinc-500 tabular-nums font-mono">
                      {quantity} × {formatPricePLN(product.price)}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-zinc-900 tabular-nums font-mono shrink-0">
                  {formatPricePLN(product.price * quantity)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Totals */}
        <div className="pt-5 border-t border-zinc-200 space-y-2 text-sm">
          <div className="flex items-center justify-between text-zinc-600">
            <span>Suma produktów</span>
            <span className="tabular-nums font-mono">{formatPricePLN(order.subtotal)}</span>
          </div>
          <div className="flex items-center justify-between text-zinc-600">
            <span>Dostawa ({order.shippingMethod.label})</span>
            <span className="tabular-nums font-mono">{formatPricePLN(order.shippingCost)}</span>
          </div>
          <div className="pt-2 border-t border-zinc-200 flex items-center justify-between text-lg font-semibold text-zinc-900">
            <span>Suma końcowa</span>
            <span className="tabular-nums font-mono">{formatPricePLN(order.total)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={onReturnToCatalog}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Wróć do katalogu</span>
          </button>
          <button
            type="button"
            onClick={onReturnToCatalog}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Nowa symulacja</span>
          </button>
        </div>
      </div>
    </div>
  );
}

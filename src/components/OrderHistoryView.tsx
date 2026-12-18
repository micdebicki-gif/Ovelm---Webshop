import { ArrowLeft } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { formatPricePLN } from '../services/catalogService';
import { fetchOrders, OrderHistoryEntry } from '../services/orderService';

interface OrderHistoryViewProps {
  onReturnToCatalog: () => void;
}

export function OrderHistoryView({ onReturnToCatalog }: OrderHistoryViewProps) {
  const [orders, setOrders] = useState<OrderHistoryEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    setOrders(null);
    try {
      setOrders(await fetchOrders());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się pobrać zamówień.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 space-y-6">
      <button
        type="button"
        onClick={onReturnToCatalog}
        className="inline-flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Wróć do katalogu</span>
      </button>

      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">Moje zamówienia</h1>
        <p className="mt-1 text-sm text-zinc-400">
          SYMULACJA — żadna płatność nie została pobrana.
        </p>
      </div>

      {error ? (
        <div className="bg-[#0D0D12] border border-white/10 rounded-xl p-8 text-center space-y-4">
          <p className="text-sm text-red-400" role="alert">{error}</p>
          <button
            type="button"
            onClick={() => void load()}
            className="px-4 py-2 text-sm font-medium text-white bg-[#3A0CA3] hover:bg-[#4C1D95] rounded-lg"
          >
            Spróbuj ponownie
          </button>
        </div>
      ) : orders === null ? (
        <p className="text-sm text-zinc-400">Wczytywanie zamówień…</p>
      ) : orders.length === 0 ? (
        <div className="bg-[#0D0D12] border border-white/10 rounded-xl p-8 text-center space-y-4">
          <p className="text-sm text-zinc-400">Nie masz jeszcze żadnych zamówień.</p>
          <button
            type="button"
            onClick={onReturnToCatalog}
            className="px-4 py-2 text-sm font-medium text-white bg-[#3A0CA3] hover:bg-[#4C1D95] rounded-lg"
          >
            Zobacz produkty
          </button>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => (
            <li key={order.id} className="bg-[#0D0D12] border border-white/10 rounded-xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-sm font-medium text-white">{order.orderNumber}</span>
                <span className="text-xs text-zinc-400">{order.createdAt}</span>
              </div>
              <ul className="text-sm text-zinc-300 space-y-1">
                {order.items.map((item) => (
                  <li key={item.productId} className="flex justify-between gap-4">
                    <span className="min-w-0 truncate">
                      {item.quantity} × {item.name}
                    </span>
                    <span className="font-mono tabular-nums shrink-0">
                      {formatPricePLN(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-mono text-xs text-violet-300">{order.licenseKey}</span>
                <span className="text-zinc-400">
                  dostęp {formatPricePLN(order.shippingCost)} ·{' '}
                  <span className="font-semibold text-white">razem {formatPricePLN(order.total)}</span>
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

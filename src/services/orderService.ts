import { getSupabase } from '../lib/supabaseClient';
import { CartItem, DeliveryTierId } from '../types/shop';

/** Limit ilości jednej pozycji, taki sam jak w funkcji `place_order` w bazie. */
export const MAX_QUANTITY_PER_ITEM = 10;

export interface PlaceOrderInput {
  items: CartItem[];
  deliveryOptionId: DeliveryTierId;
  customerName: string;
  customerEmail: string;
  note?: string;
}

/** Dane wyliczone i zapisane przez bazę. Kwoty w złotych. */
export interface PlacedOrder {
  orderNumber: string;
  licenseKey: string;
  createdAt: string;
  subtotal: number;
  shippingCost: number;
  total: number;
}

export interface OrderHistoryEntry extends PlacedOrder {
  id: string;
  items: Array<{ productId: string; name: string; quantity: number; unitPrice: number }>;
}

interface PlaceOrderResult {
  order_number: string;
  license_key: string;
  created_at: string;
  subtotal_cents: number;
  delivery_cost_cents: number;
  total_cents: number;
}

interface OrderRow extends PlaceOrderResult {
  id: string;
  order_items: Array<{
    product_id: string;
    product_name: string;
    quantity: number;
    unit_price_cents: number;
  }>;
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('pl-PL', { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(value)
  );
}

function mapOrder(row: PlaceOrderResult): PlacedOrder {
  return {
    orderNumber: row.order_number,
    licenseKey: row.license_key,
    createdAt: formatDate(row.created_at),
    subtotal: row.subtotal_cents / 100,
    shippingCost: row.delivery_cost_cents / 100,
    total: row.total_cents / 100,
  };
}

function translate(message: string): string {
  if (message.includes('not_authenticated')) return 'Sesja wygasła. Zaloguj się ponownie.';
  if (message.includes('empty_cart')) return 'Koszyk jest pusty.';
  if (message.includes('invalid_delivery_option')) return 'Wybrany wariant dostawy jest niedostępny.';
  if (message.includes('unknown_product')) return 'Jeden z produktów nie istnieje już w katalogu.';
  if (message.includes('out_of_stock')) return 'Jeden z produktów jest niedostępny.';
  if (message.includes('invalid_quantity')) return `Dozwolona ilość to od 1 do ${MAX_QUANTITY_PER_ITEM} sztuk.`;
  return `Nie udało się zapisać zamówienia: ${message}`;
}

/** Zapisuje zamówienie w jednej transakcji. Ceny i właściciela ustala baza, nie przeglądarka. */
export async function placeOrder(input: PlaceOrderInput): Promise<PlacedOrder> {
  const { data, error } = await getSupabase().rpc('place_order', {
    p_items: input.items.map((item) => ({ product_id: item.product.id, quantity: item.quantity })),
    p_delivery_option_id: input.deliveryOptionId,
    p_customer_name: input.customerName,
    p_customer_email: input.customerEmail,
    p_note: input.note ?? null,
  });

  if (error) throw new Error(translate(error.message));
  return mapOrder(data as PlaceOrderResult);
}

/** Historia zamówień zalogowanego użytkownika. Cudze wiersze odcina RLS w bazie. */
export async function fetchOrders(): Promise<OrderHistoryEntry[]> {
  const { data, error } = await getSupabase()
    .from('orders')
    .select('*, order_items(*)')
    .order('created_at', { ascending: false });

  if (error) throw new Error(`Błąd pobierania zamówień: ${error.message}`);

  return (data as OrderRow[]).map((row) => ({
    ...mapOrder(row),
    id: row.id,
    items: row.order_items.map((item) => ({
      productId: item.product_id,
      name: item.product_name,
      quantity: item.quantity,
      unitPrice: item.unit_price_cents / 100,
    })),
  }));
}

import { CartItem } from '../types/shop';

// Prefiks, bo wszystkie strony micdebicki-gif.github.io dzielą pamięć przeglądarki.
const KEY = 'ovelm-cart';

export interface StoredCartLine {
  id: string;
  quantity: number;
}

/** Tylko id i ilość; produkt i cenę bierzemy zawsze z bazy. */
export function loadCart(): StoredCartLine[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    if (!Array.isArray(data)) return [];
    return data.filter(
      (line): line is StoredCartLine =>
        typeof line?.id === 'string' && Number.isInteger(line?.quantity) && line.quantity > 0
    );
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]): void {
  try {
    const lines = items.map(({ product, quantity }) => ({ id: product.id, quantity }));
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    // Pamięć zablokowana: koszyk działa do odświeżenia.
  }
}

export function clearStoredCart(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // jw.
  }
}

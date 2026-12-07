import { INITIAL_PRODUCTS } from '../data/products';
import { Product, ProductCategory } from '../types/shop';

export interface CatalogQueryParams {
  category?: ProductCategory | 'Wszystkie';
  search?: string;
}

/**
 * Osobna funkcja do pobierania katalogu produktów.
 * Obecnie zwraca sześć przykładowych produktów zapisanych lokalnie w kodzie.
 *
 * Docelowe podłączenie do Supabase:
 * 1. Zainstaluj `@supabase/supabase-js` i utwórz klienta w `src/lib/supabaseClient.ts`.
 * 2. Zamień ciało funkcji na zapytanie:
 *    let query = supabase.from('products').select('*').order('price', { ascending: true });
 *    if (params?.category && params.category !== 'Wszystkie') {
 *      query = query.eq('category', params.category);
 *    }
 *    const { data, error } = await query;
 *    if (error) throw error;
 *    return data as Product[];
 */
export async function fetchCatalog(params?: CatalogQueryParams): Promise<Product[]> {
  // Krótkie, kontrolowane opóźnienie symulujące asynchroniczne pobranie z bazy danych
  await new Promise((resolve) => setTimeout(resolve, 120));

  let items = [...INITIAL_PRODUCTS];

  if (params?.category && params.category !== 'Wszystkie') {
    items = items.filter((item) => item.category === params.category);
  }

  if (params?.search && params.search.trim().length > 0) {
    const query = params.search.trim().toLowerCase();
    items = items.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.shortDescription.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
    );
  }

  return items;
}

/**
 * Pobiera szczegóły pojedynczego produktu na podstawie identyfikatora.
 * Przygotowana do późniejszego zastąpienia przez:
 * `supabase.from('products').select('*').eq('id', productId).single()`
 */
export async function fetchProductById(productId: string): Promise<Product | null> {
  const catalog = await fetchCatalog();
  return catalog.find((item) => item.id === productId) ?? null;
}

export function formatPricePLN(value: number): string {
  return new Intl.NumberFormat('pl-PL', {
    style: 'currency',
    currency: 'PLN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

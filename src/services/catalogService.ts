import { getSupabase } from '../lib/supabaseClient';
import {
  ArtworkVariant,
  DeliveryTierId,
  Product,
  ProductCategory,
  ProductModuleLayer,
  ShippingOption,
} from '../types/shop';

export interface CatalogQueryParams {
  category?: ProductCategory | 'Wszystkie';
  search?: string;
}

/** Wiersz tabeli `products` (patrz Supabase/01_schemat.sql). Ceny w groszach. */
interface ProductRow {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  price_cents: number;
  currency: 'PLN';
  short_description: string;
  description: string;
  artwork_variant: ArtworkVariant;
  format: string;
  compatibility: string;
  updates: string;
  in_stock: boolean;
  stock_count: number;
  sku: string;
  quest_tag: string;
  layers: ProductModuleLayer[];
}

interface DeliveryOptionRow {
  id: DeliveryTierId;
  label: string;
  eta: string;
  price_cents: number;
}

function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    price: row.price_cents / 100,
    currency: row.currency,
    shortDescription: row.short_description,
    description: row.description,
    artworkVariant: row.artwork_variant,
    format: row.format,
    compatibility: row.compatibility,
    updates: row.updates,
    inStock: row.in_stock,
    stockCount: row.stock_count,
    sku: row.sku,
    questTag: row.quest_tag,
    layers: row.layers,
  };
}

export async function fetchCatalog(params?: CatalogQueryParams): Promise<Product[]> {
  let query = getSupabase().from('products').select('*').order('id');

  if (params?.category && params.category !== 'Wszystkie') {
    query = query.eq('category', params.category);
  }

  const { data, error } = await query;
  if (error) throw new Error(`Błąd pobierania katalogu: ${error.message}`);

  let items = (data as ProductRow[]).map(mapProduct);

  if (params?.search && params.search.trim().length > 0) {
    const needle = params.search.trim().toLowerCase();
    items = items.filter(
      (item) =>
        item.name.toLowerCase().includes(needle) ||
        item.shortDescription.toLowerCase().includes(needle) ||
        item.category.toLowerCase().includes(needle)
    );
  }

  return items;
}

export async function fetchProductById(productId: string): Promise<Product | null> {
  const { data, error } = await getSupabase()
    .from('products')
    .select('*')
    .eq('id', productId)
    .maybeSingle();

  if (error) throw new Error(`Błąd pobierania produktu: ${error.message}`);
  return data ? mapProduct(data as ProductRow) : null;
}

export async function fetchShippingOptions(): Promise<ShippingOption[]> {
  const { data, error } = await getSupabase()
    .from('delivery_options')
    .select('*')
    .order('price_cents');

  if (error) throw new Error(`Błąd pobierania wariantów dostawy: ${error.message}`);

  return (data as DeliveryOptionRow[]).map((row) => ({
    id: row.id,
    label: row.label,
    eta: row.eta,
    cost: row.price_cents / 100,
  }));
}

export function formatPricePLN(value: number): string {
  return new Intl.NumberFormat('pl-PL', {
    style: 'currency',
    currency: 'PLN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

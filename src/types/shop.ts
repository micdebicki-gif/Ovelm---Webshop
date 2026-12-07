export type ProductCategory = 'Biurko' | 'Stół' | 'Wnętrze';

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  price: number;
  currency: 'PLN';
  shortDescription: string;
  description: string;
  image: string;
  material: string;
  dimensions: string;
  origin: string;
  inStock: boolean;
  stockCount: number;
  sku: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type ShippingMethod = 'paczkomat' | 'kurier' | 'odbior';

export interface ShippingOption {
  id: ShippingMethod;
  label: string;
  eta: string;
  cost: number;
}

export interface SimulationOrder {
  orderNumber: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  customerName: string;
  customerEmail: string;
  shippingMethod: ShippingOption;
  note?: string;
}

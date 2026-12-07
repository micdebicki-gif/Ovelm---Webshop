export type ProductCategory = 'Notion' | 'Second Brain' | 'Agenci AI';

export type ArtworkVariant =
  | 'notion-kit'
  | 'second-brain'
  | 'agent-research'
  | 'notion-studio'
  | 'zettelkasten'
  | 'agent-suite';

export interface ProductModuleLayer {
  title: string;
  summary: string;
  items: string[];
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  price: number;
  currency: 'PLN';
  shortDescription: string;
  description: string;
  artworkVariant: ArtworkVariant;
  format: string;
  compatibility: string;
  updates: string;
  inStock: boolean;
  stockCount: number;
  sku: string;
  questTag: string;
  layers: ProductModuleLayer[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type DeliveryTierId = 'instant' | 'onboarding';

export interface ShippingOption {
  id: DeliveryTierId;
  label: string;
  eta: string;
  cost: number;
}

export interface SimulationOrder {
  orderNumber: string;
  licenseKey: string;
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

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Session } from '@supabase/supabase-js';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { CatalogView, SortOption } from './components/CatalogView';
import { Footer } from './components/Footer';
import { GeometricIntro } from './components/GeometricIntro';
import { Header } from './components/Header';
import { ProductDetailView } from './components/ProductDetailView';
import { SimulationConfirmationView } from './components/SimulationConfirmationView';
import { signOut, watchSession } from './services/authService';
import { fetchCatalog, fetchShippingOptions } from './services/catalogService';
import {
  CartItem,
  Product,
  ProductCategory,
  ShippingOption,
  SimulationOrder,
} from './types/shop';

type ActiveView = 'catalog' | 'detail' | 'confirmation';

export default function App() {
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [session, setSession] = useState<Session | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);

  const [activeView, setActiveView] = useState<ActiveView>('catalog');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [exploredProductIds, setExploredProductIds] = useState<string[]>([]);
  const [confirmedOrder, setConfirmedOrder] = useState<SimulationOrder | null>(null);

  const [activeCategory, setActiveCategory] = useState<ProductCategory | 'Wszystkie'>('Wszystkie');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('default');

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  const loadCatalog = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [catalog, delivery] = await Promise.all([fetchCatalog(), fetchShippingOptions()]);
      setProducts(catalog);
      setShippingOptions(delivery);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Wystąpił nieoczekiwany błąd podczas pobierania danych.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  useEffect(() => watchSession(setSession), []);

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Nie udało się wylogować.');
    }
  };

  const filteredAndSortedProducts = useMemo(() => {
    let result = [...products];

    if (activeCategory !== 'Wszystkie') {
      result = result.filter((item) => item.category === activeCategory);
    }

    if (searchQuery.trim().length > 0) {
      const query = searchQuery.trim().toLowerCase();
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.shortDescription.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query)
      );
    }

    if (sortBy === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    }

    return result;
  }, [products, activeCategory, searchQuery, sortBy]);

  const cartCount = useMemo(
    () => cartItems.reduce((total, item) => total + item.quantity, 0),
    [cartItems]
  );

  const handleSelectCategory = (category: ProductCategory | 'Wszystkie') => {
    setActiveCategory(category);
    setActiveView('catalog');
    setSelectedProduct(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setActiveView('detail');
    setExploredProductIds((prev) => (prev.includes(product.id) ? prev : [...prev, product.id]));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (product: Product, quantity = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(product.stockCount, item.quantity + quantity) }
            : item
        );
      }
      return [...prev, { product, quantity: Math.min(product.stockCount, quantity) }];
    });
  };

  const handleBuyNow = (product: Product, quantity = 1) => {
    handleAddToCart(product, quantity);
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (productId: string, nextQuantity: number) => {
    if (nextQuantity <= 0) {
      setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(item.product.stockCount, nextQuantity) }
          : item
      )
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleConfirmSimulation = (payload: {
    customerName: string;
    customerEmail: string;
    shippingMethod: ShippingOption;
    shippingCost: number;
    note?: string;
  }) => {
    if (cartItems.length === 0) return;

    const subtotal = cartItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
    const total = subtotal + payload.shippingCost;
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const keySegment = Math.random().toString(36).substring(2, 6).toUpperCase();
    const now = new Date();
    const formattedDate = new Intl.DateTimeFormat('pl-PL', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(now);

    const newOrder: SimulationOrder = {
      orderNumber: `SYM-${now.getFullYear()}-${randomCode}`,
      licenseKey: `FRM-${now.getFullYear()}-${keySegment}-${randomCode}`,
      createdAt: formattedDate,
      items: cartItems.map((item) => ({ ...item })),
      subtotal,
      shippingCost: payload.shippingCost,
      total,
      customerName: payload.customerName,
      customerEmail: payload.customerEmail,
      shippingMethod: payload.shippingMethod,
      note: payload.note,
    };

    setConfirmedOrder(newOrder);
    setCartItems([]);
    setIsCartOpen(false);
    setActiveView('confirmation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReturnFromConfirmation = () => {
    setConfirmedOrder(null);
    setActiveView('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const relatedProducts = useMemo(() => {
    if (!selectedProduct) return [];
    return products.filter((item) => item.id !== selectedProduct.id).slice(0, 3);
  }, [products, selectedProduct]);

  return (
    <div className="min-h-screen flex flex-col bg-[#050505] text-[#F4F4F6]">
      {showIntro && <GeometricIntro onComplete={() => setShowIntro(false)} />}

      <Header
        cartCount={cartCount}
        activeCategory={activeCategory}
        isCatalogActive={activeView === 'catalog'}
        onSelectCategory={handleSelectCategory}
        onOpenCart={() => setIsCartOpen(true)}
        userEmail={session?.user.email ?? null}
        onOpenAuth={() => setIsAuthOpen(true)}
        onSignOut={handleSignOut}
      />

      <main className="flex-1">
        {activeView === 'confirmation' && confirmedOrder ? (
          <SimulationConfirmationView
            order={confirmedOrder}
            onReturnToCatalog={handleReturnFromConfirmation}
          />
        ) : activeView === 'detail' && selectedProduct ? (
          <ProductDetailView
            key={selectedProduct.id}
            product={selectedProduct}
            relatedProducts={relatedProducts}
            onBack={() => setActiveView('catalog')}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onSelectProduct={handleSelectProduct}
          />
        ) : (
          <CatalogView
            products={filteredAndSortedProducts}
            totalCount={products.length}
            isLoading={isLoading}
            errorMessage={errorMessage}
            activeCategory={activeCategory}
            searchQuery={searchQuery}
            sortBy={sortBy}
            exploredCount={exploredProductIds.length}
            cartCount={cartCount}
            onCategoryChange={setActiveCategory}
            onSearchChange={setSearchQuery}
            onSortChange={setSortBy}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
            onRetryFetch={loadCatalog}
          />
        )}
      </main>

      <Footer onReplayIntro={() => setShowIntro(true)} />

      {isAuthOpen && <AuthModal onClose={() => setIsAuthOpen(false)} />}

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        shippingOptions={shippingOptions}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onSelectProduct={handleSelectProduct}
        onConfirmSimulation={handleConfirmSimulation}
      />
    </div>
  );
}

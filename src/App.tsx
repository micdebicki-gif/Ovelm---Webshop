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
import { OrderHistoryView } from './components/OrderHistoryView';
import { ProductDetailView } from './components/ProductDetailView';
import { SimulationConfirmationView } from './components/SimulationConfirmationView';
import { Toast, ToastData } from './components/Toast';
import { clearStoredCart, loadCart, saveCart } from './lib/cartStorage';
import { useRoute } from './lib/navigation';
import { signOut, watchSession } from './services/authService';
import { fetchCatalog, fetchShippingOptions } from './services/catalogService';
import { MAX_QUANTITY_PER_ITEM, placeOrder } from './services/orderService';
import {
  CartItem,
  Product,
  ProductCategory,
  ShippingOption,
  SimulationOrder,
} from './types/shop';

const INTRO_KEY = 'ovelm-intro-seen';

function isFirstVisit(): boolean {
  try {
    return !localStorage.getItem(INTRO_KEY);
  } catch {
    return true;
  }
}

const maxQuantity = (product: Product) => Math.min(product.stockCount, MAX_QUANTITY_PER_ITEM);

export default function App() {
  const [showIntro, setShowIntro] = useState<boolean>(isFirstVisit);
  const [products, setProducts] = useState<Product[]>([]);
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [session, setSession] = useState<Session | null>(null);
  const [isAuthReady, setIsAuthReady] = useState<boolean>(false);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);

  const [confirmedOrder, setConfirmedOrder] = useState<SimulationOrder | null>(null);

  const [activeCategory, setActiveCategory] = useState<ProductCategory | 'Wszystkie'>('Wszystkie');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('default');

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isCartRestored, setIsCartRestored] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastData | null>(null);

  // „Wstecz” / „Dalej” zamyka też potwierdzenie zakupu.
  const leaveConfirmation = useCallback(() => setConfirmedOrder(null), []);
  const { route, navigate } = useRoute(leaveConfirmation);

  const showToast = (
    message: string,
    actionLabel?: string,
    onAction?: () => void,
    kind?: ToastData['kind']
  ) => setToast({ id: Date.now(), message, actionLabel, onAction, kind });
  const closeToast = useCallback(() => setToast(null), []);
  const openCart = useCallback(() => {
    setIsCartOpen(true);
    setToast((prev) => (prev?.kind === 'cart' ? null : prev));
  }, []);

  const loadCatalog = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [catalog, delivery] = await Promise.all([fetchCatalog(), fetchShippingOptions()]);
      setProducts(catalog);
      setShippingOptions(delivery);

      const restored = loadCart().flatMap(({ id, quantity }) => {
        const product = catalog.find((item) => item.id === id);
        if (!product || maxQuantity(product) < 1) return [];
        return [{ product, quantity: Math.min(maxQuantity(product), quantity) }];
      });
      setCartItems((prev) => (prev.length > 0 ? prev : restored));
      setIsCartRestored(true);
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

  // Zapis dopiero po odtworzeniu, żeby błąd katalogu nie nadpisał koszyka pustym.
  useEffect(() => {
    if (isCartRestored) saveCart(cartItems);
  }, [cartItems, isCartRestored]);

  useEffect(
    () =>
      watchSession((nextSession, event) => {
        setSession(nextSession);
        setIsAuthReady(true);
        if (event === 'SIGNED_OUT') {
          clearStoredCart();
          setCartItems([]);
          setToast(null);
        }
      }),
    []
  );

  // Po zmianie użytkownika nie pokazujemy potwierdzenia poprzedniej osoby.
  const userId = session?.user.id ?? null;
  useEffect(() => {
    setConfirmedOrder(null);
  }, [userId]);

  const selectedProduct =
    route.view === 'detail' ? (products.find((item) => item.slug === route.slug) ?? null) : null;
  const activeView = confirmedOrder ? 'confirmation' : selectedProduct ? 'detail' : route.view;

  // Nieznany produkt albo historia bez logowania: wracamy do katalogu.
  useEffect(() => {
    const unknownProduct = route.view === 'detail' && isCartRestored && !selectedProduct;
    const guestOrders = route.view === 'orders' && isAuthReady && !userId;
    if (unknownProduct || guestOrders) navigate({ view: 'catalog' }, true);
  }, [route, isCartRestored, selectedProduct, isAuthReady, userId, navigate]);

  const goToCatalog = () => {
    setConfirmedOrder(null);
    navigate({ view: 'catalog' });
  };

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
    goToCatalog();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProduct = (product: Product) => {
    setConfirmedOrder(null);
    navigate({ view: 'detail', slug: product.slug });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (product: Product, quantity = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(maxQuantity(product), item.quantity + quantity) }
            : item
        );
      }
      return [...prev, { product, quantity: Math.min(maxQuantity(product), quantity) }];
    });
  };

  /** Dodanie z katalogu lub strony produktu: z powiadomieniem. */
  const handleAddWithToast = (product: Product, quantity = 1) => {
    const inCart = cartItems.find((item) => item.product.id === product.id)?.quantity ?? 0;
    handleAddToCart(product, quantity);
    showToast(
      inCart >= maxQuantity(product) ? 'Masz już maksymalną ilość' : `Dodano: ${product.name}`,
      'Zobacz koszyk',
      openCart,
      'cart'
    );
  };

  const handleBuyNow = (product: Product, quantity = 1) => {
    handleAddToCart(product, quantity);
    openCart();
  };

  const handleUpdateQuantity = (productId: string, nextQuantity: number) => {
    if (nextQuantity <= 0) {
      handleRemoveItem(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(maxQuantity(item.product), nextQuantity) }
          : item
      )
    );
  };

  const handleRemoveItem = (productId: string) => {
    const index = cartItems.findIndex((item) => item.product.id === productId);
    if (index < 0) return;
    const removed = cartItems[index];
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
    showToast(
      `Usunięto: ${removed.product.name}`,
      'Cofnij',
      () =>
        setCartItems((prev) =>
          prev.some((item) => item.product.id === productId)
            ? prev
            : [...prev.slice(0, index), removed, ...prev.slice(index)]
        ),
      'undo'
    );
  };

  const handleClearCart = () => {
    const removed = cartItems;
    setCartItems([]);
    showToast(
      'Wyczyszczono koszyk',
      'Cofnij',
      () =>
        setCartItems((prev) => [
          ...removed,
          ...prev.filter((item) => !removed.some((r) => r.product.id === item.product.id)),
        ]),
      'undo'
    );
  };

  /** Błąd z bazy leci wyżej do koszyka; koszyk czyścimy dopiero po udanym zapisie. */
  const handleConfirmSimulation = async (payload: {
    customerName: string;
    customerEmail: string;
    shippingMethod: ShippingOption;
    note?: string;
  }) => {
    if (cartItems.length === 0) return;

    const items = cartItems.map((item) => ({ ...item }));
    const placed = await placeOrder({
      items,
      deliveryOptionId: payload.shippingMethod.id,
      customerName: payload.customerName,
      customerEmail: payload.customerEmail,
      note: payload.note,
    });

    setConfirmedOrder({
      ...placed,
      items,
      customerName: payload.customerName,
      customerEmail: payload.customerEmail,
      shippingMethod: payload.shippingMethod,
      note: payload.note,
    });
    setCartItems([]);
    setToast(null);
    setIsCartOpen(false);
    // Potwierdzenie dostaje własny krok historii (ten sam adres), żeby „Wstecz” nie wychodziło ze sklepu.
    window.history.pushState(null, '', window.location.pathname);
    navigate({ view: 'catalog' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReturnFromConfirmation = () => {
    goToCatalog();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Najtańszy produkt z całego katalogu (niezależnie od filtra) jako „pakiet startowy”.
  const starterProduct = useMemo(
    () => products.reduce<Product | null>((min, p) => (!min || p.price < min.price ? p : min), null),
    [products]
  );

  const relatedProducts = useMemo(() => {
    if (!selectedProduct) return [];
    return products.filter((item) => item.id !== selectedProduct.id).slice(0, 3);
  }, [products, selectedProduct]);

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#050505] text-[#F4F4F6] ${
        activeView === 'detail' && selectedProduct ? 'pb-20 lg:pb-0' : ''
      }`}
    >
      {showIntro && (
        <GeometricIntro
          onComplete={() => {
            setShowIntro(false);
            try {
              localStorage.setItem(INTRO_KEY, '1');
            } catch {
              // Pamięć zablokowana: animacja pokaże się ponownie.
            }
          }}
        />
      )}

      <Header
        cartCount={cartCount}
        activeCategory={activeCategory}
        isCatalogActive={activeView === 'catalog'}
        onSelectCategory={handleSelectCategory}
        onOpenCart={openCart}
        userEmail={session?.user.email ?? null}
        onOpenAuth={() => setIsAuthOpen(true)}
        onSignOut={handleSignOut}
        onOpenOrders={() => {
          setConfirmedOrder(null);
          navigate({ view: 'orders' });
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main className="flex-1">
        {activeView === 'orders' && userId ? (
          <OrderHistoryView key={userId} onReturnToCatalog={goToCatalog} />
        ) : activeView === 'confirmation' && confirmedOrder ? (
          <SimulationConfirmationView
            order={confirmedOrder}
            onReturnToCatalog={handleReturnFromConfirmation}
            onShowOrders={() => {
              setConfirmedOrder(null);
              navigate({ view: 'orders' });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : activeView === 'detail' && selectedProduct ? (
          <ProductDetailView
            key={selectedProduct.id}
            product={selectedProduct}
            relatedProducts={relatedProducts}
            quantityInCart={
              cartItems.find((item) => item.product.id === selectedProduct.id)?.quantity ?? 0
            }
            onBack={goToCatalog}
            onAddToCart={handleAddWithToast}
            onBuyNow={handleBuyNow}
            onOpenCart={openCart}
            onSelectProduct={handleSelectProduct}
          />
        ) : (
          <CatalogView
            products={filteredAndSortedProducts}
            starterProduct={starterProduct}
            totalCount={products.length}
            isLoading={isLoading}
            errorMessage={errorMessage}
            activeCategory={activeCategory}
            searchQuery={searchQuery}
            sortBy={sortBy}
            onCategoryChange={setActiveCategory}
            onSearchChange={setSearchQuery}
            onSortChange={setSortBy}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddWithToast}
            onRetryFetch={loadCatalog}
          />
        )}
      </main>

      <Footer onReplayIntro={() => setShowIntro(true)} />

      {toast && <Toast toast={toast} onClose={closeToast} />}

      {isAuthOpen && <AuthModal onClose={() => setIsAuthOpen(false)} />}

      <CartDrawer
        key={userId ?? 'guest'}
        userEmail={session?.user.email ?? null}
        onRequireLogin={() => setIsAuthOpen(true)}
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

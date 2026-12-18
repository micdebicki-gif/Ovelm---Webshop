import { useCallback, useEffect, useState } from 'react';

export type Route = { view: 'catalog' } | { view: 'detail'; slug: string } | { view: 'orders' };

// Parametry zamiast „#”: Supabase po potwierdzeniu konta wraca z danymi logowania po „#”.
export function readRoute(): Route {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('produkt');
  if (slug) return { view: 'detail', slug };
  if (params.get('widok') === 'zamowienia') return { view: 'orders' };
  return { view: 'catalog' };
}

function routeSearch(route: Route): string {
  if (route.view === 'detail') return `?produkt=${encodeURIComponent(route.slug)}`;
  if (route.view === 'orders') return '?widok=zamowienia';
  return '';
}

/** `onPop` uruchamia się przy „Wstecz” / „Dalej”. */
export function useRoute(onPop: () => void) {
  const [route, setRoute] = useState<Route>(readRoute);

  useEffect(() => {
    const handlePop = () => {
      setRoute(readRoute());
      onPop();
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, [onPop]);

  const navigate = useCallback((next: Route, replace = false) => {
    const search = routeSearch(next);
    // Ten sam adres nie dokłada drugiego kroku w historii.
    if (search !== window.location.search) {
      const url = window.location.pathname + search;
      if (replace) window.history.replaceState(null, '', url);
      else window.history.pushState(null, '', url);
    }
    setRoute(next);
  }, []);

  return { route, navigate };
}

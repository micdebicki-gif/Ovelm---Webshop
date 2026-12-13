import { createClient, SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null = null;

/**
 * Jeden wspólny klient Supabase dla całej aplikacji.
 * Do przeglądarki trafia wyłącznie klucz publiczny; dostęp do danych pilnuje RLS.
 */
export function getSupabase(): SupabaseClient {
  if (client) return client;

  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      'Brak konfiguracji Supabase: uzupełnij VITE_SUPABASE_URL i VITE_SUPABASE_PUBLISHABLE_KEY w pliku .env (wzór: .env.example) i uruchom serwer ponownie.'
    );
  }
  if (!key.startsWith('sb_publishable_')) {
    throw new Error(
      'VITE_SUPABASE_PUBLISHABLE_KEY musi być kluczem publicznym (sb_publishable_...). Klucza sekretnego nie wolno używać w przeglądarce.'
    );
  }

  client = createClient(url, key);
  return client;
}

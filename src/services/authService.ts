import { AuthChangeEvent, Session } from '@supabase/supabase-js';
import { getSupabase } from '../lib/supabaseClient';

function translate(message: string): string {
  if (/invalid login credentials/i.test(message)) return 'Błędny e-mail lub hasło.';
  if (/email not confirmed/i.test(message)) return 'Potwierdź adres e-mail (link w wiadomości), potem się zaloguj.';
  if (/already registered/i.test(message)) return 'Konto z tym adresem już istnieje. Zaloguj się.';
  if (/password should be at least/i.test(message)) return 'Hasło jest zbyt krótkie (minimum 6 znaków).';
  if (/rate limit/i.test(message)) return 'Zbyt wiele prób. Odczekaj chwilę i spróbuj ponownie.';
  return message;
}

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await getSupabase().auth.signInWithPassword({ email, password });
  if (error) throw new Error(translate(error.message));
}

/** Zwraca true, gdy konto wymaga jeszcze potwierdzenia adresu e-mail. */
export async function signUp(email: string, password: string): Promise<boolean> {
  const { data, error } = await getSupabase().auth.signUp({
    email,
    password,
    options: { emailRedirectTo: window.location.origin + import.meta.env.BASE_URL },
  });
  if (error) throw new Error(translate(error.message));
  return data.session === null;
}

export async function signOut(): Promise<void> {
  const { error } = await getSupabase().auth.signOut({ scope: 'local' });
  if (error) throw new Error(translate(error.message));
}

/** Nasłuchuje zmian sesji (także odtworzenia po odświeżeniu strony). Zwraca funkcję wypisującą. */
export function watchSession(
  onChange: (session: Session | null, event: AuthChangeEvent) => void
): () => void {
  try {
    const { data } = getSupabase().auth.onAuthStateChange((event, session) => onChange(session, event));
    return () => data.subscription.unsubscribe();
  } catch {
    // Brak konfiguracji: czytelny błąd pokazuje już widok katalogu.
    return () => {};
  }
}

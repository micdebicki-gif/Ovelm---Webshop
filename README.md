# Online-Shop-Ovelm (Forma Digital)

Projekt zaliczeniowy z Computer Science (ALK): symulator zakupów e-commerce z produktami cyfrowymi.

**To SYMULACJA.** Nie ma prawdziwych płatności, dostaw ani licencji. Ceny, opisy i klucze są przykładowe.

Technologie: React, TypeScript, Vite, Tailwind CSS, Supabase (PostgreSQL, Auth, RLS).

## Uruchomienie

Wymagany Node.js (LTS lub nowszy).

1. `npm install`
2. Skopiuj `.env.example` do `.env` i uzupełnij:
   - `VITE_SUPABASE_URL` - adres projektu, `https://<ref>.supabase.co` (bez `/rest/v1/`),
   - `VITE_SUPABASE_PUBLISHABLE_KEY` - klucz publiczny `sb_publishable_...`.
3. `npm run dev` i otwórz http://localhost:3000.

Nigdy nie wpisuj do `.env` ani do repozytorium klucza `sb_secret_` / `service_role` ani hasła do bazy.

Sprawdzenie typów: `npm run lint`. Wersja produkcyjna: `npm run build`.

## Publikacja

Każde scalenie do `main` publikuje stronę na GitHub Pages (`.github/workflows/pages.yml`). Wymaga to:
Pages ustawionego na źródło „GitHub Actions” oraz zmiennych repozytorium `VITE_SUPABASE_URL` i `VITE_SUPABASE_PUBLISHABLE_KEY`.

Adres: https://micdebicki-gif.github.io/Ovelm---Webshop/

## Przygotowanie bazy (jednorazowo)

W Supabase > SQL Editor uruchom kolejno:

1. `Supabase/01_schemat.sql` - tabele, polityki RLS, funkcja `place_order`,
2. `Supabase/02_seed_produkty.sql` - 6 produktów i 2 warianty dostawy.

Na czas testów można wyłączyć potwierdzanie e-maila: Authentication > Sign In / Providers > Email > **Confirm email**.

## Skąd są dane

| Co | Źródło |
|---|---|
| Produkty | tabela `products` |
| Warianty dostawy | tabela `delivery_options` |
| Konta | Supabase Auth (e-mail i hasło) |
| Zamówienia | tabele `orders` i `order_items`, zapis tylko przez funkcję `place_order` |
| Koszyk | pamięć przeglądarki (`ovelm-cart`: tylko id i ilość; czyszczony po wylogowaniu) |

`src/data/products.ts` służy już tylko do wygenerowania seeda (`npx tsx scripts/eksport-katalogu.ts`). Zmiana w tym pliku nie zmienia sklepu, dopóki nie trafi do bazy.

## Bezpieczeństwo

- RLS włączone na wszystkich tabelach; użytkownik czyta tylko swoje zamówienia.
- Przeglądarka nie ma prawa zapisu do tabel. Ceny, sumy i właściciela zamówienia ustala baza.
- `place_order` działa w jednej transakcji: błąd nie zostawia częściowego zamówienia.

## Scenariusz demo

1. Otwórz sklep, przefiltruj katalog i wejdź w szczegóły produktu.
2. Dodaj produkt do koszyka, wybierz wariant dostępu.
3. Zarejestruj się lub zaloguj (przycisk w koszyku albo w nagłówku).
4. Potwierdź symulację zakupu - numer zamówienia i klucz pochodzą z bazy.
5. Otwórz „Zamówienia” w nagłówku.
6. Wyloguj się, zaloguj na drugie konto - historia pierwszego nie jest widoczna.

## Testy

- Dwa konta i RLS: `node scripts/test-bezpieczenstwa.mjs` (w zwykłym PowerShellu; potrzebne dwa konta testowe).
- To samo bez haseł: `Supabase/04_test_rls.sql` w SQL Editor.
- Cofnięcie transakcji po błędzie w trakcie zapisu: `Supabase/03_test_transakcji.sql` w SQL Editor.

## Materiały z wcześniejszego etapu (ćwiczenie)

- `Dane/katalog.csv`, `waliduj-katalog.ps1`, `generuj-seed.ps1`, `Dane/seed-cwiczenie.sql`. Sklep z nich nie korzysta.

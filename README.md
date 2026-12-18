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

## Ścieżka zakupu

Katalog, szczegóły i koszyk są dostępne bez konta. Logowanie jest potrzebne dopiero przy potwierdzeniu zakupu (zapis zamówienia wymaga sesji) i przy historii zamówień.

```mermaid
flowchart LR
    K[Katalog] --> S[Szczegóły produktu]
    S --> C[Koszyk]
    K --> C
    C --> Q{Zalogowany?}
    Q -- nie --> L[Logowanie / rejestracja]
    L --> C
    Q -- tak --> P["Potwierdzenie symulacji<br/>(funkcja place_order w bazie)"]
    P -- zapis udany --> OK[Ekran potwierdzenia]
    P -- błąd --> E[Komunikat, koszyk zostaje]
    E --> C
    OK --> H["Historia: „Zamówienia”"]
```

## Dostęp testowy

Sposób dostępu ustalamy z prowadzącym. Domyślnie każdy może założyć konto: „Zaloguj” > „Nie masz konta? Zarejestruj się” (dowolny e-mail i testowe hasło, którego nie używasz nigdzie indziej). Do pokazania testu z drugiego konta potrzebne są dwa konta.

## Scenariusz demo

Typowa ścieżka:

1. Otwórz sklep, przefiltruj katalog i wejdź w szczegóły produktu.
2. Dodaj produkt za 10 zł, zwiększ ilość do 2 - suma to 20 zł. Usuń produkt - przycisk potwierdzenia znika.
3. Dodaj produkty ponownie i wybierz wariant dostępu.
4. Zarejestruj się lub zaloguj (przycisk w koszyku albo w nagłówku).
5. Potwierdź symulację zakupu - numer zamówienia i klucz pochodzą z bazy.
6. Odśwież stronę (F5) i otwórz „Zamówienia” w nagłówku - zamówienie jest zapisane w bazie.

Przypadki błędu:

7. Błąd zapisu: w narzędziach przeglądarki (F12 > Network) zablokuj adres zawierający `rpc/place_order` (prawy przycisk > Block request URL) i potwierdź zakup. Pojawia się komunikat o błędzie, a koszyk zostaje. Po odblokowaniu zakup się udaje.
8. Cudze zamówienie: wyloguj się i zaloguj na drugie konto - historia pierwszego nie jest widoczna. Próbę odczytu cudzego zamówienia po identyfikatorze pokazuje `node scripts/test-bezpieczenstwa.mjs` (sekcja „Testy”).
9. Brak częściowego zamówienia po błędzie: `Supabase/03_test_transakcji.sql` w SQL Editor.

## Testy

- Dwa konta i RLS: `node scripts/test-bezpieczenstwa.mjs` (w zwykłym PowerShellu; potrzebne dwa konta testowe).
- To samo bez haseł: `Supabase/04_test_rls.sql` w SQL Editor.
- Cofnięcie transakcji po błędzie w trakcie zapisu: `Supabase/03_test_transakcji.sql` w SQL Editor.

## Wyniki testów

`node scripts/test-bezpieczenstwa.mjs`, 2026-12-18, dwa konta testowe, baza Supabase projektu. Wszystkie 9 sprawdzeń zaliczone:

| Sprawdzenie | Wynik |
|---|---|
| Niezalogowany nie odczyta zamówień | OK |
| Niezalogowany nie złoży zamówienia | OK |
| Właściciel widzi swoje zamówienie | OK |
| Drugi użytkownik nie odczyta zamówienia po identyfikatorze | OK |
| Drugi użytkownik nie odczyta pozycji zamówienia | OK |
| Bezpośrednia zmiana zamówienia jest zablokowana | OK |
| Wymuszony błąd (nieistniejący produkt) odrzuca zamówienie | OK |
| Po błędzie nie przybyło zamówień | OK |
| Po błędzie nie przybyło pozycji | OK |

Testy SQL w Supabase SQL Editor, 2026-12-18. Oba kończą się celowo błędem `P0001` z komunikatem „TEST ZALICZONY”: błąd wycofuje transakcję, więc test nie zostawia po sobie danych.

| Plik | Wynik |
|---|---|
| `Supabase/03_test_transakcji.sql` | ZALICZONY: zamówienia 8 -> 8, pozycje 10 -> 10 (wymuszony błąd nie zostawia częściowego zamówienia) |
| `Supabase/04_test_rls.sql` | ZALICZONY: właściciel widzi 1, drugi użytkownik 0, jego pozycje 0, zmienionych 0, niezalogowany zablokowany |

## Materiały z wcześniejszego etapu (ćwiczenie)

- `Dane/katalog.csv`, `waliduj-katalog.ps1`, `generuj-seed.ps1`, `Dane/seed-cwiczenie.sql`. Sklep z nich nie korzysta.

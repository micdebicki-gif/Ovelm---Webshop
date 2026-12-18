# Wskazówki dla Claude

## Projekt

Forma Digital (repo `Ovelm---Webshop`): symulator sklepu z produktami cyfrowymi, projekt zaliczeniowy z Computer Science (ALK). Szczegóły w `README.md`.

- React + Vite + TypeScript + Tailwind, dane i konta w Supabase (PostgreSQL, Auth, RLS).
- Strona publiczna na GitHub Pages, publikowana automatycznie z gałęzi `main` (`.github/workflows/pages.yml`).
- Projekt jest gotowy do oddania. Każda zmiana w `main` od razu zmienia publiczną stronę.

## Czego nie ruszać

- Bazy: `Supabase/*.sql`, polityk RLS, funkcji `place_order`.
- Testów bezpieczeństwa: `scripts/test-bezpieczenstwa.mjs`, `Supabase/03_test_transakcji.sql`, `Supabase/04_test_rls.sql`.
- Sekretów: `.env` nie trafia do repozytorium. W przeglądarce tylko klucz `sb_publishable_`, nigdy `sb_secret_` / `service_role`.
- Ceny i sumy zamówienia liczy baza, nie przeglądarka. Tak ma zostać.

## Jak pracować

1. Nowa gałąź od `main` (np. `feature/ux-grupa-b`), nigdy praca bezpośrednio na `main`.
2. Przed Pull Requestem: `npm run lint` i `npm run build` (to samo sprawdza publikacja), potem przeklikanie zakupu lokalnie (`npm run dev`, http://localhost:3000) na komputerze i w widoku telefonu (375 px).
3. Pull Request do `main`. Scala Michał albo Claude dopiero po jego wyraźnym „scal”.
4. Po scaleniu: sprawdzić stronę na żywo i wygenerować od nowa `C:\dev\Online-Shop-Ovelm.zip` z aktualnego `main`, bez `.env`, `node_modules` i `dist`.
5. Nie zmieniać nazw „Zamówienia” i „Zaloguj” (używa ich scenariusz demo w README).

## Rozmowa z Michałem

Po polsku, prosto, krok po kroku. Każda wiadomość kończy się sekcją „Co dalej”. O ryzykach krótko uprzedzać przed zmianą.

## Stan prac nad UX (grudzień 2026)

Zrobione (grupa A, Pull Request 5): nagłówek mieści się na telefonie, „Przejdź do koszyka” nie dodaje produktu drugi raz („Kup teraz” gdy go nie ma w koszyku), pasek zakupu na dole strony produktu na telefonie, „Pakiet startowy” otwiera najtańszy produkt niezależnie od filtra.

Zostało (każda grupa jako osobny Pull Request):

**B. Wygoda zakupów**
- 4. Koszyk zapamiętany w przeglądarce. Zapisywać tylko id produktu i ilość, cenę brać z bazy. Klucz z prefiksem (np. `ovelm-cart`), bo wszystkie strony `micdebicki-gif.github.io` dzielą pamięć przeglądarki. Czyścić koszyk przy wylogowaniu.
- 5. Adresy stron (działający „Wstecz”, link do produktu). Przez parametr `?produkt=<slug>` i `history.pushState`, **nie przez `#`**: link potwierdzający konto z Supabase wraca z danymi logowania po `#`.
- 6. Powiadomienie „Dodano” z przyciskiem „Zobacz koszyk” i „Cofnij” po usunięciu.
- 7. Animacja powitalna tylko przy pierwszej wizycie (przycisk w stopce nadal ją odtwarza).
- 8. Okna logowania i koszyka: fokus w oknie, blokada przewijania tła. Esc ma zamykać tylko okno na wierzchu (dziś przy logowaniu nad koszykiem zamyka oba).

**C. Wygląd i język**
- 9. Prostsze teksty (np. „Zobacz szczegóły” zamiast „Zbadaj”), bez „Porusz kursorem” na telefonie.
- 10. Krótsza góra strony, produkty widoczne szybciej.
- 11. Czytelniejszy drobny szary tekst (kontrast).
- 12. Lepsze puste stany i ekran po zakupie (dwa przyciski robią tam dziś to samo).

Na później, przy prawdziwym sklepie: płatności, regulamin, polityka prywatności, zwroty, reset hasła.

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
4. Po scaleniu: sprawdzić stronę na żywo i wygenerować od nowa `C:\dev\Online-Shop-Ovelm.zip` z aktualnego `main` (`git archive`), bez `.env`, `node_modules` i `dist`. Kopię wrzucić też do folderu studiów `...\Computer science w ekonomii\Projekt zaliczeniowy\`.
5. Nie zmieniać nazw „Zamówienia” i „Zaloguj” (używa ich scenariusz demo w README).

## Praca z Google AI Studio (od 18.12.2026)

Michał poprawia wygląd w Google AI Studio, podpiętym do osobnego, prywatnego repo `micdebicki-gif/Ovelm-AI-Studio` (kopia, Actions wyłączone; lokalnie remote `studio`). AI Studio synchronizuje się tylko z `main` tej kopii. Claude pilnuje bazy i GitHuba.

1. Po „gotowe” od Michała: `git fetch studio`, gałąź od `main`, przenieść tylko frontend: `git checkout studio/main -- src/App.tsx src/components ...`.
2. Odrzucać zmiany w `src/services`, `src/lib`, `src/types`, `src/data`, `.env.example`, `Supabase/`, `.github/`, `package.json` i `base` w `vite.config.ts`. AI Studio potrafi dopisać „tryb demo” (fałszywe logowanie, ceny w przeglądarce) — tak było w Pull Requeście 10.
3. Lint, build, test lokalny (gość: 1024 i 375 px; zakup po zalogowaniu przez Claude in Chrome, Michał jest tam zalogowany na koncie testowym), Pull Request do `main`.
4. Po scaleniu: `git push --force-with-lease studio main` (tylko gdy Michał nie ma tam niewysłanych zmian), potem Michał klika „Pull Changes” w AI Studio.

`main` w `Ovelm---Webshop` ma regułę „Ochrona main”: blokada force push i usunięcia gałęzi.

## Rozmowa z Michałem

Po polsku, prosto, krok po kroku. Każda wiadomość kończy się sekcją „Co dalej”. O ryzykach krótko uprzedzać przed zmianą.

## Stan prac nad UX (grudzień 2026)

Zrobione (grupa A, Pull Request 5): nagłówek mieści się na telefonie, „Przejdź do koszyka” nie dodaje produktu drugi raz („Kup teraz” gdy go nie ma w koszyku), pasek zakupu na dole strony produktu na telefonie, „Pakiet startowy” otwiera najtańszy produkt niezależnie od filtra.

Zrobione (grupa B, Pull Request 6): koszyk zapamiętany (`ovelm-cart`), adresy `?produkt=` i `?widok=zamowienia`, powiadomienia z „Cofnij”, animacja tylko przy pierwszej wizycie, okna z fokusem i Esc.

Zrobione (grupa C, Pull Request 7): prostsze teksty, krótsza góra strony, jaśniejszy szary tekst, lepsze puste stany i ekran po zakupie.

Zrobione (Pull Request 9): README z rysunkiem ścieżki zakupu, sekcją „Dostęp testowy” i przypadkami błędu w scenariuszu demo (wymogi z `Projekt_zaliczeniowy.pdf`, wariant 2).

Zrobione (Pull Request 10, z AI Studio): przyciski w karcie produktu nie wychodzą poza kartę, gość w koszyku widzi prośbę o logowanie zamiast formularza, pełne nazwy wariantów, notatka tylko przy sesji wdrożeniowej, „Kopiuj klucz” po zakupie, dekoracyjna grafika na górze.

## Przed prezentacją (do zrobienia)

- Dostęp testowy: Michał ustala z prowadzącym na prezentacji. Potem jedno zdanie w README w sekcji „Dostęp testowy” (bez haseł).
- Drugie konto testowe; sprawdzić w Supabase ustawienie „Confirm email”.
- Przećwiczyć demo błędu (F12 > Network, blokada `rpc/place_order`).
- Na samym końcu, gdy Michał poprosi: ściąga na obronę z wyjaśnieniem `place_order` i tego, jak sprawdzono poprawność.
- Sekcja „Wyniki testów” w README (nie jest wymogiem PDF, ale dobrze ją mieć): uruchomić `node scripts/test-bezpieczenstwa.mjs` (hasła wpisuje Michał) i testy SQL, wpisać datę i wynik każdego sprawdzenia, bez haseł i adresów e-mail.

## Następna sesja: zacząć od tego

Grafika, która pokazuje, co jest w każdym folderze plików projektowych (repo `C:\dev\Online-Shop-Ovelm` i folder studiów `...\Computer science w ekonomii`), żeby Michał szybko to przyswoił przed prezentacją. Prosto, po polsku: folder → do czego służy → najważniejsze pliki. Najpierw zapytać, czy grafika ma być stroną (artefakt), obrazkiem czy plikiem do druku.

Na później, przy prawdziwym sklepie: płatności, regulamin, polityka prywatności, zwroty, reset hasła.

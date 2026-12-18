# UX grupa B: wygoda zakupów (projekt, zatwierdzony 2026-12-18)

## Cel
Koszyk nie ginie, „Wstecz” działa, od razu widać skutek kliknięcia.

## Zakres i ustalenia
- **Koszyk:** `localStorage`, klucz `ovelm-cart`, tylko `[{id, quantity}]`; produkt i cena z bazy po wczytaniu katalogu. Czyszczony tylko po wylogowaniu (zalogowanie i odświeżenie go nie ruszają).
- **Adresy:** `?produkt=<slug>`, `?widok=zamowienia`, `history.pushState`, bez `#`. Nieznany adres otwiera katalog. Potwierdzenie zakupu bez własnego adresu. „Rozpocznij eksplorację” tylko przewija.
- **Powiadomienia:** „Dodano” + „Zobacz koszyk”; po usunięciu i „Wyczyść” przycisk „Cofnij”. Znika po ok. 5 s, nie zasłania paska zakupu na telefonie.
- **Animacja:** tylko przy pierwszej wizycie (`ovelm-intro-seen`); przycisk w stopce nadal ją odtwarza.
- **Okna:** fokus w oknie, blokada przewijania tła, Esc zamyka tylko okno na wierzchu.
- README: poprawić opis koszyka.

## Czego nie robimy
Zmian w bazie, RLS, `place_order`, testach bezpieczeństwa; nowych bibliotek; zmian nazw „Zamówienia” i „Zaloguj”.

## Rozważane podejścia
- Adresy: `history.pushState` (wybrane, bez zależności), react-router (nowa biblioteka dla dwóch adresów), `#` (odpada: Supabase wraca z logowaniem po `#`).
- Koszyk: id i ilość (wybrane) zamiast całych produktów (ceny mogłyby się zestarzeć).

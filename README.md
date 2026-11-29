# e12e — sklep + panel

## Start (pełny sklep z bazą zamówień)

Wymaga Node 18+. Zero zależności — nic nie instalujesz.

```bash
cd "dead12/web"
node server.mjs                                # http://localhost:8012
ADMIN_PASSWORD=mojetajnehaslo node server.mjs  # własne hasło admina (zalecane)
PORT=8080 node server.mjs                      # inny port
```

- sklep: http://localhost:8012 (produkt: `/#/p/stars`, kategoria: `/#/c/bluzy`)
- panel admina: http://localhost:8012/admin — domyślne hasło `e12eadmin` (tylko do testów!)
- baza: `data/db.json` (tworzy się sama, jest w `.gitignore`)

Tryb bez serwera: jeśli stronę wrzucisz na zwykły hosting statyczny (albo `python3 -m http.server`),
sklep i panel przełączą się w **tryb lokalny** — dane trzymane w przeglądarce (localStorage), tylko do demo.
Panel pokazuje w lewym dolnym rogu, w jakim trybie działa.

## Strona

Styl: plain — biel, czerń, Helvetica, dużo powietrza. Róż z metki (fuksja) jako akcent: kropka przy znaku e12e, licznik koszyka,
podkreślenie aktywnej kategorii, „nowość”, wybrany kolor, najechanie na przycisk „dodaj do koszyka”, pasek darmowej dostawy.
Strona główna zaczyna się od lookbooku (dwa zdjęcia z modelami). Karta produktu: galeria w pionie (na telefonie przewijana
w bok z kropkami), kropki kolorów do przełączania wersji, rozwijane „opis” i „dostawa i zwroty”, powiększanie zdjęć (desktop).
Animacje: przenikanie widoków, miękkie pojawianie się obrazków i kafli, tył produktu po najechaniu, nagłówek zmniejsza się
i chowa przy przewijaniu, rysowane podkreślenia, koszyk wysuwa się z kolejno wjeżdżającymi pozycjami, znaczek ✓ po zamówieniu.

Zdjęcia produktów: `assets/img/p/` (rozjaśnione tło, WebP 1000 px), zdjęcia z modelami: `assets/img/look/`.
Produkt może mieć `gallery: [...]` — dodatkowe zdjęcia w karcie produktu.

**Tabele rozmiarów** są w `js/products.js` (`SIZE_GUIDE`: jeansy, bluzy i koszulki, dresy i szorty) — wymiary w cm są przykładowe,
podmień je na wymiary z produkcji. W karcie produktu „tabela rozmiarów” otwiera panel z tabelą dla danej kategorii,
wszystkie tabele są też na stronie `#/info`.

- `#/` i `#/c/<kategoria>` — lookbook + siatka produktów (kategorie w nagłówku, sortowanie po cenie, wyszukiwarka pod lupą) + kafel drop 02 z odliczaniem
- `#/info` — dostawa, płatności, zwroty, tabele rozmiarów, kontakt (spis po lewej podświetla bieżącą sekcję)
- `#/p/<id>` — karta produktu: przód/tył, rozmiary (kropka = ostatnie sztuki), „dodaj do koszyka” (na telefonie przyklejony do dołu),
  kolor/wysyłka/zwrot i „może też” z podobnymi produktami
- nowe zamówienia mają numery `E12-…`; domyślne hasło panelu: `e12eadmin`

**Produkty przykładowe.** W katalogu (`js/products.js`) są przykładowe pozycje (`sample: true`) z grafikami w `assets/img/stock/`
— płaskie ujęcia ubrań generowane skryptem `python3 tools/stock.py`. Służą do podglądu sklepu: podmień `img` / `img2` na prawdziwe
zdjęcia (najlepiej PNG/WebP z przezroczystym tłem, pion 4:5) albo ukryj/usuń pozycje w panelu.
Przy starcie serwer jednorazowo dopisuje nowe produkty startowe do istniejącej bazy (`syncSeed` w `js/core.js`) — zamówienia
i stany zostają nietknięte.

## Co jest w środku

**Koszyk:** pasek do darmowej dostawy, zmiana rozmiaru i ilości (limit = stan magazynu), kody rabatowe,
„cofnij” po usunięciu, podpowiedź dorzucenia produktu, podsumowanie liczone przez serwer.

**Kasa (4 kroki):** dane (walidacja, maska kodu pocztowego, zapamiętywanie danych) → dostawa
(InPost z kodem paczkomatu / DPD / ekspres) → płatność (BLIK, karta, przelew, pobranie + opłata) → podsumowanie.
Zamówienie zdejmuje stan magazynu i nalicza użycie kodu. Ceny zawsze liczy serwer — klient nie może ich podmienić.

**Panel „Kostnica” (`/admin`):**
- pulpit: przychód, zamówienia, AOV, sztuki, klienci powracający, rabaty — z porównaniem do poprzedniego okresu;
  wykres dzienny (z tabelą), dziś vs średnia, bestsellery, rozmiary, płatności/dostawy, kody, miasta, alerty (do wysyłki, nieopłacone, niski stan)
- zamówienia: wyszukiwarka, filtry statusu i strefy, szczegóły (status, tracking, notatka, historia, kopiuj adres, druk slipu), eksport CSV (Excel)
- kody rabatowe: % / kwota / darmowa dostawa, minimum, limit użyć, data ważności, włącz/wyłącz
- produkty: cena, cena przekreślona, nazwy, opisy, stan na rozmiar, ukrywanie, dodawanie nowych
- ustawienia: próg darmowej dostawy, ceny dostaw, opłaty płatności, alert stanu, dane demo, reset bazy
- co 15 s sprawdza nowe zamówienia i daje powiadomienie

## Struktura

```
server.mjs         — serwer: pliki + REST API (/api/*) + data/db.json
index.html         — sklep (siatka, karta produktu, koszyk, kasa)
admin.html         — panel
css/e12e.css       — cały wygląd sklepu, koszyka i kasy · css/admin.css — panel · css/fonts.css — fonty panelu
js/app.js          — sklep: kategorie, karta produktu, animacje przewijania, router
js/cart.js         — koszyk + 4-krokowa kasa
js/core.js         — wspólna logika (ceny, rabaty, stany, statystyki, CSV) — działa w Node i w przeglądarce
js/api.js          — klient API z automatycznym trybem lokalnym
js/products.js     — katalog startowy i kategorie
js/admin.js        — panel
tools/stock.py     — generator przykładowych grafik produktów
```

## Przed produkcją

Płatności BLIK/karta są symulowane (zamówienie od razu „opłacone”). Do podpięcia: Przelewy24 / Stripe / PayU
(w `createOrder` w `js/core.js` zamiast `status: paid` → przekierowanie do bramki + webhook).
Maile z potwierdzeniem i integracja z InPost/DPD — do zrobienia na serwerze.
Uruchom za HTTPS (np. Caddy/nginx) i ustaw własne `ADMIN_PASSWORD`.

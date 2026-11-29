// e12e — katalog startowy. Sklep czyta: id, img (+ img2 = tył, pokazywany po najechaniu), price, compareAt, sizes, cat, color, ona.{name, kicker, desc}.
// Pole `on` zostaje tylko dla zgodności ze starymi zamówieniami i panelem — uzupełnia się samo.
// Nowy produkt = jeden wpis w tablicy ITEMS. Produkty oznaczone `sample: true` to przykładowe pozycje do podglądu sklepu.

const APPAREL = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const BOTTOMS = ['XS', 'S', 'M', 'L', 'XL'];

const JEANS = ['26', '28', '30', '32', '34'];

const ITEMS = [
  { id: 'jeans-black', cat: 'jeansy', color: 'czarny', img: 'assets/img/p/jeans-black-front.webp', img2: 'assets/img/p/jeans-black-back.webp', price: 449, sizes: JEANS, isNew: true,
    gallery: ['assets/img/look/look-2.webp', 'assets/img/p/jeans-duo-front.webp', 'assets/img/look/look-1.webp'],
    name: 'palm flare jeans', kicker: 'jeansy flare · niski stan · czarny',
    desc: 'Dzwony z niskim stanem i tłoczonym wzorem na całej powierzchni. Różowe palmy z tyłu, metalowa palma na guziku, różowa metka e12e, surowo obcięte nogawki. Marszczenie na kolanach daje stacked look.' },
  { id: 'jeans-pink', cat: 'jeansy', color: 'róż', img: 'assets/img/p/jeans-pink-front.webp', img2: 'assets/img/p/jeans-pink-back.webp', price: 449, sizes: JEANS, isNew: true,
    gallery: ['assets/img/look/look-3.webp', 'assets/img/p/jeans-duo-back.webp', 'assets/img/look/look-2.webp'],
    name: 'palm flare jeans', kicker: 'jeansy flare · niski stan · róż',
    desc: 'Dzwony z niskim stanem w spranym różu z tłoczonym wzorem. Czarne palmy z tyłu, przetarcie przy kieszeni, metalowa palma na guziku, surowo obcięte nogawki.' },
  { id: 'stars', cat: 'bluzy', color: 'czarny', img: 'assets/img/hoodie-stars.png', price: 349, sizes: APPAREL,
    name: 'zip hoodie stars', kicker: 'zip hoodie · 450 g · czarny',
    desc: 'Bluza na zamek z ośmioma haftowanymi gwiazdami. Gęsta pętelka 450 g, metalowy zamek, kaptur z podwójną warstwą.' },
  { id: 'plaid', cat: 'bluzy', color: 'krata / kobalt', img: 'assets/img/hoodie-plaid.png', price: 389, sizes: APPAREL,
    name: 'zip hoodie plaid', kicker: 'zip hoodie · krata + kobalt',
    desc: 'Krata z kobaltowymi rękawami i grafiką w ramie lustra. Kaptur z nadrukiem w środku, ściągacze w kolorze rękawów.' },
  { id: 'hoodie-sand', cat: 'bluzy', color: 'piaskowy', img: 'assets/img/stock/hoodie-sand.svg', img2: 'assets/img/stock/hoodie-sand-b.svg', price: 329, sizes: APPAREL, sample: true,
    name: 'hoodie', kicker: 'bluza z kapturem · 420 g · piaskowy',
    desc: 'Klasyczna bluza z kapturem i kieszenią-kangurem. Szerokie ramię, lekko skrócony krój, ściągacze 2×2.' },
  { id: 'hoodie-black', cat: 'bluzy', color: 'czarny', img: 'assets/img/stock/hoodie-black.svg', img2: 'assets/img/stock/hoodie-black-b.svg', price: 329, sizes: APPAREL, sample: true,
    name: 'hoodie', kicker: 'bluza z kapturem · 420 g · czarny',
    desc: 'Ta sama bluza w czerni. Gęsta pętelka, kaptur bez sznurków w środku, metalowe końcówki.' },
  { id: 'crew-olive', cat: 'bluzy', color: 'oliwkowy', img: 'assets/img/stock/crew-olive.svg', img2: 'assets/img/stock/crew-olive-b.svg', price: 289, sizes: APPAREL, sample: true,
    name: 'crewneck', kicker: 'bluza bez kaptura · 380 g · oliwkowy',
    desc: 'Bluza bez kaptura z szerokim ściągaczem przy szyi. Opuszczone ramię, prosty dół.' },
  { id: 'tee-bone', cat: 'koszulki', color: 'kość', img: 'assets/img/stock/tee-bone.svg', img2: 'assets/img/stock/tee-bone-b.svg', price: 149, sizes: APPAREL, sample: true, isNew: true,
    name: 'heavy tee', kicker: 't-shirt · 260 g · kość',
    desc: 'Gruba bawełna 260 g, krótki pudełkowy krój, gęsty ściągacz przy szyi. Mały znak e12e na piersi.' },
  { id: 'tee-black', cat: 'koszulki', color: 'czarny', img: 'assets/img/stock/tee-black.svg', img2: 'assets/img/stock/tee-black-b.svg', price: 149, sizes: APPAREL, sample: true,
    name: 'heavy tee', kicker: 't-shirt · 260 g · czarny',
    desc: 'Gruba bawełna 260 g, krótki pudełkowy krój. Czerń, która nie szarzeje po praniu.' },
  { id: 'long-grey', cat: 'koszulki', color: 'sprany szary', img: 'assets/img/stock/long-grey.svg', img2: 'assets/img/stock/long-grey-b.svg', price: 189, compareAt: 229, sizes: APPAREL, sample: true,
    name: 'longsleeve', kicker: 'longsleeve · 220 g · sprany szary',
    desc: 'Długi rękaw ze ściągaczami przy mankietach. Barwiony po uszyciu — każda sztuka ma trochę inny odcień.' },
  { id: 'pants-charcoal', cat: 'spodnie', color: 'grafit', img: 'assets/img/stock/pants-charcoal.svg', price: 279, sizes: BOTTOMS, sample: true,
    name: 'sweatpants', kicker: 'dresy · 420 g · grafit',
    desc: 'Dresy z szeroką nogawką zebraną w ściągacz. Gumka i sznurek w pasie, dwie kieszenie boczne.' },
  { id: 'shorts-sand', cat: 'spodnie', color: 'piaskowy', img: 'assets/img/stock/shorts-sand.svg', price: 179, sizes: BOTTOMS, sample: true, isNew: true,
    name: 'sweatshorts', kicker: 'szorty · 380 g · piaskowy',
    desc: 'Szorty z tej samej dzianiny co bluzy. Długość do kolana, surowo obcięta nogawka.' },
  { id: 'cap-black', cat: 'akcesoria', color: 'czarny', img: 'assets/img/stock/cap-black.svg', price: 129, sizes: null, sample: true,
    name: 'cap', kicker: 'czapka z daszkiem · czarny',
    desc: 'Sześciopanelowa czapka z miękkim daszkiem i haftowanym znakiem. Regulowany pasek z tyłu.' },
  { id: 'beanie-rust', cat: 'akcesoria', color: 'rdzawy', img: 'assets/img/stock/beanie-rust.svg', price: 109, sizes: null, sample: true,
    name: 'beanie', kicker: 'czapka zimowa · wełna merino · rdzawy',
    desc: 'Gęsty splot 2×2 z merino. Podwójny wywijany brzeg.' },
  { id: 'socks', cat: 'akcesoria', color: 'biały / szary / czarny', img: 'assets/img/stock/socks.svg', price: 69, sizes: null, sample: true,
    name: 'socks 3-pack', kicker: 'skarpety · 3 pary',
    desc: 'Trzy pary grubych skarpet do kostki: biała, szara i czarna. Wzmocniona pięta i palce.' },
  { id: 'tote', cat: 'akcesoria', color: 'naturalny', img: 'assets/img/stock/tote.svg', price: 89, sizes: null, sample: true,
    name: 'tote bag', kicker: 'torba · ciężkie płótno · naturalny',
    desc: 'Torba z ciężkiego płótna, długie ucha na ramię, kieszeń w środku.' },
  { id: 'stickers', cat: 'akcesoria', color: 'mix', img: 'assets/img/stickers.png', price: 39, sizes: null,
    name: 'sticker pack', kicker: 'naklejki · 8 szt. · winyl',
    desc: 'Osiem winylowych naklejek. Wodoodporne, matowe, z pierwszej serii.' },
];

export const PRODUCTS = ITEMS.map(({ name, kicker, desc, ...p }) => ({
  ...p,
  ona: { name, kicker, note: '', desc },
  on: { ticker: 'E12.' + p.id.replace(/[^a-z]/gi, '').slice(0, 4).toUpperCase(), name, sub: kicker, desc, chg: 0 },
}));

export const CATEGORIES = ['jeansy', 'bluzy', 'koszulki', 'spodnie', 'akcesoria'];

export const LOCKED = {
  ona: { title: 'drop 02', label: 'wkrótce', date: '2026-12-13T00:00:00+01:00' },
  on: { ticker: 'E12.D02', name: 'Drop 02', sub: 'premiera 13.12', date: '2026-12-13T00:00:00+01:00' },
};

/* ---------- tabele rozmiarów (cm, mierzone na płasko, ±1 cm) — podmień na wymiary z produkcji ---------- */
export const SIZE_GUIDE = {
  jeansy: {
    title: 'jeansy — palm flare',
    note: 'rozmiar = obwód pasa w calach. krój niski stan, wąsko w biodrze, szeroko od kolana.',
    cols: ['rozmiar', 'pas', 'biodra', 'udo', 'nogawka (wew.)', 'dół nogawki'],
    rows: [['26', 66, 84, 26, 84, 25], ['28', 71, 89, 27.5, 84, 25.5], ['30', 76, 94, 29, 85, 26], ['32', 81, 99, 30.5, 85, 26.5], ['34', 86, 104, 32, 86, 27]],
  },
  gora: {
    title: 'bluzy i koszulki',
    note: 'krój szeroki (oversize). przy wahaniu bierz swój zwykły rozmiar.',
    cols: ['rozmiar', 'szer. klatki', 'długość', 'rękaw (bluza)', 'rękaw (t-shirt)'],
    rows: [['XS', 56, 66, 58, 21], ['S', 59, 68, 60, 22], ['M', 62, 70, 62, 23], ['L', 65, 72, 64, 24], ['XL', 68, 74, 66, 25], ['XXL', 71, 76, 68, 26]],
  },
  spodnie: {
    title: 'dresy i szorty',
    note: 'pas na gumce ze sznurkiem — wymiar pasa w spoczynku.',
    cols: ['rozmiar', 'pas', 'biodra', 'nogawka (wew.) dresy', 'długość szorty'],
    rows: [['XS', 64, 98, 74, 50], ['S', 68, 102, 76, 51], ['M', 72, 106, 78, 52], ['L', 76, 110, 80, 53], ['XL', 80, 114, 82, 54]],
  },
};
export const guideFor = (cat) => (cat === 'jeansy' ? 'jeansy' : cat === 'spodnie' ? 'spodnie' : cat === 'bluzy' || cat === 'koszulki' ? 'gora' : null);

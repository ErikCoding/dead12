// e12e — sklep. Jasna, minimalna witryna: siatka z kategoriami → karta produktu → koszyk → kasa.
// Trasy w hashu: #/  ·  #/c/<kategoria>  ·  #/p/<id>
import { PRODUCTS as SEED, CATEGORIES, LOCKED } from './products.js';
import * as api from './api.js';
import { initCart } from './cart.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n) => (+n).toLocaleString('pl-PL', { maximumFractionDigits: 2 }) + ' zł';
const thumb = (s) => String(s || '').replace(/assets\/img\/(hoodie-stars|hoodie-plaid|stickers)\.png$/, 'assets/img/m/$1.webp');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MODE = 'ona'; // teksty koszyka/kasy + format zamówień w panelu
const pad = (n) => String(n).padStart(3, '0');
const refOf = (p) => 'E12-' + pad(CATALOG.products.indexOf(p) + 1);

/* ============ katalog ============ */
const seedStock = (p) => (p.sizes ? Object.fromEntries(p.sizes.map((x) => [x, 9])) : { one: 99 });
let CATALOG = { products: SEED.map((p) => ({ ...p, stock: seedStock(p) })), settings: { freeShipFrom: 300, shipping: [], payments: [], lowStock: 3 } };
const byId = (id) => CATALOG.products.find((p) => p.id === id);
const visible = () => CATALOG.products.filter((p) => !p.hidden);
const left = (p, size) => (size ? p.stock?.[size] ?? 0 : p.sizes ? p.sizes.reduce((a, s) => a + (p.stock?.[s] ?? 0), 0) : p.stock?.one ?? 0);
const low = () => CATALOG.settings?.lowStock || 3;

/* ============ toast ============ */
let toastT, toastFn = null;
function toast(msg, action) {
  const t = $('#toast'), b = $('#toastAct');
  $('#toastTxt').textContent = msg; toastFn = action?.fn || null; b.hidden = !action; if (action) b.textContent = action.label;
  t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), action ? 4200 : 2400);
}
$('#toastAct').addEventListener('click', () => { toastFn && toastFn(); toastFn = null; $('#toast').classList.remove('show'); });

/* ============ koszyk ============ */
const cart = initCart({ getMode: () => MODE, fmt, toast, catalog: () => CATALOG, onChange: (n) => { document.body.dataset.cart = n; } });
window.addEventListener('d12:open', (e) => { cart.open(false); location.hash = '#/p/' + e.detail; });
window.addEventListener('d12:ordered', () => loadCatalog());

/* ============ pojawianie się przy przewijaniu ============ */
const io = 'IntersectionObserver' in window && !reduce
  ? new IntersectionObserver((ens) => ens.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -6% 0px' })
  : null;
function reveal(root, instant = false) {
  $$('.rv', root).forEach((el, i) => {
    el.style.setProperty('--d', `${(i % 4) * 70}ms`);
    if (io && !instant) io.observe(el); else el.classList.add('in');
  });
}

/* ============ odliczanie do drop 02 ============ */
function countdown(el) {
  if (!el) return;
  const end = new Date(LOCKED.ona.date).getTime();
  const tick = () => {
    if (!el.isConnected) return clearInterval(iv);
    const d = Math.max(0, end - Date.now()), s = Math.floor(d / 1000);
    const dd = Math.floor(s / 86400), hh = String(Math.floor((s % 86400) / 3600)).padStart(2, '0'), mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0'), ss = String(s % 60).padStart(2, '0');
    el.textContent = d ? `${dd}d ${hh}:${mm}:${ss}` : 'już';
  };
  const iv = setInterval(tick, 1000); tick();
}

/* ============ widok: siatka ============ */
let query = '', sort = 0; // 0 = domyślnie, 1 = cena rosnąco, 2 = cena malejąco
const SORTS = ['domyślnie', 'cena ↑', 'cena ↓'];
// ta sama nazwa w kilku kolorach → dopisujemy kolor
const label = (p) => (visible().filter((x) => x.ona.name === p.ona.name).length > 1 && p.color ? `${p.ona.name} / ${p.color}` : p.ona.name);
const q = (s) => `“${esc(s)}”`;

function tile(p, i) {
  const l = left(p);
  return `<a class="tile rv${l <= 0 ? ' sold' : ''}${p.img2 ? ' has2' : ''}" href="#/p/${esc(p.id)}">
    <span class="t-img">
      <img class="t-a" src="${esc(thumb(p.img))}" alt="${esc(label(p))}" ${i < 8 ? '' : 'loading="lazy"'} decoding="async">
      ${p.img2 ? `<img class="t-b" src="${esc(p.img2)}" alt="" loading="lazy" decoding="async">` : ''}
      ${l <= 0 ? '<i class="t-sold">wyprzedane</i>' : ''}
    </span>
    <span class="t-meta"><b>${q(label(p))}</b><span class="t-p">${p.compareAt ? `<s>${fmt(p.compareAt)}</s>` : ''}${fmt(p.price)}</span></span>
  </a>`;
}

function renderSide() {
  const all = visible(), r = parse();
  const cats = CATEGORIES.filter((c) => all.some((p) => p.cat === c));
  const cur = r.cat || (r.product ? byId(r.product)?.cat : null);
  $('#side').innerHTML = `<a href="#/" class="${!cur && !r.info ? 'on' : ''}">wszystko</a>${cats.map((c) => `<a href="#/c/${c}" class="${cur === c ? 'on' : ''}">${c}</a>`).join('')}`;
}

function renderGrid(cat, instant) {
  const all = visible();
  if (cat && !CATEGORIES.includes(cat)) cat = null;
  let list = cat ? all.filter((p) => p.cat === cat) : all;
  if (query) list = list.filter((p) => (label(p) + ' ' + p.ona.kicker + ' ' + (p.cat || '')).toLowerCase().includes(query));
  if (sort) list = [...list].sort((a, b) => (sort === 1 ? a.price - b.price : b.price - a.price));
  document.title = cat ? `${cat} — e12e` : 'e12e';
  $('#view').innerHTML = `
    <section class="shop">
      <div class="tools"><button type="button" class="sortbtn" id="sortBtn">sortuj: ${SORTS[sort]} +</button></div>
      ${list.length ? `<div class="grid">
        ${list.map(tile).join('')}
        ${!cat && !query ? `<div class="tile soon rv">
          <span class="t-img"><span class="soon-in"><b>drop 02</b><span data-cd></span></span></span>
          <span class="t-meta"><b>${q('wkrótce')}</b><span class="t-p">13.12</span></span>
        </div>` : ''}
      </div>` : `<p class="empty">nic nie pasuje do „${esc(query)}”.</p>`}
    </section>`;
  countdown($('[data-cd]'));
  reveal($('#view'), instant);
}

/* ============ widok: info ============ */
function renderInfo() {
  document.title = 'info / dostawa — e12e';
  const st = CATALOG.settings || {};
  const ship = (st.shipping || []).map((m) => `<li><span>${esc(m.name?.ona || m.id)}</span><span>${fmt(m.price)}</span></li>`).join('');
  $('#view').innerHTML = `
    <section class="info rv">
      <h1>info / dostawa</h1>
      <p>wysyłamy w ciągu 48 h od zaksięgowania płatności. darmowa dostawa od ${fmt(st.freeShipFrom || 300)}.</p>
      ${ship ? `<ul class="info-list">${ship}</ul>` : ''}
      <h2>zwroty</h2>
      <p>masz 14 dni na zwrot bez podawania przyczyny. rzeczy muszą być nienoszone i z metkami.</p>
      <h2>kontakt</h2>
      <p><a href="mailto:kontakt@e12e.pl">kontakt@e12e.pl</a></p>
    </section>`;
  reveal($('#view'));
}

/* ============ widok: produkt ============ */
let current = null, chosen = null, addedT, imgIdx = 0;

function renderProduct(id, instant) {
  const p = byId(id);
  if (!p || p.hidden) { location.replace('#/'); return; }
  current = p; chosen = null; imgIdx = 0;
  document.title = `${label(p)} — e12e`;
  const l = left(p);
  const imgs = [thumb(p.img), p.img2, ...(p.gallery || [])].filter(Boolean);
  const sizes = p.sizes ? `<div class="pd-sizes" role="radiogroup" aria-label="rozmiar">${p.sizes.map((s) => {
    const n = left(p, s);
    return `<button type="button" role="radio" aria-checked="false" data-size="${s}" ${n <= 0 ? 'disabled' : ''}>${s}${n > 0 && n <= low() ? '<i title="ostatnie sztuki"></i>' : ''}</button>`;
  }).join('')}</div>` : '';
  $('#view').innerHTML = `
    <section class="pdp">
      <div class="pd-media">
        <div class="pd-stage" id="pdStage">${imgs.map((src, i) => `<img class="pd-img${i ? '' : ' on'}" data-i="${i}" src="${esc(src)}" alt="${esc(label(p))}${i ? ' — tył' : ''}">`).join('')}
          ${imgs.length > 1 ? '<button type="button" class="pd-arr prev" data-step="-1" aria-label="poprzednie zdjęcie">‹</button><button type="button" class="pd-arr next" data-step="1" aria-label="następne zdjęcie">›</button>' : ''}
        </div>
        ${imgs.length > 1 ? `<p class="pd-count"><span id="pdIdx">1</span> / ${imgs.length}</p>` : ''}
      </div>
      <div class="pd-info">
        <h1>${q(label(p))}</h1>
        <p class="pd-price">${p.compareAt ? `<s>${fmt(p.compareAt)}</s>` : ''}${fmt(p.price)}</p>
        <div class="pd-txt">
          <p>${esc(p.ona.desc || '')}</p>
          <p>${esc(p.ona.kicker || '')}.<br>wysyłka 48 h · darmowa od ${fmt(CATALOG.settings?.freeShipFrom || 300)}.<br>zwrot 14 dni.</p>
        </div>
        ${p.sizes ? `<p class="pd-lbl">wybierz rozmiar</p>${sizes}` : '<p class="pd-lbl">rozmiar uniwersalny</p>'}
        <button type="button" class="pd-add${!p.sizes && l > 0 ? ' ready' : ''}" id="pdAdd" ${l <= 0 ? 'disabled' : ''}><span>${l <= 0 ? 'wyprzedane' : 'dodaj do koszyka'}</span></button>
      </div>
    </section>`;
  reveal($('#view'), instant);
}

function showImg(i) {
  const n = $$('.pd-img').length; if (!n) return;
  imgIdx = (i + n) % n;
  $$('.pd-img').forEach((im) => im.classList.toggle('on', +im.dataset.i === imgIdx));
  const c = $('#pdIdx'); if (c) c.textContent = imgIdx + 1;
}

function pickSize(s) {
  chosen = s;
  $$('.pd-sizes button').forEach((b) => { const on = b.dataset.size === s; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
  const b = $('#pdAdd'); b.classList.remove('done'); b.querySelector('span').textContent = 'dodaj do koszyka'; b.classList.add('ready');
}

function addCurrent() {
  const p = current; if (!p) return;
  const sz = $('.pd-sizes');
  if (p.sizes && !chosen) { sz.classList.remove('nudge'); void sz.offsetWidth; sz.classList.add('nudge'); return; }
  if (left(p, chosen) <= 0) return toast('tego rozmiaru już nie ma');
  cart.add(p.id, chosen);
  const b = $('#pdAdd'), span = b.querySelector('span');
  b.classList.add('done'); span.textContent = 'dodano';
  clearTimeout(addedT); addedT = setTimeout(() => { if (b.isConnected) { b.classList.remove('done'); span.textContent = 'dodaj do koszyka'; } }, 1600);
  toast(`${label(p)}${chosen ? ' · ' + chosen : ''} w koszyku`, { label: 'zobacz', fn: () => cart.open(true) });
}

/* ============ zdarzenia ============ */
$('#view').addEventListener('click', (e) => {
  const s = e.target.closest('.pd-sizes button'); if (s && !s.disabled) return pickSize(s.dataset.size);
  if (e.target.closest('#pdAdd')) return addCurrent();
  const a = e.target.closest('.pd-arr'); if (a) return showImg(imgIdx + +a.dataset.step);
  if (e.target.closest('#sortBtn')) { sort = (sort + 1) % SORTS.length; renderGrid(parse().cat, true); }
});
addEventListener('keydown', (e) => { if (document.body.dataset.view === 'product' && !document.documentElement.classList.contains('lock') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) showImg(imgIdx + (e.key === 'ArrowRight' ? 1 : -1)); });
// wyszukiwarka w nagłówku
let qT;
$('#search').addEventListener('input', (e) => {
  clearTimeout(qT);
  qT = setTimeout(() => { query = e.target.value.trim().toLowerCase(); if (document.body.dataset.view !== 'grid') location.hash = '#/'; else renderGrid(parse().cat, true); }, 160);
});
$('#searchForm').addEventListener('submit', (e) => { e.preventDefault(); $('#search').blur(); });
document.addEventListener('click', (e) => { if (e.target.closest('[data-soon]')) { e.preventDefault(); toast('wkrótce'); } });

// nagłówek chowa się przy przewijaniu w dół, wraca przy przewijaniu w górę
let lastY = 0;
addEventListener('scroll', () => {
  const y = scrollY;
  document.body.classList.toggle('hd-hide', y > 160 && y > lastY + 2);
  if (y < lastY - 2 || y < 160) document.body.classList.remove('hd-hide');
  document.body.classList.toggle('scrolled', y > 8);
  lastY = y;
}, { passive: true });

// zegar w nagłówku

/* ============ router ============ */
function parse() {
  const m = location.hash.match(/^#\/p\/([\w-]+)/), c = location.hash.match(/^#\/c\/([\w-]+)/);
  return { product: m?.[1] || null, cat: c ? decodeURIComponent(c[1]) : null, info: location.hash === '#/info' };
}
function render(instant) {
  const r = parse();
  if (r.product) renderProduct(r.product, instant); else if (r.info) renderInfo(); else renderGrid(r.cat, instant);
  document.body.dataset.view = r.product ? 'product' : r.info ? 'info' : 'grid';
  renderSide();
}
function route() {
  const v = $('#view'), toShop = !parse().product && !parse().info && document.body.dataset.view === 'grid';
  if (reduce || !v.innerHTML) { render(); scrollTo(0, 0); return; }
  v.classList.add('out');
  setTimeout(() => { render(); if (!toShop) scrollTo(0, 0); v.classList.remove('out'); }, 160);
}
addEventListener('hashchange', route);

async function loadCatalog(first = false) {
  try {
    CATALOG = await api.getCatalog();
    cart.refresh();
    if (!first && !chosen) { const y = scrollY; render(true); scrollTo(0, y); }
  } catch (e) { console.warn('katalog: dane startowe', e); }
}
// start: najpierw katalog (stany, ceny z panelu), potem pierwszy widok — maks. 1,2 s czekania
Promise.race([loadCatalog(true), new Promise((r) => setTimeout(r, 1200))]).then(route);

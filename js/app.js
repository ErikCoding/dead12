// e12e — sklep. Biała, minimalna witryna z różowymi akcentami: lookbook + siatka → karta produktu → koszyk → kasa.
// Trasy w hashu: #/  ·  #/c/<kategoria>  ·  #/p/<id>  ·  #/info
import { PRODUCTS as SEED, CATEGORIES, LOCKED, SIZE_GUIDE, guideFor } from './products.js';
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

/* ============ pomocnicze ============ */
let query = '', sort = 0; // 0 = domyślnie, 1 = cena rosnąco, 2 = cena malejąco
const SORTS = ['polecane', 'cena rosnąco', 'cena malejąco'];
const same = (p) => visible().filter((x) => x.ona.name === p.ona.name);
const SW = { czarny: '#141414', 'róż': '#c23a64', piaskowy: '#cbbfa6', 'kość': '#e8e2d6', oliwkowy: '#6c6a4e', 'sprany szary': '#8b8d89', grafit: '#3b3b3c', rdzawy: '#9a4b2f', naturalny: '#e4dccb' };
const swatch = (c) => SW[c] || '#d0d0d0';
const imgsOf = (p) => [thumb(p.img), p.img2, ...(p.gallery || [])].filter(Boolean);
const img = (src, alt = '', cls = '', lazy = true) => `<img class="fi ${cls}" src="${esc(src)}" alt="${esc(alt)}" ${lazy ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async">`;
// płynne pojawianie się obrazków po załadowaniu
document.addEventListener('load', (e) => { if (e.target.tagName === 'IMG') e.target.classList.add('ld'); }, true);
const markLoaded = () => $$('img.fi').forEach((i) => { if (i.complete && i.naturalWidth) i.classList.add('ld'); });

/* ============ nawigacja kategorii (w nagłówku) ============ */
function renderNav() {
  const all = visible(), r = parse();
  const cats = CATEGORIES.filter((c) => all.some((p) => p.cat === c));
  const cur = r.cat || (r.product ? byId(r.product)?.cat : null);
  $('#nav').innerHTML = `<a href="#/" class="${!cur && !r.info ? 'on' : ''}">wszystko</a>${cats.map((c) => `<a href="#/c/${c}" class="${cur === c ? 'on' : ''}">${c}</a>`).join('')}`;
}

/* ============ widok: sklep ============ */
function tile(p, i) {
  const l = left(p), sib = same(p);
  const tag = l <= 0 ? 'wyprzedane' : p.isNew ? 'nowość' : p.compareAt ? 'promocja' : '';
  return `<a class="tile rv${l <= 0 ? ' sold' : ''}${p.img2 ? ' has2' : ''}" href="#/p/${esc(p.id)}">
    <span class="t-img">
      ${img(thumb(p.img), p.ona.name, 't-a', i > 3)}
      ${p.img2 ? img(p.img2, '', 't-b') : ''}
      ${tag ? `<i class="t-tag${tag === 'wyprzedane' ? ' out' : ''}">${tag}</i>` : ''}
    </span>
    <span class="t-meta">
      <b>${esc(p.ona.name)}</b>
      <span class="t-p">${p.compareAt ? `<s>${fmt(p.compareAt)}</s>` : ''}${fmt(p.price)}</span>
      <span class="t-c">${sib.length > 1 ? sib.map((x) => `<i style="--c:${swatch(x.color)}" class="${x.id === p.id ? 'on' : ''}"></i>`).join('') : ''}${esc(p.color || '')}</span>
    </span>
  </a>`;
}

const PALM = '<svg class="palm" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.6 9.2c-.2 4.4.4 8.6 2 12.6l-1.4.4C11.6 18.2 11 14 11.2 9.3z"/><path d="M12 9.6C9.6 6.8 6.4 6 3 7.4c2.6-.3 5 .6 6.6 2.4C7 9.4 4.6 10.6 3 13c2.2-1.6 5-2.4 8.2-2.4z"/><path d="M12.2 9.4c1.6-3.4 4.8-5 8.8-4.4-2.6.5-4.6 1.8-5.8 3.6 2.8-.6 5.4.2 7.8 2.4-2.6-1-5.4-1.2-8.6-.4z"/><path d="M11.6 9.4C11 6.6 9.2 4.4 6 3c2.4.2 4.4 1.4 5.6 3.2.4-2 1.6-3.8 3.8-5-1.4 1.6-2.2 3.6-2.4 6.2z"/></svg>';
const split = (w) => [...w].map((ch, i) => `<span style="--i:${i}">${ch}</span>`).join('');
function hero() {
  return `<section class="hero" id="hero">
    <h1 class="hw hw-1" aria-label="palm flare"><span class="hw-in" aria-hidden="true">${split('palm')}</span></h1>
    <a class="hi hi-1 rv" href="#/p/jeans-black" aria-label="palm flare jeans — czarne">
      ${img('assets/img/look/look-2.webp', 'palm flare jeans — tył z palmami', 'hi-a', false)}<img class="fi hi-b" src="assets/img/p/jeans-duo-back.webp" alt="" decoding="async">
      <span class="hi-cap">01 — tył</span></a>
    <span class="badge" aria-hidden="true"><svg viewBox="0 0 100 100"><defs><path id="bc" d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0"/></defs><text><textPath href="#bc" textLength="238" lengthAdjust="spacing">palm flare · drop 01 · e12e · </textPath></text></svg>${PALM}</span>
    <a class="hi hi-2 rv" href="#/p/jeans-pink" aria-label="palm flare jeans — różowe">
      ${img('assets/img/look/look-1.webp', 'palm flare jeans — czarne i różowe', 'hi-a', false)}<img class="fi hi-b" src="assets/img/p/jeans-duo-front.webp" alt="" decoding="async">
      <span class="hi-cap">02 — przód</span></a>
    <p class="hw hw-2" aria-hidden="true"><span class="hw-in">${split('flare')}</span></p>
  </section>`;
}

function renderGrid(cat, instant) {
  const all = visible();
  if (cat && !CATEGORIES.includes(cat)) cat = null;
  let list = cat ? all.filter((p) => p.cat === cat) : all;
  if (query) list = list.filter((p) => (p.ona.name + ' ' + p.ona.kicker + ' ' + (p.cat || '') + ' ' + (p.color || '')).toLowerCase().includes(query));
  if (sort) list = [...list].sort((a, b) => (sort === 1 ? a.price - b.price : b.price - a.price));
  document.title = cat ? `${cat} — e12e` : 'e12e';
  const home = !cat && !query;
  $('#view').innerHTML = `
    ${home ? hero() : ''}
    <section class="shop">
      <div class="sec">
        <h2>${query ? `szukasz: „${esc(query)}”` : esc(cat || 'wszystko')}<sup>${list.length}</sup></h2>
        <button type="button" class="sortbtn" id="sortBtn"><span>sortuj</span> ${SORTS[sort]}</button>
      </div>
      ${list.length ? `<div class="grid">
        ${list.map(tile).join('')}
        ${home ? `<div class="tile soon rv"><span class="t-img"><span class="soon-in"><b>drop 02</b><span data-cd></span></span></span>
          <span class="t-meta"><b>wkrótce</b><span class="t-p">13.12</span></span></div>` : ''}
      </div>` : `<p class="empty">nic tu nie ma. <a href="#/" class="ul" id="clearQ">pokaż wszystko</a></p>`}
    </section>`;
  countdown($('[data-cd]'));
  reveal($('#view'), instant);
  markLoaded();
  requestAnimationFrame(() => $('#hero')?.classList.add('go'));
}

/* ============ widok: info ============ */
function sizeTable(key) {
  const g = SIZE_GUIDE[key]; if (!g) return '';
  return `<div class="st"><p class="st-t">${esc(g.title)}</p>
    <div class="st-wrap"><table><thead><tr>${g.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead>
    <tbody>${g.rows.map((r) => `<tr>${r.map((v, i) => `<td>${i ? String(v).replace('.', ',') : esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="st-n">${esc(g.note)} wymiary w cm, mierzone na płasko, ±1 cm.</p></div>`;
}

function renderInfo() {
  document.title = 'info — e12e';
  const st = CATALOG.settings || {};
  const ship = (st.shipping || []).map((m) => `<li><span>${esc(m.name?.ona || m.id)}<small>${esc(m.eta?.ona || m.eta || '')}</small></span><span>${fmt(m.price)}</span></li>`).join('');
  const pay = (st.payments || []).map((m) => `<li><span>${esc(m.name?.ona || m.name || m.id)}</span><span>${m.fee ? '+ ' + fmt(m.fee) : 'bez opłat'}</span></li>`).join('');
  const sec = [['dostawa', 'dostawa'], ['platnosci', 'płatności'], ['zwroty', 'zwroty'], ['rozmiary', 'tabela rozmiarów'], ['kontakt', 'kontakt']];
  $('#view').innerHTML = `
    <section class="info">
      <aside class="info-nav rv"><h1>info</h1>${sec.map(([id, t]) => `<a href="#/info" data-to="${id}">${t}</a>`).join('')}</aside>
      <div class="info-body">
        <article id="i-dostawa" class="rv"><h2>dostawa</h2>
          <p>wysyłamy w ciągu 48 h od zaksięgowania płatności (dni robocze). darmowa dostawa od ${fmt(st.freeShipFrom || 300)}. numer przesyłki dostaniesz mailem.</p>
          ${ship ? `<ul class="info-list">${ship}</ul>` : ''}</article>
        <article id="i-platnosci" class="rv"><h2>płatności</h2>
          <p>blik, karta, szybki przelew albo za pobraniem.</p>${pay ? `<ul class="info-list">${pay}</ul>` : ''}</article>
        <article id="i-zwroty" class="rv"><h2>zwroty</h2>
          <p>masz 14 dni na zwrot bez podawania przyczyny. rzeczy muszą być nienoszone, nieprane i z metkami. napisz do nas z numerem zamówienia — odeślemy instrukcję. pieniądze wracają w ciągu 14 dni od odebrania paczki.</p></article>
        <article id="i-rozmiary" class="rv"><h2>tabela rozmiarów</h2>
          <p>wszystkie wymiary podajemy w centymetrach, mierzone na płasko. porównaj je z rzeczą, która dobrze na tobie leży.</p>
          ${sizeTable('jeansy')}${sizeTable('gora')}${sizeTable('spodnie')}</article>
        <article id="i-kontakt" class="rv"><h2>kontakt</h2>
          <p><a href="mailto:kontakt@e12e.pl" class="ul">kontakt@e12e.pl</a> — odpisujemy w ciągu 24 h w dni robocze.</p></article>
      </div>
    </section>`;
  reveal($('#view'));
  const io2 = new IntersectionObserver((ens) => ens.forEach((en) => { if (en.isIntersecting) $$('.info-nav a').forEach((a) => a.classList.toggle('on', 'i-' + a.dataset.to === en.target.id)); }), { rootMargin: '-30% 0px -60% 0px' });
  $$('.info-body article').forEach((a) => io2.observe(a));
  if (infoJump) { const t = infoJump; infoJump = null; setTimeout(() => $('#i-' + t)?.scrollIntoView({ behavior: 'smooth' }), 250); }
}
let infoJump = null;

/* ============ panel: tabela rozmiarów ============ */
function openGuide(key) {
  const d = document.createElement('div');
  d.className = 'guide'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'tabela rozmiarów');
  d.innerHTML = `<div class="g-bg"></div><div class="g-panel"><div class="g-head"><p>tabela rozmiarów</p><button type="button" class="g-x" aria-label="zamknij">×</button></div>
    <div class="g-body">${sizeTable(key)}
      <div class="g-how"><p class="st-t">jak mierzyć</p><p>połóż na płasko dobrze dopasowaną rzecz i zmierz: pas — prosto od krawędzi do krawędzi ×2, biodra — 18 cm poniżej pasa, nogawka — od kroku do dołu.</p></div>
      <a href="#/info" class="ul g-all" data-to="rozmiary">wszystkie tabele →</a></div></div>`;
  const close = () => { d.classList.remove('open'); document.documentElement.classList.remove('lock'); removeEventListener('keydown', key2); setTimeout(() => d.remove(), 500); };
  const key2 = (e) => { if (e.key === 'Escape') close(); };
  d.addEventListener('click', (e) => { if (e.target.closest('.g-bg, .g-x')) close(); if (e.target.closest('.g-all')) { infoJump = 'rozmiary'; close(); } });
  addEventListener('keydown', key2);
  document.body.appendChild(d); document.documentElement.classList.add('lock');
  requestAnimationFrame(() => d.classList.add('open'));
}

/* ============ widok: produkt ============ */
let current = null, chosen = null, addedT;

function renderProduct(id, instant) {
  const p = byId(id);
  if (!p || p.hidden) { location.replace('#/'); return; }
  current = p; chosen = null;
  document.title = `${p.ona.name} — ${p.color} — e12e`;
  const l = left(p), imgs = imgsOf(p), sib = same(p);
  const sizes = p.sizes ? `<div class="pd-sizes${p.sizes.length === 5 ? ' five' : ''}" role="radiogroup" aria-label="rozmiar">${p.sizes.map((s) => {
    const n = left(p, s);
    return `<button type="button" role="radio" aria-checked="false" data-size="${s}" ${n <= 0 ? 'disabled' : ''}>${s}${n > 0 && n <= low() ? '<i title="ostatnie sztuki"></i>' : ''}</button>`;
  }).join('')}</div>` : '';
  const more = visible().filter((x) => x.id !== p.id && x.cat === p.cat).concat(visible().filter((x) => x.cat !== p.cat)).slice(0, 4);
  $('#view').innerHTML = `
    <section class="pdp">
      <div class="pd-gal${imgs.length % 2 ? ' odd' : ''}" id="gal">${imgs.map((src, i) => `<button type="button" class="pd-shot${/\/look\//.test(src) ? ' look' : ''}" data-zoom="${i}" aria-label="powiększ zdjęcie ${i + 1}">${img(src, `${p.ona.name} — zdjęcie ${i + 1}`, '', i > 1)}</button>`).join('')}</div>
      <p class="pd-dots" aria-hidden="true">${imgs.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</p>
      <aside class="pd-info">
        <p class="pd-crumbs"><a href="#/" class="ul">e12e</a> / <a href="#/c/${esc(p.cat)}" class="ul">${esc(p.cat)}</a></p>
        <h1>${esc(p.ona.name)}</h1>
        <p class="pd-price">${p.compareAt ? `<s>${fmt(p.compareAt)}</s>` : ''}${fmt(p.price)}</p>
        <div class="pd-color"><span>kolor — ${esc(p.color || '')}</span>${sib.length > 1 ? `<span class="sw">${sib.map((x) => `<a href="#/p/${esc(x.id)}" class="${x.id === p.id ? 'on' : ''}" style="--c:${swatch(x.color)}" aria-label="${esc(x.color)}" title="${esc(x.color)}"></a>`).join('')}</span>` : ''}</div>
        ${p.sizes ? `<div class="pd-lbl"><span>rozmiar <em id="pdSel"></em></span>${guideFor(p.cat) ? `<button type="button" class="ul" id="guideBtn">tabela rozmiarów</button>` : ''}</div>${sizes}` : '<div class="pd-lbl"><span>rozmiar uniwersalny</span></div>'}
        <button type="button" class="pd-add${!p.sizes && l > 0 ? ' ready' : ''}" id="pdAdd" ${l <= 0 ? 'disabled' : ''}><span>${l <= 0 ? 'wyprzedane' : p.sizes ? 'wybierz rozmiar' : 'dodaj do koszyka'}</span></button>
        <p class="pd-note">${l > 0 && l <= low() * 2 ? '<i></i>zostało kilka sztuk · ' : ''}wysyłka w 48 h</p>
        <div class="acc">
          <details open><summary>opis</summary><div><p>${esc(p.ona.desc || '')}</p><p class="mute">${esc(p.ona.kicker || '')}</p></div></details>
          <details><summary>dostawa i zwroty</summary><div><p>wysyłka w 48 h · darmowa od ${fmt(CATALOG.settings?.freeShipFrom || 300)}. zwrot 14 dni.</p></div></details>
        </div>
      </aside>
    </section>
    ${more.length ? `<section class="shop more"><div class="sec"><h2>może też</h2></div><div class="grid">${more.map(tile).join('')}</div></section>` : ''}`;
  reveal($('#view'), instant);
  markLoaded();
  // kropki galerii na telefonie (poziome przewijanie)
  const gal = $('#gal');
  gal.addEventListener('scroll', () => { const i = Math.round(gal.scrollLeft / gal.clientWidth); $$('.pd-dots i').forEach((d, k) => d.classList.toggle('on', k === i)); }, { passive: true });
}

function pickSize(s) {
  chosen = s;
  $$('.pd-sizes button').forEach((b) => { const on = b.dataset.size === s; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
  const sel = $('#pdSel'); if (sel) sel.textContent = '— ' + s;
  const b = $('#pdAdd'); b.classList.remove('done'); b.querySelector('span').textContent = `dodaj do koszyka — ${s}`; b.classList.add('ready');
}

function addCurrent() {
  const p = current; if (!p) return;
  const sz = $('.pd-sizes');
  if (p.sizes && !chosen) { sz.classList.remove('nudge'); void sz.offsetWidth; sz.classList.add('nudge'); return; }
  if (left(p, chosen) <= 0) return toast('tego rozmiaru już nie ma');
  cart.add(p.id, chosen);
  const b = $('#pdAdd'), span = b.querySelector('span'), label = span.textContent;
  b.classList.add('done'); span.textContent = 'dodano do koszyka';
  clearTimeout(addedT); addedT = setTimeout(() => { if (b.isConnected) { b.classList.remove('done'); span.textContent = label; } }, 1700);
  toast(`${p.ona.name} · ${p.color}${chosen ? ' · ' + chosen : ''}`, { label: 'koszyk', fn: () => cart.open(true) });
}

/* ============ powiększenie zdjęcia ============ */
function zoom(i) {
  const imgs = imgsOf(current); let k = i;
  const z = document.createElement('div');
  z.className = 'zoom'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-label', 'zdjęcie');
  z.innerHTML = `<img alt=""><button type="button" class="z-x" aria-label="zamknij">zamknij</button>${imgs.length > 1 ? '<button type="button" class="z-n prev" aria-label="poprzednie">←</button><button type="button" class="z-n next" aria-label="następne">→</button>' : ''}<p class="z-c"></p>`;
  const show = () => { const im = z.querySelector('img'); im.classList.remove('ld'); im.src = imgs[k]; im.onload = () => im.classList.add('ld'); z.querySelector('.z-c').textContent = `${k + 1} / ${imgs.length}`; };
  const close = () => { z.classList.remove('open'); document.documentElement.classList.remove('lock'); removeEventListener('keydown', key); setTimeout(() => z.remove(), 350); };
  const key = (e) => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') { k = (k + 1) % imgs.length; show(); } if (e.key === 'ArrowLeft') { k = (k - 1 + imgs.length) % imgs.length; show(); } };
  z.addEventListener('click', (e) => {
    const n = e.target.closest('.z-n'); if (n) { k = (k + (n.classList.contains('next') ? 1 : -1) + imgs.length) % imgs.length; return show(); }
    close();
  });
  addEventListener('keydown', key);
  document.body.appendChild(z); show();
  document.documentElement.classList.add('lock');
  requestAnimationFrame(() => z.classList.add('open'));
}

/* ============ zdarzenia ============ */
$('#view').addEventListener('click', (e) => {
  const s = e.target.closest('.pd-sizes button'); if (s && !s.disabled) return pickSize(s.dataset.size);
  if (e.target.closest('#pdAdd')) return addCurrent();
  const z = e.target.closest('[data-zoom]'); if (z && matchMedia('(min-width:761px)').matches) return zoom(+z.dataset.zoom);
  if (e.target.closest('#heroDown')) return $('.shop')?.scrollIntoView({ behavior: 'smooth' });
  if (e.target.closest('#guideBtn')) return openGuide(guideFor(current?.cat));
  const to = e.target.closest('.info-nav a'); if (to) { e.preventDefault(); return $('#i-' + to.dataset.to)?.scrollIntoView({ behavior: 'smooth' }); }
  if (e.target.closest('#sortBtn')) { sort = (sort + 1) % SORTS.length; return renderGrid(parse().cat, true); }
  if (e.target.closest('#clearQ')) { query = ''; $('#search').value = ''; document.body.classList.remove('searching'); }
});
document.addEventListener('click', (e) => { if (e.target.closest('[data-soon]')) { e.preventDefault(); toast('wkrótce'); } });

// wyszukiwarka: ikona rozwija pole
$('#searchBtn').addEventListener('click', () => {
  const on = document.body.classList.toggle('searching');
  if (on) setTimeout(() => $('#search').focus(), 60); else if (!$('#search').value) { query = ''; }
});
let qT;
$('#search').addEventListener('input', (e) => {
  clearTimeout(qT);
  qT = setTimeout(() => { query = e.target.value.trim().toLowerCase(); if (document.body.dataset.view !== 'grid' || parse().cat) location.hash = '#/'; else renderGrid(null, true); }, 180);
});
$('#search').addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.target.value = ''; query = ''; document.body.classList.remove('searching'); if (document.body.dataset.view === 'grid') renderGrid(parse().cat, true); } });
$('#searchForm').addEventListener('submit', (e) => { e.preventDefault(); $('#search').blur(); });

// nagłówek: kompaktowy po przewinięciu, chowa się przy przewijaniu w dół
let lastY = 0;
addEventListener('scroll', () => {
  const y = scrollY;
  document.body.classList.toggle('scrolled', y > 10);
  if (y > 220 && y > lastY + 4 && !document.body.classList.contains('searching')) document.body.classList.add('hd-hide');
  else if (y < lastY - 4 || y < 220) document.body.classList.remove('hd-hide');
  lastY = y;
}, { passive: true });

/* ============ router ============ */
function parse() {
  const m = location.hash.match(/^#\/p\/([\w-]+)/), c = location.hash.match(/^#\/c\/([\w-]+)/);
  return { product: m?.[1] || null, cat: c ? decodeURIComponent(c[1]) : null, info: location.hash === '#/info' };
}
function render(instant) {
  const r = parse();
  if (r.product) renderProduct(r.product, instant); else if (r.info) renderInfo(); else renderGrid(r.cat, instant);
  document.body.dataset.view = r.product ? 'product' : r.info ? 'info' : 'grid';
  renderNav();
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

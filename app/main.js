// Deal finder wiring: hash routing, search, category chips, store and
// discount filters, and the four sorts. Rendering lives in views.js.
import { deals } from './data.js';
import {
  boardHtml,
  chipsHtml,
  detailHtml,
  discountPct,
  saved,
  storeOptionsHtml,
} from './views.js';

const $ = (sel) => document.querySelector(sel);
const board = $('#board');
const detail = $('#detail');
const empty = $('#empty');
const resultline = $('#resultline');
const controls = $('#controls');
const catsEl = $('#cats');
const storeEl = $('#store');
const minpctEl = $('#minpct');
const sortEl = $('#sort');
const qEl = $('#q');
const countsEl = $('#counts');

const state = { q: '', cat: '', store: '', minpct: 0, sort: 'pct' };

const categories = [...new Set(deals.map((d) => d.category))].sort();
const stores = [...new Set(deals.map((d) => d.store))].sort();

function sortList(list) {
  const arr = [...list];
  if (state.sort === 'pct') {
    arr.sort((a, b) => discountPct(b) - discountPct(a) || saved(b) - saved(a));
  } else if (state.sort === 'save') {
    arr.sort((a, b) => saved(b) - saved(a) || discountPct(b) - discountPct(a));
  } else if (state.sort === 'price') {
    arr.sort((a, b) => a.price - b.price || discountPct(b) - discountPct(a));
  } else {
    arr.sort((a, b) => a.title.localeCompare(b.title));
  }
  return arr;
}

function filtered() {
  const q = state.q.trim().toLowerCase();
  return deals.filter((d) => {
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (discountPct(d) < state.minpct) return false;
    if (q && !d.title.toLowerCase().includes(q)) return false;
    return true;
  });
}

function renderCounts() {
  countsEl.textContent = `${deals.length} deals · ${stores.length} stores · ${categories.length} categories — all prices checked by hand.`;
}

function renderControls() {
  catsEl.innerHTML = chipsHtml(categories, state.cat);
  storeEl.innerHTML = storeOptionsHtml(stores, state.store);
}

function renderList() {
  detail.hidden = true;
  detail.innerHTML = '';
  board.hidden = false;
  controls.hidden = false;
  const list = sortList(filtered());
  board.innerHTML = boardHtml(list);
  resultline.textContent =
    list.length === deals.length
      ? `Showing all ${list.length} deals.`
      : `Showing ${list.length} of ${deals.length} deals.`;
  empty.hidden = list.length !== 0;
}

function renderDetail(id) {
  const deal = deals.find((d) => d.id === id);
  board.hidden = true;
  controls.hidden = true;
  empty.hidden = true;
  resultline.textContent = '';
  detail.hidden = false;
  if (!deal) {
    detail.innerHTML = `<a class="back" href="#/">← All deals</a><p class="empty">That deal is not on this board.</p>`;
    return;
  }
  detail.innerHTML = detailHtml(deal);
  document.title = `${deal.title} — Black Friday Deal Finder`;
}

function route() {
  const hash = location.hash || '#/';
  const m = hash.match(/^#\/deal\/(.+)$/);
  if (m) {
    renderDetail(decodeURIComponent(m[1]));
  } else {
    document.title = 'Black Friday Deal Finder — Real Deals, Checked Prices';
    renderList();
  }
  window.scrollTo(0, 0);
}

qEl.addEventListener('input', () => {
  state.q = qEl.value;
  renderList();
});
minpctEl.addEventListener('change', () => {
  state.minpct = Number(minpctEl.value);
  renderList();
});
sortEl.addEventListener('change', () => {
  state.sort = sortEl.value;
  renderList();
});
storeEl.addEventListener('change', () => {
  state.store = storeEl.value;
  renderList();
});
catsEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-cat]');
  if (!btn) return;
  state.cat = btn.dataset.cat;
  renderControls();
  renderList();
});
window.addEventListener('hashchange', route);

renderCounts();
renderControls();
route();

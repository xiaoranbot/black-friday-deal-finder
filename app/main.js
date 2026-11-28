// Deal Finder: hash routes, live search, category chips, store filter, sort.
// The deals live in data.js, so the site needs no network to show them; each
// deal links out to its store. Routes:
//
//   #/            the board: search, filters, all deals
//   #/deal/<id>   one deal, with the full check record
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { CHECKED_AT, deals } from "./data.js";
import {
  detailPage,
  filterBar,
  listPage,
  missingPage,
  pctOff,
  rowsHtml,
  saved,
  statsBar,
} from "./views.js";

const app = document.getElementById("app");

const categories = [...new Set(deals.map((d) => d.category))].sort();
const stores = [...new Set(deals.map((d) => d.store))].sort();

const state = { query: "", category: "All", store: "All stores", sort: "discount" };

function applyFilters() {
  const q = state.query.trim().toLowerCase();
  let shown = deals.filter((d) => {
    const hay = `${d.title} ${d.store} ${d.category}`.toLowerCase();
    const okQuery = q === "" || hay.includes(q);
    const okCategory = state.category === "All" || d.category === state.category;
    const okStore = state.store === "All stores" || d.store === state.store;
    return okQuery && okCategory && okStore;
  });
  const by = {
    discount: (a, b) => pctOff(b) - pctOff(a),
    savings: (a, b) => saved(b) - saved(a),
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
  };
  shown = [...shown].sort(by[state.sort] ?? by.discount);
  return shown;
}

function renderList() {
  app.innerHTML = listPage(deals, categories, stores, state);
  const list = app.querySelector("#deal-list");
  const empty = app.querySelector("#empty");
  const count = app.querySelector("#count");

  const refresh = () => {
    const shown = applyFilters();
    list.innerHTML = rowsHtml(shown);
    empty.hidden = shown.length !== 0;
    count.textContent = `${shown.length} of ${deals.length} deals · prices checked ${CHECKED_AT.slice(0, 10)}`;
  };

  const search = app.querySelector("#q");
  search.addEventListener("input", () => {
    state.query = search.value;
    refresh();
  });
  app.querySelector("#store").addEventListener("change", (e) => {
    state.store = e.target.value;
    refresh();
  });
  app.querySelector("#sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    refresh();
  });
  app.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.category = chip.dataset.category;
      app.querySelectorAll(".chip").forEach((c) =>
        c.setAttribute("aria-pressed", String(c === chip)),
      );
      refresh();
    });
  });
  refresh();
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = found ? `${found.title} | Deal Finder` : "Not found | Deal Finder";
    app.innerHTML = found ? detailPage(found) : missingPage();
  } else {
    document.title = "Black Friday Deal Finder — 32 real deals, checked 28 Nov 2026";
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();

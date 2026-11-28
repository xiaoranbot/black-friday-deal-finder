// HTML for the deal finder, built from the deal data in data.js.
// Every value is escaped before it goes into the page. Prices are shown in
// US dollars; the discount and the saving are computed from price and was,
// never typed in by hand, so the numbers on screen always agree.

export const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const usd = (n) =>
  `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\.00$/, "")}`;

export const pctOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const saved = (d) => Math.round((d.was - d.price) * 100) / 100;

// Honest deal signal, from the discount depth alone:
//   50%+ off  -> Deep cut, the kind of price that rarely comes back.
//   30-49%    -> Solid deal, a real cut on a popular item.
//   under 30% -> Modest, worth it only if you wanted it anyway.
export function tierOf(d) {
  const pct = pctOff(d);
  if (pct >= 50) return { label: "Deep cut", cls: "badge-deep" };
  if (pct >= 30) return { label: "Solid deal", cls: "badge-solid" };
  return { label: "Modest", cls: "badge-modest" };
}

export const fmtChecked = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }) + " UTC";

export function verdictText(d) {
  const pct = pctOff(d);
  if (pct >= 50) {
    return `A deep cut: ${pct}% off the usual price, saving ${usd(saved(d))}. Discounts this steep on a current model are rare — this is the deal to grab first if you wanted one.`;
  }
  if (pct >= 30) {
    return `A solid deal: ${pct}% off, saving ${usd(saved(d))}. A genuine Black Friday cut on a popular item, not a token markdown.`;
  }
  return `A modest cut: ${pct}% off, saving ${usd(saved(d))}. Worth it if this was already on your list, but not a reason to buy on its own.`;
}

function card(d) {
  const tier = tierOf(d);
  return `<li class="deal-card">
  <span class="badge ${tier.cls}">${tier.label} · ${pctOff(d)}% off</span>
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <p class="meta">${escape(d.store)} · ${escape(d.category)}</p>
  <p class="price-row"><span class="price">${usd(d.price)}</span> <span class="was">${usd(d.was)}</span> <span class="off">${pctOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="checked">Checked ${fmtChecked(d.checked)}</p>
  <a class="store-link" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a>
</li>`;
}

export function statsBar(deals) {
  const stores = new Set(deals.map((d) => d.store)).size;
  const categories = new Set(deals.map((d) => d.category)).size;
  const totalSaved = deals.reduce((sum, d) => sum + saved(d), 0);
  const best = deals.reduce((a, b) => (pctOff(b) > pctOff(a) ? b : a), deals[0]);
  return `<section class="stats" aria-label="Deal board totals">
  <div class="stat"><b>${deals.length}</b><span>verified deals</span></div>
  <div class="stat"><b>${stores}</b><span>stores</span></div>
  <div class="stat"><b>${categories}</b><span>categories</span></div>
  <div class="stat"><b>${usd(totalSaved)}</b><span>total savings</span></div>
  <div class="stat"><b>${pctOff(best)}% off</b><span>deepest cut</span></div>
</section>`;
}

export function filterBar(categories, stores, state) {
  const chips = ["All", ...categories]
    .map(
      (c) =>
        `<button type="button" class="chip" data-category="${escape(c)}" aria-pressed="${state.category === c}">${escape(c)}</button>`,
    )
    .join("");
  const storeOptions = ["All stores", ...stores]
    .map(
      (s) =>
        `<option value="${escape(s)}" ${state.store === s ? "selected" : ""}>${escape(s)}</option>`,
    )
    .join("");
  const sorts = [
    ["discount", "Biggest discount first"],
    ["savings", "Biggest saving ($) first"],
    ["price-asc", "Price: low to high"],
    ["price-desc", "Price: high to low"],
  ];
  const sortOptions = sorts
    .map(
      ([v, label]) =>
        `<option value="${v}" ${state.sort === v ? "selected" : ""}>${label}</option>`,
    )
    .join("");
  return `<section class="filters" aria-label="Search and filter deals">
  <div class="search-row">
    <input type="search" id="q" placeholder="Search deals, stores, categories…" value="${escape(state.query)}" aria-label="Search deals">
    <select id="store" aria-label="Filter by store">${storeOptions}</select>
    <select id="sort" aria-label="Sort deals">${sortOptions}</select>
  </div>
  <div class="chips" role="group" aria-label="Filter by category">${chips}</div>
  <p class="result-count" id="count"></p>
</section>`;
}

export function listPage(deals, categories, stores, state) {
  return `${statsBar(deals)}${filterBar(categories, stores, state)}
<ul class="deals" id="deal-list"></ul>
<p class="empty" id="empty" hidden>No deal matches. Try a different search or category.</p>`;
}

export function rowsHtml(shown) {
  return shown.map(card).join("");
}

export function detailPage(d) {
  const tier = tierOf(d);
  return `<p><a class="back" href="#/">&larr; All deals</a></p>
<article class="detail">
  <span class="badge ${tier.cls}">${tier.label} · ${pctOff(d)}% off</span>
  <h1>${escape(d.title)}</h1>
  <p class="meta">${escape(d.store)} · ${escape(d.category)}</p>
  <p class="price-row"><span class="price">${usd(d.price)}</span> <span class="was">${usd(d.was)}</span> <span class="off">${pctOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))} off the usual price of ${usd(d.was)}.</p>
  <div class="verdict"><h2>Is it really a good deal?</h2><p>${verdictText(d)}</p></div>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${pctOff(d)}% off — save ${usd(saved(d))}</dd>
    <dt>Price checked</dt><dd>${fmtChecked(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="store-link" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a></p>
  <p class="checked">Prices move fast on Black Friday. This price was verified on ${fmtChecked(d.checked)} from ${escape(d.source)} — re-check the store page before you buy.</p>
</article>`;
}

export function missingPage() {
  return `<div class="notfound"><h1>Deal not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p></div>`;
}

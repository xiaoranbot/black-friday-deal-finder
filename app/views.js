// Rendering helpers for the deal finder. Pure string builders; main.js owns
// the DOM, the filters and the hash routing.

export function money(n) {
  return '$' + Number(n).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function discountPct(deal) {
  if (!deal.was || deal.was <= 0) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saved(deal) {
  return Math.max(0, (deal.was ?? deal.price) - deal.price);
}

export function tierOf(pct) {
  if (pct >= 50) return { label: 'Deep cut', cls: 'tier-deep' };
  if (pct >= 30) return { label: 'Solid deal', cls: 'tier-solid' };
  return { label: 'Modest', cls: 'tier-modest' };
}

export function verdictOf(deal, pct, save) {
  if (pct >= 50) {
    return `Half price or better — ${money(save)} under the usual price. The strongest kind of cut on this board.`;
  }
  if (pct >= 40) {
    return `A steep cut at ${pct}% off, saving ${money(save)}. Worth a serious look if you wanted this anyway.`;
  }
  if (pct >= 30) {
    return `A real ${pct}% off, saving ${money(save)}. A genuine deal, not a token markdown.`;
  }
  if (pct >= 15) {
    return `${pct}% off saves ${money(save)}. Decent, but check whether the usual price was ever the real price.`;
  }
  return `Only ${pct}% off. A small saving of ${money(save)} — buy it because you need it, not for the discount.`;
}

export function escapeHtml(s) {
  return String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function checkedLabel(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'UTC',
  }) + ' UTC';
}

export function cardHtml(deal, highlight) {
  const pct = discountPct(deal);
  const save = saved(deal);
  const tier = tierOf(pct);
  const ribbon = highlight
    ? '<p class="best-ribbon">★ Best cut on this board</p>'
    : '';
  return `<article class="card">
    ${ribbon}
    <div class="card-top">
      <span class="store">${escapeHtml(deal.store)}</span>
      <span class="badge ${tier.cls}">${tier.label} · ${pct}% off</span>
    </div>
    <h3 class="card-title"><a href="#/deal/${encodeURIComponent(deal.id)}">${escapeHtml(deal.title)}</a></h3>
    <p class="card-cat">${escapeHtml(deal.category)}</p>
    <p class="price-row"><span class="price">${money(deal.price)}</span> <s class="was">${money(deal.was)}</s> <span class="save">save ${money(save)}</span></p>
    <p class="verdict">${escapeHtml(verdictOf(deal, pct, save))}</p>
    <p class="meta">Checked ${escapeHtml(checkedLabel(deal.checked))} · Source: ${escapeHtml(deal.source)}</p>
    <a class="store-link" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} ↗</a>
  </article>`;
}

export function boardHtml(list) {
  let bestId = '';
  let bestPct = -1;
  for (const d of list) {
    const p = discountPct(d);
    if (p > bestPct) {
      bestPct = p;
      bestId = d.id;
    }
  }
  return list.map((d) => cardHtml(d, d.id === bestId)).join('\n');
}

export function chipsHtml(categories, active) {
  const all = `<button type="button" class="chip${active === '' ? ' on' : ''}" data-cat="">All</button>`;
  const rest = categories
    .map((c) => `<button type="button" class="chip${c === active ? ' on' : ''}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`)
    .join('');
  return all + rest;
}

export function storeOptionsHtml(stores, active) {
  const all = `<option value=""${active === '' ? ' selected' : ''}>All stores</option>`;
  const rest = stores
    .map((s) => `<option value="${escapeHtml(s)}"${s === active ? ' selected' : ''}>${escapeHtml(s)}</option>`)
    .join('');
  return all + rest;
}

export function detailHtml(deal) {
  const pct = discountPct(deal);
  const save = saved(deal);
  const tier = tierOf(pct);
  const rows = [
    ['Product', escapeHtml(deal.title)],
    ['Store', escapeHtml(deal.store)],
    ['Category', escapeHtml(deal.category)],
    ['Sale price', money(deal.price)],
    ['Usual price', money(deal.was)],
    ['Discount', `${pct}% off`],
    ['You save', money(save)],
    ['Call', `${tier.label} — ${escapeHtml(verdictOf(deal, pct, save))}`],
    ['Price checked', escapeHtml(checkedLabel(deal.checked))],
    ['Source', escapeHtml(deal.source)],
  ];
  const body = rows
    .map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`)
    .join('\n');
  return `<a class="back" href="#/">← All deals</a>
  <h2 class="detail-title">${escapeHtml(deal.title)}</h2>
  <p class="detail-sub"><span class="store">${escapeHtml(deal.store)}</span> · ${escapeHtml(deal.category)} · <span class="badge ${tier.cls}">${tier.label} · ${pct}% off</span></p>
  <p class="price-row big"><span class="price">${money(deal.price)}</span> <s class="was">${money(deal.was)}</s> <span class="save">save ${money(save)}</span></p>
  <table class="facts"><tbody>
${body}
  </tbody></table>
  <p class="detail-actions"><a class="store-link big" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} ↗</a></p>
  <p class="meta">Checked ${escapeHtml(checkedLabel(deal.checked))}. Prices can move after the check — the store page is the final word.</p>`;
}

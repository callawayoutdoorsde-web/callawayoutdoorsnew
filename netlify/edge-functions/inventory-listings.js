// Adds the current camper listings to the inventory, category and area pages as plain HTML,
// so search engines (and visitors before JavaScript loads) can see and follow every camper link.
// Data comes from the existing /api/inventory function (DealerCenter feed); nothing here changes it.
// If the feed is slow or unavailable, the original page is returned unchanged.

const LISTS = {
  '/': {mode: 'featured'},
  '/index.html': {mode: 'featured'},
  '/inventory.html': {mode: 'inventory'},
  '/used-travel-trailers-delaware.html': {filter: 'travel-trailer', heading: 'Used travel trailers in stock now', none: 'travel trailers'},
  '/used-fifth-wheels-delaware.html': {filter: 'fifth-wheel', heading: 'Used fifth wheels in stock now', none: 'fifth wheels'},
  '/used-toy-haulers-delaware.html': {filter: 'toy-hauler', heading: 'Used toy haulers in stock now', none: 'toy haulers'},
  '/bunkhouse-campers-delaware.html': {filter: 'bunkhouse', heading: 'Bunkhouse campers in stock now', none: 'bunkhouse campers'},
  '/used-campers-dover-de.html': {filter: 'all', heading: 'Campers in stock near Dover', limit: 12},
  '/used-campers-milford-de.html': {filter: 'all', heading: 'Campers in stock near Milford', limit: 12},
  '/used-campers-harrington-de.html': {filter: 'all', heading: 'Campers in stock near Harrington', limit: 12},
  '/used-campers-kent-county-de.html': {filter: 'all', heading: 'Campers in stock in Kent County', limit: 12},
  '/specials.html': {filter: 'bunkhouse-travel-trailer', heading: 'Bunkhouse travel trailers in stock now', none: 'bumper-pull bunkhouse travel trailers'},
  '/used-campers-delmarva-eastern-shore.html': {filter: 'all', heading: 'Campers in stock now in Felton', limit: 12}
};
const MARKER = '<!--inventory-list-->';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tidy = s => String(s ?? '').trim().split(/\s+/).map(w => /^rv$/i.test(w) ? 'RV' : (/\d/.test(w) && /[a-z]/i.test(w) ? w.toUpperCase() : w)).join(' ');
const money = n => '$' + Number(n).toLocaleString('en-US', {maximumFractionDigits: 0});
const code = s => (String(s || '').toUpperCase().match(/[A-Z]*\d+[A-Z0-9]*/g) || []).pop() || '';
// Bunkhouse floorplans whose code doesn't say so (e.g. Campsite Reserve 26CJ is a rear-bunkhouse layout).
// Cherokee 324TS confirmed by the dealer (Dec 2026).
const EXTRA_BUNKHOUSE = new Set(['26CJ', '324TS']);
const isBunkhouse = u => (u.tags || []).includes('Bunkhouse') || /BH|BQ|BK|BUD/.test(code(u.model)) || EXTRA_BUNKHOUSE.has(code(u.model));
const MATCH = {
  'all': () => true,
  'travel-trailer': u => (u.type || 'Travel Trailer') === 'Travel Trailer',
  'fifth-wheel': u => /Fifth Wheel/.test(u.type || ''),
  'toy-hauler': u => /Toy Hauler/.test(u.type || ''),
  'bunkhouse': isBunkhouse,
  // Bunkhouse Blowout Sale: bumper-pull bunkhouse travel trailers only (fifth wheels and toy haulers excluded).
  'bunkhouse-travel-trailer': u => isBunkhouse(u) && (u.type || 'Travel Trailer') === 'Travel Trailer'
};

// Unchanged page, marked so Netlify never caches a copy without the listings.
function passthrough(response) {
  const headers = new Headers(response.headers);
  headers.set('netlify-cdn-cache-control', 'no-store');
  return new Response(response.body, {status: response.status, headers});
}

function card(u) {
  const name = `${tidy(u.make)} ${tidy(u.model)}`.trim();
  const url = `/inventory/${encodeURIComponent(u.id)}.html`;
  const photo = (u.photos || [])[0];
  const img = photo ? `<img src="${esc(photo)}" alt="${esc(`${u.year} ${name}`)}" loading="lazy">` : '';
  return `<article class="card"><a href="${url}"><div class="photo ${img ? 'hasImage' : ''}">${img}<span class="badge">${esc(u.type || 'Camper')}</span></div></a><div class="cardBody"><div class="meta">${esc(u.year)} • Pre-owned</div><h3><a href="${url}">${esc(name)}</a></h3><div class="price">${money(u.price)}</div></div><div class="cardActions"><a class="btn light" href="${url}">View details</a></div></article>`;
}

export default async (request, context) => {
  const path = new URL(request.url).pathname.replace(/(.)\/$/, '$1');
  const conf = LISTS[path === '/inventory' ? '/inventory.html' : path];
  const response = await context.next();
  if (!conf || response.status !== 200 || !(response.headers.get('content-type') || '').includes('text/html')) return passthrough(response);

  let items;
  try {
    const r = await fetch(new URL('/api/inventory', request.url), {signal: AbortSignal.timeout(4000)});
    if (!r.ok) return passthrough(response);
    items = await r.json();
    if (!Array.isArray(items) || !items.length) return passthrough(response);
  } catch (_) { return passthrough(response); }

  let html = await response.text();
  const sorted = [...items].sort((a, b) => Number(b.year) - Number(a.year) || Number(b.price) - Number(a.price));

  if (conf.mode === 'featured') {
    // Homepage: server-render up to 6 featured units (the same pick js/app.js makes) so the homepage links to campers.
    const picks = sorted.filter(u => u.featured);
    const list = (picks.length ? picks : sorted).slice(0, 6);
    html = html.replace('<div class="grid" id="featuredGrid"></div>', `<div class="grid" id="featuredGrid">${list.map(card).join('')}</div>`);
  } else if (conf.mode === 'inventory') {
    html = html.replace('<div class="grid" id="inventoryGrid"></div>', `<div class="grid" id="inventoryGrid">${sorted.map(card).join('')}</div>`)
               .replace('id="count">Loading inventory…<', `id="count">${sorted.length} units in stock<`);
  } else if (html.includes(MARKER)) {
    const list = sorted.filter(MATCH[conf.filter] || MATCH.all).slice(0, conf.limit || 60);
    const body = list.length
      ? `<div class="grid">${list.map(card).join('')}</div>`
      : `<p>No ${esc(conf.none || 'campers')} are in stock right now. Inventory changes often, so <a href="inventory.html">browse everything we have</a> or call <a href="tel:+13026405353">302-640-5353</a> and we will watch for one.</p>`;
    html = html.replace(MARKER, `<section class="section inventoryListSection"><div class="wrap"><div class="sectionTitle"><div><h2>${esc(conf.heading)}</h2><p>Current prices and photos from our Felton, Delaware lot.</p></div><a class="textLink" href="inventory.html">View all inventory →</a></div>${body}</div></section>`);
  } else {
    return new Response(html, {status: 200, headers: new Headers({...Object.fromEntries(response.headers), 'netlify-cdn-cache-control': 'no-store'})});
  }

  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.set('cache-control', 'public, max-age=0, must-revalidate');
  headers.set('netlify-cdn-cache-control', 'public, durable, s-maxage=300, stale-while-revalidate=600');
  return new Response(html, {status: 200, headers});
};

export const config = {
  path: [...new Set(Object.keys(LISTS).flatMap(p => [p, p.replace(/\.html$/, '')]))].filter(p => p && p !== '/index'),
  cache: 'manual',
  onError: 'bypass'
};

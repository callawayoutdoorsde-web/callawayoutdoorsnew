import { loadInventory } from './lib/_inventory-data.mjs';
import { renderPage, renderUnavailable } from './lib/_seo-render.mjs';

const html = {'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300'};
const clean = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const slugTokens = s => String(s || '').toLowerCase().replace(/\.html$/i,'').split(/[^a-z0-9]+/).filter(Boolean);

function normalizeSlug(input='') {
  let value = String(input || '');
  try { value = decodeURIComponent(value); } catch (_) {}
  value = value.split('?')[0].split('#')[0].replace(/^\/+|\/+$/g, '');
  if (value.includes('/')) value = value.split('/').pop();
  return value.replace(/\.html$/i, '').toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g,'-').replace(/^-|-$/g,'');
}

// Old addresses whose floorplan code was mistyped in an earlier version of the site.
// Google still has them; map each to the correct code so the legacy 301 below can find the unit.
const LEGACY_TYPOS = {'2015-outback-301qb': '2015-outback-301bq'};

function legacyMatch(items, slug) {
  const tokens = slugTokens(LEGACY_TYPOS[slug] || slug);
  const year = tokens.find(t => /^20\d{2}$|^19\d{2}$/.test(t));
  const meaningful = tokens.filter(t => t !== year && t.length >= 3);
  if (!year || !meaningful.length) return null;

  let best = null, bestScore = 0;
  for (const u of items) {
    if (String(u.year) !== year) continue;
    const hay = clean(`${u.make} ${u.model} ${u.trim || ''} ${u.id || ''}`);
    let score = 0;
    for (const t of meaningful) if (hay.includes(clean(t))) score++;
    if (score > bestScore) { best = u; bestScore = score; }
  }
  return bestScore >= Math.min(2, meaningful.length) ? best : null;
}

const unavailablePage = renderUnavailable();

export default async (request, context) => {
  const url = new URL(request.url);
  // Prefer Netlify's named route parameter. Fall back to the pathname so the
  // page still works if the routing context changes.
  const raw = context?.params?.slug || url.pathname.split('/').pop() || url.searchParams.get('slug') || '';
  const slug = normalizeSlug(raw);

  // Never expose a raw "Invalid listing" error to customers.
  if (!slug || slug.length < 2 || slug.length > 180) {
    return Response.redirect(new URL('/inventory.html', request.url), 302);
  }

  try {
    const {items, stale} = await loadInventory(request);
    let u = items.find(x => normalizeSlug(x.id) === slug);
    if (!u) {
      // Old-format URL (e.g. /inventory/2020-impact-359.html) for a unit still in stock:
      // send it permanently to the unit's current address instead of serving a duplicate copy.
      const match = legacyMatch(items, slug);
      if (match) return new Response(null, {status:301, headers:{location:`/inventory/${encodeURIComponent(match.id)}.html`, 'cache-control':'public, max-age=300'}});
    }

    if (!u) {
      return new Response(unavailablePage, {status:404, headers:{...html,'cache-control':'no-store','x-robots-tag':'noindex'}});
    }

    let specs = {};
    try {
      const response = await fetch(new URL('/data/spec-library.json', request.url), {signal:AbortSignal.timeout(5000)});
      if (response.ok) specs = await response.json();
    } catch (_) {}

    return new Response(renderPage(u, specs), {headers:{...html, ...(stale ? {'x-inventory-status':'stale'} : {})}});
  } catch (_) {
    return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Inventory temporarily unavailable</title></head><body><h1>Inventory is temporarily unavailable.</h1><p>Please refresh shortly or <a href="/inventory.html">return to inventory</a>.</p></body></html>`, {status:503, headers:{...html,'cache-control':'no-store','x-robots-tag':'noindex'}});
  }
};


// Route clean camper URLs directly to this function. This avoids relying on a
// netlify.toml rewrite to copy :slug into a query string.
export const config = {
  path: "/inventory/:slug.html",
  method: "GET"
};

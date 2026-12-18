import { findSpec } from './_spec-match.mjs';
const SITE_HEADER = "<div class=\"topbar\"><div class=\"wrap topbarIn\"><span>8864 S Dupont Hwy, Felton, DE 19943</span><span>$0 down options* • Trades • Delivery • Warranty options</span></div></div>\n<nav class=\"nav\"><div class=\"wrap navin\">\n<a class=\"logoBrand\" href=\"index.html\" aria-label=\"Callaway Outdoors home\"><img src=\"assets/callaway_outdoors_site_logo.png\" alt=\"Callaway Outdoors RV dealer in Felton Delaware\"></a>\n<div class=\"links\"><a class=\"\" href=\"inventory.html\">Inventory</a><a class=\"\" href=\"financing.html\">Financing</a><a class=\"\" href=\"trade.html\">Sell / Trade</a><a class=\"\" href=\"service.html\">Service</a><a class=\"\" href=\"about.html\">Why Callaway</a><a class=\"\" href=\"contact.html\">Contact</a></div>\n<div class=\"contactQuickActions\"><a class=\"btn dark contactCall\" href=\"tel:+13026405353\" aria-label=\"Call 302-640-5353\">☎ Call 302-640-5353</a><a class=\"btn contactText\" href=\"sms:+13022717045\" aria-label=\"Text 302-271-7045\">▤ Text 302-271-7045</a></div>\n</div></nav>";
const SITE_FOOTER = "<footer class=\"footer\"><div class=\"wrap footerGrid\"><div><a class=\"logoBrand footerLogo\" href=\"index.html\"><img src=\"assets/callaway_outdoors_site_logo.png\" alt=\"Callaway Outdoors\"></a><p>Quality used campers at straightforward prices in Felton, Delaware.</p><div class=\"footerBadges\"><span>No hidden dealer fees</span><span>Trades accepted</span><span>Delivery available</span></div></div><div><strong>Shop</strong><ul><li><a href=\"inventory.html\">All inventory</a></li><li><a href=\"inventory.html?max=15000\">Under $15K</a></li><li><a href=\"inventory.html?tag=Bunkhouse\">Bunkhouses</a></li><li><a href=\"specials.html\">Specials</a></li><li><a href=\"inventory.html?tag=Toy%20Hauler\">Toy haulers</a></li></ul></div><div><strong>Customer tools</strong><ul><li><a href=\"financing.html\">Financing / Apply</a></li><li><a href=\"trade.html\">Value my trade</a></li><li><a href=\"service.html\">Service & warranty</a></li><li><a href=\"contact.html\">Contact & hours</a></li><li><a href=\"areas-we-serve.html\">Areas we serve</a></li></ul></div><div><strong>Callaway Outdoors</strong><ul><li>8864 S Dupont Hwy, Felton, DE 19943</li><li><a href=\"tel:+13026405353\">☎ Call: 302-640-5353</a></li><li><a href=\"sms:+13022717045\">▤ Text only: 302-271-7045</a></li><li><a href=\"mailto:callawayoutdoorsde@gmail.com\">callawayoutdoorsde@gmail.com</a></li></ul></div></div><div class=\"wrap footerBottom\">© 2026 Callaway Outdoors. *$0 down subject to lender approval and qualification. Taxes, title and registration may apply. Inventory and pricing subject to prior sale.</div></footer>\n<div class=\"mobileBar\"><a href=\"inventory.html\">Inventory</a><a class=\"call\" href=\"tel:+13026405353\">☎ Call</a><a class=\"textMobile\" href=\"sms:+13022717045\">▤ Text</a><a href=\"financing.html\">Finance</a></div>\n";
const DOMAIN = 'https://callaway-outdoors.com';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const money = n => '$' + Number(n).toLocaleString('en-US', {maximumFractionDigits: 0});
const urlFor = u => `${DOMAIN}/inventory/${encodeURIComponent(u.id)}.html`;
const schema = x => JSON.stringify(x).replace(/</g, '\\u003c');
const clean = s => String(s || '').toLowerCase().replace(/&/g, 'and').replace(/\b(recreational vehicles|rv company|rv co|rv)\b/g, '').replace(/[^a-z0-9]+/g, '');
export const STATIC_PAGES = ['/', '/inventory.html', '/financing.html', '/trade.html', '/service.html', '/about.html', '/contact.html', '/used-travel-trailers-delaware.html', '/used-fifth-wheels-delaware.html', '/used-toy-haulers-delaware.html', '/bunkhouse-campers-delaware.html', '/used-campers-dover-de.html', '/used-campers-milford-de.html', '/used-campers-harrington-de.html', '/used-campers-kent-county-de.html', '/used-campers-delmarva-eastern-shore.html', '/areas-we-serve.html', '/specials.html', '/rv-roof-repair-delaware.html', '/rv-slide-out-repair-delaware.html', '/rv-floor-repair-delaware.html', '/rv-service-delaware.html'];
export function getSpecs(u, library) { return u?.verified ? u : findSpec(u, library); }
const fmt = n => `${Number(n).toLocaleString('en-US')} lbs`;
// Display-only tidy-up of DealerCenter casing: "Crossroads Rv" -> "Crossroads RV", "Ss331Bh" -> "SS331BH".
// Model codes (words mixing letters and digits) are shown upper-case as manufacturers print them.
const tidy = s => String(s ?? '').trim().split(/\s+/).map(w => /^rv$/i.test(w) ? 'RV' : (/\d/.test(w) && /[a-z]/i.test(w) ? w.toUpperCase() : w)).join(' ');
const unitName = u => `${u.year} ${tidy(u.make)} ${tidy(u.model)}`.trim();
// Dealer delivery terms (Dec 2026): $4.50 per one-way mile, up to 500 miles from Felton (max $2,250),
// scheduled 3 to 30 days after purchase at the customer's choice. States as chosen by the dealer.
const DELIVERY_STATES = ['DE','MD','DC','VA','PA','NJ','WV','NY','CT','RI','MA','NC','OH'];
const SHIPPING_DETAILS = {
  '@type': 'OfferShippingDetails',
  shippingRate: {'@type': 'MonetaryAmount', maxValue: 2250, currency: 'USD'},
  shippingDestination: DELIVERY_STATES.map(r => ({'@type': 'DefinedRegion', addressCountry: 'US', addressRegion: r})),
  deliveryTime: {'@type': 'ShippingDeliveryTime',
    handlingTime: {'@type': 'QuantitativeValue', minValue: 3, maxValue: 30, unitCode: 'DAY'},
    transitTime: {'@type': 'QuantitativeValue', minValue: 0, maxValue: 0, unitCode: 'DAY'}}
};
const BUSINESS = {
  '@type': 'AutoDealer', name: 'Callaway Outdoors', url: DOMAIN, telephone: '+1-302-640-5353',
  address: {'@type': 'PostalAddress', streetAddress: '8864 S Dupont Hwy', addressLocality: 'Felton', addressRegion: 'DE', postalCode: '19943', addressCountry: 'US'}
};
// Search results show roughly 60 characters of a title, so keep year/make/model + location first
// and only add the brand when it still fits.
function pageTitle(name) {
  const full = `${name} for Sale in Delaware | Callaway Outdoors`;
  return full.length <= 65 ? full : `${name} for Sale in Delaware`;
}
// Unit-specific meta description built only from feed data and verified specs; kept under ~158 characters.
function metaDescription(u, name, spec) {
  let out = `Used ${name} for sale in Felton, DE for ${money(u.price)}.`;
  const facts = [];
  if (spec?.verified) {
    if (spec.sleeps) facts.push(`sleeps ${spec.sleeps}`);
    if (Number(spec.slides) > 0) facts.push(`${spec.slides} slide-out${Number(spec.slides)===1?'':'s'}`);
    if (spec.length) facts.push(`${spec.length} long`);
  }
  const tails = [];
  if (facts.length) tails.push(' ' + facts.join(', ').replace(/^./, c => c.toUpperCase()) + '.');
  tails.push(' Photos, specs and payment estimates.', ' Financing and trades at Callaway Outdoors.');
  for (const t of tails) if ((out + t).length <= 158) out += t;
  return out;
}

const CUSTOM_COPY = {
  '2019-momentum-376th': `Exceptionally well-kept Grand Design Momentum 376TH with the hard-to-find front-living layout and a dedicated toy-hauler garage for a motorcycle, golf cart or other gear. Six-point automatic leveling makes setup easier, while the outdoor entertainment and kitchen area give you plenty of space to enjoy the campsite. This is a strong option for extended travel, seasonal camping or full-time RV living when you want residential-style space without giving up a garage.`,
  '2022-catalina-303rkds': `Very clean Coachmen Catalina 303RKDS with an open, roomy rear-kitchen layout. Two slide-outs create a spacious interior, while the large bedroom storage, dual electric fireplaces and outdoor kitchen make this a versatile camper for weekend trips, seasonal camping or extended stays.`,
  '2020-salem-hemisphere-314bud': `Clean Salem Hemisphere 314BUD built around a family-friendly bunkhouse floorplan. This layout combines a separate bunk room, bath-and-a-half arrangement and outdoor kitchen, making it especially useful for families, seasonal sites and longer camping trips where extra sleeping space and privacy matter.`,
  '2017-outback-324cg': `Keystone Outback 324CG toy hauler with a versatile rear garage that works well for motorcycles, golf carts, bikes and other camping gear. The garage is approximately 93 inches wide, with a rear opening approximately 56 inches wide by 72 inches tall. It gives you toy-hauler utility while still keeping the comfortable living space of a travel trailer.`,
  '2021-salem-fsx-260rt': `Versatile Salem FSX 260RT toy hauler that is easy to use for camping, hauling toys or setting up at a seasonal site. The rear ramp can double as a patio-style deck, and the open cargo area gives you flexibility for motorcycles, golf carts, bikes or extra camping equipment.`,
  '2018-crossroadsrv-ss331bh': `Extremely clean and well-kept Sunset Trail 331BH with a large separate bunkhouse, sleeping space for a big family or group, a bath-and-a-half layout with a second entry door, and a large outdoor kitchen. It is a strong choice for seasonal camping or anyone who wants extra room without stepping into a fifth wheel.`,
  '2018-heritage-glen-272rl': `Well-kept Heritage Glen 272RL with a wide-open rear-living floorplan, walk-around bedroom, large bathroom, reclining loveseat and sofa. The outdoor kitchen adds another useful entertaining space, making this a comfortable camper for couples or extended stays.`,
  '2016-cherokee-274dbh': `A lot of camper for the money. This Cherokee 274DBH combines a practical bunkhouse layout with family-friendly sleeping space and a straightforward travel-trailer design. It is an appealing value for buyers who want a usable bunkhouse without moving into a much higher price range.`,
  '2018-premier-31bkpr': `Very clean Keystone Premier 31BKPR with a family-oriented bunkhouse layout and plenty of interior room. It is a good fit for weekend camping, seasonal sites or families who want separate sleeping space without stepping up to a larger fifth wheel.`,
  '2015-sprinter-295rks': `Keystone Sprinter 295RKS with a roomy rear-kitchen floorplan that keeps the cooking area separated from the main living space. The open center living area and private front bedroom make this a comfortable option for couples, seasonal camping or extended trips.`,
  '2017-premier-29rkpr': `Keystone Premier 29RKPR with a practical rear-kitchen layout and comfortable living space. The floorplan works especially well for couples or seasonal campers who want an open main living area and a private front bedroom.`,
  '2024-twilight-tws31bh': `Late-model Cruiser Twilight TWS31BH with a spacious bunkhouse layout designed for families who want extra sleeping room and separation from the main living area. The combination of newer construction, multiple sleeping areas and a roomy interior makes it a strong choice for travel, seasonal camping or extended stays.`,
  '2012-outback-312bh': `Affordable Keystone Outback 312BH with a family-friendly bunkhouse floorplan and plenty of usable interior space. It is a value-focused option for buyers who want a larger camper and separate sleeping areas without the price of a newer unit.`,
  '2025-coleman-17b': `Compact, lightweight Coleman 17B with a bunkhouse layout that is easy to manage and easier to tow than many full-size travel trailers. It is a practical choice for first-time buyers, couples or small families who want a newer camper at an approachable price point.`,
  '2020-cherokee-324ts': `Forest River Cherokee 324TS with a large bunkhouse-oriented layout and outdoor kitchen. The extra sleeping space and separate areas make it a practical camper for families, seasonal sites and longer trips where room to spread out matters.`,
  '2020-kz-sportsmen-312bhse': `KZ Sportsmen 312BHSE with a family-friendly bunkhouse floorplan and outdoor kitchen. It offers the separate sleeping space families look for while keeping a practical travel-trailer layout for camping and seasonal use.`,
  '2021-tracer-200bhsle': `Lightweight Prime Time Tracer 200BHSLE with a bunkhouse layout that gives families extra sleeping space without requiring a very large trailer. Its manageable size makes it appealing to buyers looking for easier towing and a practical weekend-camping setup.`,
  '2016-sandpiper-371rebh': `Forest River Sandpiper 371REBH fifth wheel that pairs a rear-entertainment living area with a separate mid-unit bunk room. Four slide-outs open up the interior: the door-side slide holds a booth dinette and hide-a-bed sofa, and the rear wall has an entertainment center with a fireplace below it. The private bunk room works for kids or guests, or as a den, so this is a strong fit for families who want fifth-wheel living space plus a second room with a door.`,
  '2019-impression-28rss': `Forest River Impression 28RSS mid-profile fifth wheel with a rear-living floorplan, theater seating, a kitchen island and three slide-outs. At a little over 32 feet, it offers the residential feel of a fifth wheel in a size that is easier to tow, park and fit into campsites than many 40-foot models, which makes it a good match for couples and extended trips.`,
  '2018-cougar-367fls': `Keystone Cougar 367FLS fifth wheel with a front-living floorplan. The separate living area sits up front under Keystone's panoramic front windshield, with two tri-fold sofas and a fireplace, while the bedroom is at the rear for privacy. Four slide-outs give the interior a wide-open feel, and dual entry doors make it easy to come and go. It is built for long stays, seasonal sites and full-time living.`,
  '2024-campsite-reserve-26cj': `Forest River Campsite Reserve 26CJ, the largest floorplan in the Campsite Reserve line: a rear-bunkhouse travel trailer with two entry doors and a single slide-out. The bunks and bath are at the rear, the bedroom is up front and the kitchen and dinette sit in between, which keeps the family layout simple to live with. As a late-model unit, it is a practical choice for families who want bunk space without stepping up to a much heavier trailer.`,
  '2020-impact-359': `Keystone Impact 359 toy hauler fifth wheel with a separate 10-foot garage behind a ramp door, a bath-and-a-half layout and dual entry doors. The garage's opposing sofas convert to a power queen bed, so the space can carry a motorcycle or golf cart on the road and sleep guests at the campsite. Up front is the master bedroom, and the kitchen has a U-shaped counter with swing-out bar stools.`,
  '2018-cyclone-4005': `Heartland Cyclone 4005 triple-axle toy hauler fifth wheel with a 13-foot garage, a loft, a bath-and-a-half layout and an outside kitchen. Three slide-outs open up the living area, and the front bedroom features a tilting king bed. It is built for owners who want to bring bikes, ATVs or a golf cart along and still have full-size living space at the campground.`,
  '2015-outback-301bq': `Keystone Outback 301BQ travel trailer with a front bunkhouse that has quad bunks for the kids and a private master bedroom at the rear. Two slide-outs add living space, and dual entry doors make it easy for a busy family to come and go. It has long been one of the most popular family layouts in the Outback line.`,
  '2020-sporttrek-stt302vrb': `Venture RV SportTrek Touring Edition STT302VRB, an upscale travel trailer laid out for couples, with a private front bedroom, a full rear bathroom and two slide-outs. Venture's Touring Edition includes designer three-panel slider doors as standard on this floorplan, and the design is often considered a good alternative to a small fifth wheel for buyers who prefer a bumper-pull trailer.`,
  '2021-avenger-26bk': `Prime Time Avenger 26BK, a no-slide bunkhouse travel trailer with double-size rear bunks, a private front queen bedroom, a booth dinette, a sofa and an outdoor kitchen. At just under 29 feet, the simple no-slide design keeps weight down and setup quick, giving families plenty of sleeping space in an easy-to-manage package.`
};
// Copy is matched by model year + floorplan code (e.g. 2018 + 31BKPR) so it still applies when the
// DealerCenter-generated listing id differs from the id used above (e.g. 2018-keystonerv-31bkpr).
const floorplanCode = s => (String(s || '').toUpperCase().match(/[A-Z]*\d+[A-Z0-9]*/g) || []).pop() || '';
const COPY_BY_FLOORPLAN = Object.fromEntries(Object.entries(CUSTOM_COPY).map(([id, text]) => [`${id.slice(0,4)}|${floorplanCode(id.split('-').pop())}`, text]));
const copyFor = u => CUSTOM_COPY[u.id] || COPY_BY_FLOORPLAN[`${u.year}|${floorplanCode(u.model)}`] || '';

function featureList(u, spec) {
  const tags = Array.isArray(u.tags) ? u.tags : [];
  const items = [];
  for (const tag of tags) if (tag && !/^Under \$/i.test(tag)) items.push(tag);
  if (spec?.verified) {
    if (spec.sleeps) items.push(`Sleeps up to ${spec.sleeps}`);
    if (Number(spec.slides) > 0) items.push(`${spec.slides} slide-out${Number(spec.slides)===1?'':'s'}`);
    if (spec.length) items.push(`${spec.length} overall length`);
    if (spec.dryWeight) items.push(`${Number(spec.dryWeight).toLocaleString('en-US')} lb dry weight`);
  }
  items.push('Financing available for qualified buyers', 'Trades accepted', 'Delivery available');
  return [...new Set(items)].slice(0, 9);
}

function generatedCopy(u, spec) {
  const title = unitName(u);
  const type = String(u.type || 'camper').toLowerCase();
  const tags = Array.isArray(u.tags) ? u.tags.filter(t => t && !/^Under \$/i.test(t)) : [];
  const parts = [`${title} is a pre-owned ${type} available now at Callaway Outdoors in Felton, Delaware.`];
  if (tags.length) parts.push(`Floorplan highlights include ${tags.slice(0,3).join(', ').toLowerCase()}.`);
  if (spec?.verified) {
    const live = [];
    if (spec.sleeps) live.push(`sleeping for up to ${spec.sleeps}`);
    if (Number(spec.slides) > 0) live.push(`${spec.slides} slide-out${Number(spec.slides)===1?'':'s'}`);
    if (live.length) parts.push(`The manufacturer lists ${live.join(' and ')}${spec.length ? `, with an overall length of about ${spec.length}` : ''}.`);
    const tow = [];
    if (spec.dryWeight) tow.push(`a dry weight of ${Number(spec.dryWeight).toLocaleString('en-US')} lbs`);
    if (spec.hitchWeight) tow.push(`a hitch weight of ${Number(spec.hitchWeight).toLocaleString('en-US')} lbs`);
    if (spec.gvwr) tow.push(`a GVWR of ${Number(spec.gvwr).toLocaleString('en-US')} lbs`);
    if (tow.length) parts.push(`For towing, the base model is rated at ${tow.join(', ')}, so compare those figures with your tow vehicle before you visit.`);
    const tanks = [['fresh', spec.freshWater], ['gray', spec.grayWater], ['black', spec.blackWater]].filter(([,v]) => v);
    if (tanks.length) parts.push(`Holding tanks: ${tanks.map(([k,v]) => `${v} gal ${k}`).join(', ')}.`);
  }
  parts.push('Contact our team to confirm current condition, included equipment and availability before traveling.');
  return parts.join(' ');
}

function salesCopy(u, spec) { return copyFor(u) || generatedCopy(u, spec); }

export function renderPage(u, library = {}) {
  const title = unitName(u);
  const canonical = urlFor(u);
  const photo = (u.photos || []).filter(Boolean);
  const tags = Array.isArray(u.tags) ? u.tags : [];
  const spec = getSpecs(u, library);
  const desc = metaDescription(u, title, spec);
  const headTitle = pageTitle(title);
  const specs = spec?.verified ? [
    ['Length', spec.length], ['Dry weight', spec.dryWeight ? fmt(spec.dryWeight) : ''],
    ['GVWR', spec.gvwr ? fmt(spec.gvwr) : ''], ['Sleeps', spec.sleeps],
    ['Slide-outs', spec.slides], ['Hitch weight', spec.hitchWeight ? fmt(spec.hitchWeight) : '']
  ].filter(([, v]) => v !== '' && v !== null && v !== undefined) : [];
  const copy = salesCopy(u, spec);
  const features = featureList(u, spec);
  const product = {
    '@context': 'https://schema.org', '@type': 'Product', name: title, description: copy,
    image: photo, url: canonical, brand: {'@type':'Brand', name: tidy(u.make)},
    category: u.type || 'Used RV', itemCondition: 'https://schema.org/UsedCondition',
    ...(u.stock_number || u.vin ? {sku: u.stock_number || u.vin} : {}),
    ...(u.vin ? {additionalProperty: [{'@type': 'PropertyValue', name: 'VIN', value: u.vin}]} : {}),
    offers: {'@type': 'Offer', price: u.price, priceCurrency: 'USD',
      availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/UsedCondition', url: canonical,
      // Dealer policy (Dec 2026): returns are not accepted. Shown on the page in the "Returns" box.
      hasMerchantReturnPolicy: {'@type': 'MerchantReturnPolicy', applicableCountry: 'US', returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted'},
      // Shown on the page in the "Delivery" box.
      shippingDetails: SHIPPING_DETAILS,
      seller: BUSINESS}
  };
  // Mirrors the visible breadcrumb trail on the page.
  const breadcrumbs = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      {'@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/`},
      {'@type': 'ListItem', position: 2, name: 'Used RV Inventory', item: `${DOMAIN}/inventory.html`},
      {'@type': 'ListItem', position: 3, name: title, item: canonical}
    ]
  };
  const gallery = photo.length ? `<div class="gallery" data-gallery tabindex="0"><div class="galleryStage"><img class="galleryMain" src="${esc(photo[0])}" alt="${esc(title)} for sale at Callaway Outdoors" fetchpriority="high"><button class="galleryNav galleryPrev" type="button" aria-label="Previous photo">‹</button><button class="galleryNav galleryNext" type="button" aria-label="Next photo">›</button><span class="galleryCounter">1 / ${photo.length}</span></div><div class="thumbRow">${photo.map((src,i)=>`<img class="galleryThumb${i===0?' is-active':''}" data-full="${esc(src)}" src="${esc(src)}" alt="${esc(title)} photo ${i+1} of ${photo.length}" loading="${i<4?'eager':'lazy'}">`).join('')}</div></div>` : `<div class="bigPhoto">Photos coming soon</div>`;
  const body = `<section class="detailHero"><div class="wrap"><div class="breadcrumb"><a href="/">Home</a> › <a href="/inventory.html">Used RV Inventory</a> › ${esc(title)}</div></div><div class="wrap detailGrid"><div>${gallery}</div><aside class="detailPanel">
    <div class="kicker">PRE-OWNED • ${esc(u.type || 'CAMPER')}</div>
    <h1>${esc(u.year)} ${esc(tidy(u.make))}<br>${esc(tidy(u.model))}</h1>
    <div class="price">${money(u.price)}</div>
    <div id="seoEstimatedPayment"></div>
    <p style="font-weight:850;line-height:1.45">Straightforward pricing with $0 down options for well-qualified buyers, trades and delivery available.</p>
    <div class="tags">${tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div>
    ${specs.length ? `<div class="verifiedSpecs"><div class="verifiedSpecsHead"><strong>Verified model specifications</strong><span>Matched by year / make / model</span></div><div class="specDataGrid">${specs.map(([k,v])=>`<div class="specDataItem"><small>${esc(k)}</small><strong>${esc(v)}</strong></div>`).join('')}</div><p class="specDisclaimer">Manufacturer/base-model specifications. Options and production changes may affect actual figures. Verify the unit data plate before towing.</p></div>` : ''}
    <div class="specs"><div class="spec"><strong>Condition</strong><br><span class="meta">Pre-owned</span></div><div class="spec"><strong>Location</strong><br><span class="meta">Felton, Delaware</span></div>${u.stock_number ? `<div class="spec"><strong>Stock #</strong><br><span class="meta">${esc(u.stock_number)}</span></div>` : ''}${u.vin ? `<div class="spec"><strong>VIN</strong><br><span class="meta">${esc(u.vin)}</span></div>` : ''}<div class="spec"><strong>Financing</strong><br><span class="meta">$0 down options*</span></div><div class="spec"><strong>Trades</strong><br><span class="meta">Welcome</span></div><div class="spec"><strong>Returns</strong><br><span class="meta">Not accepted</span></div><div class="spec"><strong>Service contracts</strong><br><span class="meta">Available, up to 72 months</span></div><div class="spec" style="grid-column:1/-1"><strong>Delivery</strong><br><span class="meta">$4.50 per mile, up to 500 miles from Felton. Scheduled 3 to 30 days after purchase, your choice.</span></div></div>
    <div class="actions unitContactActions"><a class="btn red" href="tel:+13026405353">☎ Call (302) 640-5353</a><a class="btn light" href="sms:+13022717045">▤ Text 302-271-7045</a><a class="btn light" href="/financing.html?price=${encodeURIComponent(u.price)}">Financing options</a></div><div id="seoPaymentCalculator"></div>
    <p class="notice">*$0 down subject to lender approval and qualification. Taxes, title and registration may apply. Inventory and pricing subject to prior sale.</p>
    </aside></div></section>
    <section class="section unitSalesSection"><div class="wrap unitSeoCopy"><div class="eyebrow darkEyebrow">ABOUT THIS CAMPER</div><h2>${esc(title)} for Sale in Delaware</h2><p class="unitSalesCopy">${esc(copy)}</p>${u.description ? `<p class="dealerCenterCopy"><strong>Dealer notes:</strong> ${esc(u.description)}</p>` : ''}<h3>Highlights</h3><div class="unitFeatureGrid">${features.map(x=>`<div>✓ ${esc(x)}</div>`).join('')}</div><div class="unitValueBox"><h3>Why buy this camper from Callaway Outdoors?</h3><p>We focus on straightforward pricing and an easier buying experience. Financing is available for qualified buyers, trades are welcome, delivery is available, and our team can help you compare this unit with other campers in stock.</p></div><div class="relatedLinks"><a href="/inventory.html">All used RVs</a><a href="/used-travel-trailers-delaware.html">Travel trailers</a><a href="/used-toy-haulers-delaware.html">Toy haulers</a><a href="/bunkhouse-campers-delaware.html">Bunkhouses</a><a href="/financing.html?price=${encodeURIComponent(u.price)}">RV financing</a><a href="/trade.html">Trade your camper</a><a href="/contact.html">Directions &amp; hours</a></div></div></section>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="/">
  <title>${esc(headTitle)}</title>
  <meta name="description" content="${esc(desc)}"><meta name="robots" content="index,follow,max-image-preview:large">
  <link rel="canonical" href="${esc(canonical)}"><meta name="theme-color" content="#101114">
  <meta property="og:type" content="product"><meta property="og:site_name" content="Callaway Outdoors">
  <meta property="og:title" content="${esc(headTitle)}"><meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${esc(canonical)}"><meta property="og:image" content="${esc(photo[0] || DOMAIN+'/assets/callaway_outdoors_site_logo.png')}"><meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="/css/styles.css?v=20261218"><script type="application/ld+json">${schema(product)}</script><script type="application/ld+json">${schema(breadcrumbs)}</script></head>
  <body>${SITE_HEADER}<main>${body}</main>${SITE_FOOTER}<script src="/js/payment.js?v=seo-v3"></script><script>if(window.CallawayPayment){document.getElementById("seoEstimatedPayment").innerHTML=window.CallawayPayment.estimate(${Number(u.price)||0});document.getElementById("seoPaymentCalculator").innerHTML=window.CallawayPayment.calculator(${Number(u.price)||0});window.CallawayPayment.bind(document);}</script><script src="/js/gallery.js" defer></script></body></html>`;
}
// Shown (404, noindex) when a camper URL no longer matches current inventory, e.g. after a sale.
// Uses the normal site header/footer so shoppers can keep browsing instead of hitting a dead end.
export function renderUnavailable() {
  const links = [['/inventory.html','Browse all current inventory'],['/used-travel-trailers-delaware.html','Used travel trailers'],['/used-fifth-wheels-delaware.html','Used fifth wheels'],['/used-toy-haulers-delaware.html','Used toy haulers'],['/bunkhouse-campers-delaware.html','Bunkhouse campers']];
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="/">
  <title>Camper No Longer Available | Callaway Outdoors</title><meta name="robots" content="noindex,follow"><meta name="theme-color" content="#101114">
  <link rel="stylesheet" href="/css/styles.css?v=20261218"></head>
  <body>${SITE_HEADER}<main><section class="pageHero"><div class="wrap narrow"><h1>This camper is no longer available.</h1><p>That listing may have sold or the inventory link may have changed. Our current campers are listed below, or call us and we can help you find a similar floorplan.</p><div class="actions"><a class="btn red" href="/inventory.html">Shop current inventory</a><a class="btn glass" href="tel:+13026405353">Call 302-640-5353</a></div></div></section><section class="section"><div class="wrap"><div class="relatedLinks">${links.map(([h,t])=>`<a href="${h}">${t}</a>`).join('')}</div></div></section></main>${SITE_FOOTER}</body></html>`;
}
// lastmod only where the feed gives a real change date (DealerCenter LatestPhotoModifiedDate);
// static pages get none rather than an invented date.
const lastmodFor = u => { const d = new Date(u?.latest_photo_modified || ''); return isNaN(d) || d.getFullYear() < 2000 ? '' : d.toISOString().slice(0,10); };
export function renderSitemap(items) {
  const entries = new Map();
  for (const path of STATIC_PAGES) entries.set(DOMAIN + path, '');
  for (const u of items) entries.set(urlFor(u), lastmodFor(u));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...entries].map(([url, mod]) => `  <url><loc>${esc(url)}</loc>${mod ? `<lastmod>${mod}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
}

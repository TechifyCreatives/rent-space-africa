// Server rendered pages so Google, WhatsApp and AI assistants can read each country and home.
const SITE = 'https://rent-space-africa.vercel.app';
const SB = 'https://xeuapxejectnljbkypsq.supabase.co';
const KEY = 'sb_publishable_Bb-RDdF04HzdwPaODpPB5g_WkMLmaIz'; // public key, read access is limited by database rules

const esc = s => (s == null ? '' : String(s)).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const flag = c => String.fromCodePoint(...[...c.toUpperCase()].map(x => 127397 + x.charCodeAt(0)));
const money = (c, cur) => `${cur} ${new Intl.NumberFormat('en', { maximumFractionDigits: 0 }).format((c || 0) / 100)}`;
const okUrl = u => typeof u === 'string' && u.startsWith(SB + '/storage/v1/object/public/');
const beds = l => (l.bedrooms ? `${l.bedrooms} bedroom` : 'Bedsitter') + (l.furnished ? ', furnished' : '');

async function q(path) {
  const r = await fetch(`${SB}/rest/v1/${path}`, { headers: { apikey: KEY } });
  if (!r.ok) throw new Error('data ' + r.status);
  return r.json();
}
const countries = async () => (await q('markets?select=id,code,name,status,currency_local&status=in.(live,pilot,soon)&order=name'))
  .map(m => ({ ...m, code: m.code.toUpperCase(), slug: slug(m.name), open: m.status !== 'soon' }));

function shell({ title, desc, path, body, head = '', index = true, image }) {
  const url = SITE + path;
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta name="robots" content="${index ? 'index,follow' : 'noindex,follow'}">
<link rel="canonical" href="${esc(url)}"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><meta name="theme-color" content="#004347">
<meta property="og:type" content="website"><meta property="og:site_name" content="Rent Space Africa"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${esc(image || SITE + '/hero.jpg')}"><meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Figtree:wght@400;600;700&display=swap" rel="stylesheet">
${head}<style>
*{box-sizing:border-box;margin:0}body{font:16px/1.6 Figtree,system-ui,sans-serif;color:#47565A;background:#F5F8F7}a{color:#00575C}
h1,h2,h3{font-family:Fraunces,Georgia,serif;font-weight:600;color:#06292C;line-height:1.2;text-wrap:balance}
.w{max-width:1040px;margin:0 auto;padding:0 18px}header{background:#fff;border-bottom:1px solid #E3EAE9}header .w{display:flex;justify-content:space-between;align-items:center;height:62px}
.b{display:inline-block;background:#60D800;color:#002A2D;font-weight:700;text-decoration:none;padding:11px 18px;border-radius:11px}.b.g{background:#fff;color:#004347;border:1px solid #CFDAD9}
.hero{background:linear-gradient(90deg,#F5F8F7 30%,rgba(245,248,247,.72) 60%,rgba(245,248,247,.1)),url(/hero.jpg) right center/cover;padding:54px 0}.hero p{max-width:50ch;margin:12px 0 20px;font-size:17px}h1{font-size:clamp(28px,5vw,42px);max-width:17ch}
.row{display:flex;gap:10px;flex-wrap:wrap}section{padding:30px 0 6px}h2{font-size:24px;margin-bottom:12px}h3{font-size:17px;margin-bottom:4px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}.card{background:#fff;border:1px solid #E3EAE9;border-radius:14px;overflow:hidden;text-decoration:none;color:inherit;display:block}.card .in{padding:14px 16px}.card img{width:100%;height:150px;object-fit:cover;display:block}.pr{font-weight:700;color:#06292C;font-size:18px}
.chips{display:flex;flex-wrap:wrap;gap:8px;padding:0;list-style:none}.chips li{background:#fff;border:1px solid #E3EAE9;border-radius:99px;padding:5px 13px;font-size:14.5px}
details{background:#fff;border:1px solid #E3EAE9;border-radius:12px;padding:13px 16px;margin-bottom:9px}summary{font-weight:600;color:#06292C;cursor:pointer}
footer{margin-top:44px;border-top:1px solid #E3EAE9;padding:24px 0 40px;font-size:14.5px}footer a{margin-right:16px}
video,.pic{width:100%;border-radius:14px;display:block;background:#002A2D;max-height:460px;object-fit:cover}
@media(max-width:640px){.hero{background:linear-gradient(rgba(245,248,247,.9),rgba(245,248,247,.78)),url(/hero.jpg) center/cover;padding:38px 0}}
</style></head><body><header><div class="w"><a href="/" aria-label="Rent Space Africa home"><img src="/logo.svg" alt="Rent Space Africa" width="136" height="36"></a><a class="b" href="/portal.html">List &amp; earn</a></div></header>
<main>${body}</main><footer><div class="w"><a href="/">Browse homes</a><a href="/rent">All countries</a><a href="/#/how">How it works</a><a href="/portal.html">Partner sign in</a></div></footer></body></html>`;
}
const crumbs = list => ld({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: list.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })) });

async function allPage() {
  const cs = await countries();
  const item = c => `<li><a href="/rent/${c.slug}">${flag(c.code)} ${esc(c.name)}</a></li>`;
  return shell({ title: 'Homes to rent across Africa, by country | Rent Space Africa', path: '/rent',
    desc: `Choose from ${cs.length} African countries to find homes to rent, or list your own vacant home free.`, head: crumbs([['Rent Space Africa', '/'], ['Countries', '/rent']]),
    body: `<div class="hero"><div class="w"><h1>Homes to rent across Africa</h1><p>Pick your country to see homes, the cities we cover, and how to list a vacant home free.</p></div></div>
<div class="w"><section><h2>Open now</h2><ul class="chips">${cs.filter(c => c.open).map(item).join('')}</ul></section><section><h2>Opening as partners list homes</h2><ul class="chips">${cs.filter(c => !c.open).map(item).join('')}</ul></section></div>` });
}

async function countryPage(s) {
  const cs = await countries(); const c = cs.find(x => x.slug === s); if (!c) return null;
  const [locs, homes] = await Promise.all([
    q(`locations?select=name,kind&market_id=eq.${c.id}&kind=in.(county,city)&order=name&limit=80`),
    q(`listings?select=id,title,rent_amount_cents,rent_currency,billing_period,bedrooms,furnished,photos,area_label,locations:area_id(name)&market_id=eq.${c.id}&status=eq.live&is_demo=eq.false&order=last_confirmed_at.desc&limit=48`)]);
  const places = locs.map(l => l.name), counties = locs.some(l => l.kind === 'county'), n = esc(c.name), path = `/rent/${c.slug}`, app = `/#/${c.code.toLowerCase()}`;
  const some = places.slice(0, 3).join(', ');
  const faq = [
    [`How do I find a house to rent in ${c.name}?`, c.open ? `Open Rent Space Africa, choose ${c.name} and filter by area and home type. Browsing is free and the full move in cost is shown before you pay anything.` : `Rent Space Africa opens in ${c.name} as soon as partners list homes there. You can choose ${c.name} on the site today to check for new homes.`],
    [`How do I list my vacant house in ${c.name}?`, `Create a free partner account, add photos, a video, the rent in ${c.currency_local} and the area, then publish. Agents, landlords, caretakers and property managers can all list.`],
    ['How much does it cost?', 'Browsing and listing are free. Renters pay US$2 to unlock the lister\'s phone, WhatsApp and directions. Online payment is being switched on.'],
    ['How do I avoid rental scams?', 'Visit the home and confirm who you are dealing with before you pay rent or a deposit. Never send a deposit for a home you have not seen.']];
  const cards = homes.map(l => { const img = (l.photos || []).find(okUrl), loc = (l.locations && l.locations.name) || l.area_label || c.name;
    return `<a class="card" href="/home/${l.id}">${img ? `<img src="${esc(img)}" alt="${esc(l.title)}" loading="lazy">` : ''}<div class="in"><div class="pr">${esc(money(l.rent_amount_cents, l.rent_currency))} / ${esc(l.billing_period)}</div><h3>${esc(l.title)}</h3>${esc(beds(l))}, ${esc(loc)}</div></a>`; }).join('');
  const alt = cs.map(x => `<link rel="alternate" hreflang="en-${x.code}" href="${SITE}/rent/${x.slug}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${SITE}/rent">`;
  return shell({ title: `Houses and apartments to rent in ${c.name} | Rent Space Africa`, path,
    desc: `Find houses, apartments and bedsitters to rent in ${c.name}${some ? `, including ${some}` : ''}. See the full move in cost in ${c.currency_local}, or list your vacant home free.`,
    head: alt + crumbs([['Rent Space Africa', '/'], ['Countries', '/rent'], [c.name, path]]) + ld({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([a, b]) => ({ '@type': 'Question', name: a, acceptedAnswer: { '@type': 'Answer', text: b } })) })
      + (homes.length ? ld({ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: homes.map((l, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/home/${l.id}`, name: l.title })) }) : ''),
    body: `<div class="hero"><div class="w"><h1>${c.open ? `Homes to rent in ${n}` : `Rent Space Africa is opening in ${n}`}</h1><p>${c.open ? `Browse free, see the full move in cost in ${esc(c.currency_local)}, and deal directly with the person who listed the home.` : `Have a vacant home in ${n}? List it free now and be among the first partners renters see.`}</p><div class="row">${c.open ? `<a class="b" href="${app}">Browse homes</a><a class="b g" href="/portal.html">List a home free</a>` : `<a class="b" href="/portal.html">List a home free</a><a class="b g" href="${app}">Check for homes</a>`}</div></div></div>
<div class="w">${homes.length ? `<section><h2>Latest homes in ${n}</h2><div class="grid">${cards}</div></section>` : ''}
${places.length ? `<section><h2>${counties ? 'Counties' : 'Cities'} you can list in</h2><ul class="chips">${places.map(p => `<li>${esc(p)}</li>`).join('')}</ul></section>` : ''}
<section><h2>Agents, landlords and caretakers in ${n}</h2><p style="max-width:65ch">Listing is free. Set the rent in ${esc(c.currency_local)}, add up to 15 photos and 1 short video, and your phone number stays private until a renter unlocks it. You earn 25% of each paid unlock on your homes, sent to your mobile money or bank account, once online payments are switched on.</p></section>
<section><h2>Questions people ask</h2>${faq.map(([a, b]) => `<details><summary>${esc(a)}</summary><p>${esc(b)}</p></details>`).join('')}</section></div>` });
}

async function homePage(id) {
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return null;
  const [l] = await q(`listings?select=id,title,description,rent_amount_cents,rent_currency,billing_period,bedrooms,bathrooms,furnished,move_in_total_cents,photos,videos,area_label,is_demo,market_id,locations:area_id(name)&id=eq.${id}&status=eq.live`);
  if (!l) return null;
  const c = (await countries()).find(x => x.id === l.market_id); if (!c) return null;
  const loc = (l.locations && l.locations.name) || l.area_label || c.name, img = (l.photos || []).find(okUrl), vid = (l.videos || []).find(v => v && okUrl(v.url));
  const price = `${money(l.rent_amount_cents, l.rent_currency)} per ${l.billing_period}`, path = `/home/${l.id}`;
  return shell({ title: `${l.title}, ${price} | Rent Space Africa`, path, index: !l.is_demo, image: img,
    desc: `${beds(l)} to rent in ${loc}, ${c.name}. ${price}. Estimated move in total ${money(l.move_in_total_cents, l.rent_currency)}.`,
    head: crumbs([['Rent Space Africa', '/'], [c.name, `/rent/${c.slug}`], [l.title, path]]),
    body: `<div class="w" style="max-width:760px"><section><p><a href="/rent/${c.slug}">Homes to rent in ${esc(c.name)}</a></p><h1 style="margin:8px 0 6px;max-width:none">${esc(l.title)}</h1><p>${esc(beds(l))}, ${esc(loc)}${l.is_demo ? '. <b>Sample home</b>' : ''}</p></section>
${img ? `<img class="pic" src="${esc(img)}" alt="${esc(l.title)}">` : ''}${vid ? `<section><video controls playsinline preload="none" ${okUrl(vid.poster) ? `poster="${esc(vid.poster)}"` : ''} src="${esc(vid.url)}"></video></section>` : ''}
<section><div class="pr" style="font-size:24px">${esc(price)}</div><p>Estimated move in total: ${esc(money(l.move_in_total_cents, l.rent_currency))}</p><p style="margin:14px 0 20px">${esc(l.description)}</p><a class="b" href="/#/${c.code.toLowerCase()}/listing/${l.id}">See the full home and costs</a></section></div>` });
}

async function sitemap() {
  const cs = await countries();
  const hs = await q('listings?select=id,last_confirmed_at&status=eq.live&is_demo=eq.false&order=last_confirmed_at.desc&limit=5000');
  const u = (p, d) => `<url><loc>${SITE}${p}</loc>${d ? `<lastmod>${d.slice(0, 10)}</lastmod>` : ''}</url>`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[u('/'), u('/rent'), ...cs.map(c => u('/rent/' + c.slug)), ...hs.map(h => u('/home/' + h.id, h.last_confirmed_at))].join('\n')}\n</urlset>`;
}

module.exports = async (req, res) => {
  const { p, s } = req.query || {};
  try {
    const out = p === 'map' ? await sitemap() : p === 'country' ? await countryPage(String(s || '').toLowerCase()) : p === 'home' ? await homePage(String(s || '')) : await allPage();
    res.setHeader('Content-Type', p === 'map' ? 'application/xml; charset=utf-8' : 'text/html; charset=utf-8');
    if (!out) { res.statusCode = 404; return res.end(shell({ title: 'Page not found | Rent Space Africa', desc: 'This page is not available.', path: '/', index: false, body: '<div class="w"><section><h1>We could not find that page</h1><p style="margin:12px 0 20px">The home may already be let, or the link may be wrong.</p><a class="b" href="/">Browse homes</a></section></div>' })); }
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
    res.statusCode = 200; res.end(out);
  } catch (e) {
    console.error(e); res.statusCode = 503; res.setHeader('Retry-After', '60'); res.setHeader('Cache-Control', 'no-store'); res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Please try again in a minute.');
  }
};

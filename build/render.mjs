// Pure renderer: takes content, returns { path: html }. Runs in Node (Vercel) and in a browser (local preview).
import { art, rack, floorplan, coverage, otdr } from './art.mjs';
import { services } from './services.mjs';
import { samplePlan, sampleRack } from './drawings.mjs';

const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const svc = Object.fromEntries(services.map((s) => [s.slug, s]));
const li = (a) => a.map((x) => `<li>${esc(x)}</li>`).join('');
const icon = {
  ext: '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3H3v10h10v-3M9 3h4v4M13 3L7 9"/></svg>',
  up: '<svg class="i up" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12L12 4M5.500 4H12v6.500"/></svg>',
  phone: '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h3l1.200 3.500L5.500 7a8 8 0 0 0 3.500 3.500l1.500-1.700L14 10v3q0 1-1 1A11 11 0 0 1 2 3q0-1 1-1z"/></svg>'
};
const safeUrl = (u = '') => (/^(https:\/\/|\/(?!\/))/.test(u) ? u : '');

export function render({ site, brands, projects, photos, preview = false, optimize = false }) {
  const out = {};
  const slots = Object.fromEntries(photos.slots.map((s) => [s.id, s]));
  const shownProjects = projects.projects.filter((p) => preview || p.status === 'published');
  const shownBrands = brands.brands.filter((b) => (preview ? b.status !== 'hidden' : b.status === 'published'));

  const img = (src, alt, sizes, eager, cls = '') => {
    const u = safeUrl(src);
    const at = `alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" class="photo ${cls}"`;
    if (!optimize) return `<img src="${esc(u)}" ${at}>`;
    const o = (w) => `/_vercel/image?url=${encodeURIComponent(u)}&amp;w=${w}&amp;q=75`;
    return `<img src="${o(1200)}" srcset="${[480, 768, 1200, 1920].map((w) => `${o(w)} ${w}w`).join(', ')}" sizes="${sizes}" ${at}>`;
  };
  // Approved photo, or the drawn illustration. The shot request shows only in the owner preview.
  const slot = (id, { sizes = '(min-width: 900px) 50vw, 100vw', eager = false } = {}) => {
    const p = slots[id];
    if (p && p.approved && p.src) return img(p.src, p.alt, sizes, eager);
    const tag = preview && p ? `<span class="slot"><b>Photo needed</b> ${esc(p.shot)}</span>` : '';
    return (art[id] ? art[id]() : '') + tag;
  };

  const nav = [['/#services', 'Services'], ['/projects/', 'Projects'], ['/partners/', 'For Partners'], ['/#certs', 'Verify Credentials'], ['/#contact', 'Contact']].filter(([h]) => h !== '/projects/' || shownProjects.length);
  // Hero slider. Without JavaScript the first photo stays in place.
  const slides = (photos.heroSlides || []).filter((s) => s.approved && s.src);
  const sizesHero = '(min-width: 901px) 50vw, 100vw';
  const origin = { bns: 'BNS job', stock: 'Stock photo', illustrative: 'Illustrative image' };
  const heroPic = () => (slides.length < 2 ? slot('hero', { eager: true, sizes: sizesHero }) : `<div class="slides" data-slides role="group" aria-roledescription="carousel" aria-label="Installation photos">
${slides.map((s, i) => `<figure class="slide${i ? '' : ' on'}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${slides.length}"${i ? ' aria-hidden="true"' : ''}>${i ? img(s.src, s.alt, sizesHero).replace(' loading="lazy"', '').replace(' srcset=', ' data-srcset=').replace(' src=', ' data-src=') : img(s.src, s.alt, sizesHero, true)}<figcaption><b>${esc(s.label)}</b> ${origin[s.kind] || origin.illustrative}</figcaption></figure>`).join('')}
<div class="slide-nav" hidden><button type="button" data-prev aria-label="Previous photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" data-play aria-label="Pause photos"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="ic-pause" d="M9 6v12M15 6v12"/><path class="ic-play" d="M8 5.500l10 6.500-10 6.500z"/></svg></button><button type="button" data-next aria-label="Next photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div></div>`);
  const txt = (href, label) => `<a class="go" href="${href}">${label}${icon.up}</a>`;
  const credit = (id) => { const p = slots[id]; return p && p.approved && p.src && p.kind !== 'bns' ? (p.kind === 'illustrative' ? 'Illustrative image, not a BNS job.' : 'Stock photo, not a BNS job.') : ''; };
  const picName = { 'security-cameras': 'camera', 'access-control-video-intercom': 'card reader', 'wifi-access-points-rf-surveys': 'Wi-Fi', 'structured-cabling-certification': 'cabling', 'fiber-optic-installation-splicing-testing': 'fiber cabinet', 'network-racks-mdf-idf': 'rack' };
  const borrowed = services.filter((s) => credit(s.slug)).map((s) => picName[s.slug]);
  const creditLine = borrowed.length === 1 ? `The ${borrowed[0]} picture is a stock image, not a BNS job.` : `The ${borrowed.slice(0, -1).join(', ')} and ${borrowed.slice(-1)} pictures are stock images, not BNS jobs.`;
  const btn = (href, label, kind = 'pri', extra = '') => `<a class="btn ${kind}" href="${href}"${extra}>${label}</a>`;
  const bizLd = {
    '@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': site.url + '/', name: 'BNS Connect LLC', url: site.url + '/',
    image: site.url + '/og.jpg', logo: site.url + '/logo.png', telephone: site.phone, email: site.email,
    address: { '@type': 'PostalAddress', addressLocality: 'Fort Lauderdale', addressRegion: 'FL', postalCode: '33301', addressCountry: 'US' },
    areaServed: ['Broward County', 'Miami-Dade County', 'Palm Beach County'].map((name) => ({ '@type': 'AdministrativeArea', name }))
  };

  function page(path, { title, desc, body, ld = [], noindex = false, current = '', scripts = '' }) {
    const url = site.url + path;
    const links = nav.map(([h, l]) => `<li><a href="${h}"${h === current ? ' aria-current="page"' : ''}>${l}</a></li>`).join('');
    const analytics = (site.ga4Id && /^G-[A-Z0-9]+$/.test(site.ga4Id) ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${site.ga4Id}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${site.ga4Id}')</script>` : '')
      + (site.vercelAnalytics ? '<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)}</script><script defer src="/_vercel/insights/script.js"></script>' : '');
    out[path + (path.endsWith('/') ? 'index.html' : '')] = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex || preview ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta name="theme-color" content="#fcfbf9">
<link rel="icon" type="image/png" href="/icon.png">
<meta property="og:type" content="website"><meta property="og:site_name" content="BNS Connect LLC">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${site.url}/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;500;600&display=swap">
<link rel="stylesheet" href="/site.css">
${ld.map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`).join('')}
${analytics}<script src="/site.js" defer></script>${scripts}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${preview ? '<p class="pvbar">Owner preview. Photo requests and draft projects are hidden on the public site.</p>' : ''}
<header class="top"><div class="wrap top-in">
<a class="logo" href="/"><img src="/logo-on-light.png" width="166" height="60" alt="BNS Connect, home"></a>
<nav class="nav" aria-label="Main"><ul>${links}</ul></nav>
<a class="call" href="tel:${site.phone}" aria-label="Call BNS Connect at ${site.phoneDisplay}">${icon.phone}<span>${site.phoneDisplay}</span></a>
<details class="menu"><summary>Menu</summary><nav aria-label="Mobile"><ul>${links}<li><a href="/request-a-quote/">Request a Quote</a></li><li><a href="/send-plans/">Send Plans for Bid</a></li></ul></nav></details>
</div></header>
<main id="main" tabindex="-1">
${body}
</main>
<footer class="foot"><div class="wrap foot-in">
<div><img src="/logo-on-light.png" width="166" height="60" alt="BNS Connect LLC" loading="lazy">
<p>Low-voltage contractor in Fort Lauderdale, serving Broward, Miami-Dade and Palm Beach counties.</p>
<p><a href="tel:${site.phone}">${site.phoneDisplay}</a><br><a href="mailto:${site.email}">${site.email}</a></p></div>
<nav aria-label="Services"><h2>Services</h2><ul>${services.map((s) => `<li><a href="/services/${s.slug}/">${esc(s.name)}</a></li>`).join('')}</ul></nav>
<nav aria-label="Company"><h2>Company</h2><ul>${shownProjects.length ? '<li><a href="/projects/">Projects</a></li>' : ''}<li><a href="/partners/">For Integrators, GCs &amp; MSPs</a></li><li><a href="/#homes-businesses">For Homes &amp; Businesses</a></li><li><a href="/request-a-quote/">Request a Quote</a></li><li><a href="/send-plans/">Send Plans for Bid</a></li></ul></nav>
</div><div class="wrap foot-end"><p>© ${new Date().getFullYear()} BNS Connect LLC</p><p>Florida Limited Energy Contractor · <a href="${esc(site.licenseUrl)}" target="_blank" rel="noopener">ES12002664 ${icon.ext}<span class="vh">(verify license, opens in a new tab)</span></a></p><p>General Liability · Certificate of Insurance available on request.</p></div></footer>
</body></html>`;
  }

  /* ---------- shared pieces ---------- */
  const trust = `<p class="trust"><a href="${esc(site.licenseUrl)}" target="_blank" rel="noopener">Verify Florida license · ES12002664 ${icon.up}<span class="vh">(opens in a new tab)</span></a></p>`;
  const crumbs = (items) => `<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li>${items.map(([h, l]) => `<li>${h ? `<a href="${h}">${esc(l)}</a>` : `<span aria-current="page">${esc(l)}</span>`}</li>`).join('')}</ol></nav>`;
  const brandMark = (b) => (b.artwork && b.artworkApproved ? `<img class="mark" src="${esc(safeUrl(b.artwork))}" alt="${esc(b.name)}" loading="lazy">` : `<span class="mark-text">${esc(b.name)}</span>`);
  const draft = (x) => (preview && x.status !== 'published' ? '<span class="draft">Draft, not public</span>' : '');
  const goodPhotos = (p) => (p.photos || []).filter((x) => x.approved && x.src);
  const projCard = (p) => `<li class="proj"><a href="/projects/${p.slug}/"><div class="pic">${goodPhotos(p)[0] ? img(goodPhotos(p)[0].src, goodPhotos(p)[0].alt, '(min-width: 900px) 50vw, 100vw') : `<div class="nopic">${preview ? 'Add two to four approved job photos' : ''}</div>`}</div><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p></a>${draft(p)}</li>`;
  const noProjects = `<p class="measure">We publish a project once the client has approved the photos and details. Tell us about your job and we’ll describe similar work.</p>`;
  const closeout = `<figure class="sheet"><figcaption><b>Sample closeout: link schedule</b><span>Example format. Not from a client job.</span></figcaption>
<div class="scroll" tabindex="0" role="region" aria-label="Sample link schedule"><table><thead><tr><th scope="col">Link</th><th scope="col">From</th><th scope="col">To</th><th scope="col">Cable</th><th scope="col">Length</th><th scope="col">Result</th></tr></thead><tbody>
${[['A-01', 'IDF 1, panel A, port 1', 'Room 101, jack 1', 'Cat6', '112 ft', 'Pass'], ['A-02', 'IDF 1, panel A, port 2', 'Room 101, jack 2', 'Cat6', '114 ft', 'Pass'], ['A-03', 'IDF 1, panel A, port 3', 'Hall, access point 1', 'Cat6A', '87 ft', 'Pass'], ['A-04', 'IDF 1, panel A, port 4', 'Entrance, camera 1', 'Cat6', '203 ft', 'Retested, pass'], ['F-01', 'MDF, enclosure 1, strands 1–2', 'IDF 1, enclosure 1, strands 1–2', 'OS2', '418 ft', 'Pass']].map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}
</tbody></table></div></figure>`;

  const requests = [
    ['“My Wi-Fi drops on the patio.”', 'wifi-access-points-rf-surveys'],
    ['“I need to see the parking lot at night.”', 'security-cameras'],
    ['“I need a camera where there’s no power or internet.”', 'security-cameras', 'Solar cameras', '#solar'],
    ['“We’re opening an office and need cameras, Wi-Fi and cabling.”', 'structured-cabling-certification'],
    ['“I want visitors to buzz in from the front door.”', 'access-control-video-intercom'],
    ['“Our network closet is a mess.”', 'network-racks-mdf-idf'],
    ['“The building out back has no internet.”', 'fiber-optic-installation-splicing-testing']
  ];

  /* ---------- floor plan ---------- */
  const plan = [
    ['rack', 'Network rack', 'network-racks-mdf-idf', 'We mount the rack, terminate the cables on patch panels and label each port.', 'Every device on this plan connects here, so faults are easier to find.'],
    ['camera', 'Parking camera', 'security-cameras', 'We run one cable for power and video, mount the camera and aim it.', 'It records the parking area, and you can view it on site or on your phone.'],
    ['door', 'Controlled door', 'access-control-video-intercom', 'We wire and mount the reader, door contact and exit device.', 'Staff enter with a credential. The system integrator usually handles programming.'],
    ['wifi', 'Wi-Fi access point', 'wifi-access-points-rf-surveys', 'We cable and mount the access point, then check the signal around it.', 'It covers the open office and reception from the middle of the space.'],
    ['fiber', 'Fiber uplink', 'fiber-optic-installation-splicing-testing', 'We bring the fiber in, splice it into an enclosure and test it.', 'It links this building to the carrier or to another building.']
  ];
  const explore = `<section class="explore" id="explore"><div class="wrap explore-in"><div class="explore-text"><h2>Explore the installation</h2><p>Pick a device to follow its cable back to the rack.</p>
<div class="devs">${plan.map(([k, l, s, a, b], i) => `<details name="plan" data-dev="${k}"${i === 0 ? ' open' : ''}><summary>${l}</summary><div><p>${a}</p><p>${b}</p><p><a href="/services/${s}/">${esc(svc[s].short)}</a></p></div></details>`).join('')}</div></div>
<figure class="plan" data-active="rack">${floorplan()}<figcaption>Illustrative plan, drawn for this site.</figcaption></figure></div></section>`;

  /* ---------- home ---------- */
  const spans = ['a', 'b', 'b', 'a', 'a', 'b'];
  const featured = shownBrands.filter((b) => b.featured);
  const cred = (o) => `<li class="cred"><img src="${o.img}" alt="" width="72" height="72" loading="lazy"><h3>${o.t}</h3><dl><div><dt>Holder</dt><dd>${o.h}</dd></div><div><dt>Issued by</dt><dd>${o.by}</dd></div><div><dt>Valid through</dt><dd>${o.v}</dd></div></dl><a class="btn line" href="${esc(o.u)}" target="_blank" rel="noopener">${o.a} ${icon.ext}<span class="vh">(opens in a new tab)</span></a></li>`;
  const faqs = [
    ['Are you licensed and insured?', 'Yes. BNS Connect LLC holds Florida license ES12002664, Limited Energy Systems Specialist. General Liability · Certificate of Insurance available on request.'],
    ['Do you work as a subcontractor for GCs and integrators?', 'Yes. We take labor-only and labor-and-material scopes, and we can supply a W-9 and Certificate of Insurance on request.'],
    ['What test reports do you provide?', 'For fiber: OTDR traces and optical loss readings. For copper: per-link certification reports. We list the tests in your quote, so you know what to expect.'],
    ['Do you take small residential jobs?', 'Yes. Home Wi-Fi, cameras, intercoms and network lines are part of our regular work.'],
    ['Which languages do you speak on site?', 'English, Spanish and Russian.']
  ];
  page('/', {
    title: 'Security Cameras, Wi-Fi & Cabling in South Florida | BNS Connect',
    desc: 'Florida-licensed low-voltage contractor in Fort Lauderdale. Security cameras, access control, Wi-Fi, structured cabling, fiber and network racks across Broward, Miami-Dade and Palm Beach.',
    ld: [bizLd],
    body: `<section class="hero"><div class="hero-text"><h1><span>Security cameras,</span> <span>access control,</span> <span>Wi-Fi &amp; cabling.</span></h1>
<p class="lead">Based in Fort Lauderdale. We install systems for homes and businesses across South Florida and provide field crews for integrators.</p>
<div class="acts">${btn('/request-a-quote/', 'Request a Quote')}${txt('/send-plans/', 'Send Plans for Bid')}</div>${trust}</div>
<div class="hero-pic">${heroPic()}</div></section>

<section class="sec" id="services"><div class="wrap"><h2>What we install</h2>
<ul class="svcs">${services.map((s, i) => `<li class="svc ${spans[i]}"><a href="/services/${s.slug}/"><div class="pic">${slot(s.slug)}</div><h3>${esc(s.name)}</h3><p>${esc(s.benefit)}</p></a></li>`).join('')}</ul>
${services.some((s) => credit(s.slug)) ? `<p class="credit">${creditLine}</p>` : ''}
<div class="also"><h3>Also available</h3><dl><div><dt>Site walks</dt><dd>We look at the space, existing cable and access before pricing.</dd></div><div><dt>Troubleshooting</dt><dd>Dead cameras, bad cable, weak Wi-Fi and broken fiber.</dd></div><div><dt>Remote smart hands</dt><dd>We’re on site while your engineer works remotely.</dd></div><div><dt>Rollout support</dt><dd>The same scope repeated across several South Florida locations.</dd></div></dl></div></div></section>

${shownProjects.length ? `<section class="sec projects" id="projects"><div class="wrap"><div class="sec-head"><h2>South Florida projects</h2><a href="/projects/">All projects</a></div>
<ul class="projs">${shownProjects.slice(0, 4).map(projCard).join('')}</ul></div></section>` : ''}

<section class="sec tint" id="partners"><div class="wrap two"><div><h2>For integrators, GCs &amp; MSPs</h2><p class="measure">Send us the drawings and the scope. We work as your local field crew, labor-only or with materials, and return the records you need for closeout.</p>
<ul class="ticks"><li>Broward, Miami-Dade and Palm Beach counties</li><li>Work from your drawings, device lists and labeling standard</li><li>Your materials or ours</li><li>Photos, labels, test results and marked-up drawings, as scoped</li></ul>
<div class="acts">${btn('/send-plans/', 'Send Plans for Bid')}${txt('/partners/#drawings', 'See sample drawings')}</div></div>${closeout}</div></section>

<section class="sec" id="homes-businesses"><div class="wrap two"><div><h2>For homes &amp; businesses</h2><p class="measure">You don’t need to know the name of the service. Tell us what isn’t working or what you want to add.</p><div class="acts">${btn('/request-a-quote/#photos', 'Describe it and add a photo')}</div></div>
<ul class="asks">${requests.map(([q, s, l, h]) => `<li><a href="/services/${s}/${h || ''}"><span class="q">${q}</span><span class="to">${esc(l || svc[s].short)}</span></a></li>`).join('')}</ul></div></section>

${explore}

<section class="sec" id="certs"><div class="wrap"><h2>Verify our credentials</h2><p class="measure">Each button opens the public record kept by the issuer.</p>
<ul class="creds">${cred({ img: '/license-thumb.jpg', t: 'Florida Contractor License ES12002664', h: `${esc(site.holder)}, BNS Connect LLC`, by: 'Florida DBPR, Limited Energy Systems Specialist', v: 'August 31, 2028', u: site.licenseUrl, a: 'Verify Florida License' })}
${cred({ img: '/bicsi-tech.png', t: 'BICSI Technician® (TECH)', h: esc(site.holder), by: 'BICSI', v: 'April 30, 2029', u: site.bicsiUrl, a: 'Verify BICSI Credential' })}
${cred({ img: '/foa-cfot.png', t: 'FOA Certified Fiber Optic Technician (CFOT)', h: esc(site.holder), by: 'The Fiber Optic Association', v: 'November 15, 2028', u: site.foaUrl, a: 'Verify FOA Credential' })}</ul>
<div class="cred-more"><button type="button" class="lic" data-lic><img src="/license-small.jpg" width="320" height="249" alt="Florida license ES12002664 issued to Nikita Barinov, BNS Connect LLC" loading="lazy"><span>Enlarge the license</span></button>
<div><h3>Safety training</h3><p>OSHA</p></div><div><h3>Insurance</h3><p>General Liability · Certificate of Insurance available on request.</p></div></div>
<dialog class="licbox" aria-label="Florida license ES12002664"><form method="dialog"><button class="btn navy">Close</button></form><img src="/license.jpg" width="983" height="765" alt="Florida license ES12002664, full size" loading="lazy"></dialog></div></section>

${featured.length ? `<section class="sec ruled" id="manufacturers"><div class="wrap"><h2>Manufacturer partners</h2><ul class="brands">${featured.map((b) => `<li><div class="brandbox">${brandMark(b)}</div><div>${b.designationConfirmed && b.designation ? `<p class="desig">${esc(b.designation)}</p>` : preview ? '<p class="slot-line">Add the exact partner designation and approved badge in the editor.</p>' : ''}<p>${esc(b.copy)}</p>${safeUrl(b.link) ? `<a href="${esc(b.link)}">${esc(b.linkLabel || 'See the service')}</a>` : ''}</div></li>`).join('')}</ul></div></section>` : ''}

<section class="sec ruled" id="experience"><div class="wrap two"><div><h2>Owner-operated, with 10+ years in the field</h2></div><div class="measure"><p>${esc(site.holder)} owns BNS Connect and works on site. Before starting the company in Florida, he spent more than ten years on telecom and security projects for large integrators.</p><p>That earlier work included city fiber links, fiber to apartment buildings, camera systems for public schools and Wi-Fi surveys at bank branches. It’s his personal field experience, and we keep it separate from BNS projects.</p></div></div></section>

<section class="sec ruled" id="process"><div class="wrap"><h2>How a job runs</h2><ol class="steps"><li><h3>Tell us what you need</h3><p>A few lines, a photo or a full set of plans.</p></li><li><h3>We review the site or drawings</h3><p>We check cable paths, existing equipment and access.</p></li><li><h3>You get a written scope and price</h3><p>Labor, materials, tests and handover are listed.</p></li><li><h3>We install, test and hand over</h3><p>You receive the labels, records and photos in your scope.</p></li></ol></div></section>

<section class="sec ruled" id="coverage"><div class="wrap two"><div><h2>Where we work</h2><p class="measure">We’re based in Fort Lauderdale and serve three counties. If your site isn’t listed, ask.</p></div>
<dl class="areas"><div><dt>Broward</dt><dd>Fort Lauderdale, Hollywood, Pompano Beach, Coral Springs, Pembroke Pines, Sunrise, Deerfield Beach</dd></div><div><dt>Miami-Dade</dt><dd>Miami, Miami Beach, Doral, Aventura, Hialeah, Kendall</dd></div><div><dt>Palm Beach</dt><dd>Boca Raton, Delray Beach, Boynton Beach, West Palm Beach</dd></div></dl></div>
<div class="wrap two faq" id="faq"><h2>Common questions</h2><div>${faqs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section>

<section class="contact" id="contact"><div class="wrap two"><div><h2>Talk to BNS Connect</h2><p class="big"><a href="tel:${site.phone}">${site.phoneDisplay}</a></p><p class="big"><a href="mailto:${site.email}">${site.email}</a></p></div>
<ul class="ways"><li><h3>Owners and property managers</h3><p>Describe the problem or the installation. Photos are optional.</p>${btn('/request-a-quote/', 'Request a Quote')}</li><li><h3>Contractors and integrators</h3><p>Upload a drawing or link to your plan room.</p>${txt('/send-plans/', 'Send Plans for Bid')}</li></ul></div></section>`
  });

  /* ---------- service pages ---------- */
  const extra = {
    'security-cameras': `<section class="sec ruled" id="solar"><div class="wrap two solar"><figure><div class="pic">${img('/uploads/work-solar.jpg', 'Security camera, equipment box and solar panel mounted on one pole above a wall', '(min-width: 900px) 40vw, 100vw')}</div><figcaption>Solar-powered camera installed by BNS Connect.</figcaption></figure>
<div><h2>Cameras that run on solar power and cellular data</h2><p class="measure">Some places have no power outlet and no internet. A solar panel powers the camera, and a cellular connection sends the picture to your phone or computer.</p>
<h3>Where it helps</h3><ul class="ticks">${li(['Construction sites and storage yards', 'Gates and remote parking', 'Docks, land and other spots far from a building'])}</ul>
<h3>What we check first</h3><ul class="ticks">${li(['Sunlight at the mounting point', 'Cellular signal at the camera', 'A solid place for the pole or bracket', 'The data plan the camera needs'])}</ul>
<div class="acts">${btn('/request-a-quote/?service=security-cameras', 'Request a solar camera quote')}</div></div></div></section>
<section class="sec tint"><div class="wrap two"><div><h2>Angle and distance decide what you see</h2><p class="measure">A wide view covers more ground but puts fewer pixels on each person. Try a lens and a distance.</p>
<form class="tool" data-fov><fieldset><legend>Lens</legend><div class="seg">${[['100', 'Wide'], ['60', 'Medium'], ['30', 'Narrow']].map(([v, l], i) => `<label><input type="radio" name="fov" value="${v}"${i === 0 ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset>
<label class="rng" for="dist">Distance to the person: <output data-dist>40 ft</output></label><input id="dist" type="range" min="10" max="100" step="5" value="40"></form>
<p class="verdict" data-verdict aria-live="polite">A wide lens at 40 feet lets you see that someone is there, but not who it is.</p></div>
<figure class="fov"><svg viewBox="0 0 640 380" aria-hidden="true"><rect width="640" height="380" fill="#dfe8ea"/><path data-wedge fill="#f26a1b" opacity=".28"/><path data-edge fill="none" stroke="#c2480f" stroke-width="2.5"/><g data-who><circle r="9" fill="#062438"/><ellipse rx="19" ry="8" fill="none" stroke="#062438" stroke-width="4"/></g><rect x="0" y="0" width="20" height="380" fill="#0a2c40"/><circle cx="26" cy="190" r="13" fill="#062438"/><circle cx="26" cy="190" r="5" fill="#fff"/></svg><canvas width="240" height="240" role="img" aria-label="Simulated detail on a person at the chosen lens and distance"></canvas><figcaption>Estimate for a 4-megapixel camera (2,688 pixels wide). Lighting, mounting height and compression also affect the picture.</figcaption></figure></div></section>`,
    'access-control-video-intercom': `<section class="sec tint"><div class="wrap"><h2>Who does what</h2><p class="measure">Every quote names the party responsible for each task. This is a typical split.</p><div class="scroll" tabindex="0" role="region" aria-label="Typical responsibilities"><table class="roles"><thead><tr><th scope="col">Task</th><th scope="col">BNS Connect</th><th scope="col">Integrator or owner</th></tr></thead><tbody>
<tr><th scope="row">Cable from doors to controller</th><td>Installs and labels</td><td>Provides door schedule</td></tr><tr><th scope="row">Readers, contacts, exit devices, intercom stations</th><td>Mounts and terminates</td><td>Specifies models</td></tr><tr><th scope="row">Locks and door hardware</th><td>Coordinates wiring</td><td>Supplies and fits, or names the vendor</td></tr><tr><th scope="row">Programming and credentials</th><td>Only if written into the scope</td><td>Usually responsible</td></tr><tr><th scope="row">Commissioning</th><td>On-site support, if in scope</td><td>Usually leads and accepts</td></tr></tbody></table></div></div></section>`,
    'wifi-access-points-rf-surveys': `<section class="sec tint"><div class="wrap two wide-r"><div><h2>One access point in a corner, or three where people sit</h2><p class="measure">Walls and distance weaken Wi-Fi. Compare the two layouts.</p><form class="tool" data-cov><fieldset><legend>Layout</legend><div class="seg"><label><input type="radio" name="cov" value="before" checked><span>Existing</span></label><label><input type="radio" name="cov" value="after"><span>Proposed</span></label></div></fieldset></form><p class="verdict" data-covtext aria-live="polite">One access point in the office corner. The living room, most of the kitchen and the patio fall below the target.</p></div><figure class="covfig" data-cov-view="before">${coverage()}<figcaption>Calculated example for an invented home, not a measured survey. Target signal: -67 dBm at 5 GHz.</figcaption></figure></div></section>
<section class="sec"><div class="wrap"><h2>Site walk or measured survey?</h2><div class="cmp"><div><h3>A site walk is usually enough</h3><p>For most homes, small offices and single dead zones. We look at the building, check the signal in problem areas and recommend placement.</p></div><div><h3>A measured RF survey makes sense</h3><p>For larger floors, warehouses, dense offices, voice over Wi-Fi, or a contract that asks for one. RF means radio frequency: the signal your devices use.</p><h4>Survey scope for IT teams</h4><ul>${li(['Walk path and test points marked on your floor plan', 'Signal strength and noise by band', 'Channel use and nearby networks', 'Roaming checks along agreed routes', 'Report with measured heatmaps and a placement plan'])}</ul></div></div></div></section>`,
    'structured-cabling-certification': `<section class="sec tint"><div class="wrap two wide-r"><div><h2>What the paperwork looks like</h2><p class="measure">A link schedule ties each label to a location. When certification is in scope, you also get a test report for every link.</p><h3>Certification only</h3><p class="measure">Already have cable? Send the drop count, cable category and required test standard. We’ll quote testing on its own, and name the tester in the quote.</p></div>${closeout}</div></section>`,
    'fiber-optic-installation-splicing-testing': `<section class="sec tint"><div class="wrap two wide-r"><div><h2>How to read a fiber test</h2><p class="measure">An OTDR sends light down the fiber and plots what comes back. Splices, connectors and breaks show up at their distance along the cable.</p><p class="measure">A loss test measures how much light reaches the other end. The two answer different questions, so many specifications ask for both.</p></div><figure>${otdr()}<figcaption>Illustrative trace, not a job record.</figcaption></figure></div></section>`,
    'network-racks-mdf-idf': (() => {
      const ba = photos.beforeAfter, real = ba.approved && ba.before && ba.after;
      return `<section class="sec tint"><div class="wrap two wide-r"><div><h2>Same rack, before and after</h2><p class="measure">Drag the handle, or use the arrow keys. With straight, labeled cords, your IT provider can trace a port by reading it.</p>${real ? '' : preview ? '<p class="slot-line"><b>Photos needed:</b> matching before and after shots of one rack, same position and framing.</p>' : ''}</div><figure><div class="ba" style="--p:50%"><div class="ba-a">${real ? img(ba.after, 'The rack after cleanup', '(min-width: 900px) 55vw, 100vw') : rack({ h: 560 })}</div><div class="ba-b">${real ? img(ba.before, 'The rack before cleanup', '(min-width: 900px) 55vw, 100vw') : rack({ h: 560, mode: 'messy' })}</div><span class="ba-l">Before</span><span class="ba-l r">After</span><input type="range" min="0" max="100" value="50" aria-label="Show more of the before or after picture"><span class="ba-h" aria-hidden="true"></span></div><figcaption>${real ? esc(ba.caption) : 'Illustration, not a client rack.'}</figcaption></figure></div></section>`;
    })()
  };
  for (const s of services) {
    const sb = shownBrands.flatMap((b) => (b.services || []).filter((x) => x.service === s.slug).map((x) => ({ ...b, work: x.work })));
    const related = shownProjects.filter((p) => p.service === s.slug);
    page(`/services/${s.slug}/`, {
      title: s.title, desc: s.desc, current: '/#services',
      ld: [{ '@context': 'https://schema.org', '@type': 'Service', name: s.name, description: s.desc, url: `${site.url}/services/${s.slug}/`, provider: { '@id': site.url + '/' }, areaServed: bizLd.areaServed },
        { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: site.url + '/' }, { '@type': 'ListItem', position: 2, name: s.name, item: `${site.url}/services/${s.slug}/` }] }],
      body: `<section class="phead"><div class="wrap">${crumbs([['/#services', 'Services'], ['', s.short]])}<div class="phead-in"><div><h1>${esc(s.name)}</h1><p class="lead">${esc(s.lead)}</p><div class="acts">${btn(`/request-a-quote/?service=${s.slug}`, s.action)}</div></div><figure><div class="pic">${slot(slots[s.slug + '-page'] && slots[s.slug + '-page'].approved ? s.slug + '-page' : s.slug, { eager: true })}</div>${slots[s.slug + '-page'] && slots[s.slug + '-page'].approved ? '' : s.slug === 'wifi-access-points-rf-surveys' && !slots[s.slug].approved ? '<figcaption>Calculated example for an invented office, not a measured survey. AP is an access point, Ch is its channel.</figcaption>' : credit(s.slug) ? `<figcaption>${credit(s.slug)}</figcaption>` : ''}</figure></div></div></section>
<section class="sec"><div class="wrap two"><h2>What people ask for</h2><dl class="qa">${s.requests.map(([q, a]) => `<div><dt>${esc(q)}</dt><dd>${esc(a)}</dd></div>`).join('')}</dl></div></section>
${extra[s.slug]}
<section class="sec"><div class="wrap lists"><div><h2>${s.workTitle}</h2><ul class="ticks">${li(s.work)}</ul></div><div><h2>${s.getTitle}</h2><ul class="ticks">${li(s.get)}</ul></div></div></section>
${sb.length ? `<section class="sec ruled systems"><div class="wrap two"><h2>Systems we work with</h2><ul>${sb.map((b) => `<li>${brandMark(b)}<p>${esc(b.work)}</p>${draft(b)}</li>`).join('')}</ul></div></section>` : ''}
${related.length ? `<section class="sec"><div class="wrap"><h2>Related projects</h2><ul class="projs">${related.map(projCard).join('')}</ul></div></section>` : ''}
<section class="contact"><div class="wrap two"><div><h2>Tell us about the site</h2><p class="measure">Include the city, what’s there now and what you want to change. Photos help.</p></div><div class="acts end">${btn(`/request-a-quote/?service=${s.slug}`, s.action)}<p>Have drawings? <a href="/send-plans/">Send plans for bid</a></p></div></div></section>
<nav class="wrap more" aria-label="Other services"><h2>Other services</h2><ul>${services.filter((x) => x !== s).map((x) => `<li><a href="/services/${x.slug}/">${esc(x.name)}</a></li>`).join('')}</ul></nav>`
    });
  }

  /* ---------- partners ---------- */
  page('/partners/', {
    title: 'Low-Voltage Subcontractor for Integrators, GCs & MSPs | BNS Connect',
    desc: 'Local low-voltage field crew in South Florida. Labor-only or labor and materials, built from your drawings, with labeling, testing and closeout documents.',
    current: '/partners/',
    body: `<section class="phead"><div class="wrap">${crumbs([['', 'For Partners']])}<h1>For Integrators, GCs &amp; MSPs</h1><p class="lead">A licensed local crew for your South Florida cabling, camera, access control, Wi-Fi and fiber scopes. Send the drawings and tell us which part you need covered.</p><div class="acts">${btn('/send-plans/', 'Send Plans for Bid')}${btn('tel:' + site.phone, 'Call ' + site.phoneDisplay, 'line')}</div>${trust}</div></section>
<section class="sec"><div class="wrap two"><h2>Before you send an RFQ</h2><dl class="qa">
<div><dt>Where can your crew mobilize?</dt><dd>Broward, Miami-Dade and Palm Beach counties, from Fort Lauderdale. Ask about sites outside that area.</dd></div>
<div><dt>Can you work from our drawings?</dt><dd>Yes. Send floor plans, risers, device schedules and your labeling standard. We return questions in writing before pricing unclear items.</dd></div>
<div><dt>Can we supply the materials?</dt><dd>Yes. Choose labor-only, or labor and materials. For labor-only work, we’ll check your material list against the scope and flag gaps.</dd></div>
<div><dt>Who coordinates the schedule?</dt><dd>You deal with the owner directly. We confirm access, badging, lift needs, ceiling-close dates and other trades before mobilizing.</dd></div>
<div><dt>What comes back from the field?</dt><dd>Progress photos and notes in the format you use. Blocked or changed work is reported with a photo and location.</dd></div>
<div><dt>What do we get at closeout?</dt><dd>The records named in the scope: link schedule, test results, marked-up drawings and finished photos.</dd></div>
<div><dt>Can you send insurance and tax documents?</dt><dd>General Liability · Certificate of Insurance available on request. We can also supply a W-9.</dd></div></dl></div></section>
<section class="sec tint" id="drawings"><div class="wrap"><h2>What our drawings look like</h2><p class="measure">For design-build scopes, we can prepare device plans, rack elevations and port lists. These two sheets use our usual format with an invented office.</p>
<ul class="dwgs"><li><button type="button" class="dwg-open" data-dwg>${samplePlan()}<span>Enlarge the floor plan</span></button></li><li><button type="button" class="dwg-open" data-dwg>${sampleRack()}<span>Enlarge the rack sheet</span></button></li></ul>
<p class="credit">Sample drawings. The building, devices and quantities are invented.</p>
<dialog class="licbox dwgbox" aria-label="Sample drawing, enlarged"><form method="dialog"><button class="btn navy">Close</button></form><div class="scroll" tabindex="0" role="region" aria-label="Drawing, scrolls sideways"></div></dialog></div></section>
<section class="sec"><div class="wrap"><h2>What a closeout sheet looks like</h2>${closeout}</div></section>
<section class="sec ruled"><div class="wrap"><h2>Two ways to contract</h2><div class="cmp"><div><h3>Labor only</h3><p>You supply the material and equipment. We supply trained labor, hand tools and the test equipment agreed in the scope.</p><ul>${li(['Overflow work when your own crew is booked', 'Rough-in, trim-out or testing phases', 'Smart hands for remote engineers'])}</ul></div><div><h3>Labor and materials</h3><p>We price the full scope, including cable, connectivity, supports and labels, against your specification.</p><ul>${li(['Complete cabling packages', 'Rack, MDF and IDF buildouts', 'Fiber backbones with splicing and testing'])}</ul></div></div></div></section>
<section class="contact"><div class="wrap two"><div><h2>Ready to price it?</h2><p class="measure">Upload a drawing or paste a plan-room link. Add the bid due date if you have one.</p></div><div class="acts end">${btn('/send-plans/', 'Send Plans for Bid')}</div></div></section>`
  });

  /* ---------- projects ---------- */
  page('/projects/', {
    title: 'South Florida Low-Voltage Projects | BNS Connect',
    desc: 'Cabling, camera, Wi-Fi and access control work performed by BNS Connect in Broward, Miami-Dade and Palm Beach counties.',
    current: '/projects/', noindex: shownProjects.length === 0,
    body: `<section class="phead"><div class="wrap">${crumbs([['', 'Projects']])}<h1>South Florida projects</h1><p class="lead">Work performed by BNS Connect: what the customer needed, which part we did and what we handed over.</p></div></section><section class="sec"><div class="wrap">${shownProjects.length ? `<ul class="projs">${shownProjects.map(projCard).join('')}</ul>` : noProjects + `<div class="acts">${btn('/request-a-quote/', 'Request a Quote')}${txt('/send-plans/', 'Send Plans for Bid')}</div>`}</div></section>`
  });
  for (const p of shownProjects) {
    const ph = goodPhotos(p);
    page(`/projects/${p.slug}/`, {
      title: `${p.title} | BNS Connect`, desc: p.summary, current: '/projects/', noindex: p.status !== 'published',
      body: `<section class="phead"><div class="wrap">${crumbs([['/projects/', 'Projects'], ['', p.title]])}${draft(p)}<h1>${esc(p.title)}</h1><p class="lead">${esc(p.summary)}</p>${p.clientCreditApproved && p.clientCredit ? `<p>Client: ${esc(p.clientCredit)}</p>` : ''}${preview && p.ownerNotes ? `<p class="slot-line"><b>To check before publishing:</b> ${esc(p.ownerNotes)}</p>` : ''}</div></section>
<section class="sec"><div class="wrap">${ph.length ? `<ul class="gallery">${ph.map((x) => `<li><figure>${img(x.src, x.alt, '(min-width: 900px) 50vw, 100vw')}<figcaption>${esc(x.caption)}</figcaption></figure></li>`).join('')}</ul>` : preview ? '<div class="nopic tall">Add two to four approved photos: cable pathway before ceiling closure, labeled patch panels, finished device, redacted test result.</div>' : ''}
<dl class="qa case"><div><dt>What the customer needed</dt><dd>${esc(p.need)}</dd></div><div><dt>BNS’s role</dt><dd>${esc(p.role)}</dd></div>${p.work.length ? `<div><dt>Work performed</dt><dd><ul>${li(p.work)}</ul></dd></div>` : ''}${p.handover.length ? `<div><dt>What we handed over</dt><dd><ul>${li(p.handover)}</ul></dd></div>` : preview ? '<div><dt>What we handed over</dt><dd class="slot-line">Not confirmed yet.</dd></div>' : ''}</dl>
${svc[p.service] ? `<p><a href="/services/${p.service}/">${esc(svc[p.service].name)}</a></p>` : ''}</div></section>`
    });
  }

  /* ---------- forms ---------- */
  const f = (id, label, o = {}) => `<div class="fld${o.half ? ' half' : ''}"><label for="${id}">${label}${o.req ? '' : ' <span class="opt">(optional)</span>'}</label>${o.hint ? `<p class="hint" id="${id}-h">${o.hint}</p>` : ''}${o.area ? `<textarea id="${id}" name="${id}" rows="5"${o.req ? ' required' : ''} maxlength="5000"${o.hint ? ` aria-describedby="${id}-h"` : ''}></textarea>` : o.options ? `<select id="${id}" name="${id}"${o.req ? ' required' : ''}><option value="">Choose one</option>${o.options.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('')}</select>` : `<input id="${id}" name="${id}" type="${o.type || 'text'}"${o.req ? ' required' : ''}${o.ac ? ` autocomplete="${o.ac}"` : ''}${o.accept ? ` accept="${o.accept}" multiple` : o.type === 'date' ? '' : ' maxlength="300"'}${o.hint ? ` aria-describedby="${id}-h"` : ''}>`}<p class="err" id="${id}-e" hidden></p></div>`;
  const formWrap = (kind, fields, label) => `<form class="form" action="/api/inquiry" method="post" enctype="multipart/form-data" data-inquiry="${kind}" novalidate><input type="hidden" name="kind" value="${kind}"><div class="hp" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div><div class="form-msg" role="alert" tabindex="-1" hidden></div>${fields}<button class="btn pri" type="submit">${label}</button><p class="hint">We use these details to answer your inquiry.</p></form>`;
  const aside = (t, items) => `<aside class="aside"><h2>${t}</h2><ul>${li(items)}</ul><h2>Prefer to talk?</h2><p><a href="tel:${site.phone}">${site.phoneDisplay}</a><br><a href="mailto:${site.email}">${site.email}</a></p></aside>`;
  const svcOpts = [...services.map((s) => [s.slug, s.name]), ['several', 'Several services'], ['not-sure', 'Not sure']];
  page('/request-a-quote/', {
    title: 'Request a Quote | BNS Connect, Fort Lauderdale', desc: 'Ask for a quote on cameras, Wi-Fi, access control, cabling, fiber or a network rack in South Florida. Describe the problem and attach a photo if you have one.',
    body: `<section class="phead slim"><div class="wrap">${crumbs([['', 'Request a Quote']])}<h1>Request a Quote</h1><p class="lead">For homes, businesses and property managers. Plain language is fine.</p></div></section><section class="sec"><div class="wrap formgrid">${formWrap('quote',
      f('name', 'Your name', { req: 1, ac: 'name' }) + f('email', 'Email', { req: 1, type: 'email', ac: 'email', half: 1 }) + f('phone', 'Phone', { type: 'tel', ac: 'tel', half: 1 }) + f('location', 'City or ZIP', { req: 1, half: 1, ac: 'postal-code' }) + f('company', 'Company', { ac: 'organization', half: 1 }) + f('service', 'Service', { req: 1, options: svcOpts }) + f('message', 'What do you need?', { req: 1, area: 1, hint: 'For example: “The Wi-Fi drops on the patio” or “We need four cameras at a warehouse.”' }) + f('photos', 'Photos', { type: 'file', accept: 'image/jpeg,image/png,image/webp,image/heic', hint: 'Up to 5 photos. We shrink them before sending.' }), 'Send quote request')}${aside('Helpful to include', ['The city and type of building', 'What is installed now', 'What you want to change', 'Any date you’re working toward'])}</div></section>`
  });
  page('/send-plans/', {
    title: 'Send Plans for Bid | BNS Connect Low-Voltage Subcontractor', desc: 'Send drawings, a plan-room link or a scope of work for low-voltage pricing in Broward, Miami-Dade and Palm Beach counties.',
    body: `<section class="phead slim"><div class="wrap">${crumbs([['', 'Send Plans for Bid']])}<h1>Send Plans for Bid</h1><p class="lead">For integrators, general contractors and MSPs.</p></div></section><section class="sec"><div class="wrap formgrid">${formWrap('bid',
      f('company', 'Company', { req: 1, ac: 'organization' }) + f('name', 'Contact name', { req: 1, ac: 'name' }) + f('email', 'Email', { req: 1, type: 'email', ac: 'email', half: 1 }) + f('phone', 'Phone', { type: 'tel', ac: 'tel', half: 1 }) + f('location', 'Project location', { req: 1, half: 1 }) + f('due', 'Bid due date', { type: 'date', half: 1 })
      + `<fieldset class="fld"><legend>What should we price?</legend><div class="seg wide">${[['labor-only', 'Labor only'], ['labor-materials', 'Labor and materials'], ['unsure', 'Unsure']].map(([v, l], i) => `<label><input type="radio" name="pricing" value="${v}"${i === 2 ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset>`
      + f('message', 'Scope', { req: 1, area: 1, hint: 'Systems, approximate quantities, phase and any site rules.' }) + f('planlink', 'Plan-room or file link', { type: 'url', hint: 'Best for full drawing sets.' }) + f('plans', 'Drawings', { type: 'file', accept: '.pdf,.png,.jpg,.jpeg,.zip', hint: 'PDF, JPG, PNG or ZIP, 4 MB in total. Use a link for larger sets.' }), 'Send plans')}${aside('Helpful to include', ['Floor plans, risers and device schedules', 'Your labeling and test requirements', 'Who supplies materials', 'Site hours, badging and lift access'])}</div></section>`
  });
  for (const [path, t, b] of [['/request-a-quote/sent/', 'Quote request sent', 'Your request is in our inbox. We’ll reply to the email address you gave us.'], ['/send-plans/sent/', 'Plans sent', 'Your bid request is in our inbox. We’ll reply to the email address you gave us.']]) {
    const back = path.replace('sent/', '');
    page(path, { title: `${t} | BNS Connect`, desc: t, noindex: true, scripts: `<script>if(!/[?&]ref=BNS-[A-Z0-9]+/.test(location.search))location.replace('${back}')</script>`, body: `<section class="phead"><div class="wrap"><h1>${t}</h1><p class="lead">${b}</p><p>Reference: <b data-ref></b></p><p>To add something, call <a href="tel:${site.phone}">${site.phoneDisplay}</a> or email <a href="mailto:${site.email}">${site.email}</a>.</p><div class="acts">${btn('/', 'Back to the homepage', 'line')}</div></div></section>` });
  }
  page('/404.html', { title: 'Page not found | BNS Connect', desc: 'Page not found', noindex: true, body: `<section class="phead"><div class="wrap"><h1>We can’t find that page</h1><p class="lead">The address may have changed.</p><div class="acts">${btn('/#services', 'See our services')}${btn('/#contact', 'Contact us', 'line')}</div></div></section>` });

  const urls = Object.keys(out).filter((k) => k.endsWith('index.html') && !out[k].includes('name="robots"')).map((k) => site.url + k.replace('index.html', ''));
  if (preview) out['/robots.txt'] = 'User-agent: *\nDisallow: /\n';
  else {
    out['/robots.txt'] = `User-agent: *\nDisallow: /admin/\nDisallow: /api/\n\nSitemap: ${site.url}/sitemap.xml\n`;
    out['/sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`;
  }
  return out;
}

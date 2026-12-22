// Drawn illustrations. They stand in until an approved field photo is added in /admin,
// and are always described as illustrations, never as BNS fieldwork.

const C = {
  film: '#f0f3f3', film2: '#e3e9ea', line: '#18364a', navy: '#10283a', teal: '#3f7383',
  steel: '#c3ced2', pale: '#fafbfb', orange: '#f26a1b', white: '#ffffff'
};

// TIA-598 fiber color order
const FIBER = ['#1f6fb5', '#f07a1f', '#2e9b57', '#7b4a2b', '#8a949a', '#ffffff', '#d23a34', '#1c1f22', '#f2c62f', '#7a4fa3', '#ee9ab0', '#3cc3c9'];

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const n = (v) => Math.round(v * 10) / 10;

function svg(vb, label, body, cls = 'art') {
  return `<svg class="${cls}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
}

/* Rack elevation. mode: tidy | messy */
export function rack({ mode = 'tidy', label, h = 640, seed = 7 } = {}) {
  const r = rng(seed);
  const tidy = mode === 'tidy';
  const X0 = 128, X1 = 672, PORTS = 24, step = 21.6, px0 = 146;
  const port = (i) => px0 + i * step + (i >= 12 ? 8 : 0);
  let s = `<rect width="800" height="${h}" fill="${C.film}"/>`;
  s += `<rect x="78" y="0" width="644" height="${h}" fill="${C.film2}"/>`;
  for (const x of [84, 678]) {
    s += `<rect x="${x}" y="0" width="38" height="${h}" fill="${C.navy}"/>`;
    for (let y = 10; y < h; y += 17) s += `<rect x="${x + 15}" y="${y}" width="8" height="8" fill="${C.film2}"/>`;
  }
  const panel = (y, name) => {
    let g = `<rect x="${X0}" y="${y}" width="544" height="46" rx="2" fill="#24404f"/>`;
    g += `<rect x="${X0 + 14}" y="${y + 5}" width="516" height="9" fill="${C.pale}"/>`;
    for (let i = 0; i < PORTS; i++) {
      g += `<rect x="${n(port(i) - 7)}" y="${y + 20}" width="14" height="15" rx="1.5" fill="#021421" stroke="#4d7385" stroke-width="1"/>`;
      if (tidy) g += `<text x="${n(port(i))}" y="${y + 12.4}" font-size="7" font-weight="600" text-anchor="middle" fill="${C.line}">${name}${String(i + 1).padStart(2, '0')}</text>`;
    }
    return g;
  };
  const sw = (y) => {
    let g = `<rect x="${X0}" y="${y}" width="544" height="50" rx="2" fill="${C.pale}" stroke="${C.line}" stroke-width="2"/>`;
    for (let i = 0; i < PORTS; i++) {
      g += `<rect x="${n(port(i) - 7)}" y="${y + 14}" width="14" height="15" rx="1.5" fill="${C.line}"/>`;
      g += `<rect x="${n(port(i) - 5)}" y="${y + 36}" width="4" height="4" fill="#2e9b57"/>`;
    }
    return g;
  };
  const mgr = (y) => {
    let g = `<rect x="${X0}" y="${y}" width="544" height="38" rx="2" fill="#d9e1e3"/>`;
    for (let x = X0 + 12; x < X1 - 6; x += 24) g += `<rect x="${x}" y="${y + 5}" width="7" height="28" rx="3" fill="#bccacf"/>`;
    return g;
  };
  const colors = tidy ? [C.teal] : ['#1f6fb5', '#f2c62f', '#8a949a', '#d23a34', '#2e9b57', '#1f6fb5', '#8a949a'];
  let gear = '', wires = '';
  const block = (y, name, hot) => {
    gear += panel(y, name) + mgr(y + 62) + sw(y + 116);
    const a = y + 28, b = y + 137;
    for (let i = 0; i < PORTS; i++) {
      const xa = port(i);
      if (tidy) {
        const c = i === hot ? C.orange : '#f7f9f9';
        wires += `<path d="M${n(xa)} ${a}v98" stroke="${C.navy}" stroke-width="8"/><path d="M${n(xa)} ${a}v98" stroke="${c}" stroke-width="6"/>`;
        wires += `<rect x="${n(xa - 5.5)}" y="${a - 5}" width="11" height="13" rx="1.5" fill="${c}" stroke="${C.navy}"/><rect x="${n(xa - 5.5)}" y="${b - 9}" width="11" height="13" rx="1.5" fill="${c}" stroke="${C.navy}"/><rect x="${n(xa - 4.5)}" y="${a + 16}" width="9" height="12" fill="#fff"/>`;
      } else if (r() > 0.12) {
        const xb = port(Math.floor(r() * PORTS));
        const sag = b + 60 + r() * 190, c = colors[Math.floor(r() * colors.length)];
        const k = (r() - 0.5) * 300;
        const d = `M${n(xa)} ${a}C${n(xa + k)} ${n(sag)} ${n(xb - k)} ${n(sag)} ${n(xb)} ${b}`;
        wires += `<path d="${d}" stroke="${C.navy}" stroke-width="7.5"/><path d="${d}" stroke="${c}" stroke-width="5"/>`;
      }
    }
  };
  // fiber shelf
  gear += `<rect x="${X0}" y="26" width="544" height="66" rx="2" fill="${C.pale}" stroke="${C.line}" stroke-width="2"/>`;
  for (let i = 0; i < 12; i++) {
    const x = X0 + 40 + i * 38;
    gear += `<rect x="${x}" y="44" width="26" height="30" rx="2" fill="#dfe6e8" stroke="${C.line}" stroke-width="1.2"/><path d="M${x + 13} 44v30" stroke="${C.line}"/>`;
  }
  block(116, 'A', 6);
  block(316, 'B', 17);
  if (h > 540) block(516, 'C', 3);
  if (h > 740) block(716, 'D', 11);
  if (h > 940) block(916, 'E', 20);
  if (tidy) {
    // side bundles with hook-and-loop straps
    for (let k = 0; k < 5; k++) wires += `<path d="M${694 + k * 9} -10V${h + 10}" stroke="${C.navy}" stroke-width="8.5"/><path d="M${694 + k * 9} -10V${h + 10}" stroke="${k === 2 ? C.orange : '#f7f9f9'}" stroke-width="6"/>`;
    for (let y = 70; y < h; y += 150) wires += `<rect x="686" y="${y}" width="54" height="13" rx="2" fill="${C.navy}"/>`;
  }
  return svg(`0 0 800 ${h}`, label || (tidy ? 'Illustration of a labeled network rack with patch cords dressed straight into cable managers' : 'Illustration of an unlabeled rack with tangled patch cords'), s + gear + `<g fill="none" stroke-linecap="round">${wires}</g>`);
}

export function cabling() {
  let s = `<rect width="800" height="520" fill="${C.film}"/>`;
  let w = '';
  const N = 14;
  for (let i = 0; i < N; i++) {
    const y = 40 + i * 13, x = 760 - i * 46, hot = i === 5, c = hot ? C.orange : '#fafbfb';
    const d = `M-10 ${y}H${x - 70}Q${x} ${y} ${x} ${y + 70}V392`;
    w += `<path d="${d}" stroke="${C.navy}" stroke-width="10.5"/><path d="${d}" stroke="${c}" stroke-width="7.6"/>`;
    w += `<rect x="${x - 9}" y="300" width="18" height="42" fill="#fff" stroke="${C.navy}"/><text transform="translate(${x + 4} 337) rotate(-90)" font-size="13" font-weight="600" fill="${C.navy}">A-${String(N - i).padStart(2, '0')}</text>`;
  }
  s += `<g fill="none">${w}</g>`;
  for (const x of [60]) s += `<rect x="${x}" y="24" width="20" height="202" rx="3" fill="${C.navy}"/><rect x="${x + 4}" y="30" width="4" height="190" fill="#3d5b6b"/>`;
  s += `<rect x="-10" y="392" width="830" height="104" fill="${C.film2}" stroke="${C.navy}" stroke-width="1.5"/><path d="M-10 426H820" stroke="${C.navy}" stroke-width="1"/>`;
  for (let i = 0; i < 17; i++) {
    const x = 760 - i * 46;
    s += `<rect x="${x - 15}" y="434" width="30" height="34" rx="2" fill="${C.white}" stroke="${C.navy}" stroke-width="1.4"/><path d="M${x - 6} 468v-7h12v7" fill="none" stroke="${C.navy}" stroke-width="1.2"/>`;
    if (N - i > 0) s += `<text x="${x}" y="419" font-size="13" font-weight="600" text-anchor="middle" fill="${C.navy}">${String(N - i).padStart(2, '0')}</text>`;
  }
  return svg('0 0 800 520', 'Illustration of labeled network cables combed into a patch panel', s);
}

export function fiber() {
  let s = `<rect width="800" height="520" fill="${C.film}"/><rect x="60" y="36" width="680" height="448" rx="36" fill="${C.pale}" stroke="${C.line}" stroke-width="3"/>`;
  s += `<rect x="82" y="58" width="636" height="404" rx="24" fill="none" stroke="${C.steel}" stroke-width="2"/>`;
  let w = '';
  FIBER.forEach((c, i) => {
    const o = i * 7, L = 150 + o, R = 650 - o, T = 92 + o, B = 428 - o, y = 218 + i * 7.6, q = 100 - i * 6;
    const d = `M-10 ${n(150 + i * 5)}H${L - 40 + 10}C${L + 10} ${n(150 + i * 5)} ${L} ${T} ${L + q} ${T}H${R - q}Q${R} ${T} ${R} ${T + q}V${B - q}Q${R} ${B} ${R - q} ${B}H${L + q}Q${L} ${B} ${L} ${B - q}Q${L} ${y} ${L + 90} ${y}H480`;
    w += `<path d="${d}" stroke="${C.navy}" stroke-width="4.6"/><path d="${d}" stroke="${c}" stroke-width="3"/>`;
  });
  s += `<g fill="none">${w}</g>`;
  s += `<rect x="330" y="206" width="150" height="104" rx="4" fill="${C.teal}"/>`;
  FIBER.forEach((c, i) => { s += `<rect x="340" y="${n(215.4 + i * 7.6)}" width="130" height="5" rx="2.5" fill="#d7e6ea"/><rect x="396" y="${n(216.6 + i * 7.6)}" width="18" height="2.6" fill="${c}"/>`; });
  s += `<rect x="52" y="138" width="34" height="84" rx="4" fill="${C.navy}"/>`;
  return svg('0 0 800 520', 'Illustration of a fiber splice tray with twelve color-coded fibers looped into a splice holder', s);
}

const car = (x, y, c) => `<g transform="translate(${x} ${y})"><rect width="56" height="108" rx="15" fill="${c}" stroke="${C.line}" stroke-width="2.5"/><path d="M9 32q19-9 38 0l-3 16H12z" fill="#e9f1f3" stroke="${C.line}" stroke-width="2"/><path d="M11 88q17 7 34 0l-2-13H13z" fill="#e9f1f3" stroke="${C.line}" stroke-width="2"/></g>`;

export function cameras() {
  let s = `<rect width="800" height="520" fill="${C.film}"/>`;
  s += `<path d="M0 0H800V150H0z" fill="${C.pale}"/><path d="M0 150H330M410 150H800" stroke="${C.line}" stroke-width="14"/><path d="M330 150a80 80 0 0 0 80-80" fill="none" stroke="${C.line}" stroke-width="2"/><path d="M410 150V70" stroke="${C.line}" stroke-width="4"/>`;
  s += `<path d="M660 158L70 420A650 650 0 0 0 530 640L800 640V300z" fill="${C.orange}" opacity=".2"/><path d="M660 158L70 420M660 158L800 300" stroke="${C.orange}" stroke-width="3" stroke-dasharray="12 8"/>`;
  for (let i = 0; i < 9; i++) s += `<path d="M${40 + i * 90} 330V500" stroke="#fff" stroke-width="5"/>`;
  s += car(148, 364, '#2f8ba0') + car(328, 370, '#f6f8f7') + car(418, 360, '#8fa7af') + car(688, 372, '#0b6478');
  s += `<circle cx="372" cy="215" r="13" fill="${C.navy}"/><ellipse cx="372" cy="215" rx="26" ry="11" fill="none" stroke="${C.navy}" stroke-width="5"/>`;
  s += `<path d="M660 140V44H800" fill="none" stroke="${C.orange}" stroke-width="5"/>`;
  s += `<circle cx="660" cy="158" r="24" fill="${C.navy}"/><circle cx="660" cy="158" r="11" fill="${C.pale}"/><circle cx="660" cy="158" r="5" fill="${C.navy}"/>`;
  return svg('0 0 800 520', 'Illustrated plan of a camera on a building wall covering the entrance and parking spaces', s);
}

export function access() {
  let s = `<rect width="800" height="520" fill="${C.film}"/><rect y="452" width="800" height="68" fill="${C.film2}"/><path d="M0 452H800" stroke="${C.line}" stroke-width="4"/>`;
  s += `<path d="M0 74H800" stroke="${C.line}" stroke-width="2" stroke-dasharray="14 9"/>`;
  s += `<rect x="242" y="112" width="236" height="340" fill="${C.navy}"/><rect x="258" y="128" width="204" height="324" fill="${C.pale}"/><rect x="286" y="156" width="148" height="196" fill="#b9d5dc"/><path d="M300 330L410 170M330 340L425 205" stroke="#fff" stroke-width="6"/><rect x="434" y="290" width="12" height="62" rx="5" fill="${C.navy}"/>`;
  s += `<rect x="300" y="116" width="44" height="12" fill="${C.orange}"/>`;
  s += `<rect x="330" y="86" width="60" height="20" rx="4" fill="#fff" stroke="${C.line}" stroke-width="2.5"/>`;
  s += `<rect x="530" y="272" width="42" height="74" rx="6" fill="${C.navy}"/><circle cx="551" cy="288" r="4" fill="#4cc07d"/><path d="M541 316q10-9 20 0M537 306q14-13 28 0" fill="none" stroke="${C.pale}" stroke-width="3"/>`;
  s += `<rect x="622" y="226" width="84" height="132" rx="8" fill="#fff" stroke="${C.line}" stroke-width="3"/><circle cx="664" cy="258" r="15" fill="${C.navy}"/><circle cx="664" cy="258" r="6" fill="#7fb4c1"/><path d="M642 288h44M642 297h44M642 306h44" stroke="${C.line}" stroke-width="3"/><circle cx="664" cy="334" r="11" fill="${C.orange}"/>`;
  s += `<rect x="40" y="150" width="140" height="176" rx="4" fill="#fff" stroke="${C.line}" stroke-width="3"/><rect x="60" y="172" width="100" height="84" fill="${C.teal}"/>`;
  for (let i = 0; i < 6; i++) s += `<rect x="${66 + i * 15}" y="178" width="10" height="14" fill="${C.pale}"/><rect x="${66 + i * 15}" y="236" width="10" height="14" fill="${C.pale}"/>`;
  s += `<rect x="60" y="272" width="100" height="36" rx="3" fill="${C.navy}"/>`;
  s += `<g fill="none" stroke="${C.orange}" stroke-width="4"><path d="M110 150V44H664V226"/><path d="M122 150V54H551V272"/><path d="M134 150V64H360V86"/><path d="M98 150V34H322V84"/></g>`;
  return svg('0 0 800 520', 'Illustration of a controlled door with a card reader, intercom station, door contact and controller, joined by cable above the ceiling', s);
}

export function wifi() {
  let s = `<rect width="800" height="520" fill="${C.film}"/>`;
  s += `<rect x="60" y="56" width="500" height="410" fill="${C.pale}"/><rect x="566" y="150" width="190" height="316" fill="#e6ece6"/>`;
  const rings = (x, y, k) => [1, 2, 3].map((i) => `<circle cx="${x}" cy="${y}" r="${i * k}" fill="${C.teal}" opacity=".05"/><circle cx="${x}" cy="${y}" r="${i * k}" fill="none" stroke="${C.teal}" stroke-width="1.2" opacity=".5"/>`).join('');
  s += rings(200, 170, 55) + rings(420, 340, 60) + rings(640, 300, 52);
  s += `<g stroke="${C.line}" stroke-width="5" fill="none"><path d="M60 56H560V466H60z"/><path d="M310 56V150M310 220V266H60M310 266H380M450 266H560"/></g><path d="M560 303V387" stroke="${C.pale}" stroke-width="7"/>`;
  s += `<rect x="86" y="386" width="70" height="56" rx="3" fill="${C.navy}"/><path d="M98 402h46M98 414h46M98 426h46" stroke="#7fb4c1" stroke-width="4"/>`;
  s += `<g fill="none" stroke="${C.orange}" stroke-width="3"><path d="M121 386V170H176"/><path d="M156 414H420V364"/><path d="M156 426H640V324"/></g>`;
  for (const [x, y] of [[200, 170], [420, 340], [640, 300]]) s += `<circle cx="${x}" cy="${y}" r="19" fill="#fff" stroke="${C.line}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="6" fill="none" stroke="${C.line}" stroke-width="2"/>`;
  s += `<g fill="${C.navy}" font-size="18" font-weight="500"><text x="700" y="440" text-anchor="middle">Patio</text></g>`;
  return svg('0 0 800 520', 'Illustrated floor plan with three wired Wi-Fi access points, including one covering the patio', s);
}

/* Signature: interactive floor plan */
export function floorplan() {
  const W = C.white;
  let s = `<defs><pattern id="gr" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="#fff" stroke-opacity=".07"/></pattern></defs><rect width="1000" height="640" fill="url(#gr)"/>`;
  // parking
  s += `<g stroke="${W}" stroke-opacity=".35" stroke-width="2">`;
  for (let i = 0; i < 6; i++) s += `<path d="M${790} ${90 + i * 62}H960"/>`;
  s += `</g>`;
  // walls
  s += `<g fill="#183a4e"><rect x="90" y="70" width="640" height="470"/></g>`;
  s += `<g stroke="${W}" stroke-width="4" fill="none" stroke-linecap="square"><path d="M450 540H90V70H730V540H550"/><path d="M90 250H140M200 250H300V70"/><path d="M300 250V300M300 370V540"/><path d="M560 70V170M560 230V290H730"/></g>`;
  // furniture
  s += `<g fill="none" stroke="${W}" stroke-opacity=".32" stroke-width="2"><rect x="350" y="120" width="70" height="40"/><rect x="430" y="120" width="70" height="40"/><rect x="350" y="170" width="70" height="40"/><rect x="430" y="170" width="70" height="40"/><rect x="130" y="370" width="120" height="70" rx="35"/><rect x="600" y="110" width="90" height="60"/><path d="M390 440h120v24H390z"/></g>`;
  s += `<path d="M450 540a100 100 0 0 1 100-100" fill="none" stroke="${W}" stroke-opacity=".5" stroke-width="2"/><path d="M550 540V440" stroke="${W}" stroke-width="4"/>`;
  s += `<g fill="${W}" fill-opacity=".72" font-size="18" font-weight="400"><text x="112" y="104">Telecom room</text><text x="322" y="104">Open office</text><text x="582" y="215">Office</text><text x="112" y="350">Meeting room</text><text x="322" y="410">Reception</text><text x="790" y="76">Parking</text><text x="30" y="600">Street</text></g>`;
  const routes = {
    camera: 'M195 160H270V48H752V180',
    door: 'M195 178H330V510H424',
    wifi: 'M195 169H300V285H470V262',
    rack: 'M150 128V212H240V128z',
    fiber: 'M172 212V585H20'
  };
  s += `<g fill="none" stroke="${W}" stroke-opacity=".28" stroke-width="3">` + Object.values(routes).map((d) => `<path d="${d}"/>`).join('') + `</g>`;
  s += `<path class="fp-cone" data-for="camera" d="M752 196L985 80V420z" fill="${C.orange}"/>`;
  s += `<g class="fp-rings" data-for="wifi" fill="${C.orange}"><circle cx="470" cy="238" r="70"/><circle cx="470" cy="238" r="125"/></g>`;
  s += Object.entries(routes).map(([k, d]) => `<path class="fp-route" data-for="${k}" pathLength="1" d="${d}"/>`).join('');
  const dev = (k, x, y, g) => `<g class="fp-dev" data-dev="${k}" transform="translate(${x} ${y})"><circle r="46" fill="transparent"/><circle class="fp-disc" r="27"/>${g}</g>`;
  const st = `fill="none" stroke="${C.navy}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`;
  s += dev('camera', 752, 196, `<g ${st}><path d="M-13-8H5l9 7v5H-13z"/><path d="M-6 4v9h-7"/></g>`);
  s += dev('door', 424, 510, `<g ${st}><rect x="-9" y="-14" width="18" height="28" rx="3"/><path d="M-3-6h6M-4 6h8"/></g>`);
  s += dev('wifi', 470, 238, `<g ${st}><path d="M-14-4q14-13 28 0M-8 3q8-7 16 0"/><circle cy="10" r="1.5"/></g>`);
  s += dev('rack', 195, 170, `<g ${st}><rect x="-12" y="-14" width="24" height="28"/><path d="M-12-5h24M-12 4h24M-6-9.500h1M-6 0h1M-6 9h1"/></g>`);
  s += dev('fiber', 172, 585, `<g ${st}><path d="M-15 6C-6 6-6-6 3-6h12M-15 0h8M-15-6h6M3 6h12"/></g>`);
  return `<svg class="fp" viewBox="0 0 1000 640" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}

/* Wi-Fi page toggle */
export function coverage() {
  const g = (id, pts) => `<g class="cov cov-${id}">` + pts.map(([x, y, k]) => `<circle cx="${x}" cy="${y}" r="${k}" fill="url(#cv)"/>`).join('') + pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="#fff" stroke="${C.navy}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="6" fill="${C.orange}"/>`).join('') + `</g>`;
  const s = `<defs><radialGradient id="cv"><stop offset="0" stop-color="${C.teal}" stop-opacity=".75"/><stop offset=".6" stop-color="${C.teal}" stop-opacity=".38"/><stop offset="1" stop-color="${C.teal}" stop-opacity="0"/></radialGradient></defs>
  <rect width="900" height="520" fill="${C.film}"/><rect x="50" y="60" width="580" height="400" fill="${C.pale}"/><rect x="636" y="130" width="214" height="330" fill="#e3ebe3"/>`
    + g('before', [[120, 390, 235]]) + g('after', [[190, 170, 195], [450, 350, 205], [690, 260, 185]])
    + `<g fill="none" stroke="${C.line}" stroke-width="5"><path d="M50 60H630V270M630 370V460H50V60"/><path d="M330 60V160M330 230V290H50M330 290H400M480 290H630"/></g>
  <g fill="${C.navy}" font-size="18" font-weight="500"><text x="78" y="100">Bedroom</text><text x="358" y="100">Living room</text><text x="180" y="430">Office</text><text x="500" y="430">Kitchen</text><text x="770" y="430">Patio</text></g>`;
  return `<svg class="art" viewBox="0 0 900 520" role="img" aria-label="Illustrated floor plan comparing one access point in a corner with three placed access points" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}

/* Fiber page: annotated sample trace */
export function otdr() {
  const s = `<g stroke="${C.steel}" stroke-width="1">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<path d="M${70 + i * 90} 40V330"/>`).join('')}${[0, 1, 2, 3, 4].map((i) => `<path d="M70 ${42 + i * 72}H790"/>`).join('')}</g>
  <path d="M70 70V62L84 58 92 96 300 128 305 138 520 170 526 118 540 178 720 206 728 96 744 318 790 322" fill="none" stroke="${C.orange}" stroke-width="4" stroke-linejoin="round"/>
  <g fill="${C.navy}" font-size="18" font-weight="600"><text x="100" y="72">Launch</text><text x="280" y="112">Splice</text><text x="485" y="104">Connector</text><text x="670" y="82">Far end</text></g>
  <g fill="${C.navy}" font-size="16"><text x="70" y="358">0</text><text x="430" y="358" text-anchor="middle">Distance along the fiber</text><text transform="translate(50 240) rotate(-90)">Signal level</text></g>`;
  return `<svg class="art art-plain" viewBox="0 0 830 376" role="img" aria-label="Illustrative OTDR trace. The signal level falls gradually with distance, steps down at a splice, spikes at a connector and ends at the far connector." xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}

export const art = {
  hero: () => rack({ h: 1080, label: 'Illustration of a finished network rack: labeled patch panels, straight patch cords and strapped cable bundles' }),
  'security-cameras': cameras, 'access-control-video-intercom': access, 'wifi-access-points-rf-surveys': wifi,
  'structured-cabling-certification': cabling, 'fiber-optic-installation-splicing-testing': fiber,
  'network-racks-mdf-idf': () => rack({ h: 520 })
};

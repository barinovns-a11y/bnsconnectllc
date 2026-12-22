// Wi-Fi drawings. The shading is calculated, not sketched: a log-distance path-loss model
// at 5 GHz with a loss for every wall between the access point and the spot.
const INK = '#18364a', ORANGE = '#f0701f', SOFT = '#4f6673';
export const TARGET = -67; // dBm, a common design minimum for voice and video over Wi-Fi
const EIRP = 17, LOSS_1M = 46.8, EXPONENT = 3;
const BANDS = [[TARGET, '#d9eaec'], [-61, '#b5d6db'], [-55, '#8cc0c8']];

const cross = (ax, ay, bx, by, [cx, cy, dx, dy]) => {
  const s = (px, py, qx, qy, rx, ry) => (qx - px) * (ry - py) - (qy - py) * (rx - px);
  return s(ax, ay, bx, by, cx, cy) * s(ax, ay, bx, by, dx, dy) < 0 && s(cx, cy, dx, dy, ax, ay) * s(cx, cy, dx, dy, bx, by) < 0;
};
export function level(x, y, { aps, walls, scale }) {
  let best = -200;
  for (const [ax, ay] of aps) {
    const d = Math.max(1, Math.hypot(x - ax, y - ay) * scale);
    let v = EIRP - LOSS_1M - 10 * EXPONENT * Math.log10(d);
    for (const w of walls) if (cross(ax, ay, x, y, w)) v -= w[4];
    if (v > best) best = v;
  }
  return best;
}
// Shaded areas as rows of horizontal strokes, one path per signal band
function heat(plan, step = 3) {
  const rows = BANDS.map(() => ''); let min = 0, weak = 0, all = 0;
  for (const [x0, y0, x1, y1] of plan.areas) for (let y = y0; y + step / 2 < y1; y += step) {
    const open = BANDS.map(() => null);
    for (let x = x0; x <= x1; x += 2) {
      const v = x < x1 ? level(x + 1, y + step / 2, plan) : -999;
      if (x < x1) { all++; if (v < min) min = v; if (v < TARGET) weak++; }
      BANDS.forEach(([lv], i) => { if (v >= lv && open[i] === null) open[i] = x; else if (v < lv && open[i] !== null) { rows[i] += `M${open[i]} ${y + step / 2}h${x - open[i]}`; open[i] = null; } });
    }
  }
  return { svg: BANDS.map(([, c], i) => `<path d="${rows[i]}" stroke="${c}" stroke-width="${step + 0.4}" fill="none"/>`).join(''), min: Math.round(min * 10) / 10, covered: 1 - weak / all };
}
const wallPath = (walls) => [[10, 6], [4, 3.5]].map(([loss, w]) => `<path d="${walls.filter((s) => s[4] === loss).map(([a, b, c, d]) => `M${a} ${b}L${c} ${d}`).join('')}" stroke="${INK}" stroke-width="${w}" stroke-linecap="square" fill="none"/>`).join('');
const apMark = ([x, y, name, ch], dy = 40) => `<circle cx="${x}" cy="${y}" r="17" fill="#fff" stroke="${INK}" stroke-width="1.8"/><path d="M${x - 8} ${y - 2}q8-7.500 16 0M${x - 4.5} ${y + 2.5}q4.500-4 9 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><circle cx="${x}" cy="${y + 7}" r="1.800" fill="${INK}"/>${name ? `<text x="${x}" y="${y + dy}" text-anchor="middle" font-size="17" font-weight="600" fill="${INK}">${name}</text><text class="wf-ch" x="${x}" y="${y + dy + 18}" text-anchor="middle" font-size="15" fill="${INK}">Ch ${ch}</text>` : ''}`;
const legend = (x, y) => BANDS.slice().reverse().map(([, c], i) => `<rect x="${x + i * 150}" y="${y - 13}" width="22" height="15" fill="${c}"/><text x="${x + 30 + i * 150}" y="${y}" font-size="16" fill="${SOFT}">${['Strong', 'Good', 'Meets target'][i]}</text>`).join('');

/* Office with a patio: four ceiling access points and one outdoors, each on its own cable */
export const office = {
  scale: 0.06, // meters per drawing unit: the building is about 30 by 24 meters
  areas: [[64, 52, 564, 452], [564, 132, 738, 452]],
  walls: [
    [64, 52, 564, 52, 10], [64, 52, 64, 452, 10], [64, 452, 564, 452, 10], [564, 52, 564, 330, 10], [564, 392, 564, 452, 10],
    [64, 212, 130, 212, 4], [172, 212, 330, 212, 4], [372, 212, 564, 212, 4], [254, 52, 254, 212, 4],
    [64, 340, 96, 340, 4], [134, 340, 158, 340, 4], [158, 340, 158, 452, 4]
  ],
  aps: [[159, 128, 'AP-1', 36], [409, 128, 'AP-2', 149], [218, 326, 'AP-3', 157], [440, 326, 'AP-4', 44], [590, 280, 'AP-5', 165]]
};
let cache;
export function wifi() {
  if (cache) return cache;
  const h = heat(office), a = office.aps;
  const s = `<rect width="800" height="520" fill="#f0f3f3"/><defs><clipPath id="wf-area"><path d="M64 52H564V132H738V452H64z"/></clipPath><filter id="wf-soft" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="5"/></filter></defs><path d="M64 52H564V132H738V452H64z" fill="#d9eaec"/><g clip-path="url(#wf-area)"><g filter="url(#wf-soft)">${h.svg}</g></g><path d="M564 132H738V452H564" fill="none" stroke="${INK}" stroke-width="1.4" stroke-dasharray="7 6"/>${wallPath(office.walls)}
<path d="M99 384V244H159V145M105 384V250H409V145M111 384V256H218V309M117 384V262H440V309M123 384V268H590V263" fill="none" stroke="${ORANGE}" stroke-width="2.6" stroke-linejoin="round"/>
<rect x="86" y="384" width="50" height="50" fill="#fff" stroke="${INK}" stroke-width="1.800"/><path d="M93 396h36M93 407h36M93 418h36" stroke="${INK}" stroke-width="3.500"/>
${a.map((p, i) => apMark(p, i < 2 ? -44 : 38)).join('')}
<g font-size="17" fill="${INK}" font-weight="500"><text x="78" y="198">Office</text><text x="270" y="198">Conference</text><text x="176" y="436">Open office</text><text x="724" y="436" text-anchor="end">Patio</text></g>${legend(64, 494)}`;
  cache = `<svg class="art art-wifi" viewBox="0 0 800 520" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Office floor plan with calculated Wi-Fi coverage. Four ceiling access points and one outdoor access point cover every room and the patio. Each has its own cable to the network rack and its own channel." data-min="${h.min}" data-covered="${h.covered}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  return cache;
}

/* Wi-Fi page: the same home with one access point, then three */
const houseWalls = [
  [50, 60, 630, 60, 10], [630, 60, 630, 270, 10], [630, 370, 630, 460, 10], [50, 460, 630, 460, 10], [50, 60, 50, 460, 10],
  [330, 60, 330, 160, 4], [330, 230, 330, 290, 4], [50, 290, 180, 290, 4], [240, 290, 400, 290, 4], [480, 290, 630, 290, 4], [330, 330, 330, 460, 4]
];
const house = { scale: 0.05, areas: [[50, 60, 630, 460], [630, 130, 850, 460]], walls: houseWalls };
export const before = { ...house, aps: [[100, 410]] }, after = { ...house, aps: [[178, 256], [494, 248], [656, 320]] };
let cache2;
export function coverage() {
  if (cache2) return cache2;
  const b = heat(before, 4), a = heat(after, 4);
  const g = (id, h, plan) => `<g class="cov cov-${id}" data-min="${h.min}" data-covered="${h.covered}">${h.svg}</g>`;
  const marks = (id, plan) => `<g class="cov cov-${id}">${plan.aps.map((p) => apMark(p)).join('')}</g>`;
  cache2 = `<svg class="art art-wifi" viewBox="0 0 900 520" role="img" aria-label="Home floor plan comparing calculated Wi-Fi coverage from one access point in a corner with coverage from three placed access points" xmlns="http://www.w3.org/2000/svg"><rect width="900" height="520" fill="#f0f3f3"/><defs><clipPath id="wh-area"><path d="M50 60H630V130H850V460H50z"/></clipPath><filter id="wh-soft" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="4"/></filter></defs><path d="M50 60H630V460H50zM630 130H850V460H630z" fill="#fff"/><g clip-path="url(#wh-area)"><g filter="url(#wh-soft)">${g('before', b)}${g('after', a)}</g></g><path d="M630 130H850V460H630" fill="none" stroke="${INK}" stroke-width="1.4" stroke-dasharray="7 6"/>${wallPath(houseWalls)}${marks('before', before)}${marks('after', after)}<g fill="${INK}" font-size="18" font-weight="500"><text x="68" y="92">Bedroom</text><text x="348" y="92">Living room</text><text x="200" y="442">Office</text><text x="500" y="442">Kitchen</text><text x="832" y="442" text-anchor="end">Patio</text></g>${legend(50, 500)}<rect x="500" y="487" width="22" height="15" fill="#fff" stroke="#b9c6cb"/><text x="530" y="500" font-size="16" fill="${SOFT}">Below target</text></svg>`;
  return cache2;
}

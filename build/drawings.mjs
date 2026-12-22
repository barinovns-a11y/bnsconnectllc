// Two sample sheets in the BNS drawing format. The building, devices and quantities are invented.
const N = '#17233b', B = '#46566b', G = '#8a96a5', L = '#ccd4dc', O = '#e2570f', T = '#0c7083', V = '#3c4bb5', E = '#2a8a3e', P = '#7446e0';
const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 15}" font-weight="${o.w || 400}" fill="${o.f || N}"${o.a ? ` text-anchor="${o.a}"` : ''}${o.ls ? ` letter-spacing="${o.ls}"` : ''}>${s}</text>`;
const line = (d, c = N, w = 1.5, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${x}/>`;
const box = (x, y, w, h, f = 'none', c = L, sw = 1, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${c}" stroke-width="${sw}"/>`;
const head = (x, y, w, s) => `<rect x="${x}" y="${y - 13}" width="4" height="15" fill="${O}"/>` + t(x + 12, y, s, { s: 15, w: 600 }) + line(`M${x} ${y + 9}H${x + w}`, L, 1);

function frame(no, title, sub, body, side) {
  const x = 1286, X = x + 16;
  return `<rect width="1632" height="1056" fill="#fff"/>${box(32, 32, 1568, 992, 'none', N, 1.8)}${line(`M${x} 32V1024`, N, 1.4)}${body}${side(X)}
<rect x="${x}" y="664" width="314" height="86" fill="${N}"/><rect x="${X}" y="682" width="5" height="50" fill="${O}"/>${t(X + 18, 702, 'BNS Connect LLC', { s: 21, w: 600, f: '#fff' })}${t(X + 18, 726, 'Florida license ES12002664', { s: 15, f: '#cfd8e3' })}
${t(X, 776, 'Project', { s: 13, f: G })}${t(X, 797, 'Sample office suite', { s: 18, w: 600 })}${t(X, 816, 'Invented layout, no client site', { s: 14, f: B })}${line(`M${x} 830H1600`, L, 1)}
${t(X, 852, 'System', { s: 13, f: G })}${t(X, 873, 'Network, Wi-Fi, video and access', { s: 18, w: 600 })}${line(`M${x} 890H1600`, L, 1)}
${t(X, 912, 'Sheet title', { s: 13, f: G })}${t(X, 933, title, { s: 18, w: 600 })}${t(X, 952, sub, { s: 14, f: B })}${line(`M${x} 966H1600`, L, 1)}
${t(X, 1008, no, { s: 38, w: 600 })}${t(1584, 992, 'Sample', { s: 17, w: 600, f: O, a: 'end' })}${t(1584, 1011, 'Not for construction', { s: 14, f: B, a: 'end' })}`;
}
const wrap = (id, label, s) => `<svg class="dwg" viewBox="0 0 1632 1056" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;

const cam = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="#fff" stroke="${T}" stroke-width="2.4"/><circle cx="${x}" cy="${y}" r="3.500" fill="${T}"/>`;
const ext = (x, y) => `<rect x="${x - 10}" y="${y - 6}" width="20" height="12" rx="2.500" fill="${O}"/><circle cx="${x + 5}" cy="${y}" r="2.500" fill="#fff"/>`;
const ap = (x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="#fff" stroke="${V}" stroke-width="2.200"/>${t(x, y + 4.500, 'AP', { s: 12, w: 600, f: V, a: 'middle' })}`;
const data = (x, y) => `<path d="M${x} ${y - 10}l10 17h-20z" fill="${E}"/>`;
const rdr = (x, y) => `<rect x="${x - 7}" y="${y - 11}" width="14" height="22" rx="3" fill="#fff" stroke="${P}" stroke-width="2.200"/><path d="M${x - 3} ${y + 4}h6" stroke="${P}" stroke-width="2.200"/>`;
const tag = (x, y, s, f, a = 'start') => t(x, y, s, { s: 15, w: 600, f, a });

export function samplePlan() {
  const room = (x, y, s) => t(x, y, s, { s: 17, w: 600, a: 'middle' });
  let b = `<rect x="110" y="96" width="1100" height="540" fill="#f6f8fa"/><rect x="110" y="96" width="250" height="210" fill="#edf1f5"/>`;
  b += line('M560 636H110V96H1210V636H660', N, 5, 'stroke-linecap="square"');
  b += line('M110 306H190M250 306H360V96M860 96V180M860 240V330H940M1000 330H1210M110 460H220M280 460H400V636M860 330V460M860 520V636', N, 3);
  b += line('M560 636a100 100 0 0 1 100-100V636M190 306a60 60 0 0 0 60 60V306M940 330a60 60 0 0 1 60-60V330M860 180a60 60 0 0 1 60 60H860M220 460a60 60 0 0 1 60-60V460M860 460a60 60 0 0 1 60 60H860', G, 1);
  // furniture
  for (const x of [450, 560, 670]) for (const y of [190, 250]) b += box(x, y, 92, 44, '#fff', L);
  b += `<rect x="930" y="170" width="176" height="74" rx="37" fill="#fff" stroke="${L}"/>` + box(960, 540, 150, 46, '#fff', L) + box(480, 470, 60, 100, '#fff', L);
  b += room(235, 200, 'Telecom room') + room(600, 160, 'Open office') + room(1035, 140, 'Conference') + room(1035, 420, 'Office') + room(255, 560, 'Break room') + room(600, 430, 'Reception');
  // rack
  b += box(130, 236, 34, 58, '#d5dce4', N, 1.6) + line('M130 248H164M130 260H164M130 272H164M130 284H164', N, 1) + tag(174, 262, 'TR-01', N) + t(174, 281, '12U rack, see T-501', { s: 14, f: B });
  b += ap(610, 340) + tag(610, 372, 'AP-01', V, 'middle') + ap(1035, 290) + tag(1058, 295, 'AP-02', V) + ap(300, 510) + tag(323, 515, 'AP-03', V);
  b += cam(384, 120) + tag(402, 125, 'CAM-02', T) + cam(836, 612) + tag(818, 617, 'CAM-03', T, 'end') + cam(336, 120) + tag(318, 125, 'CAM-04', T, 'end') + ext(500, 654) + tag(500, 684, 'CAM-01', O, 'middle');
  b += rdr(690, 656) + tag(706, 661, 'DR-01', P);
  b += data(840, 290) + tag(822, 295, 'D1, D2', E, 'end') + data(384, 240) + tag(402, 245, 'D3, D4', E) + data(1190, 200) + tag(1172, 206, 'D5, D6', E, 'end') + data(1190, 480) + tag(1172, 486, 'D7, D8', E, 'end') + data(500, 456) + tag(482, 461, 'D9, D10', E, 'end');
  b += t(600, 78, 'Parking side', { s: 15, f: G, a: 'middle' }) + t(610, 700, 'Main entry', { s: 15, f: G, a: 'middle' });
  b += t(64, 752, 'Technology floor plan', { s: 23, w: 600 }) + t(64, 774, 'Not to scale. Mounting points are confirmed on site before installation.', { s: 15, f: B });
  b += head(64, 812, 440, 'Device count');
  [['Exterior camera', 1], ['Interior camera', 3], ['Ceiling access point', 3], ['Two-port data outlet', 5], ['Door reader', 1], ['Cat6 home runs to TR-01', 17]].forEach(([a, n], i) => { b += t(64, 846 + i * 26, a, { s: 16 }) + t(504, 846 + i * 26, n, { s: 16, w: 600, a: 'end' }); });
  b += head(560, 812, 690, 'General notes');
  ['Each camera, access point and data port has its own Cat6 run to TR-01.', 'Cable is supported on J-hooks, clear of lights and sprinkler pipe.', 'Door reader uses its own access-control cable.', 'Runs are labeled at both ends. Labels match the patch panel port.', 'Test results and the port list are part of closeout, as scoped.'].forEach((s, i) => { b += t(560, 846 + i * 28, `${i + 1}.`, { s: 16, w: 600, f: O }) + t(586, 846 + i * 28, s, { s: 16, f: B }); });
  const side = (X) => head(X, 66, 282, 'Legend') + [[ext, 'Exterior camera'], [cam, 'Interior camera'], [ap, 'Access point'], [data, 'Data outlet, two ports'], [rdr, 'Door reader']].map(([f, s], i) => f(X + 16, 104 + i * 38) + t(X + 44, 109 + i * 38, s, { s: 16 })).join('') + box(X + 8, 280, 17, 28, '#d5dce4', N, 1.4) + t(X + 44, 299, 'Network rack', { s: 16 })
    + head(X, 354, 282, 'Reference') + t(X, 388, 'T-501  Rack and connections', { s: 16, f: B });
  return wrap('plan', 'Sample technology floor plan of an invented office suite: numbered cameras, access points, data outlets, a door reader and a network rack, with a legend, device count and notes', frame('T-101', 'Technology floor plan', 'Device locations and tags', b, side));
}

export function sampleRack() {
  let b = t(64, 78, 'Rack elevation, TR-01', { s: 23, w: 600 }) + t(64, 100, '12U wall-mounted rack, front view', { s: 15, f: B });
  const x = 104, w = 330, top = 130, u = 56;
  b += `<rect x="${x - 18}" y="${top - 8}" width="${w + 36}" height="${u * 12 + 16}" fill="#3a4758"/><rect x="${x - 2}" y="${top - 3}" width="${w + 4}" height="${u * 12 + 6}" fill="#fff"/>`;
  for (let i = 0; i < 12; i++) b += t(x - 28, top + i * u + 33, 12 - i, { s: 13, f: G, a: 'end' });
  const unit = (from, h, s, f, ports) => { const y = top + (12 - from) * u; b += box(x + 1, y + 2, w - 2, h * u - 4, f, '#9aa7b5') + t(x + 14, y + (ports ? 22 : (h * u) / 2 + 5), s, { s: 15, w: 500 }); if (ports) for (let i = 0; i < 24; i++) b += `<rect x="${x + 15 + i * 12.500}" y="${y + 33}" width="8.500" height="8" fill="${i < ports ? N : '#fff'}" stroke="${N}" stroke-width=".8"/>`; };
  unit(12, 1, 'PP-A  Patch panel, 24 ports', '#e8ebef', 17); unit(11, 1, 'Cable manager', '#f6f7f9'); unit(10, 1, 'PoE switch, 24 ports', '#d7e6f3', 17); unit(9, 1, 'Cable manager', '#f6f7f9');
  unit(8, 1, 'Gateway and firewall', '#d7e6f3'); unit(7, 1, 'Shelf: internet provider equipment', '#f6f7f9'); unit(6, 2, 'Network video recorder', '#d7e6f3'); unit(2, 2, 'Battery backup (UPS)', '#fae4d6');
  b += t(x + 14, top + 9 * u + 5, 'Spare, 2U', { s: 15, f: G });
  ['Filled ports are in use: 17 used, 7 spare.', 'Heavy equipment sits low in the rack.', 'Door controller is mounted beside the rack.'].forEach((s, i) => { b += t(64, 858 + i * 25, s, { s: 15, f: B }); });
  b += t(530, 78, 'Connection diagram', { s: 23, w: 600 }) + t(530, 100, 'Data and power are shown separately.', { s: 15, f: B });
  const card = (X, Y, W, H, ti, ls, f, c) => box(X, Y, W, H, f, c, 1.8, 5) + t(X + 14, Y + 28, ti, { s: 17, w: 600 }) + ls.map((s, i) => t(X + 14, Y + 51 + i * 20, s, { s: 15, f: B })).join('');
  b += line('M620 246V318', T, 2.4) + line('M710 370H790', P, 3.4) + line('M710 560H756V430H790', P, 3.4) + line('M950 400H986', T, 2.4)
    + line('M1066 330H1084V196H1100M1066 400H1100M1066 470H1084V604H1100', T, 2.4)
    + line('M620 742V690H744M744 690V220H710M744 400H710M744 600H710M744 480H790', O, 2, 'stroke-dasharray="8 6"');
  b += card(530, 160, 180, 86, 'Internet service', ['Provider handoff'], '#eef2f6', N) + card(530, 318, 180, 104, 'Gateway', ['Firewall', '10G to switch'], '#d7e6f3', N) + card(530, 520, 180, 104, 'Video recorder', ['4 cameras', '10G to switch'], '#d7e6f3', N) + card(530, 742, 180, 86, 'UPS', ['Rack equipment'], '#fae4d6', O);
  b += card(790, 270, 160, 260, 'PoE switch', ['24 PoE ports', '17 in use', '7 spare'], '#d7e6f3', N) + card(986, 270, 80, 260, 'PP-A', ['A-01', 'to A-17'], '#e8ebef', N);
  b += card(1100, 150, 160, 92, 'Cameras, 4', ['A-01 to A-04'], '#fbece2', O) + card(1100, 354, 160, 92, 'Access points, 3', ['A-05 to A-07'], '#e8eafa', V) + card(1100, 558, 160, 92, 'Data ports, 10', ['A-08 to A-17'], '#e3f2e6', E);
  b += head(790, 720, 460, 'Line types') + [[T, 2.4, '', 'Cat6 copper'], [P, 3.4, '', '10G uplink'], [O, 2, 'stroke-dasharray="8 6"', 'Power from UPS']].map(([c, W, d, s], i) => line(`M790 ${756 + i * 30}H850`, c, W, d) + t(868, 761 + i * 30, s, { s: 16 })).join('');
  const side = (X) => head(X, 66, 282, 'Port list, PP-A') + [['A-01 to A-04', 'CAM-01 to CAM-04'], ['A-05 to A-07', 'AP-01 to AP-03'], ['A-08 to A-17', 'D1 to D10'], ['A-18 to A-24', 'Spare']].map(([a, s], i) => t(X, 104 + i * 30, a, { s: 16, w: 600 }) + t(X + 122, 104 + i * 30, s, { s: 16, f: B })).join('')
    + head(X, 262, 282, 'Notes') + ['The label at the device matches', 'the panel port: A-05 at the rack', 'and at AP-01.'].map((s, i) => t(X, 296 + i * 24, s, { s: 16, f: B })).join('');
  return wrap('rack', 'Sample rack sheet for the same invented office: a 12U rack elevation, a connection diagram and a patch panel port list', frame('T-501', 'Rack and connections', 'Elevation, diagram, port list', b, side));
}

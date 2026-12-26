// The six phones, modelled in centimetres with three.js. Every back is the signal flag for that phone.
const T = window.THREE;
const LIGHT = 2.1; // key light
const PX = 92; // screen texture pixels per centimetre

/* ---------- geometry ---------- */
// Outline of a rounded rectangle, counter-clockwise. r is one radius or [top right, top left, bottom left, bottom right].
function outline(w, h, r, seg = 12) {
  const q = Array.isArray(r) ? r : [r, r, r, r], out = [];
  [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([sx, sy], c) => {
    const R = Math.max(q[c], .004);
    for (let i = 0; i <= seg; i++) { const a = (c + i / seg) * Math.PI / 2; out.push([sx * (w / 2 - R) + Math.cos(a) * R, sy * (h / 2 - R) + Math.sin(a) * R, Math.cos(a), Math.sin(a)]); }
  });
  return out;
}
const less = (r, d) => Array.isArray(r) ? r.map(v => Math.max(v - d, .004)) : Math.max(r - d, .004);
// Side wall with rounded edges and true normals
function wall(w, h, t, r, b, inward = false) {
  const prof = [], n = 7;
  for (let i = 0; i <= n; i++) { const a = Math.PI / 2 * (1 - i / n); prof.push([b * (1 - Math.cos(a)), t / 2 - b + b * Math.sin(a), Math.sin(a), Math.cos(a)]); }
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 * i / n; prof.push([b * (1 - Math.cos(a)), -t / 2 + b + b * Math.sin(a), Math.sin(a), Math.cos(a)]); }
  const pos = [], nor = [], idx = [], M = prof.length; let N;
  prof.forEach(([d, z, nz, nr]) => { const o = outline(w - 2 * d, h - 2 * d, less(r, d)); N = o.length; o.forEach(([x, y, nx, ny]) => { pos.push(x, y, z); const s = inward ? -1 : 1; nor.push(nx * nr * s, ny * nr * s, nz * s); }); });
  for (let j = 0; j < M - 1; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b2 = j * N + (i + 1) % N, c = a + N, d = b2 + N; inward ? idx.push(a, d, c, a, b2, d) : idx.push(a, c, d, a, d, b2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
// Flat face. uv spans the box [x0, y0, W, H], so two halves can share one picture. back flips it to face away.
function face(w, h, r, z, { back = false, box = [-w / 2, -h / 2, w, h], cx = 0, cy = 0 } = {}) {
  const o = outline(w, h, r), pos = [cx, cy, z], nor = [0, 0, back ? -1 : 1], uv = [], idx = [], u = (x, y) => { const a = (x - box[0]) / box[2]; return [back ? 1 - a : a, (y - box[1]) / box[3]]; };
  uv.push(...u(cx, cy)); o.forEach(([x, y]) => { pos.push(x + cx, y + cy, z); nor.push(0, 0, back ? -1 : 1); uv.push(...u(x + cx, y + cy)); });
  for (let i = 1; i <= o.length; i++) { const j = i % o.length + 1; back ? idx.push(0, j, i) : idx.push(0, i, j); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}

/* ---------- materials ---------- */
const metal = (color, rough = .32) => new T.MeshPhysicalMaterial({ color, metalness: .55, roughness: rough, clearcoat: .4, clearcoatRoughness: .3 });
const plastic = (color, rough = .5) => new T.MeshPhysicalMaterial({ color, metalness: 0, roughness: rough, clearcoat: .25, clearcoatRoughness: .5 });
const blackGlass = () => new T.MeshPhysicalMaterial({ color: '#0a0a0a', roughness: .08, clearcoat: 1, clearcoatRoughness: .04 });
const shine = () => new T.MeshPhysicalMaterial({ color: '#000', roughness: .06, metalness: 0, transparent: true, blending: T.AdditiveBlending, depthWrite: false, envMapIntensity: .2 });
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h);
  const x = c.getContext('2d'); draw(x, c.width, c.height); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  t.again = () => { x.setTransform(1, 0, 0, 1, 0, 0); (t.draw || draw)(x, c.width, c.height); t.needsUpdate = true; };
  t.redraw = f => { t.draw = f; x.setTransform(1, 0, 0, 1, 0, 0); f(x, c.width, c.height); t.needsUpdate = true; }; return t;
}
const mesh = (g, m, shadow = true) => { const o = new T.Mesh(g, m); o.castShadow = shadow; return o; };
let lensTex;
function lens(r, h = .16, ring = '#24231f') {
  lensTex ||= canvasTex(256, 256, (x, W) => {
    const c = W / 2, d = (R, col) => { x.fillStyle = col; x.beginPath(); x.arc(c, c, R * c, 0, 7); x.fill(); };
    d(1, '#050505'); d(.8, '#15151a'); d(.74, '#08080a'); d(.56, '#1b2230'); d(.5, '#0a0d16'); d(.34, '#1c2f52'); d(.26, '#070a14'); d(.13, '#000');
    x.globalAlpha = .55; x.fillStyle = '#7fa8e6'; x.beginPath(); x.ellipse(c * .74, c * .68, c * .17, c * .09, -.7, 0, 7); x.fill();
    x.globalAlpha = .3; x.fillStyle = '#e88f7a'; x.beginPath(); x.ellipse(c * 1.27, c * 1.3, c * .1, c * .06, -.7, 0, 7); x.fill(); x.globalAlpha = 1;
  });
  const g = new T.Group();
  g.add(mesh(wall(r * 2, r * 2, h, r, .035), metal(ring, .22)));
  const f = mesh(face(r * 2 - .07, r * 2 - .07, r, -h / 2 - .001, { back: true }), metal(ring, .22), false); g.add(f);
  g.add(mesh(face(r * 1.66, r * 1.66, r * .83, -h / 2 - .003, { back: true }), new T.MeshPhysicalMaterial({ map: lensTex, roughness: .1, clearcoat: 1, clearcoatRoughness: .03 }), false));
  return g; // faces -z, the back of the phone
}
const at = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };

/* ---------- backs ---------- */
function backPaint(k, finish) {
  return (x, W, H) => {
    const cm = W / (LINES[k].dims[0] / 10), plain = finish !== 'flag';
    if (plain) { x.fillStyle = finish === 'red' ? C.red : '#1b1a17'; x.fillRect(0, 0, W, H); }
    else if (k === 'n') { const s = W / 4; for (let i = 0; i < 4; i++) for (let j = 0; j * s < H; j++) { x.fillStyle = (i + j) % 2 ? C.white : C.blue; x.fillRect(i * s, H - (j + 1) * s, s + 1, s + 1); } }
    else if (k === 'p') { x.fillStyle = C.blue; x.fillRect(0, 0, W, H); }
    else flagPaint(x, k, 0, 0, W, H);
    if (finish === 'logo') { x.fillStyle = C.white; x.fillRect(0, 0, W, H); logoPaint(x, cm * 3.35, cm * 2.2, cm * 3.25, C.ink); return; }
    // the stacked logo, which reads right in a mirror
    const ink = plain ? '#fff' : { k: C.ink, f: C.ink, p: '#fff', g: C.ink, u: C.ink, n: C.blue }[k], s = cm * (k === 'n' ? .5 : .62);
    const [lx, ly] = { k: [cm * .75, H - cm * 3], f: [cm * .62, H - cm * 2.75], p: [cm * .75, H - cm * 3], g: [cm * .34, H - cm * 3], u: [cm * .85, H - cm * 5.1], n: [cm * 1.75, H - cm * 2.02] }[k];
    if (k === 'n' && !plain) logoPaint(x, cm * .57, H - cm * 2.845, cm * .36, C.blue); else if (k === 'g') { x.save(); x.translate(lx, H - cm * .95); x.rotate(-Math.PI / 2); logoPaint(x, 0, 0, s, ink, false); x.restore(); } // reads right when held sideways to play
    else logoPaint(x, lx, ly, s, ink);
  };
}

/* ---------- one phone ---------- */
// Returns a group. userData.screen(state) redraws the picture on it.
function makePhone(k, opt) {
  const g = buildPhone(k, opt), seen = new Set();
  g.traverse(o => o.material?.map?.again && seen.add(o.material.map)); g.userData.repaint = () => seen.forEach(t => t.again()); return g;
}
function buildPhone(k, { finish = 'flag', hero = false } = {}) {
  const L = LINES[k], [w, h, t] = L.dims.map(v => v / 10), g = new T.Group(), part = {};
  if (k === 'f') return makeFold(g, finish);
  const r = { k: 1.05, p: .95, g: .8, u: 1.25, n: .95 }[k], b = { k: .2, p: .16, g: .16, u: .3, n: .3 }[k];
  const frame = finish === 'flag' ? { k: C.blue, p: '#2c6fd1', g: C.yellow, u: C.red, n: '#eeece4' }[k] : finish === 'red' ? '#b41c23' : finish === 'logo' ? '#efece3' : '#26241f';
  const bez = { k: .2, p: .18, g: .2, u: .42, n: .26 }[k], cap = k === 'u' ? 1.35 : 0; // thick chin and brow on the outdoor phone
  const sw = w - 2 * (bez + (k === 'u' ? .1 : .06)), sh = h - 2 * (bez + .06 + cap), sr = Math.max(r - bez - .02, .3);
  const front = new T.Group(), mid = new T.Group(), back = new T.Group(); g.add(front, mid, back); Object.assign(part, { front, mid, back });

  const land = k === 'g', tex = canvasTex(sw * PX, sh * PX, (x, W, H) => SCREEN[k](x, W, H)); let last = '{}';
  g.userData.screen = s => { const key = JSON.stringify(s, (_, v) => typeof v === 'number' ? Math.round(v * 400) / 400 : v); if (key !== last) { last = key; tex.redraw((x, W, H) => SCREEN[k](x, W, H, s)); } };
  g.userData.part = part; g.userData.dims = [w, h, t]; g.userData.land = land;

  const zt = t / 2, inner = hero && k === 'k';
  if (inner) { // built from separate parts so it can come apart
    const ft = .17, bt = .15, mt = t - ft - bt;
    front.position.z = zt - ft / 2; front.userData.z = front.position.z; back.position.z = -zt + bt / 2; back.userData.z = back.position.z;
    front.add(mesh(wall(w, h, ft, r, .08), blackGlass()), mesh(face(w - .16, h - .16, r - .08, ft / 2), blackGlass(), false), mesh(face(w - .16, h - .16, r - .08, -ft / 2, { back: true }), metal('#8f8c84', .5)));
    front.add(mesh(face(sw, sh, sr, ft / 2 + .004), new T.MeshBasicMaterial({ map: tex, toneMapped: false }), false), mesh(face(w - .16, h - .16, r - .08, ft / 2 + .008), shine(), false));
    back.add(mesh(wall(w, h, bt, r, .07), plastic(frame, .3)), mesh(face(w - .14, h - .14, r - .07, bt / 2), plastic('#d8d4c8', .7)));
    guts(mid, part, w, h, mt, r, frame, ft, bt); mid.position.z = 0;
  } else {
    mid.add(mesh(wall(w, h, t, r, b), k === 'u' ? plastic(frame, .62) : metal(frame)));
    front.add(mesh(face(w - 2 * b, h - 2 * b, r - b, zt), k === 'u' ? plastic(frame, .62) : blackGlass(), false));
    if (b > bez) front.add(mesh(face(sw + .12, sh + .12, sr + .06, zt + .003), blackGlass(), false));
    if (k === 'u') front.add(mesh(face(sw + .4, sh + .4, sr + .2, zt + .002), blackGlass(), false));
    front.add(mesh(face(sw, sh, sr, zt + .006), new T.MeshBasicMaterial({ map: tex, toneMapped: false }), false), mesh(face(sw, sh, sr, zt + .011), shine(), false));
    back.position.z = 0;
  }
  // painted back
  const bz = inner ? -.075 - .001 : -zt - .001, bi = inner ? .07 : b;
  const bt2 = canvasTex(w * 80, h * 80, backPaint(k, finish));
  const bm = k === 'u' ? new T.MeshPhysicalMaterial({ map: bt2, roughness: .8, specularIntensity: .3 }) : new T.MeshPhysicalMaterial({ map: bt2, roughness: .6, specularIntensity: .35, clearcoat: k === 'n' ? .15 : .35, clearcoatRoughness: .14 });
  back.add(mesh(face(w - 2 * bi, h - 2 * bi, r - bi, bz, { back: true, box: [-w / 2, -h / 2, w, h] }), bm, false));
  const B = (o, x, y) => { back.add(o); o.position.set(x, y, bz - .06); return o; };

  // side buttons and port
  const btn = (x, y, len, col = frame) => { const o = mesh(wall(.16, len, .26, .08, .05), metal(col)); at(o, x, y, 0); mid.add(o); const c = mesh(face(.06, len - .1, .03, .13), metal(col), false); return o; };
  btn(w / 2 + .03, h * .16, 1.1); btn(w / 2 + .03, h * .28, 1.9);
  const port = mesh(wall(.95, .3, .06, .15, .02), plastic('#0b0b0a', .8), false); at(port, 0, -h / 2 + .01, 0, Math.PI / 2); mid.add(port); const pf = mesh(face(.93, .28, .14, 0), plastic('#0b0b0a', .8), false); at(pf, 0, -h / 2 - .012, 0, Math.PI / 2); mid.add(pf);

  const bar = finish === 'flag' ? '#2a2822' : '#3a3832';
  if (k === 'k') { [[0, .92], [1, .72]].forEach(([i, R]) => B(lens(R, .2, i ? '#d9b21d' : '#d9b21d'), w / 2 - 1.55, h / 2 - 1.65 - i * 2.05)); B(flash(.2), w / 2 - 2.9, h / 2 - 2.6); }
  if (k === 'p') { // the white square of the Blue Peter is the camera
    const s = 4.9, y = h / 2 - 4.35, i = new T.Group(); i.add(mesh(wall(s, s, .34, .7, .1), plastic(C.white, .3)), mesh(face(s - .2, s - .2, .6, -.17, { back: true }), plastic(C.white, .3), false)); B(i, 0, y).position.z = bz - .16;
    [[1.18, 1.18, .98], [-1.18, 1.18, .82], [1.18, -1.18, .82]].forEach(([a, c, R], j) => { const o = lens(R, .2, '#2a2822'); B(o, a, y + c).position.z = bz - .4; part['lens' + j] = o; });
    B(flash(.24), -1.18, y - .8).position.z = bz - .335; const mic = mesh(face(.12, .12, .06, 0, { back: true }), plastic('#111'), false); B(mic, -1.18, y - 1.6).position.z = bz - .333;
    const sb = mesh(wall(.2, 1.5, .4, .1, .06), metal('#fff', .25)); at(sb, w / 2 + .05, -h * .22, 0); mid.add(sb); part.shutter = sb;
  }
  if (k === 'g') {
    const R = 1.75, y = h / 2 - 5.4, well = new T.Group(); well.add(mesh(wall(R * 2 + .34, R * 2 + .34, .2, R + .17, .06), metal('#1c1b17', .3))); const d = mesh(face(R * 2 + .2, R * 2 + .2, R + .1, -.02, { back: true }), plastic('#0c0c0b', .9), false); well.add(d);
    const fan = new T.Group(); for (let i = 0; i < 9; i++) { const s = new T.Shape(); s.moveTo(.3, -.1); s.quadraticCurveTo(1, -.5, 1.62, -.18); s.lineTo(1.6, .34); s.quadraticCurveTo(.9, .1, .3, .16); const m = mesh(new T.ShapeGeometry(s), new T.MeshPhysicalMaterial({ color: C.red, roughness: .4, side: T.DoubleSide }), false); m.rotation.set(0, .22, 0); const q = new T.Group(); q.add(m); q.rotation.z = i / 9 * Math.PI * 2; fan.add(q); }
    fan.add(at(mesh(wall(.8, .8, .1, .4, .03), plastic('#fff', .3), false), 0, 0, -.02), mesh(face(.74, .74, .37, -.072, { back: true }), plastic('#fff', .3), false)); fan.position.z = -.06; well.add(fan); part.fan = fan;
    for (let i = 0; i < 3; i++) { const s = mesh(wall(R * 2 + .1, .12, .06, .05, .02), metal('#1c1b17', .3), false); s.position.z = -.15; s.rotation.z = i * Math.PI / 3; well.add(s); }
    B(well, 0, y).position.z = bz - .08; B(lens(.72, .2, '#1c1b17'), w / 2 - 1.3, h / 2 - 1.35); B(flash(.18), w / 2 - 2.6, h / 2 - 1.35);
    [1, -1].forEach((s, i) => { const o = mesh(wall(.3, 2.6, .62, .12, .08), plastic(C.red, .4)); at(o, w / 2 + .1, s * (h / 2 - 2.35), 0); mid.add(o); part['trig' + i] = o; });
  }
  if (k === 'u') {
    [1, -1].forEach(s => { const c = new T.Group(), q = [r + .1, r + .1, .3, .3], col = finish === 'flag' ? C.white : '#3b3934'; const m = mesh(wall(w + .26, 1.75, t + .22, s > 0 ? q : [.3, .3, r + .1, r + .1], .24), plastic(col, .7)); const f1 = mesh(face(w - .22, 1.27, s > 0 ? [r - .14, r - .14, .06, .06] : [.06, .06, r - .14, r - .14], zt + .11), plastic(col, .7), false), f2 = mesh(face(w - .22, 1.27, s > 0 ? [r - .14, r - .14, .06, .06] : [.06, .06, r - .14, r - .14], -zt - .11, { back: true }), plastic(col, .7), false); c.add(m, f1, f2); at(c, 0, s * (h / 2 - .75), 0); mid.add(c);
      [-1, 1].forEach(a => { const sc = mesh(wall(.44, .44, .08, .22, .02), metal('#8f8c84', .35), false); at(sc, a * (w / 2 - .85), s * (h / 2 - .78), -zt - .12); mid.add(sc); const hx = mesh(face(.2, .2, .1, -.041, { back: true }), plastic('#1a1a18'), false); hx.position.set(a * (w / 2 - .85), s * (h / 2 - .78), -zt - .121); mid.add(hx); }); });
    for (let i = 0; i < 7; i++) [-1, 1].forEach(s => { const o = mesh(wall(.12, .22, t * .7, .05, .04), plastic('#a5161c', .7), false); at(o, s * (w / 2 + .02), -h * .06 - i * .42, 0); mid.add(o); });
    const R = 1.42, y = h / 2 - 4.1, i = new T.Group(); i.add(mesh(wall(R * 2, R * 2 + 2.1, .3, R, .1), plastic('#1c1b17', .55)), mesh(face(R * 2 - .2, R * 2 + 1.9, R - .1, -.15, { back: true }), plastic('#1c1b17', .55), false)); B(i, w / 2 - 2.05, y).position.z = bz - .13;
    B(lens(.86, .2, '#c9c5b8'), w / 2 - 2.05, y + 1.05).position.z = bz - .33; const tr = flash(.72, true); B(tr, w / 2 - 2.05, y - 1.2).position.z = bz - .29; part.lamp = tr;
  }
  if (k === 'n') { B(lens(.62, .16, '#eeece4'), w / 2 - 1.2, h / 2 - 1.2); const s = mesh(wall(.2, .8, .34, .09, .05), plastic(C.red, .4)); at(s, -w / 2 - .02, h * .28, 0); mid.add(s); part.mute = s; }
  return g;
}
function flash(R, big) {
  const g = new T.Group(); g.add(mesh(wall(R * 2, R * 2, .06, R, .02), metal('#c9c5b8', .3), false));
  const m = mesh(face(R * 1.8, R * 1.8, R * .9, -.034, { back: true }), new T.MeshStandardMaterial({ color: big ? '#f3efdf' : '#ffe9a8', roughness: .3, emissive: '#fff3c4', emissiveIntensity: 0 }), false); g.add(m); g.userData.lamp = m.material; return g;
}

/* ---------- what is inside Hoy K ---------- */
function guts(mid, part, w, h, mt, r, frame, ft, bt) {
  const zc = (bt - ft) / 2, wall1 = .28, z0 = zc - mt / 2, z1 = zc + mt / 2, iw = w - 2 * wall1, ih = h - 2 * wall1, ir = r - wall1;
  const chassis = new T.Group(), m = metal(frame);
  const outer = mesh(wall(w, h, mt, r, .05), m), inn = mesh(wall(iw, ih, mt, ir, .01, true), m, false); outer.position.z = inn.position.z = zc; chassis.add(outer, inn);
  [z1, z0].forEach((z, i) => { // rim faces
    const a = outline(w - .1, h - .1, r - .05), c = outline(iw, ih, ir), pos = [], nor = [], idx = [], n = a.length; a.forEach(([x, y]) => pos.push(x, y, z)); c.forEach(([x, y]) => pos.push(x, y, z)); for (let q = 0; q < n * 2; q++) nor.push(0, 0, i ? -1 : 1);
    for (let q = 0; q < n; q++) { const e = (q + 1) % n; i ? idx.push(q, n + q, e, e, n + q, n + e) : idx.push(q, e, n + q, e, n + e, n + q); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); chassis.add(mesh(g, m, false)); });
  const plateZ = z1 - .05; chassis.add(mesh(face(iw, ih, ir, plateZ), plastic('#b9b5aa', .6), false), mesh(face(iw, ih, ir, plateZ - .02, { back: true }), plastic('#b9b5aa', .6), false));
  mid.add(chassis); part.chassis = chassis;
  const slab = (W, H, D, R, col, draw) => { const g = new T.Group(), mt2 = plastic(col, .5); g.add(mesh(wall(W, H, D, R, .04), mt2)); const f = draw ? new T.MeshPhysicalMaterial({ map: canvasTex(W * 110, H * 110, draw), roughness: .5 }) : mt2; g.add(mesh(face(W - .08, H - .08, R, -D / 2, { back: true }), f, false), mesh(face(W - .08, H - .08, R, D / 2), mt2, false)); return g; };
  const zi = plateZ - .22;
  const bat = slab(4.35, 7.3, .3, .3, '#23221e', (x, W, H) => { x.fillStyle = '#f4f2ea'; x.fillRect(0, 0, W, H); x.fillStyle = C.yellow; x.fillRect(0, 0, W, H * .3); logoPaint(x, W * .08, H * .05, H * .055, C.ink, false); txt(x, '4,700 mAh', W * .08, H * .47, H * .085, C.ink, 600); txt(x, 'Lithium-ion, 3.88 V', W * .08, H * .55, H * .042, '#5d5a50'); txt(x, 'Pull the red tab straight up', W * .08, H * .61, H * .042, '#5d5a50'); x.fillStyle = C.ink; for (let i = 0; i < 34; i++) x.fillRect(W * (.08 + i * .0128), H * .7, W * (.004 + (i * 7 % 5) * .0014), H * .09); });
  const tab = mesh(wall(1.3, .9, .03, .2, .01), plastic(C.red, .6)); const tf = mesh(face(1.28, .88, .19, -.016, { back: true }), plastic(C.red, .6), false); [tab, tf].forEach(o => o.position.set(0, -3.9, -.1)); bat.add(tab, tf); at(bat, .9, -1.35, zi); mid.add(bat); part.battery = bat;
  const board = slab(6.2, 4.3, .14, .4, '#0d3f86', (x, W, H) => { x.fillStyle = '#0f4aa1'; x.fillRect(0, 0, W, H); x.strokeStyle = '#3a78c9'; x.lineWidth = W * .004; for (let i = 0; i < 26; i++) { const y = H * (.06 + i * .036); x.beginPath(); x.moveTo(W * (.04 + (i * 13 % 7) * .03), y); x.lineTo(W * (.3 + (i * 5 % 9) * .03), y); x.lineTo(W * (.36 + (i * 5 % 9) * .03), y + H * .05); x.lineTo(W * .95, y + H * .05); x.stroke(); }
    x.fillStyle = '#e2b84a'; for (let i = 0; i < 30; i++) x.fillRect(W * (.05 + (i * 37 % 90) / 100), H * (.05 + (i * 53 % 88) / 100), W * .014, W * .008); txt(x, 'HOY K rev 4', W * .05, H * .95, H * .06, '#cfe0f7'); });
  [[-1.2, .6, 1.5, 1.5, '#1b1a17'], [.75, .9, 1.1, 1, '#c9c5b8'], [-1.4, -1.05, 1, .8, '#c9c5b8'], [.2, -.9, 1.3, .7, '#1b1a17']].forEach(([x, y, a, c, col]) => { const s = slab(a, c, .1, .06, col); s.position.set(-x, y, -.11); board.add(s); });
  at(board, 0, h / 2 - 2.75, zi + .06); mid.add(board); part.board = board;
  const cams = new T.Group(); [[0, .92], [1, .72]].forEach(([i, R]) => { const s = slab(R * 1.8, R * 1.8, .26, .18, '#1b1a17'); s.position.set(w / 2 - 1.55, h / 2 - 1.65 - i * 2.05, 0); cams.add(s); const l = lens(R * .72, .1, '#8f8c84'); l.position.set(w / 2 - 1.55, h / 2 - 1.65 - i * 2.05, -.16); cams.add(l); }); at(cams, 0, 0, zi - .1); mid.add(cams); part.cams = cams;
  const spk = slab(2.6, 1.25, .3, .2, '#1b1a17'); at(spk, -1.7, -h / 2 + 1.05, zi); mid.add(spk); part.speaker = spk; const hap = slab(1.7, 1.2, .26, .3, '#c9c5b8'); at(hap, 1.7, -h / 2 + 1.05, zi); mid.add(hap); part.haptic = hap;
  const screws = new T.Group(); [[-1, 1], [1, -1], [-1, -1], [-1, .15]].forEach(([a, c]) => { const s = new T.Group(); s.add(mesh(wall(.34, .34, .1, .17, .03), metal('#c9c5b8', .25)), mesh(face(.3, .3, .15, -.05, { back: true }), metal('#c9c5b8', .25), false)); const st = mesh(new T.CylinderGeometry(.07, .07, .34, 10), metal('#8f8c84')); st.rotation.x = Math.PI / 2; st.position.z = .2; s.add(st); s.position.set(a * (w / 2 - .5), c * (h / 2 - .5), 0); screws.add(s); }); screws.position.z = -mt / 2 - bt; mid.add(screws); part.screws = screws; screws.visible = false;
  [chassis, bat, board, cams, spk, hap, screws].forEach(o => o.userData.z = o.position.z);
}

/* ---------- Hoy F, two halves on a hinge ---------- */
function makeFold(g, finish) {
  const [w, h, t] = LINES.f.dims.map(v => v / 10), hh = h / 2 - .02, r = 1.05, b = .15, bez = .17, part = {}, zt = t / 2, flag = finish === 'flag', frame = flag ? '#f1efe8' : finish === 'red' ? '#b41c23' : '#26241f';
  const sw = w - 2 * bez, sh = h - 2 * bez, sr = r - bez; let last = '{}';
  const tex = canvasTex(sw * PX, sh * PX, (x, W, H) => SCREEN.f(x, W, H));
  const cover = canvasTex(w * 90, hh * 90, (x, W, H) => coverPaint(x, W, H, finish, 0)), low = canvasTex(w * 80, hh * 80, (x, W, H) => { x.save(); x.translate(0, -H); backPaint('f', finish)(x, W, H * 2); x.restore(); });
  const screenM = new T.MeshBasicMaterial({ map: tex, toneMapped: false });
  const half = s => { // s = 1 for the top half
    const o = new T.Group(), q = s > 0 ? [r, r, .05, .05] : [.05, .05, r, r], cy = s * (hh / 2 + .02), sq2 = s > 0 ? [sr, sr, .004, .004] : [.004, .004, sr, sr], body = new T.Group();
    body.add(mesh(wall(w, hh, t, q, b), metal(frame, .28)), mesh(face(w - 2 * b, hh - 2 * b, less(q, b), zt), blackGlass(), false)); body.position.y = cy;
    const bk = mesh(face(w - 2 * b, hh - 2 * b, less(q, b), -zt - .001, { back: true, box: [-w / 2, -hh / 2, w, hh] }), new T.MeshPhysicalMaterial({ map: s > 0 ? cover : low, roughness: .6, specularIntensity: .35, clearcoat: .35, clearcoatRoughness: .14 }), false); body.add(bk); o.add(body);
    const box = [-sw / 2, -sh / 2, sw, sh], H2 = h / 2 - bez; o.add(mesh(face(sw + .1, H2 + .04, s > 0 ? [sr, sr, .004, .004] : [.004, .004, sr, sr], zt + .003, { cy: s * H2 / 2 }), blackGlass(), false), mesh(face(sw, H2, sq2, zt + .007, { cy: s * H2 / 2, box }), screenM, false), mesh(face(sw, H2, sq2, zt + .012, { cy: s * H2 / 2 }), shine(), false));
    return o;
  };
  const top = half(1), bot = half(-1), P = zt + .035, pivot = new T.Group(), spine = new T.Group();
  pivot.position.z = P; top.position.z = -P; pivot.add(top); spine.position.z = P;
  const barrel = mesh(wall(w - 1.5, t * 1.02, t * .96, .12, .11), metal(flag ? C.red : frame, .3)); barrel.position.z = -zt - .035; spine.add(barrel);
  const cap2 = mesh(face(w - 1.7, t * .8, .05, -t * .48, { back: true }), metal(flag ? C.red : frame, .3), false); cap2.position.z = -zt - .035; spine.add(cap2);
  g.add(pivot, bot, spine);
  const st = canvasTex(256, 256, x => { x.shadowColor = 'rgba(26,18,6,.9)'; x.shadowBlur = 42; x.shadowOffsetX = 600; x.fillStyle = '#000'; x.fillRect(64 - 600, 64, 128, 128); });
  const floor = new T.Mesh(new T.PlaneGeometry(15, 17), new T.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false, opacity: 0 })); floor.position.set(.5, -4.6, -zt - .05); g.add(floor); part.floor = floor.material;
  [[1.15, .56], [-1.15, .42]].forEach(([s, R], i) => { const l = lens(i ? .62 : .72, .16, '#d9d6cc'); at(l, (i ? -1 : 1) * (w / 2 - 1.05), hh - 1.05, -zt - .07); top.add(l); });
  const btn = (y, len) => { const o = mesh(wall(.16, len, .26, .08, .05), metal(frame)); at(o, w / 2 + .03, y, 0); top.add(o); }; btn(2, 1.1); btn(4.2, 1.9);
  const pf = mesh(face(.93, .28, .14, 0), plastic('#0b0b0a', .8), false); at(pf, 0, -h / 2 + .005, 0, Math.PI / 2); bot.add(pf);
  // open runs from 0, shut, to 1, flat
  g.userData.fold = open => { const a = (1 - open) * Math.PI; pivot.rotation.x = a; spine.rotation.x = a / 2; };
  g.userData.screen = s => { const key = JSON.stringify(s, (_, v) => typeof v === 'number' ? Math.round(v * 120) / 120 : v); if (key !== last) { last = key; tex.redraw((x, W, H) => SCREEN.f(x, W, H, s)); } };
  g.userData.part = part; g.userData.dims = [w, h, t]; g.userData.fold(1); return g;
}
function coverPaint(x, W, H, finish) {
  x.fillStyle = finish === 'flag' ? C.white : finish === 'red' ? C.red : '#1b1a17'; x.fillRect(0, 0, W, H);
  // the top half of the diamond is a second screen
  x.fillStyle = finish === 'flag' ? C.red : '#000'; x.beginPath(); x.moveTo(W / 2, 0); x.lineTo(W, H); x.lineTo(0, H); x.fill();
  txt(x, '6:41', W / 2, H * .68, W * .2, '#fff', 600, 'center'); txt(x, 'Friday, June 11', W / 2, H * .77, W * .062, '#fff', 500, 'center');
  rr(x, W * .2, H * .83, W * .6, H * .1, W * .03, 'rgba(255,255,255,.18)'); txt(x, 'Grandpa Oke is calling', W / 2, H * .895, W * .052, '#fff', 500, 'center');
}

/* ---------- studio: one renderer for the whole site ---------- */
const Studio = {
  ok: false,
  init(canvas) {
    try {
      const R = this.renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
      R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.VSMShadowMap;
      const s = this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(20, 1, 1, 400);
      s.environment = this.room(R);
      const key = this.key = new T.DirectionalLight('#fff', LIGHT); key.position.set(-14, 22, 34); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 9; key.shadow.blurSamples = 14; key.shadow.bias = -.0006;
      Object.assign(key.shadow.camera, { left: -30, right: 30, top: 22, bottom: -22, near: 1, far: 110 }); s.add(key, key.target);
      this.wall = new T.Mesh(new T.PlaneGeometry(240, 120), new T.ShadowMaterial({ opacity: .26, color: '#1a1206' })); this.wall.receiveShadow = true; this.wall.position.z = -6; s.add(this.wall);
      this.stage = new T.Group(); s.add(this.stage); this.ok = true;
    } catch (e) { this.ok = false; }
    return this.ok;
  },
  // Softboxes in a pale room, for the reflections
  room(R) {
    const s = new T.Scene(); s.background = new T.Color(.42, .42, .4); const box = (c, x, y, z, a, b) => { const m = new T.Mesh(new T.PlaneGeometry(a, b), new T.MeshBasicMaterial({ color: new T.Color(c, c, c), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    box(5.2, -9, 9, 5, 7, 5); box(3.4, 11, 2, 4, 2.4, 12); box(2.2, 0, 13, -3, 12, 4); box(.12, 0, -9, 0, 26, 26); box(.2, 0, 0, 15, 5, 16); box(3, 8, 6, -9, 5, 7); box(2.4, -11, -1, -6, 3, 10);
    const p = new T.PMREMGenerator(R), t = p.fromScene(s, .025).texture; p.dispose(); return t;
  },
  size(w, h, units) { // units is how many centimetres the canvas is tall
    const dpr = Math.min(window.devicePixelRatio || 1, 2); this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, false);
    const d = units / 2 / Math.tan(T.MathUtils.degToRad(10)); Object.assign(this.cam, { aspect: w / h, near: d - 30, far: d + 40 }); this.cam.position.set(0, 0, d); this.cam.updateProjectionMatrix();
    this.view = { w: units * w / h, h: units, px: h / units, tall: w / h < 1.05, sw: w, sh: h };
  },
  clear() { this.stage.clear(); this.wall.visible = true; this.wall.position.z = -6; this.key.intensity = LIGHT; this.scene.environmentIntensity = 1; },
  render() { this.renderer.render(this.scene, this.cam); },
};
// All phones in the studio are kept, so going back to a page is instant
const PHONES = {};
const phone = (k, o = {}) => PHONES[k + (o.finish || 'flag') + (o.hero ? 'x' : '') + (o.copy || '')] ||= makePhone(k, o);

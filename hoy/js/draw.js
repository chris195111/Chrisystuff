// Flags, logo, phone screens, the harbor photograph and the boat game. All 2D canvas.

/* ---------- flags ---------- */
// Each flag is a list of [colour, polygon] on a unit square, so canvas and SVG share one source.
const sq = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const FLAGS = {
  h: [['white', sq(0, 0, 1, 1)], ['red', sq(.5, 0, .5, 1)]],
  o: [['yellow', sq(0, 0, 1, 1)], ['red', [[0, 0], [1, 0], [1, 1]]]],
  y: [['yellow', sq(0, 0, 1, 1)], ...[0, 1, 2, 3, 4].map(i => {
    // five red diagonals rising to the right
    const a = .2 + i * .4, b = a + .2;
    return ['red', diag(a, b)];
  })],
  k: [['yellow', sq(0, 0, 1, 1)], ['blue', sq(.5, 0, .5, 1)]],
  f: [['white', sq(0, 0, 1, 1)], ['red', [[.5, 0], [1, .5], [.5, 1], [0, .5]]]],
  p: [['blue', sq(0, 0, 1, 1)], ['white', sq(1 / 3, 1 / 3, 1 / 3, 1 / 3)]],
  g: [['yellow', sq(0, 0, 1, 1)], ...[1, 3, 5].map(i => ['blue', sq(i / 6, 0, 1 / 6, 1)])],
  u: [['white', sq(0, 0, 1, 1)], ['red', sq(0, 0, .5, .5)], ['red', sq(.5, .5, .5, .5)]],
  n: [['white', sq(0, 0, 1, 1)], ...[...Array(16).keys()].filter(i => ((i % 4) + (i >> 2)) % 2 === 0)
    .map(i => ['blue', sq((i % 4) / 4, (i >> 2) / 4, .25, .25)])],
};
// Band between x + y = a and x + y = b, clipped to the unit square
function diag(a, b) {
  const edge = s => s <= 1 ? [[0, s], [s, 0]] : [[s - 1, 1], [1, s - 1]];
  const [a0, a1] = edge(a), [b0, b1] = edge(b), pts = [a0, a1];
  if (a < 1 && b > 1) return [a0, a1, [1, 0], b1, b0, [0, 1]];
  return [...pts, b1, b0];
}
function flagSVG(l, cls = '') {
  return `<svg class="flag ${cls}" viewBox="0 0 60 60" preserveAspectRatio="none" aria-hidden="true">${FLAGS[l]
    .map(([c, p]) => `<polygon fill="${C[c]}" points="${p.map(q => q.map(v => +(v * 60).toFixed(2)).join()).join(' ')}"/>`).join('')}</svg>`;
}
function flagPaint(x, l, X, Y, W, H) {
  for (const [c, p] of FLAGS[l]) {
    x.fillStyle = C[c]; x.beginPath();
    p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](X + a * W, Y + b * H));
    x.fill();
  }
}

/* ---------- logo ---------- */
// H, O and Y all look the same in a mirror. Drawn on a 10 unit square each.
const LOGO = {
  h: 'M0 0H3.1V3.6H6.9V0H10V10H6.9V6.4H3.1V10H0Z',
  o: 'M5 0A5 5 0 1 0 5 10A5 5 0 1 0 5 0ZM5 2.9A2.1 2.1 0 1 1 5 7.1A2.1 2.1 0 1 1 5 2.9Z',
  y: 'M0 0H3.5L5 2.9L6.5 0H10L6.55 6.3V10H3.45V6.3Z',
};
const logoSVG = (stack) => `<svg class="wordmark" viewBox="${stack ? '0 0 10 33' : '0 0 33 10'}" role="img" aria-label="Hoy">${['h', 'o', 'y']
  .map((l, i) => `<path fill="currentColor" fill-rule="evenodd" transform="translate(${stack ? `0 ${i * 11.5}` : `${i * 11.5} 0`})" d="${LOGO[l]}"/>`).join('')}</svg>`;
function logoPaint(x, X, Y, s, color, stack = true) {
  x.fillStyle = color;
  ['h', 'o', 'y'].forEach((l, i) => {
    x.save(); x.translate(X + (stack ? 0 : i * s * 1.15), Y + (stack ? i * s * 1.15 : 0)); x.scale(s / 10, s / 10);
    x.fill(new Path2D(LOGO[l]), 'evenodd'); x.restore();
  });
}

/* ---------- helpers ---------- */
const FONT = '"Familjen Grotesk", "Helvetica Neue", Arial, sans-serif';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const span = (p, a, b) => clamp((p - a) / (b - a));
function rr(x, X, Y, W, H, r, fill) {
  x.beginPath(); x.roundRect(X, Y, W, H, r);
  if (fill) { x.fillStyle = fill; x.fill(); }
}
function txt(x, s, X, Y, size, color, weight = 500, align = 'left') {
  x.font = `${weight} ${size}px ${FONT}`; x.fillStyle = color; x.textAlign = align; x.textBaseline = 'alphabetic';
  x.fillText(s, X, Y);
}
function wrap(x, s, max) {
  const out = []; let l = '';
  for (const w of s.split(' ')) { const t = l ? l + ' ' + w : w; if (x.measureText(t).width > max && l) { out.push(l); l = w; } else l = t; }
  out.push(l); return out;
}
function statusBar(x, W, u, time, batt, color) {
  txt(x, time, u * 7, u * 9, u * 4.2, color, 600);
  const bw = u * 7.6, bx = W - u * 7 - bw;
  x.globalAlpha = .4; rr(x, bx, u * 5.6, bw, u * 3.8, u * 1.2, color); x.globalAlpha = 1;
  rr(x, bx, u * 5.6, Math.max(u * 1.4, bw * batt), u * 3.8, u * 1.2, color);
}
const hole = (x, W, u) => { x.fillStyle = '#000'; x.beginPath(); x.arc(W / 2, u * 7.4, u * 2.4, 0, 7); x.fill(); };

/* ---------- screens. u is one hundredth of the screen width ---------- */
const CHAT = [
  [0, 'hoy'], [1, 'hoy hoy'], [0, 'did you take the good ladder'], [1, 'define take'],
  [0, 'it has my name on it'], [1, 'it has a name on it'], [0, 'it says MAYA'], [1, 'common name'],
  [0, 'bring it back tomorrow'], [1, 'what if it comes back with cake'], [0, 'what kind'], [1, 'ladder cake'],
  [0, 'fine'], [1, 'on my way'], [0, 'you forgot the ladder'],
];
const SCREEN = {
  // t runs from Friday 8 am (0) to Saturday 11 pm (1)
  k(x, W, H, { t = 0, lock = 1 } = {}) {
    const u = W / 100, min = Math.round(lerp(8 * 60, 47 * 60, t) / 5) * 5, d = min >= 1440 ? 'Saturday' : 'Friday';
    const h24 = Math.floor(min / 60) % 24, time = `${(h24 + 11) % 12 + 1}:${String(min % 60).padStart(2, '0')}`, batt = lerp(1, .11, t);
    // chat
    x.fillStyle = C.white; x.fillRect(0, 0, W, H);
    // messages arrive while people are awake: nine on Friday, six on Saturday
    const show = t < .36 ? t / .36 * 9 : 9 + clamp((t - .62) / .33) * 6;
    x.save(); x.beginPath(); x.rect(0, u * 28, W, H - u * 48); x.clip();
    const rows = CHAT.map(([me, s]) => { x.font = `500 ${u * 5.2}px ${FONT}`; const l = wrap(x, s, u * 58); return { me, l, w: Math.max(...l.map(q => x.measureText(q).width)) + u * 10, h: l.length * u * 6.6 + u * 6.4 }; });
    let total = 0; rows.forEach((r, i) => total += (r.h + u * 2.6) * clamp(show - i));
    let y = Math.min(u * 32, H - u * 23 - total);
    rows.forEach((r, i) => {
      const a = clamp(show - i); if (!a) return;
      const X = r.me ? W - u * 5 - r.w : u * 5;
      x.globalAlpha = a; rr(x, X, y, r.w, r.h, u * 5, r.me ? C.blue : C.yellow);
      r.l.forEach((q, j) => txt(x, q, X + u * 5, y + u * 8 + j * u * 6.6, u * 5.2, r.me ? '#fff' : C.ink));
      x.globalAlpha = 1; y += (r.h + u * 2.6) * a;
    });
    x.restore();
    x.fillStyle = C.white; x.fillRect(0, 0, W, u * 28);
    statusBar(x, W, u, time, batt, C.ink);
    rr(x, u * 5, u * 15, u * 10, u * 10, u * 2.4, C.red); txt(x, 'M', u * 10, u * 22, u * 6, '#fff', 600, 'center');
    txt(x, 'Maya', u * 18, u * 22.2, u * 6, C.ink, 600);
    txt(x, d, W - u * 5, u * 22, u * 4.4, '#6d6a60', 500, 'right');
    x.fillStyle = 'rgba(21,20,15,.1)'; x.fillRect(0, u * 28, W, u * .4);
    rr(x, u * 5, H - u * 18, W - u * 10, u * 11, u * 4, '#eceae3'); txt(x, 'Message', u * 10, H - u * 11, u * 4.8, '#6d6a60');
    // lock screen slides up off the chat
    if (lock > 0) {
      x.save(); x.translate(0, -(1 - lock) * H);
      flagPaint(x, 'k', 0, 0, W, H);
      txt(x, '8', W * .25, H * .37, u * 52, C.ink, 600, 'center'); txt(x, '00', W * .75, H * .37, u * 36, '#fff', 600, 'center');
      txt(x, 'Friday', W * .25, H * .44, u * 6, C.ink, 500, 'center'); txt(x, 'June 11', W * .75, H * .44, u * 6, '#fff', 500, 'center');
      rr(x, u * 5, H - u * 44, W - u * 10, u * 25, u * 6, C.white);
      rr(x, u * 10, H - u * 38, u * 13, u * 13, u * 3, C.red); txt(x, 'M', u * 16.5, H - u * 28.8, u * 8, '#fff', 600, 'center');
      txt(x, 'Maya', u * 27, H - u * 32.6, u * 5.4, C.ink, 600); txt(x, 'hoy', u * 27, H - u * 25.6, u * 5.4, C.ink);
      txt(x, 'now', W - u * 10, H - u * 32.6, u * 4.4, '#6d6a60', 500, 'right');
      rr(x, W * .34, H - u * 6, W * .32, u * 1.4, u * .7, 'rgba(21,20,15,.55)');
      x.restore();
    }
    hole(x, W, u);
  },
  // Video call on the top half, controls on the bottom half
  f(x, W, H, { t = 0 } = {}) {
    const u = W / 100, m = H / 2;
    x.fillStyle = '#ffd9c2'; x.fillRect(0, 0, W, m);
    // a person drawn in flat shapes
    x.fillStyle = '#f2b59a'; x.fillRect(0, m - u * 26, W, u * 26);
    x.fillStyle = C.blue; x.beginPath(); x.ellipse(W / 2, m + u * 6, u * 36, u * 34, 0, 0, 7); x.fill();
    x.fillStyle = '#8a4b2d'; rr(x, W / 2 - u * 7, m - u * 42, u * 14, u * 20, u * 5, '#8a4b2d');
    x.fillStyle = '#231a16'; x.beginPath(); x.ellipse(W / 2, m - u * 57, u * 20, u * 22, 0, 0, 7); x.fill();
    x.fillStyle = '#a05a38'; x.beginPath(); x.ellipse(W / 2, m - u * 52, u * 15, u * 19, 0, 0, 7); x.fill();
    x.fillStyle = '#231a16'; x.beginPath(); x.ellipse(W / 2 + u * 2, m - u * 69, u * 18, u * 8, -.15, 0, 7); x.fill();
    [-6, 6].forEach(d => { x.beginPath(); x.arc(W / 2 + d * u, m - u * 53, u * 1.5, 0, 7); x.fill(); });
    x.strokeStyle = '#231a16'; x.lineWidth = u * 1.3; x.lineCap = 'round'; x.beginPath(); x.arc(W / 2, m - u * 47, u * 6, .35, Math.PI - .35); x.stroke();
    statusBar(x, W, u, '6:41', .72, C.ink);
    x.fillStyle = C.white; x.fillRect(0, m, W, m);
    txt(x, 'Grandpa Oke', W / 2, m + u * 20, u * 8, C.ink, 600, 'center');
    txt(x, `${String(4 + Math.floor(t * 9)).padStart(2, '0')}:${String(Math.floor(t * 540) % 60).padStart(2, '0')}`, W / 2, m + u * 29, u * 6, '#6d6a60', 500, 'center');
    [['Mute', C.ink], ['Camera', C.ink], ['Hang up', C.red]].forEach(([l, c], i) => {
      const X = W * (.2 + i * .3); x.fillStyle = c; rr(x, X - u * 11, m + u * 42, u * 22, u * 22, u * 6, c);
      x.strokeStyle = '#fff'; x.lineWidth = u * 1.6; x.beginPath();
      if (i === 0) { x.roundRect(X - u * 2.6, m + u * 46.5, u * 5.2, u * 8, u * 2.6); x.moveTo(X - u * 5, m + u * 53); x.arc(X, m + u * 53, u * 5, Math.PI, 0, true); x.moveTo(X, m + u * 58); x.lineTo(X, m + u * 60); }
      if (i === 1) { x.roundRect(X - u * 6.5, m + u * 48.5, u * 9, u * 9, u * 1.6); x.moveTo(X + u * 2.5, m + u * 52); x.lineTo(X + u * 6.5, m + u * 49.5); x.lineTo(X + u * 6.5, m + u * 56.5); x.lineTo(X + u * 2.5, m + u * 54); }
      if (i === 2) { x.moveTo(X - u * 4, m + u * 49); x.lineTo(X + u * 4, m + u * 57); x.moveTo(X + u * 4, m + u * 49); x.lineTo(X - u * 4, m + u * 57); }
      x.stroke(); txt(x, l, X, m + u * 72, u * 4.6, C.ink, 500, 'center');
    });
    x.fillStyle = 'rgba(21,20,15,.1)'; x.fillRect(u * 8, m + u * 80, W - u * 16, u * .4);
    txt(x, 'Volume', u * 8, m + u * 92, u * 4.8, C.ink);
    rr(x, u * 32, m + u * 88.6, W - u * 40, u * 3, u * 1.5, '#dddacf'); rr(x, u * 32, m + u * 88.6, (W - u * 40) * .62, u * 3, u * 1.5, C.red);
    hole(x, W, u);
  },
  p(x, W, H, { z = 1 } = {}) {
    const u = W / 100; x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    const top = u * 24, h = W * 4 / 3; x.save(); x.beginPath(); x.rect(0, top, W, h); x.clip(); x.translate(0, top); harbor(x, W, h, z); x.restore();
    statusBar(x, W, u, '10:20', .8, '#fff');
    const by = top + h + u * 13;
    [['13', 1], ['26', 2], ['120', 9.2]].forEach(([l, v], i) => { const on = i === (z < 1.9 ? 0 : z < 9 ? 1 : 2); x.fillStyle = on ? C.white : '#2b2a26'; rr(x, W / 2 + (i - 1) * u * 17 - u * 7, by - u * 6, u * 14, u * 10, u * 3, on ? C.white : '#2b2a26'); txt(x, l, W / 2 + (i - 1) * u * 17, by + u * .7, u * 5, on ? C.ink : '#fff', 600, 'center'); });
    rr(x, W / 2 - u * 10, by + u * 13, u * 20, u * 20, u * 3, '#fff'); x.strokeStyle = C.blue; x.lineWidth = u * 1.4; rr(x, W / 2 - u * 7.4, by + u * 15.6, u * 14.8, u * 14.8, u * 1.6); x.stroke();
    hole(x, W, u);
  },
  g(x, W, H, s = {}) { // drawn sideways: the phone is held in landscape
    x.save(); x.translate(W, 0); x.rotate(Math.PI / 2); boatGame(x, H, W, s); x.restore();
  },
  // depth in metres below the quay, negative above it
  u(x, W, H, { m = -2, lamp = 0 } = {}) {
    const u = W / 100, wet = m > 0; x.fillStyle = wet ? '#07264f' : C.ink; x.fillRect(0, 0, W, H);
    statusBar(x, W, u, '3:15', .64, '#fff');
    txt(x, wet ? 'Depth' : 'Height', u * 8, u * 30, u * 7, '#cfd8e6');
    txt(x, Math.abs(m).toFixed(1), u * 6, u * 66, u * 40, '#fff', 600); txt(x, 'm', W - u * 8, u * 66, u * 14, '#cfd8e6', 500, 'right');
    const y0 = u * 80, h = H - u * 108; // scale of the fall
    x.fillStyle = 'rgba(255,255,255,.12)'; rr(x, u * 8, y0, u * 14, h, u * 3, 'rgba(255,255,255,.12)');
    const zero = y0 + h * .25; x.fillStyle = C.yellow; x.fillRect(u * 8, zero, W - u * 16, u * .7); txt(x, 'Surface', W - u * 8, zero - u * 2.4, u * 5, C.yellow, 500, 'right');
    const my = lerp(y0, y0 + h, (m + 2) / 8); rr(x, u * 5, my - u * 2.4, u * 20, u * 4.8, u * 1.6, C.red);
    [['Water', wet ? '7 °C' : 'none'], ['Air', '4 °C'], ['Light', lamp > .1 ? 'on' : 'off']].forEach(([a, b], i) => { txt(x, a, u * 32, zero + u * (14 + i * 14), u * 6, '#cfd8e6'); txt(x, b, W - u * 8, zero + u * (14 + i * 14), u * 6, '#fff', 600, 'right'); });
    rr(x, u * 8, H - u * 20, W - u * 16, u * 13, u * 4, lamp > .1 ? C.yellow : '#3a3933'); txt(x, 'Flashlight', W / 2, H - u * 11.4, u * 5.6, lamp > .1 ? C.ink : '#fff', 600, 'center');
  },
  // gone: how many of the eight apps have left. ink: how far the rest have turned into plain squares
  n(x, W, H, { gone = 0, ink = 0 } = {}) {
    const u = W / 100; x.fillStyle = C.white; x.fillRect(0, 0, W, H);
    statusBar(x, W, u, '9:00', .9, C.ink);
    txt(x, '9:00', u * 8, u * 38, u * 24, C.ink, 600); txt(x, 'Tuesday', u * 9, u * 48, u * 6, '#6d6a60');
    const s = W / 4, y0 = H - s * 4;
    APPS.forEach(([name, keep, icon], i) => {
      const cx = i % 4, cy = i >> 2, X = cx * s, Y = y0 + cy * s;
      const k = keep ? 0 : clamp(gone - APPS.slice(0, i).filter(a => !a[1]).length), g = lerp(s * .13, 0, ease(ink));
      if (!keep && k >= 1) return;
      x.save(); x.globalAlpha = 1 - k; x.translate(X + s / 2, Y + s / 2); x.scale(1 - k * .5, 1 - k * .5); x.translate(-s / 2, -s / 2);
      rr(x, g, g, s - 2 * g, s - 2 * g, lerp(s * .16, 0, ease(ink)), keep ? C.blue : ['#c9c5b8', '#b9b4a5'][i % 2]);
      x.strokeStyle = '#fff'; x.fillStyle = '#fff'; x.lineWidth = s * .045; x.lineCap = x.lineJoin = 'round'; x.globalAlpha *= 1 - ink * .0;
      x.translate(s * .28, s * .28); x.scale(s * .44 / 24, s * .44 / 24); x.lineWidth = 2; x.stroke(new Path2D(icon));
      x.restore();
    });
    hole(x, W, u);
  },
};
// Sixteen apps. The eight that stay sit on the blue squares of flag N. Icon paths on a 24 grid (Lucide, ISC licence)
const APPS = [
  ['Phone', 1, 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z'],
  ['Feed', 0, 'M4 6h16M4 12h16M4 18h10'], ['Messages', 1, 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'],
  ['Clips', 0, 'M6 3l14 9-14 9V3z'],
  ['Shopping', 0, 'M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0'],
  ['Maps', 1, 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0zM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0z'],
  ['News', 0, 'M4 4h13v16H6a2 2 0 0 1-2-2zM17 9h3v9a2 2 0 0 1-2 2M8 8h5M8 12h5M8 16h5'],
  ['Camera', 1, 'M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3zM15 13a3 3 0 1 1-6 0 3 3 0 0 1 6 0z'],
  ['Music', 1, 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z'],
  ['Games', 0, 'M6 12h4M8 10v4M15 13h.01M18 11h.01M6 6h12a4 4 0 0 1 4 4v5a3 3 0 0 1-5 2l-1-1H8l-1 1a3 3 0 0 1-5-2v-5a4 4 0 0 1 4-4z'],
  ['Notes', 1, 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z'],
  ['Dating', 0, 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z'],
  ['Stocks', 0, 'M3 17l6-6 4 4 8-8M14 7h7v7'], ['Clock', 1, 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM12 6v6l4 2'],
  ['Mail', 0, 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6'],
  ['Wallet', 1, 'M20 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5M17 13h.01'],
];

/* ---------- the harbor photograph. z is the zoom, 1 at 13 mm and 18.5 at 240 mm ---------- */
const AIM = [617, 566]; // the face on the ferry
function harbor(x, W, H, z = 1) {
  const S = Math.max(W, H) / 1000, k = S * z;
  // hold the frame inside the scene, and close in on the ferry as the zoom grows
  const t = Math.log(z) / Math.log(18.5), half = [W / k / 2, H / k / 2], c = [500, 500].map((v, i) => {
    const w = (1 / z - 1 / 18.5) / (1 - 1 / 18.5); return lerp(AIM[i], v, w);
  });
  x.save(); x.scale(k, k); x.translate(half[0] - c[0], half[1] - c[1]);
  const P = (color, ...pts) => { x.fillStyle = color; x.beginPath(); pts.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.fill(); };
  const R = (color, a, b, w, h) => { x.fillStyle = color; x.fillRect(a, b, w, h); };
  const O = (color, a, b, r, q = r) => { x.fillStyle = color; x.beginPath(); x.ellipse(a, b, r, q, 0, 0, 7); x.fill(); };
  let g = x.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#7fbfe0'); g.addColorStop(1, '#f6e7c4'); x.fillStyle = g; x.fillRect(-200, -200, 1400, 800);
  // clouds with a shaded underside
  [[180, 210, 1.1], [760, 150, 1.5], [470, 330, .8], [960, 330, .9]].forEach(([a, b, s]) => {
    O('#dfe6e2', a, b + 9 * s, 78 * s, 15 * s); O('#fff', a, b, 74 * s, 15 * s); O('#fff', a - 24 * s, b - 14 * s, 30 * s, 20 * s); O('#fff', a + 18 * s, b - 20 * s, 34 * s, 26 * s);
  });
  // far hills, near headland, lighthouse
  x.fillStyle = '#a9c3c4'; x.beginPath(); x.moveTo(-200, 560); x.bezierCurveTo(0, 470, 120, 500, 240, 520); x.bezierCurveTo(380, 440, 520, 470, 640, 525); x.bezierCurveTo(800, 480, 1000, 500, 1200, 540); x.lineTo(1200, 570); x.lineTo(-200, 570); x.fill();
  x.fillStyle = '#5f8f72'; x.beginPath(); x.moveTo(-200, 480); x.bezierCurveTo(0, 440, 120, 480, 210, 520); x.bezierCurveTo(270, 545, 320, 556, 380, 566); x.lineTo(-200, 580); x.fill();
  x.fillStyle = '#4b7a60'; x.beginPath(); x.moveTo(-200, 540); x.bezierCurveTo(0, 520, 160, 545, 380, 566); x.lineTo(-200, 580); x.fill();
  P('#fff', [226, 530], [230, 452], [250, 452], [254, 530]); P('#d9dcd6', [243, 530], [243, 452], [250, 452], [254, 530]);
  P(C.red, [228.3, 486], [229.3, 468], [250.7, 468], [251.7, 486]); P(C.red, [226.4, 520], [227.3, 503], [252.7, 503], [253.6, 520]);
  R(C.ink, 227, 448, 26, 4); R('#ffe9a0', 232, 434, 16, 14); R(C.ink, 239.4, 434, 1.2, 14); P(C.red, [229, 434], [240, 424], [251, 434]);
  // sea
  g = x.createLinearGradient(0, 562, 0, 1000); g.addColorStop(0, '#7fb0bd'); g.addColorStop(.25, '#2f7f9e'); g.addColorStop(1, '#0d4a78'); x.fillStyle = g; x.fillRect(-200, 562, 1400, 640);
  for (let i = 0; i < 260; i++) { // light on the water, wider as it nears
    const q = (i * 0.61803) % 1, d = ((i * 0.7548) % 1) ** 1.8, Y = 565 + d * 420, w = 3 + d * 60; x.fillStyle = i % 3 ? 'rgba(255,255,255,.22)' : 'rgba(8,50,90,.25)'; x.fillRect(-100 + q * 1200 - w / 2, Y, w, .5 + d * 3.4);
  }
  // town on the right
  R('#c9c1ad', 806, 540, 400, 40); R('#a89f89', 806, 566, 400, 14);
  [[812, 44, 62, C.red], [856, 36, 84, '#fff'], [892, 48, 70, C.yellow], [940, 40, 98, '#e9e2d0'], [980, 60, 78, C.blue]].forEach(([a, w, h, c2], i) => {
    R(c2, a, 540 - h, w, h); R('rgba(20,20,15,.14)', a + w * .72, 540 - h, w * .28, h); P('#6b4a3c', [a - 2, 540 - h], [a + w / 2, 540 - h - 20], [a + w + 2, 540 - h]);
    for (let r = 0; r < Math.floor(h / 22); r++) for (let q = 0; q < 2; q++) { R('#fff', a + 6 + q * w * .44, 540 - h + 8 + r * 21, w * .28, 12); R('#35566b', a + 7 + q * w * .44, 540 - h + 9 + r * 21, w * .28 - 2, 10); }
  });
  // the ferry
  x.save();
  O('rgba(8,45,80,.45)', 610, 604, 122, 4);
  P('#fff', [492, 576], [732, 576], [712, 604], [506, 604]); P(C.red, [499, 591], [721.5, 591], [712, 604], [506, 604]); P('rgba(20,20,15,.12)', [492, 576], [732, 576], [731, 578.4], [493, 578.4]);
  R('#fff', 520, 556, 78, 20); R('#e3e3dc', 520, 573, 78, 3); R('#fff', 534, 540, 42, 16); R('#e3e3dc', 534, 553, 42, 3); R('#35566b', 538, 543, 34, 7);
  for (let i = 0; i < 6; i++) O('#35566b', 527 + i * 12, 565, 3); for (let i = 0; i < 12; i++) O('#35566b', 510 + i * 17.4, 584, 2);
  P(C.yellow, [546, 540], [548, 522], [562, 522], [564, 540]); R(C.ink, 548, 519, 14, 4); R(C.blue, 547.4, 528, 15.2, 5);
  // mast with the hoist: H, O, Y
  R(C.ink, 589.4, 490, 1.2, 66); x.strokeStyle = C.ink; x.lineWidth = .35; x.beginPath(); x.moveTo(590, 491); x.lineTo(724, 575); x.moveTo(590, 491); x.lineTo(541, 540); x.stroke();
  ['h', 'o', 'y'].forEach((l, i) => flagPaint(x, l, 590.6, 493 + i * 12.6, 13, 11.4));
  // passengers at the rail
  const person = (a, coat, hair, skin, s = 1) => { x.save(); x.translate(a, 576); x.scale(s, s); rr(x, -3.4, -11.5, 6.8, 12, 2.6, coat); O(skin, 0, -14.2, 2.1, 2.5); x.fillStyle = hair; x.beginPath(); x.ellipse(0, -15.2, 2.35, 2, 0, Math.PI, 0); x.fill(); x.restore(); };
  person(640, C.blue, '#3a2a1e', '#d9a07c'); person(649, C.red, '#c9b27a', '#e8b795', .92); person(676, '#6b7a55', '#231a16', '#8a5a3c', 1.02); person(690, C.ink, '#e8e4da', '#dca784', .96);
  // the one in the yellow coat, taking your picture with a Hoy P
  x.save(); x.translate(617, 576);
  rr(x, -4.6, -11.6, 9.2, 11.6, [3, 3, .6, .6], C.yellow); x.fillStyle = 'rgba(160,110,0,.28)'; x.beginPath(); x.roundRect(1.2, -11.6, 3.4, 11.6, [0, 3, .6, 0]); x.fill();
  R('#b98a00', -.12, -10.6, .24, 11); [-8, -5.4, -2.8].forEach(b => O(C.ink, .7, b, .22));
  O(C.yellow, 0, -13.9, 3.3, 3.5); O('#e0a900', 0, -13.6, 2.7, 3); O('#8a4b2d', 0, -13.4, 2.25, 2.7); O('#231a16', 0, -15.1, 2.1, 1.05);
  O('#231a16', .95, -13.8, .26); O('#fff', 1.03, -13.88, .08); x.strokeStyle = '#231a16'; x.lineWidth = .2; x.lineCap = 'round'; x.beginPath(); x.arc(.1, -12.6, .8, .3, 2.6); x.stroke();
  // arms and phone, covering one eye
  x.strokeStyle = '#e6b400'; x.lineWidth = 2; x.beginPath(); x.moveTo(-3.6, -8.6); x.lineTo(-4.2, -11.2); x.lineTo(-2.6, -12.9); x.moveTo(3.6, -8.6); x.lineTo(3, -10.6); x.lineTo(.5, -11.4); x.stroke();
  O('#8a4b2d', -2.6, -13, .8); O('#8a4b2d', .4, -11.6, .8);
  rr(x, -2.5, -16.1, 2.5, 5.1, .42, C.blue); rr(x, -1.98, -15.4, 1.46, 1.46, .22, '#fff'); [[-1.6, -15.02], [-.9, -15.02], [-1.6, -14.32]].forEach(([a, b]) => { O(C.ink, a, b, .26); O('#5b8fc4', a - .06, b - .06, .08); });
  x.restore();
  // rail in front of everyone
  x.strokeStyle = '#fff'; x.lineWidth = .7; x.beginPath(); x.moveTo(600, 570.5); x.lineTo(728, 570.5); x.moveTo(600, 573.6); x.lineTo(729, 573.6); x.stroke(); x.lineWidth = .5; for (let a = 604; a < 730; a += 7) { x.beginPath(); x.moveTo(a, 570.5); x.lineTo(a, 577); x.stroke(); }
  // life ring
  x.strokeStyle = C.red; x.lineWidth = 1.4; x.beginPath(); x.arc(629.5, 573, 2.4, 0, 7); x.stroke(); x.strokeStyle = '#fff'; x.setLineDash([1, 2.77]); x.stroke(); x.setLineDash([]);
  x.restore();
  // small boats, gulls, quay in the foreground
  [[330, 628, 1], [410, 596, .5], [180, 604, .6]].forEach(([a, b, s]) => { P(C.ink, [a - 1 * s, b], [a - 1 * s, b - 62 * s], [a + 1 * s, b - 62 * s], [a + 1 * s, b]); P('#fff', [a + 3 * s, b - 60 * s], [a + 34 * s, b - 6 * s], [a + 3 * s, b - 6 * s]); P(C.red, [a - 3 * s, b - 50 * s], [a - 22 * s, b - 6 * s], [a - 3 * s, b - 6 * s]); P(C.blue, [a - 28 * s, b - 3 * s], [a + 38 * s, b - 3 * s], [a + 26 * s, b + 9 * s], [a - 20 * s, b + 9 * s]); });
  x.strokeStyle = C.ink; x.lineWidth = 2.2; x.lineCap = 'round'; [[330, 330, 14], [372, 306, 10], [700, 380, 9], [120, 330, 9]].forEach(([a, b, s]) => { x.lineWidth = s / 6; x.beginPath(); x.moveTo(a - s, b - s * .2); x.quadraticCurveTo(a - s * .4, b - s * .7, a, b); x.quadraticCurveTo(a + s * .4, b - s * .7, a + s, b - s * .2); x.stroke(); });
  P('#8b8371', [-200, 900], [420, 850], [560, 1200], [-200, 1200]); P('#6f6857', [420, 850], [450, 850], [600, 1200], [560, 1200]); P('#9b937f', [-200, 890], [416, 842], [450, 850], [420, 858], [-200, 908]);
  R(C.ink, 250, 800, 34, 56); O(C.ink, 267, 800, 26, 9); O('#3a382f', 267, 797, 26, 9);
  x.strokeStyle = '#e8d9ae'; x.lineWidth = 8; x.beginPath(); x.arc(267, 836, 24, .1, Math.PI - .1); x.stroke(); x.beginPath(); x.moveTo(290, 838); x.bezierCurveTo(420, 880, 520, 760, 640, 700); x.lineWidth = 6; x.stroke(); x.lineWidth = 3; x.beginPath(); x.moveTo(640, 700); x.lineTo(728, 588); x.stroke();
  x.restore();
}

/* ---------- the game on Hoy G. d is distance travelled, v the speed 0 to 1 ---------- */
const gateX = i => Math.sin(i * 1.9) * 2.1 + Math.sin(i * .7) * 1.1;
function boatGame(x, W, H, { d = 0, v = 0 } = {}) {
  const hz = H * .36, f = H * .92, cam = 1.55, G = 9, at = i => i * G;
  const gi = d / G, i0 = Math.floor(gi), path = q => lerp(gateX(Math.floor(q)), gateX(Math.floor(q) + 1), ease(q - Math.floor(q)));
  const cx = path(gi + .35), bx = path(gi + .5), lean = path(gi + .75) - path(gi + .25);
  const X = (a, z) => W / 2 + (a - cx) * f / z, Y = z => hz + cam * f / z;
  x.fillStyle = '#ffdf73'; x.fillRect(0, 0, W, hz + 1);
  x.fillStyle = C.red; x.beginPath(); x.arc(W * .7 - cx * W * .01, hz, H * .19, Math.PI, 0); x.fill();
  x.fillStyle = '#e8a94a'; x.beginPath(); x.moveTo(0, hz); for (let i = 0; i <= 24; i++) x.lineTo(i / 24 * W, hz - H * (.03 + .045 * Math.abs(Math.sin(i * 1.3 + 1)))); x.lineTo(W, hz); x.fill();
  x.fillStyle = C.blue; x.fillRect(0, hz, W, H - hz);
  // wave rows move with distance, so the sea reads as speed
  for (let r = 60; r >= 0; r--) { const z = 2 + r * 1.1 - (d % 2.2); if (z < 1.7) continue; const y = Y(z), h = Math.max(1, f / z * .055); x.fillStyle = (r + Math.floor(d / 2.2) * 2) % 2 ? '#1c5cb8' : '#0b3f8e'; for (let q = -7; q <= 7; q++) x.fillRect(X(q * 2.4 + (r + Math.floor(d / 2.2) * 2) % 5 * .5 + cx * .0, z) - f / z * .5, y, f / z * 1.05, h); }
  for (let i = i0 + 12; i > i0; i--) { // buoy gates
    const z = at(i) - d + 2.6; if (z < 1.9) continue; const s = f / z, y = Y(z);
    [[-1.25, C.red], [1.25, C.yellow]].forEach(([o, c]) => { const a = X(gateX(i) + o, z);
      x.fillStyle = 'rgba(4,28,70,.5)'; x.beginPath(); x.ellipse(a, y, s * .34, s * .07, 0, 0, 7); x.fill();
      x.fillStyle = c; x.beginPath(); x.moveTo(a - s * .27, y); x.lineTo(a - s * .1, y - s * .72); x.lineTo(a + s * .1, y - s * .72); x.lineTo(a + s * .27, y); x.fill();
      x.fillStyle = '#fff'; x.fillRect(a - s * .185, y - s * .42, s * .37, s * .14); x.fillStyle = C.ink; x.fillRect(a - s * .02, y - s * .95, s * .04, s * .24); });
  }
  // boat from behind
  const z = 3.1, s = f / z, a = X(bx, z), y = Y(z) + s * .02; x.save(); x.translate(a, y); x.rotate(clamp(lean * .16, -.3, .3));
  x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.moveTo(-s * .4, 0); x.quadraticCurveTo(-s * (1 + v), s * .35, -s * (1.3 + v), s * 1.1); x.lineTo(-s * .35, s * 1.1); x.lineTo(0, s * .12); x.lineTo(s * .35, s * 1.1); x.lineTo(s * (1.3 + v), s * 1.1); x.quadraticCurveTo(s * (1 + v), s * .35, s * .4, 0); x.fill();
  const poly = (c, ...p) => { x.fillStyle = c; x.beginPath(); p.forEach(([m, n], i) => x[i ? 'lineTo' : 'moveTo'](m * s, n * s)); x.fill(); };
  poly('#fff', [-.52, -.42], [.52, -.42], [.38, .06], [-.38, .06]); poly('#d6d9dc', [.2, -.42], [.52, -.42], [.38, .06], [.16, .06]); poly(C.red, [-.55, -.5], [.55, -.5], [.52, -.38], [-.52, -.38]);
  rr(x, -.12 * s, -.34 * s, .24 * s, .36 * s, .05 * s, C.ink); rr(x, -.2 * s, -.98 * s, .4 * s, .5 * s, .12 * s, C.yellow); x.fillStyle = C.red; x.beginPath(); x.arc(0, -1.08 * s, .17 * s, 0, 7); x.fill(); x.fillStyle = '#fff'; x.fillRect(-.17 * s, -1.1 * s, .34 * s, .05 * s);
  x.restore();
  // HUD, clear of the camera hole and the corners
  const u = H / 100; txt(x, String(Math.round(18 + v * 74)), u * 14, u * 91, u * 22, '#fff', 600); txt(x, 'knots', u * 15, u * 70, u * 6, '#fff');
  txt(x, `Gate ${Math.max(i0, 0)}`, W - u * 14, u * 17, u * 9, C.ink, 600, 'right'); txt(x, 'Buoy run', u * 14, u * 17, u * 9, C.ink, 600);
}

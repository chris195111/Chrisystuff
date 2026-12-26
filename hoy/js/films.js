// One scroll-linked film per page. Scroll position is the clock: each film is a function of p,
// from 0 at the top of the film to 1 at its end, so scrolling back plays it backwards.

const PI = Math.PI;
// Keyframes: [[p, {x: 1}], ...]. Values missing from a frame carry over. m holds overrides for tall screens.
function track(frames) {
  const fill = tall => { let v = {}; return frames.map(([p, o]) => { const { m, ...a } = o; v = { ...v, ...a, ...(tall && m) }; return [p, v]; }); };
  const sets = [fill(false), fill(true)];
  return (p, tall) => {
    const f = sets[+tall]; if (p <= f[0][0]) return f[0][1];
    for (let i = 1; i < f.length; i++) if (p <= f[i][0]) { const [a, A] = f[i - 1], [b, B] = f[i], t = ease(span(p, a, b)), o = {}; for (const k in B) o[k] = lerp(A[k] ?? B[k], B[k], t); return o; }
    return f[f.length - 1][1];
  };
}
// x and y are fractions of the half screen, so a pose holds its place at any window size
function pose(o, v, V) {
  o.position.set((v.x || 0) * V.w / 2, (v.y || 0) * V.h / 2, v.z || 0); o.rotation.set(v.rx || 0, v.ry || 0, v.rz || 0); o.scale.setScalar(v.s ?? 1);
}
const q = (root, s) => root.querySelector(s);
const put = (el, s) => { if (el && el.textContent !== s) el.textContent = s; };
// Where a point on a model lands on the screen, in pixels
const tmp = new T.Vector3();
function spot(o, V, x = 0, y = 0, z = 0) { o.updateWorldMatrix(true, false); tmp.set(x, y, z).applyMatrix4(o.matrixWorld).project(Studio.cam); return [(tmp.x + 1) / 2 * V.sw, (1 - tmp.y) / 2 * V.sh]; }

const FILMS = {
  /* ---------- landing: haul the rope and the phones go up like flags ---------- */
  landing: {
    units: [20, 19], build(root) {
      const S = Studio.stage, set = ORDER.map(k => { const o = phone(k), h = new T.Group(); h.add(o); S.add(h); return h; });
      const rope = new T.Mesh(new T.CylinderGeometry(.17, .17, 400, 10), new T.MeshStandardMaterial({ roughness: .9, map: (() => { const t = canvasTex(32, 32, (x, W) => { x.fillStyle = '#efe6cf'; x.fillRect(0, 0, W, W); x.strokeStyle = '#bfae85'; x.lineWidth = 7; for (let i = -1; i < 3; i++) { x.beginPath(); x.moveTo(-4, i * 16 + 20); x.lineTo(36, i * 16 - 2); x.stroke(); } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1, 260); return t; })() })); rope.castShadow = true; S.add(rope);
      const clips = ORDER.map(k => { const g = new T.Group(), H = LINES[k].dims[1] / 20; [1, -1].forEach(s => { const c = mesh(wall(1.5, .5, .5, .2, .1), metal('#d9b24a', .3)); c.position.set(0, s * (H + .42), 0); const f = mesh(face(1.3, .3, .1, .25), metal('#d9b24a', .3), false); f.position.set(0, s * (H + .42), 0); g.add(c, f); }); S.add(g); return g; });
      const A = phone('k', { finish: 'logo' }), B = phone('k', { finish: 'logo', copy: 2 }), mirror = new T.Group(); mirror.add(B); S.add(A, mirror);
      const hoist = track([[0, { i: 0 }], [.125, {}], [.16, { i: 1 }], [.205, {}], [.24, { i: 2 }], [.285, {}], [.32, { i: 3 }], [.365, {}], [.4, { i: 4 }], [.445, {}], [.48, { i: 5 }], [.535, {}], [.585, { i: 6 }]]);
      const solo = track([[.53, { x: .36, y: -2.3, s: 1.02, ry: PI - 1.1, rz: .25, m: { x: 0, s: .92 } }], [.6, { y: 0, ry: PI + .5, rz: .08 }], [.7, { ry: PI + .1, rz: 0 }], [.77, { x: .1, ry: PI - .5, s: .86, m: { x: -.48, s: .78 } }], [.86, { ry: PI + .38 }], [.92, { y: 2.4 }]]);
      const strip = q(root, '.strip'), go = q(root, '.g-o'), gy = q(root, '.g-y'), gw = q(root, '.g-w');
      return (p, V, vel) => {
        const { i } = hoist(p, V.tall), X = V.tall ? 0 : .42, gap = V.h * 1.02, swing = clamp(vel * 3, -.16, .16);
        const row = span(p, .87, .955), sc = V.tall ? .8 : .86;
        set.forEach((h, n) => {
          const o = h.children[0], y = (i - n) * gap; h.visible = clips[n].visible = Math.abs(y) < V.h * 1.1;
          h.position.set(X * V.w / 2, y, 0); h.scale.setScalar(sc); h.rotation.set(0, PI + (i - n) * 1.15 + .26, swing * (n % 2 ? -1 : 1));
          clips[n].position.set(X * V.w / 2, y, 0); clips[n].scale.setScalar(sc); clips[n].rotation.z = h.rotation.z;
          o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); if (n === 1) o.userData.fold(1);
          if (row > 0) { // all six together at the end
            const cols = V.tall ? 3 : 6, r = Math.floor(n / cols), c = n % cols, w = V.tall ? V.w * .29 : V.w * .148, e = ease(clamp(row * 1.9 - n * .16));
            h.visible = true; clips[n].visible = false; h.scale.setScalar(V.tall ? .5 : V.w * .0178); h.rotation.set(0, PI + lerp(-1.6, V.tall ? .18 : .32, e), 0);
            h.position.set((c - (cols - 1) / 2) * w, lerp(-V.h * 1.1, V.tall ? (r ? -V.h * .235 : V.h * .235) : -V.h * .19, e), 0);
          }
        });
        rope.visible = i < 6.4 && row === 0; rope.position.set(X * V.w / 2, (i % 1) * gap, -.62);
        strip.style.transform = `translateY(${-i * 1.02 * V.sh}px)`;
        const s = solo(p, V.tall); pose(A, s, V); A.visible = p > .53 && p < .93;
        const m = ease(span(p, .72, .79)); mirror.visible = p > .7 && p < .93; mirror.scale.set(-1, 1, 1); // a true mirror image, not a second phone
        const axis = V.tall ? 0 : .42; pose(B, { ...s, x: 0, y: 0 }, V); B.rotation.set(s.rx || 0, s.ry, s.rz); mirror.position.set((V.tall ? .48 : lerp(1.6, .74, m)) * V.w / 2 + (V.tall ? (1 - m) * V.w : 0), s.y * V.h / 2, 0);
        go.style.transform = `translateY(${(1 - ease(span(p, .545, .595))) * 101}%)`; gy.style.transform = `translateY(${(1 - ease(span(p, .705, .755))) * 101}%)`; gw.style.transform = `translateY(${(1 - ease(span(p, .865, .915))) * 101}%)`;
      };
    },
  },

  /* ---------- home: the six stand in a row, then the shelf slides past ---------- */
  home: {
    units: [20, 19], build(root) {
      const S = Studio.stage, set = ORDER.map(k => { const o = phone(k), h = new T.Group(); h.add(o); S.add(h); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); if (k === 'f') o.userData.fold(1); return h; });
      const strip = q(root, '.panes'), at0 = .055, a1 = .15, step = (1 - a1 - .03) / 5;
      const pan = track([[a1, { i: 0 }], ...[1, 2, 3, 4, 5].flatMap(n => [[a1 + step * (n - .62), { i: n - 1 }], [a1 + step * n, { i: n }]])]);
      return (p, V) => {
        const a = ease(span(p, at0, a1)), i = p < a1 ? lerp(-1, 0, a) : pan(p, V.tall).i, X = V.tall ? 0 : .4;
        strip.style.transform = `translateX(${-i * V.sw}px)`;
        set.forEach((h, n) => {
          const o = h.children[0], k = ORDER[n], d = n - i, cols = V.tall ? 3 : 6, r = Math.floor(n / cols), c = n % cols, land = k === 'g' ? 1 : 0;
          const rx = (c - (cols - 1) / 2) * (V.tall ? V.w * .29 : V.w * .148), ry = V.tall ? (r ? -V.h * .235 : V.h * .235) : -V.h * .19, rs = V.tall ? .5 : V.w * .0178;
          const px = X * V.w / 2 + d * V.w, ps = land ? (V.tall ? V.w * .053 : Math.min(.98, V.w * .031)) : (V.tall ? .84 : .98);
          h.position.set(lerp(rx, px, a), lerp(ry, 0, a), 0); h.scale.setScalar(lerp(rs, ps, a)); h.visible = Math.abs(h.position.x) < V.w * .85;
          // back to front as it arrives, on past front as it leaves
          h.rotation.set(0, lerp(-.34, clamp(d, -1, 1) * -1.9 - (land ? .28 : .36), a), 0); o.rotation.z = land * PI / 2 * a;
          o.userData.screen({ k: { t: .42, lock: 1 }, f: { t: .2 }, p: { z: lerp(1.2, 7, clamp(1 - d)) }, g: { d: 40 + (1 - d) * 60, v: .6 }, u: { m: -1.2 }, n: {} }[k]);
        });
      };
    },
  },

  /* ---------- Hoy K: two days pass on the screen, then the phone comes apart ---------- */
  k: {
    units: [20, 19], build(root) {
      const o = phone('k', { hero: true }), P = o.userData.part; Studio.stage.add(o);
      const move = track([
        [0, { x: .3, y: 0, s: 1.02, rx: .04, ry: -.52, rz: .05, m: { x: 0, s: .95 } }], [.12, { ry: -.3 }], [.2, { x: .36, ry: -.1, rz: 0, rx: 0, s: 1.12, m: { x: 0, s: 1.02 } }], [.42, { ry: .12 }],
        [.54, { x: .41, y: .01, s: .72, rx: .3, ry: PI - .98, rz: .06, m: { x: 0, y: .02, s: .54 } }], [.76, { ry: PI - .84, rx: .26 }], [.88, { x: .36, y: 0, s: 1.02, rx: 0, ry: PI + .38, rz: 0, m: { x: 0, s: .95 } }], [1, { ry: PI + .12 }]]);
      const apart = { back: -11.4, screws: -14.2, cams: -4.6, battery: -3.6, speaker: -3.4, haptic: -3.4, board: -3.4, chassis: 2.2, front: 8.6 };
      const tags = [...root.querySelectorAll('[data-part]')], half = q(root, '.half'), day = q(root, '.day'), pct = q(root, '.pct'), fill = q(root, '.charge i');
      return (p, V) => {
        pose(o, move(p, V.tall), V);
        const t = span(p, .17, .42), e = ease(span(p, .47, .6)) * (1 - ease(span(p, .76, .87)));
        o.userData.screen({ t, lock: 1 - ease(span(p, .13, .18)) });
        for (const k in apart) { const m = P[k]; m.position.z = m.userData.z + apart[k] * e; }
        P.screws.visible = e > .01;
        Studio.wall.position.z = -6 - 10 * e; half.style.transform = `translateX(${ease(span(p, .43, .52)) * (1 - ease(span(p, .8, .88))) * 101}%)`;
        const min = Math.round(lerp(480, 2820, t) / 5) * 5, h = Math.floor(min / 60) % 24; put(day, `${min >= 1440 ? 'Saturday' : 'Friday'} ${(h + 11) % 12 + 1}:${String(min % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`); const b = Math.round(lerp(100, 11, t)); put(pct, b + '%'); fill.style.transform = `scaleX(${b / 100})`;
        const on = clamp((e - .82) * 6);
        tags.forEach(el => { const m = P[el.dataset.part], [ox, oy] = (el.dataset.at || '0 0').split(' ').map(Number); el.style.opacity = on; if (on) { const [x, y] = spot(m, V, ox, oy, 0); el.style.transform = `translate(${x}px,${y}px)`; } });
      };
    },
  },

  /* ---------- Hoy F: the phone and the flag behind it unfold together ---------- */
  f: {
    units: [20, 19], build(root) {
      const o = phone('f'), table = new T.Group(), P = o.userData.part; o.rotation.order = 'YXZ'; table.add(o); Studio.stage.add(table);
      const move = track([
        [0, { x: .38, y: -.47, s: 1.15, rx: 0, ry: .42, rz: PI, tilt: 0, f: 0, fl: 0, m: { x: 0, s: 1.02 } }], [.13, { ry: .24 }], [.27, { y: -.2, s: 1.02, rx: -1.1, ry: -.5, rz: 0, tilt: .3, f: .42, m: { s: .9 } }], [.34, { f: .583, rx: -PI / 2, y: -.3, ry: -.78, tilt: .46, fl: 1 }], [.47, { ry: -.42 }],
        [.51, { fl: 0 }], [.6, { x: .38, y: 0, rx: 0, ry: -.3, tilt: 0, f: 1, s: 1.02, m: { x: 0, y: 0, s: .92 } }], [.7, { ry: .1 }], [.82, { ry: PI + .3 }], [.93, { ry: PI + .06 }], [1, { ry: PI - .1 }]]);
      const low = q(root, '.low'), dia = q(root, '.diamond'), deg = q(root, '.deg');
      return (p, V) => {
        const v = move(p, V.tall); pose(o, v, V); table.position.copy(o.position); o.position.set(0, 0, 0); table.rotation.x = v.tilt; o.userData.fold(v.f); P.floor.opacity = v.fl * .5; Studio.wall.material.opacity = .26 * (1 - v.fl);
        dia.style.transform = `translateY(${(1 - clamp(v.f / .583)) * 23.5}%)`; o.userData.screen({ t: span(p, .3, .7) });
        // the lower triangle swings on the fold line exactly as far as the phone has opened
        const a = v.f * PI; low.style.transform = `scaleY(${-Math.cos(a)})`; low.style.filter = `brightness(${1 - .16 * Math.sin(a)})`;
        put(deg, Math.round(v.f * 180) + '°');
      };
    },
    leave() { const o = phone('f'); o.rotation.order = 'XYZ'; o.userData.part.floor.opacity = 0; Studio.wall.material.opacity = .26; },
  },

  /* ---------- Hoy P: the white square on the flag opens into the photograph ---------- */
  p: {
    units: [20, 19], build(root) {
      const o = phone('p'), P = o.userData.part; Studio.stage.add(o);
      const move = track([[0, { x: .38, y: 0, s: 1.02, rx: .03, ry: PI + .5, rz: -.04, m: { x: 0, s: .93 } }], [.145, { ry: PI, rz: 0, rx: 0 }], [.72, { ry: 0 }], [.8, { ry: 0 }], [.86, { ry: .3 }], [.93, { ry: PI - .4 }], [1, { ry: PI + .32 }]]);
      const print = q(root, '.print'), cv = q(root, '.print canvas'), x = cv.getContext('2d'), mm = q(root, '.mm'), dots = [...root.querySelectorAll('.lenses span')]; let key = '';
      return (p, V) => {
        const s = move(p, V.tall), z = Math.exp(Math.log(18.5) * ease(span(p, .26, .64))); pose(o, s, V);
        const open = ease(span(p, .15, .25)), shut = ease(span(p, .74, .82)), show = p > .15 && p < .83; o.visible = p < .245 || p > .735;
        o.userData.screen({ z: p < .5 ? 1 : 18.5 }); print.style.visibility = show ? 'visible' : 'hidden';
        if (show) { // from the camera square, to a full print, to the viewfinder on the front
          const [w, h] = o.userData.dims, c = s.s * V.px * (Studio.cam.position.z / (Studio.cam.position.z - .5 * s.s)), cx = V.sw * (1 + (s.x || 0)) / 2, cy = V.sh * (1 - (s.y || 0)) / 2;
          const big = V.tall ? Math.min(V.sw - 24, V.sh - 24) : Math.min(V.sh * .88, V.sw * .54), sw = (w - .48) * c, vh = sw * 4 / 3, top = cy - (h / 2 - .24) * c + sw * .24;
          const A = { x: cx, y: cy - (h / 2 - 4.35) * c, w: 4.9 * c, h: 4.9 * c, b: .5, r: .14 }, B = { x: cx, y: V.sh / 2, w: big, h: big, b: .035, r: .012 }, D = { x: cx, y: top + vh / 2, w: sw, h: vh, b: 0, r: 0 };
          const [f, g, t] = p < .5 ? [A, B, open] : [B, D, shut], r = {}; for (const k in f) r[k] = lerp(f[k], g[k], t);
          print.style.cssText = `visibility:visible;width:${r.w}px;height:${r.h}px;transform:translate(${r.x - r.w / 2}px,${r.y - r.h / 2}px);border-radius:${r.r * r.w}px;padding:${r.b * r.w}px`;
          const iw = r.w * (1 - 2 * r.b), ih = r.h - 2 * r.b * r.w; cv.style.opacity = clamp((open - .1) * 4);
          if (iw > 8) { const d = Math.min(devicePixelRatio || 1, 2), k2 = [Math.round(iw * d), Math.round(ih * d), z.toFixed(3)].join(); if (k2 !== key) { key = k2; cv.width = Math.round(iw * d); cv.height = Math.round(ih * d); harbor(x, cv.width, cv.height, z); } }
        }
        const f = 13 * z; put(mm, Math.round(f) + ' mm'); const on = f < 25 ? 0 : f < 119 ? 1 : 2; dots.forEach((d, i) => d.classList.toggle('on', i === on));
      };
    },
  },

  /* ---------- Hoy G: scroll is the throttle ---------- */
  g: {
    units: [20, 17], build(root) {
      const o = phone('g'), P = o.userData.part; Studio.stage.add(o); let v = 0;
      const move = track([
        [0, { x: .38, y: 0, s: 1, rx: .16, ry: -.42, rz: PI / 2, m: { x: 0, s: .9 } }], [.12, { ry: -.2 }], [.2, { x: .4, rx: 0, ry: -.06, s: 1, m: { x: 0, s: .92 } }], [.38, { ry: .06 }],
        [.46, { x: .39, rx: .98, ry: .1, s: .94, y: -.04, m: { x: 0, s: .86 } }], [.55, { rx: .82, ry: -.12 }], [.64, { rx: 0, ry: 0, s: .74, y: -.42, x: .4, m: { x: 0, s: .64, y: -.5 } }], [.77, {}], [.87, { x: .38, y: 0, s: 1.02, ry: PI - .3, rz: PI / 2 - .12, m: { x: 0, s: .86 } }], [1, { ry: PI + .2, rz: PI / 2 + .04 }]]);
      const stripes = q(root, '.stripes'), kn = q(root, '.knots'), hz = q(root, '.frames'), temp = q(root, '.temp'), hzl = q(root, '.hz');
      return (p, V, vel) => {
        const at = move(p, V.tall); pose(o, V.tall ? { ...at, s: at.s * V.w / 17.4 } : at, V); v = lerp(  // on tall screens the phone is sized to the width
          v, clamp(Math.abs(vel) * 26), .12);
        o.userData.screen({ d: p * 760, v }); P.fan.rotation.z = -p * 260;
        const sq = span(p, .45, .57); P.trig0.position.x = 3.9 + .1 - .16 * clamp(Math.sin(sq * PI * 4)); P.trig1.position.x = 3.9 + .1 - .16 * clamp(-Math.sin(sq * PI * 4));
        const n = lerp(6, 16, ease(span(p, .64, .75)) * (1 - ease(span(p, .79, .86)))); stripes.style.setProperty('--n', n); stripes.style.setProperty('--shift', (V.tall ? 0 : 0) + (span(p, .12, .42) * 12 % 2));
        put(kn, Math.round(18 + v * 74) + ' knots'); put(hz, Math.round(n) + ' pictures'); put(hzl, n > 15.5 ? '165 Hz' : n < 6.5 ? '60 Hz' : Math.round(n * 10) + ' Hz'); put(temp, Math.round(lerp(47, 41, ease(span(p, .84, .97)))) + ' °C');
        return v > .004; // keep drawing while the boat slows down
      };
    },
  },

  /* ---------- Hoy U: down the page is down the quay ---------- */
  u: {
    units: [20, 19], build(root) {
      const o = phone('u'), P = o.userData.part; Studio.stage.add(o);
      const world = q(root, '.world'), deep = q(root, '.deep'), beam = q(root, '.beam'), ht = q(root, '.ht'), dp = q(root, '.dp'), bub = q(root, '.bubbles');
      const HIT = .3, side = track([[0, { x: .42, m: { x: .16 } }], [.1, {}], [HIT, { x: .22, m: { x: -.02 } }], [.46, { x: .52, m: { x: .32 } }], [1, {}]]);
      const spin = track([[0, { rx: .06, ry: PI + .44, rz: -.08 }], [.1, {}], [HIT, { rx: .1, ry: PI * 2 - .5, rz: .5 }], [.4, { ry: PI * 2 + .35, rz: -.75 }], [.52, { ry: PI * 2 - .3, rz: -.16, rx: 0 }], [.75, { ry: PI * 2 + .25, rz: .12 }], [.85, { ry: PI * 3 + .62, rz: -.3, rx: .12 }], [1, { ry: PI * 3 + .5, rz: -.24 }]]);
      return (p, V) => {
        const H = V.sh, s = V.tall ? .74 : .86, fall = span(p, .1, HIT) ** 2; // distance grows with the square of time, as it does
        const bounce = p > HIT && p < .42 ? Math.sin(span(p, HIT, .42) * PI) * .34 : 0, sink = span(p, .4, .5) ** 1.6 * .95 + span(p, .5, .75) * 2.55;
        const shift = 1.17 * fall + (p > .4 ? sink : 0); world.style.transform = `translateY(${-shift * H}px)`;
        const r = spin(p, V.tall); pose(o, { ...r, s, x: side(p, V.tall).x, y: bounce }, V);
        const surface = 2.62 - .5, m = shift < surface ? -2 * (1 - Math.min(1, shift / 1.17)) : (shift - surface) / (1.17 + .95 + 2.55 - surface) * 6;
        const lamp = span(p, .855, .89), wet = m > 0; o.userData.screen({ m: Math.round(m * 10) / 10, lamp });
        put(ht, Math.max(0, -m).toFixed(1) + ' m'); put(dp, Math.max(0, m).toFixed(1) + ' m');
        deep.style.opacity = wet ? clamp(m / 6) ** 1.3 * .93 : 0; Studio.key.intensity = lerp(LIGHT, .5, wet ? clamp(m / 6) : 0); Studio.scene.environmentIntensity = 1; Studio.wall.visible = p < .43 && p > HIT - .1 ? false : !wet;
        o.traverse(c => { if (c.material && 'envMapIntensity' in c.material && c.material.blending !== T.AdditiveBlending) c.material.envMapIntensity = lerp(1, .3, wet ? clamp(m / 6) : 0); });
        P.lamp.userData.lamp.emissiveIntensity = lamp * 2; beam.style.opacity = lamp;
        if (lamp) { const [x, y] = spot(P.lamp, V); beam.style.transform = `translate(${x}px,${y}px)`; }
        bub.style.opacity = clamp(m * 2) * (1 - lamp);
      };
    },
    leave() { phone('u').traverse(c => { if (c.material && 'envMapIntensity' in c.material && c.material.blending !== T.AdditiveBlending) c.material.envMapIntensity = 1; }); },
  },

  /* ---------- Hoy N: half the apps leave, and what stays is the flag ---------- */
  n: {
    units: [18, 17], build(root) {
      const o = phone('n'); Studio.stage.add(o);
      const move = track([[0, { x: .38, y: 0, s: 1.06, rx: .04, ry: -.5, rz: .05, m: { x: 0, s: 1 } }], [.12, { ry: -.32 }], [.2, { ry: -.12, rz: 0, rx: 0, s: 1.2, m: { x: 0, s: 1.1 } }], [.5, { ry: .1 }], [.62, { ry: 0 }], [.7, { ry: .3, s: 1.06, m: { x: 0, s: 1 } }], [.8, { ry: PI - .3 }], [.92, { ry: PI, s: 1 }], [1, {}]]);
      const check = q(root, '.check'), num = q(root, '.apps'), out = [...root.querySelectorAll('.gone li')], week = q(root, '.week'), dn = q(root, '.dayn');
      return (p, V) => {
        const v = move(p, V.tall), gone = span(p, .19, .46) * 8; pose(o, v, V); o.userData.screen({ gone, ink: ease(span(p, .5, .6)) });
        out.forEach((l, i) => l.style.setProperty('--x', clamp((gone - i) * 1.6))); put(num, 16 - Math.floor(gone + .02) + ' apps');
        const d = span(p, .69, .84) * 6; week.style.setProperty('--d', d); put(dn, d > 5.98 ? 'Six days' : d < .02 ? 'Charged' : `Day ${Math.ceil(d)}`);
        const e = ease(span(p, .84, .95)), f = Studio.cam.position.z / (Studio.cam.position.z - .47 * v.s), sq = 1.5 * v.s * V.px * f, cx = V.sw * (1 + v.x) / 2, cy = V.sh / 2, bottom = cy + 6.2 * v.s * V.px * f;
        // the squares behind line up with the squares on the phone, so it all but disappears
        const X = cx - check.offsetLeft; check.style.backgroundSize = `${sq * 2}px ${sq * 2}px`; check.style.backgroundPosition = `${X}px ${bottom}px`; check.style.clipPath = `circle(${e * 150}% at ${X}px ${cy}px)`;
        Studio.wall.material.opacity = .26 * (1 - e * .75);
      };
    },
    leave() { Studio.wall.material.opacity = .26; },
  },
};

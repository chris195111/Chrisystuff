// Pages, the scroll clock, and the store.
{
const $ = s => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pages = { landing: 'landing', home: 'home' }; ORDER.forEach(k => pages[LINES[k].route] = k);

/* ---------- markup that comes from the data ---------- */
$$('[data-flags]').forEach(e => e.innerHTML = [...e.dataset.flags].map(l => flagSVG(l)).join(''));
$$('[data-logo]').forEach(e => e.innerHTML = logoSVG()); $$('[data-ground]').forEach(e => e.innerHTML = flagSVG(e.dataset.ground));
$('#nav').insertAdjacentHTML('beforeend', ORDER.map(k => `<a href="#${LINES[k].route}" data-to="${k}">${flagSVG(k)}${LINES[k].kind}</a>`).join(''));
$('#foot').innerHTML = `<a href="#landing">Welcome</a><a href="#home">Store</a>` + ORDER.map(k => `<a href="#${LINES[k].route}">${LINES[k].name}</a>`).join('');
const job = { k: 'everyday', f: 'folding', p: 'camera', g: 'games', u: 'outdoor', n: 'quiet' };
$$('[data-says]').forEach(e => { const k = e.dataset.says, L = LINES[k]; e.classList.toggle('long', L.means.length > 50); e.innerHTML = `<h2>“${L.means}”</h2><p>That is flag ${L.letter} at sea. On land it is the ${job[k]} phone</p><p><a href="#${L.route}">See ${L.name}</a></p>`; });
$$('[data-hero]').forEach(e => { const L = LINES[e.dataset.hero]; e.innerHTML = `<h1>${L.name}</h1><p>${L.line}</p><p class="sign">${flagSVG(e.dataset.hero)}<span>At sea, this flag means “${L.means}”</span></p><p class="acts"><button class="btn" data-buy>Buy from ${money(L.price)}</button></p>`; });
{ const a1 = .15, step = (1 - a1 - .03) / 5; $('#shelf').insertAdjacentHTML('beforeend', ORDER.map((k, n) => { const L = LINES[k], c = a1 + step * n; return `<div class="cap${'fpun'.includes(k) ? ' lit' : ''}" data-at="${(c + .003).toFixed(3)} ${(n < 5 ? c + step * .38 : 1).toFixed(3)}"><h2>${L.name}</h2><p>${L.line}</p><p class="acts"><a class="btn" href="#${L.route}">See ${L.name}</a><b>${money(L.price)}</b></p></div>`; }).join('')); }
const rows = [['Price', L => 'From ' + money(L.price)], ['Built for', L => L.kind], ['Screen', L => L.screen], ['Size', L => `${L.dims[1]} × ${L.dims[0]} × ${L.dims[2]} mm`], ['Weight', L => L.weight + ' g'], ['One charge', L => L.lasts], ['Cameras', L => L.cams], ['Water', L => L.water]];
$('#compare').innerHTML = `<thead><tr><th><span hidden>Feature</span></th>${ORDER.map(k => `<th scope="col"><a href="#${LINES[k].route}">${flagSVG(k)}${LINES[k].name}</a></th>`).join('')}</tr></thead><tbody>${rows.map(([n, f]) => `<tr><th scope="row">${n}</th>${ORDER.map(k => `<td>${f(LINES[k])}</td>`).join('')}</tr>`).join('')}</tbody>`;
$('#scale').innerHTML = ORDER.map(k => { const L = LINES[k]; return `<a href="#${L.route}" style="width:${(L.dims[0] / 500 * 100).toFixed(2)}%"><img src="img/flat-${k}.webp" width="${L.dims[0] * 5}" height="${L.dims[1] * 5}" alt="Back of ${L.name}, drawn to scale"><b>${L.name}</b><span>${L.dims[1]} mm</span></a>`; }).join('');
const field = { k: ['--red', '--yellow', '--yellow'], f: ['--red', '--white', '--red'], p: ['--yellow', '--blue', '--blue'], g: ['--red', '--yellow', '--yellow'], u: ['--blue', '--white', '--red'], n: ['--yellow', '--blue', '--white'] };
const fins = Object.keys(FINISH), picks = {}; ORDER.forEach(k => picks[k] = { finish: 'flag', size: 0 });
$$('[data-product]').forEach(e => { const k = e.dataset.product, L = LINES[k], N = LINES[ORDER[(ORDER.indexOf(k) + 1) % 6]];
  e.innerHTML = `<section class="band facts" aria-label="In numbers">${L.facts.map(([a, b]) => `<div><b>${a}</b><p>${b}</p></div>`).join('')}</section>
  <section class="buy" aria-label="Buy ${L.name}"><div class="shot"><img width="600" height="1000" alt=""></div><div class="opts"><h2>Choose your ${L.name}</h2>
  <fieldset><legend>Finish</legend><div class="pick">${fins.map(f => `<label><input type="radio" name="fin-${k}" id="fin-${k}-${f}" value="${f}" ${f === 'flag' ? 'checked' : ''}>${f === 'flag' ? flagSVG(k) : `<i class="dot" style="background:${f === 'red' ? C.red : '#1b1a17'}"></i>`}${FINISH[f]}</label>`).join('')}</div></fieldset>
  <fieldset><legend>Storage</legend><div class="pick">${L.sizes.map(([s], i) => `<label><input type="radio" name="size-${k}" id="size-${k}-${i}" value="${i}" ${i ? '' : 'checked'}>${s}</label>`).join('')}</div></fieldset>
  <div class="pay"><b class="price"></b><button class="btn" data-add="${k}">Add to bag</button></div></div></section>
  <section class="band duo"><h2>The details</h2><dl class="ruled">${rows.slice(2).map(([n, f]) => `<div><dt>${n}</dt><dd>${f(L)}</dd></div>`).join('')}<div><dt>Battery</dt><dd>${L.battery.toLocaleString('en-US')} mAh, and you can change it</dd></div></dl></section>
  <a class="next" href="#${N.route}">${flagSVG(N.letter.toLowerCase())}<span><small>Next phone</small>${N.name}, for ${{ f: 'folding', p: 'photos', g: 'games', u: 'outdoors', n: 'quiet', k: 'every day' }[N.letter.toLowerCase()]}</span></a>`;
});
const showPick = k => { const r = $(`[data-product="${k}"]`), P = picks[k], i = r.querySelector('.shot img'); i.src = `img/${k}-${P.finish}.webp`; i.alt = `${LINES[k].name} in ${FINISH[P.finish].toLowerCase()}`; r.querySelector('.shot').style.background = `var(${field[k][fins.indexOf(P.finish)]})`; r.querySelector('.price').textContent = money(LINES[k].price + LINES[k].sizes[P.size][1]); };
document.addEventListener('change', e => { const [a, k] = (e.target.name || '').split('-'); if (!picks[k]) return; picks[k][a === 'fin' ? 'finish' : 'size'] = a === 'fin' ? e.target.value : +e.target.value; showPick(k); });

/* ---------- the scroll clock ---------- */
const canvas = $('#gl'), live = Studio.init(canvas), still = matchMedia('(prefers-reduced-motion: reduce)'), tallQ = matchMedia('(max-aspect-ratio: 1/1), (max-width: 759px)');
let now = null, film, stage, caps = [], update, p = 0, last = 0, raf = 0, F;
const goal = () => clamp((scrollY - film.offsetTop + 0) / Math.max(1, film.offsetHeight - innerHeight));
const settle = v => { if (!still.matches) return v; const c = caps.reduce((a, b) => Math.abs((a.a + a.b) / 2 - v) < Math.abs((b.a + b.b) / 2 - v) ? a : b); return c.first ? 0 : c.last ? 1 : (c.a + c.b) / 2; }; // with reduced motion, step from pose to pose
function draw(vel) {
  let busy = false;
  if (live) { busy = update(p, Studio.view, vel); Studio.render(); }
  for (const c of caps) { const o = Math.min(c.first ? 1 : span(p, c.a - c.in, c.a), c.last ? 1 : 1 - span(p, c.b, c.b + c.out)); if (o !== c.o) { c.o = o; c.el.style.opacity = o; c.el.style.pointerEvents = o > .6 ? '' : 'none'; } }
  return busy;
}
function tick() {
  raf = 0; const g = settle(goal()); const before = p; p = still.matches ? g : p + (g - p) * .16; if (Math.abs(g - p) < .00004) p = g;
  const vel = p - before, busy = draw(vel); if (p !== g || busy || Math.abs(vel) > .00004) raf = requestAnimationFrame(tick);
}
const wake = () => { if (!raf && now) raf = requestAnimationFrame(tick); };
function fit() {
  if (!film) return; const s = stage.querySelector('.scene'); if (live && s.clientHeight) { Studio.size(s.clientWidth, s.clientHeight, F.units[+tallQ.matches]); Studio.view.tall = tallQ.matches; }
  p = settle(goal()); draw(0); wake();
}
function open(name, y = 0) {
  if (now) FILMS[now].leave?.(); now = name; F = FILMS[name];
  const page = $(`[data-page="${name}"]`); $$('.page').forEach(e => e.hidden = e !== page); film = page.querySelector('.film'); stage = film.querySelector('.stage');
  caps = $$('.cap', stage).map((el, i, all) => { const [a, b] = el.dataset.at.split(' ').map(Number); return { el, a, b, first: !i, last: i === all.length - 1 }; });
  caps.forEach((c, i) => { c.in = Math.min(.016, i ? (c.a - caps[i - 1].b) / 2 : 1); c.out = Math.min(.016, caps[i + 1] ? (caps[i + 1].a - c.b) / 2 : 1); }); // never two captions at once
  $$('#nav a').forEach(a => a.dataset.to === name ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('#nav').classList.remove('open'); $('#menu').setAttribute('aria-expanded', false);
  document.title = name === 'landing' ? 'Hoy phones' : name === 'home' ? 'The Hoy store' : `${LINES[name].name}, the ${job[name]} phone`; if (LINES[name]) showPick(name);
  if (live) { stage.querySelector('.scene').after(canvas); Studio.clear(); Studio.size(100, 100, 20); update = F.build(stage); }
  else if (!stage.querySelector('.still')) stage.querySelector('.scene').insertAdjacentHTML('beforeend', `<img class="still" src="img/${LINES[name] ? name : 'k'}-flag.webp" alt="">`);
  scrollTo(0, y); fit();
}

/* ---------- moving between pages ---------- */
const kept = {}; let fresh = true; if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
const route = () => pages[location.hash.slice(1)] || 'landing';
addEventListener('scroll', () => { if (now) kept[now] = scrollY; wake(); }, { passive: true });
addEventListener('hashchange', () => { const r = route(); if (r !== now) open(r, fresh ? 0 : kept[r] || 0); fresh = false; });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'), b = e.target.closest('button'); if (a) { fresh = true; if (pages[a.hash.slice(1)] === now) { e.preventDefault(); scrollTo({ top: 0, behavior: 'instant' }); } return; }
  if (!b) return;
  if (b.id === 'menu') { const o = $('#nav').classList.toggle('open'); b.setAttribute('aria-expanded', o); }
  if ('buy' in b.dataset) $(`[data-page="${now}"] .buy`).scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' });
  if (b.dataset.add) { const k = b.dataset.add; bag.push({ k, ...picks[k] }); saveBag(); showBag(); }
  if (b.dataset.drop) { bag.splice(+b.dataset.drop, 1); saveBag(); }
  if (b.id === 'bag-open') showBag();
  if (b.id === 'checkout') $('#bag-note').textContent = bag.length ? 'Hoy is a made-up company, so this is where it ends. Good choice, though.' : 'Your bag is empty.';
});
// tabbing to a link inside a film scrolls the film to it
document.addEventListener('focusin', e => { const el = e.target.closest?.('.cap'), c = caps.find(x => x.el === el); if (c && c.o < .6) scrollTo(0, film.offsetTop + (c.first ? 0 : c.last ? 1 : (c.a + c.b) / 2) * (film.offsetHeight - innerHeight)); });

/* ---------- bag ---------- */
let bag = []; try { bag = (JSON.parse(localStorage.getItem('hoy-bag')) || []).filter(b => LINES[b.k] && FINISH[b.finish] && LINES[b.k].sizes[b.size]); } catch { }
const cost = b => LINES[b.k].price + LINES[b.k].sizes[b.size][1];
function saveBag() { try { localStorage.setItem('hoy-bag', JSON.stringify(bag)); } catch { } listBag(); }
function listBag() { $('#bag-count').textContent = bag.length; $('#bag-note').textContent = ''; $('#bag-total').textContent = money(bag.reduce((a, b) => a + cost(b), 0)); $('#bag-list').innerHTML = bag.map((b, i) => `<li>${flagSVG(b.k)}<div><b>${LINES[b.k].name}</b><small>${FINISH[b.finish]}, ${LINES[b.k].sizes[b.size][0]}</small></div><span>${money(cost(b))}</span><button class="quiet" data-drop="${i}">Remove</button></li>`).join('') || '<li>Nothing in it yet</li>'; }
const showBag = () => { listBag(); $('#bag').open || $('#bag').showModal(); };
$('#bag').addEventListener('click', e => { if (e.target.id === 'bag') e.target.close(); });

/* ---------- start ---------- */
listBag(); addEventListener('resize', fit); tallQ.addEventListener('change', fit); still.addEventListener('change', fit);
{ const col = ['#fff', C.red, C.yellow, '#fff', C.red, C.yellow, C.blue]; $('#fish').innerHTML = [[640, 500, 1.2], [520, 420, 1], [450, 492, 1.5], [330, 400, 1.2], [260, 452, 1.6], [150, 390, 1.3], [90, 300, 1.1]].map(([x, y, s], i) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${col[i]}" d="M-30 0C-16 -16 10 -16 24 0C10 16 -16 16 -30 0ZM18 0 40 -13 40 13Z"/><circle cx="-17" cy="-3" r="2.4" fill="${C.ink}"/></g>`).join(''); }
const restore = d => { if (d?.picks) for (const k in d.picks) if (picks[k]) { Object.assign(picks[k], d.picks[k]); const f = $(`#fin-${k}-${picks[k].finish}`), s = $(`#size-${k}-${picks[k].size}`); if (f) f.checked = true; if (s) s.checked = true; } };
const start = d => { restore(d); open(route(), d?.y || 0); document.fonts?.load(`600 20px ${FONT}`).then(() => document.fonts.ready).then(() => { if (!live) return; // repaint canvas text once the typeface is here
  Object.values(keptPhones()).forEach(o => o.userData.repaint?.()); fit(); }); };
const keptPhones = () => PHONES;
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ picks, y: scrollY })); hot?.ready ? hot.ready(start) : start(hot?.data);
window.Hoy = { open, fit, get p() { return p; } };
}

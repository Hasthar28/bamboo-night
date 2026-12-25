'use strict';
/* Luật chơi. Mọi thứ thay đổi trong ván nằm ở S; mọi thứ của bản đồ nằm ở L. */
let L = null, lv = -1, S = null, mode = 'load', time = 0, keys = {}, aim = '', mouse = { x: 0, y: 0 };
const NOW = {}; // vật cản còn hiệu lực lúc này
const RAD = .32, BLAST = 3.2, ROCK_NOISE = 7, ROCK = 11, DART = 11, HP_MAX = 3;
let navHero, navGuard;
const inBam = (x, y) => NOW.bam.some(b => hyp(b.x - x, b.y - y) < b.r - .1);
const rectD = (s, x, y) => hyp(x - clamp(x, s.x, s.x + s.w), y - clamp(y, s.y, s.y + s.h));

function refresh() {
  NOW.move = L.solids.filter(s => !s.off); const see = NOW.move.filter(s => !['river', 'wire', 'cage', 'mast', 'rail'].includes(s.k)); NOW.sight = see.filter(s => s.tall); NOW.sightLow = see; NOW.bam = L.bamboo.filter(b => !b.off);
  const w = NAV.w = L.W / G, h = NAV.h = L.D / G; navHero = new Uint8Array(w * h); navGuard = new Uint8Array(w * h);
  const mark = (x0, y0, x1, y1, f) => { for (let j = Math.max(0, y0 / G - 1 | 0); j <= Math.min(h - 1, y1 / G + 1); j++) for (let i = Math.max(0, x0 / G - 1 | 0); i <= Math.min(w - 1, x1 / G + 1); i++) f((i + .5) * G, (j + .5) * G, j * w + i) };
  for (const s of NOW.move) mark(s.x - .4, s.y - .4, s.x + s.w + .4, s.y + s.h + .4, (x, y, k) => { if (rectD(s, x, y) < .33) navHero[k] = navGuard[k] = 1 });
  for (const c of L.posts) mark(c.x - c.r - .4, c.y - c.r - .4, c.x + c.r + .4, c.y + c.r + .4, (x, y, k) => { if (hyp(c.x - x, c.y - y) < c.r + .33) navHero[k] = navGuard[k] = 1 });
  for (const b of NOW.bam) mark(b.x - b.r, b.y - b.r, b.x + b.r, b.y + b.r, (x, y, k) => { if (hyp(b.x - x, b.y - y) < b.r + .1) navGuard[k] = 1 });
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (i < 5 || j < 5 || i > w - 5 || j > h - 2) navHero[j * w + i] = navGuard[j * w + i] = 1
}
function pushOut(o) {
  for (let k = 0; k < 2; k++) {
    for (const s of NOW.move) { const px = clamp(o.x, s.x, s.x + s.w), py = clamp(o.y, s.y, s.y + s.h), dx = o.x - px, dy = o.y - py, d = hyp(dx, dy); if (d >= RAD) continue; if (d > 0) { o.x = px + dx / d * RAD; o.y = py + dy / d * RAD } else { const l = o.x - s.x, q = s.x + s.w - o.x, t = o.y - s.y, b = s.y + s.h - o.y, m = Math.min(l, q, t, b); if (m === l) o.x = s.x - RAD; else if (m === q) o.x = s.x + s.w + RAD; else if (m === t) o.y = s.y - RAD; else o.y = s.y + s.h + RAD } }
    for (const c of L.posts) { const dx = o.x - c.x, dy = o.y - c.y, d = hyp(dx, dy) || 1; if (d < RAD + c.r) { o.x = c.x + dx / d * (RAD + c.r); o.y = c.y + dy / d * (RAD + c.r) } }
  } o.x = clamp(o.x, 2.5, L.W - 2.6); o.y = clamp(o.y, 2.5, L.D - .8)
}

/* ---------- dựng và đặt lại ván ---------- */
function makePeople() {
  const add = k => { const b = figure(k); b.root.visible = false; levelGroup.add(b.root); return b }, d = L.def;
  S = { hero: d.team.map(t => ({ id: t[0], figs: { own: add(t[0]), dis: t[0] === 'lai' ? add('guard') : null }, sh: shadowOf() })), guards: d.guards.map(g => ({ k: g[0], route: g[1], figs: { own: add(g[0]), strip: g[0] === 'guard' ? add('strip') : null }, sh: shadowOf(), far: coneMesh(.13), near: coneMesh(.17) })), towers: L.towers.map(t => ({ px: t.x, py: t.y, pts: t.pts, fig: add('guard') })) }
}
const wearFig = (o, b) => { if (o.fig === b) return; if (o.fig) o.fig.root.visible = false; o.fig = b };
function reset() {
  const d = L.def; Object.assign(S, { act: d.team[0][0], all: false, bombs: [], fires: [], rings: [], shots: [], blasts: [], rock: null, done: {}, key: false, t: 0, alerts: 0, kos: 0, deaf: 0, storm: d.theme.storm ? 11 : 0, warn: null, bi: 0, flash: 0, boom: 0, shake: 0, over: 0 }); aim = '';
  S.hero.forEach((h, i) => { const t = d.team[i]; Object.assign(h, { x: t[1], y: t[2], a: -.7, ph: 0, cr: false, hp: HP_MAX, dis: false, ammo: (d.ammo || {})[h.id] ?? CREW[h.id].ammo, carry: -1, locked: t[3] || '', path: null, mv: false, hid: false, rep: 0, lift: 0, step: 0 }); wearFig(h, h.figs.own); h.fig.k = h.fig.c = 0 });
  S.guards.forEach((g, i) => { const r = g.route[0]; Object.assign(g, { x: r[0], y: r[1], a: r[3], i: 0, wait: r[2], st: 'patrol', m: 0, ko: false, out: false, strip: false, key: d.guards[i][2] === 'key', path: null, pt: 0, ph: 0, mv: false, lost: 0, lk: null, t: 0, aim: 0, hunt: 0, lift: 0 }); wearFig(g, g.figs.own); g.fig.k = 0 });
  S.towers.forEach(t => Object.assign(t, { x: t.pts[0][0], y: t.pts[0][1], i: 1, m: 0, hold: 0, out: false, dark: 0 }));
  for (const c of L.cuts) c.on = 0; for (const l of L.lamps) l.out = 0; for (const t of L.targets) t.on = 0; for (const f of L.fuel) f.on = 0; for (const b of L.burn) b.lit = b.burnt = 0; for (const c of L.cages) c.on = 0; for (const b of L.bamboo) b.off = false; applyWorld()
}
/* đồng bộ hình và vật cản theo các cờ trạng thái; dùng cả khi tải điểm lưu */
function applyWorld() {
  for (const c of L.cuts) { c.grp.visible = !c.on; c.s.off = !!c.on } for (const l of L.lamps) { l.grp.visible = !l.out; if (l.halo) l.halo.visible = !l.out } for (const f of L.fuel) { f.grp.visible = !f.on; f.s.off = !!f.on } for (const c of L.cages) c.grp.visible = !c.on;
  for (const t of L.targets) { for (const s of t.ss || []) s.off = !!t.on && !t.keep; if (t.tower !== undefined) S.towers[t.tower].out = !!t.on } if (L.span) L.span.s.off = !L.span.parts.every(t => t.on); refresh()
}
const HKEEP = ['x', 'y', 'a', 'cr', 'hp', 'dis', 'ammo', 'carry', 'locked'], GKEEP = ['x', 'y', 'a', 'i', 'ko', 'out', 'strip', 'key'], only = (o, ks) => Object.fromEntries(ks.map(k => [k, o[k]]));
const snap = () => JSON.parse(JSON.stringify({ lv, act: S.act, hero: S.hero.map(h => only(h, HKEEP)), guards: S.guards.map(g => only(g, GKEEP)), cuts: L.cuts.map(c => c.on), lamps: L.lamps.map(c => c.out), targets: L.targets.map(c => c.on), fuel: L.fuel.map(c => c.on), burn: L.burn.map(c => c.lit), cages: L.cages.map(c => c.on), done: S.done, key: S.key, t: S.t, alerts: S.alerts, kos: S.kos, bombs: S.bombs }));
function restore(d) {
  reset(); S.hero.forEach((h, i) => { Object.assign(h, d.hero[i]); wearFig(h, h.dis ? h.figs.dis : h.figs.own) }); S.guards.forEach((g, i) => { Object.assign(g, d.guards[i], { wait: 0 }); if (g.strip) wearFig(g, g.figs.strip) }); const set = (l, a, k) => l.forEach((o, i) => o[k] = a[i]);
  set(L.cuts, d.cuts, 'on'); set(L.lamps, d.lamps, 'out'); set(L.targets, d.targets, 'on'); set(L.fuel, d.fuel, 'on'); set(L.burn, d.burn, 'lit'); set(L.cages, d.cages, 'on'); L.burn.forEach(b => { b.burnt = b.lit; hayGone(b) }); Object.assign(S, { act: d.act, done: { ...d.done }, key: d.key, t: d.t, alerts: d.alerts, kos: d.kos, bombs: d.bombs.map(b => ({ ...b })) }); applyWorld()
}
const hayGone = b => { if (!b.burnt) return; for (const h of L.bamboo) if (h.hay && h.x === b.x && h.y === b.y) h.off = true };

/* ---------- mục tiêu nhiệm vụ ---------- */
const free = () => S.hero.filter(h => !h.locked), me = () => S.hero.find(h => h.id === S.act);
const ready = o => (o.need || []).every(n => S.done[n]);
function complete(o) { if (S.done[o.id]) return; S.done[o.id] = 1; if (o.join) { const h = S.hero.find(h => h.id === o.join); if (h.locked) { const c = me(); h.locked = ''; if (o.cage) { for (const g of L.cages) g.on = 1; h.x = o.at[0]; h.y = o.at[1] } else { h.x = o.at[0] + .7; h.y = o.at[1] + .5 } h.a = Math.atan2(c.y - h.y, c.x - h.x) } applyWorld() } sfx.good(); uiObjs(); S.autosave = 1; if (o.done) talk(o.done) }
const checkWorld = () => { for (const o of L.def.objs) { if (S.done[o.id]) continue; if (o.blow && L.targets.some(t => t.id === o.blow && t.on)) complete(o); if (o.burn && L.burn.some(b => b.id === o.burn && b.lit)) complete(o) } };
function goal() { // điểm cần tới kế tiếp, gần nhân vật đang chọn nhất
  const p = me(), c = []; for (const o of L.def.objs) { if (S.done[o.id] || !ready(o)) continue; if (o.use) c.push({ x: o.at[0], y: o.at[1], name: o.use }); if (o.key) { const g = S.guards.find(g => g.key); if (g) c.push({ x: g.x, y: g.y, name: 'Sĩ quan giữ chìa khóa', guard: 1 }) } if (o.blow) { const t = L.targets.find(t => t.id === o.blow); if (!S.bombs.some(b => hyp(b.x - t.x, b.y - t.y) < BLAST + t.r - .3)) c.push({ x: t.x, y: t.y, name: 'Đặt thuốc nổ' }) } if (o.burn) { const b = L.burn.find(b => b.id === o.burn); c.push({ x: b.x + b.w / 2, y: b.y + b.h, name: 'Kho vũ khí' }) } if (o.exit) c.push({ x: L.def.exit[0], y: L.def.exit[1], name: 'Điểm rút' }) }
  return c.sort((a, b) => hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y))[0]
}

/* ---------- tầm nhìn và tiếng động ---------- */
const suspect = (g, h) => !h.dis || g.k === 'officer' || h.cr || h.carry >= 0; // sĩ quan nhận mặt; lính đi khom hoặc vác người thì ai cũng nghi
function sees(g, p) {
  const d = hyp(p.x - g.x, p.y - g.y), hf = g.st === 'talk' ? .28 : HF; if (d > FAR || p.lift > 0) return false; if (p.hid) return p.id && d < .9 && g.st === 'alert'; const off = Math.abs(angd(g.a, Math.atan2(p.y - g.y, p.x - g.x)));
  if (p.dis && !suspect(g, p)) return g.st !== 'talk' && d < 1.15 && off < HF; if (d < .75) return !p.ko || off < 1.5; if (off > hf || !los(g.x, g.y, p.x, p.y, NOW.sight, NOW.bam)) return false; return p.cr || p.ko ? d < NEAR && los(g.x, g.y, p.x, p.y, NOW.sightLow, []) : true
}
const awake = g => !g.ko;
function noise(x, y, r, kind) {
  if (S.deaf > 0 && kind !== 'blast' && kind !== 'shout' && kind !== 'fire') r *= .25; S.rings.push({ x, y, r, t: 0, kind });
  S.guards.filter(g => awake(g) && g.st !== 'alert' && g.st !== 'wake').map(g => ({ g, d: hyp(g.x - x, g.y - y) })).filter(q => q.d < r).sort((a, b) => a.d - b.d).forEach(({ g }, i) => {
    if (kind === 'step') { if (g.st === 'patrol') { g.st = 'look'; g.t = 1.8; g.lk = { x, y } } return }
    g.lk = { x, y }; if (kind === 'fire') { const a = Math.atan2(g.y - y, g.x - x); g.lk = { x: x + Math.cos(a) * 2.6, y: y + Math.sin(a) * 2.6 }; g.face = { x, y } } if (i < (kind === 'rock' ? 2 : kind === 'fire' ? 3 : 99)) { g.st = 'go'; g.path = null; g.t = .5; if (kind === 'fire') g.stay = 9 } else { g.st = 'look'; g.t = 2.5 }
  })
}

/* ---------- lửa, nổ, sét ---------- */
const burnD = (b, x, y) => b.w ? rectD(b, x, y) : Math.max(0, hyp(b.x - x, b.y - y) - b.r);
function fire(x, y, r, t, h = 0) { S.fires.push({ x, y, r, t, h, c: .4 }); noise(x, y, 7 + r * 3.5, 'fire'); sfx.fire() }
function ignite(b) { if (b.lit) return; b.lit = 1; b.bt = 9; if (b.w) { for (let i = .5; i < 3; i++) fire(b.x + b.w * i / 3, b.y + b.h * .62, Math.min(b.h, 3) * .42, 42, 3.5) } else fire(b.x, b.y, b.r * .8, 34); say(b.id ? 'Kho vũ khí bắt lửa rồi!' : 'Lửa bén vào mái tranh, lính chạy tới dập.'); checkWorld() }
function spread(x, y, r) { for (const b of L.burn) if (!b.lit && burnD(b, x, y) < r) ignite(b); for (const f of L.fuel) if (!f.on && hyp(f.x - x, f.y - y) < r + .3) { f.on = 1; applyWorld(); S.blasts.push({ t: .35, x: f.x, y: f.y, gas: 1 }) } }
function breakLamp(l) { if (l.out) return; l.out = 1; applyWorld(); sfx.glass(); fire(l.x, l.y, .6, 18) }
function blast(x, y, gas) {
  fx.blast(x, y, gas ? .8 : 1.1); S.boom = 1; S.bx = x; S.by = y; S.shake = calm ? 0 : .5; sfx.boom(); noise(x, y, gas ? 20 : 30, 'blast'); let ch = false;
  for (const t of L.targets) if (!t.on && hyp(t.x - x, t.y - y) < BLAST + t.r - .3 && !(gas && t.sink)) { t.on = 1; ch = true; if (t.big) for (let i = 1; i < 4; i++) S.blasts.push({ t: .3 * i, x: t.x + (i % 2 ? 1 : -1) * 1.1, y: t.y + (i - 2) * .8, gas: 1 }); if (t.tower !== undefined) { S.kos++; say('Chòi canh sập!') } if (!t.sink) fire(t.x, t.y, 1.3, 40) }
  for (const c of L.cuts) if (!c.on && hyp(c.x - x, c.y - y) < 2.6) { c.on = 1; ch = true } for (const l of L.lamps) if (!l.out && hyp(l.x - x, l.y - y) < 2.4) { l.out = 1; ch = true } if (ch) applyWorld();
  for (const g of S.guards) if (!g.out && !g.lift && hyp(g.x - x, g.y - y) < 2.7) { if (!g.ko) S.kos++; g.ko = g.out = true; g.path = null } for (const h of free()) if (hyp(h.x - x, h.y - y) < 2.7) hurt(h, 2); spread(x, y, BLAST); if (!gas) fire(x, y, .6, 10); checkWorld()
}
function stormTick(dt) {
  S.deaf = Math.max(0, S.deaf - dt); if (!L.def.theme.storm || !L.def.bolts.length) return; S.storm -= dt; if (S.storm < 1.8 && !S.warn) { S.warn = L.def.bolts[S.bi++ % L.def.bolts.length]; sfx.crackle() } if (S.storm > 0) return;
  const [x, y, tw] = S.warn; S.warn = null; S.storm = L.def.theme.storm * (.8 + Math.random() * .5); S.deaf = 5; S.flash = 1; strikeMesh(x, y); sfx.thunder(); for (const h of free()) if (hyp(h.x - x, h.y - y) < 1.7) hurt(h, 2); if (tw) { const t = S.towers[tw - 1]; if (!t.out) { t.dark = 20; say('Sét đánh trúng chòi canh, đèn pha tắt một lúc.') } } else { fire(x, y, .8, 16); spread(x, y, 1.6) }
}

/* ---------- lính ---------- */
const turn = (g, a, s, dt) => { const d = angd(g.a, a); g.a += clamp(d, -s * dt, s * dt); return Math.abs(d) };
function walk(g, X, Y, sp, dt) { g.pt -= dt; if (!g.path || (hyp(g.tx - X, g.ty - Y) > .5 && g.pt < 0)) { g.path = route(navGuard, g.x, g.y, X, Y); g.tx = X; g.ty = Y; g.pt = .45; g.jam = 0 } if (!g.path.length) { g.path = null; return true } const q = g.path[0], d = hyp(q[0] - g.x, q[1] - g.y); if (d < .12) { g.path.shift(); if (!g.path.length) { g.path = null; return true } return false } const a = Math.atan2(q[1] - g.y, q[0] - g.x); if (turn(g, a, sp > 2 ? 9 : 4.5, dt) < 1) { const v = Math.min(sp * dt, d), ox = g.x, oy = g.y; g.x += Math.cos(a) * v; g.y += Math.sin(a) * v; pushOut(g); g.ph += v * 3.4; g.mv = true; g.jam = hyp(g.x - ox, g.y - oy) < v * .3 ? (g.jam || 0) + dt : 0; if (g.jam > .7) { g.path = null; g.jam = 0; return true } } return false }
const back = g => { g.st = 'patrol'; g.path = null; g.wait = 0; g.hunt = 0; g.i = (g.i + g.route.length - 1) % g.route.length };
function raise(g, h) {
  g.st = 'alert'; g.path = null; g.aim = 0; g.lost = 0; S.alerts++; sfx.alert(); say(h.dis ? (g.k === 'officer' ? 'Sĩ quan nhận ra bộ quân phục lạ mặt!' : 'Lính đã nghi ngờ bộ quân phục!') : 'Bị phát hiện! Cắt tầm nhìn rồi chui vào tre.');
  S.rings.push({ x: g.x, y: g.y, r: 9, t: 0, kind: 'shout' }); for (const o of S.guards) if (o !== g && awake(o) && o.st !== 'alert' && hyp(o.x - g.x, o.y - g.y) < 9) { o.st = 'go'; o.lk = { x: h.x, y: h.y }; o.path = null; o.t = .4; o.hunt = 1 }
}
function guardAI(g, dt) {
  g.mv = false; if (g.ko) return; let s = null, sd = 1e9; for (const h of free()) if (sees(g, h)) { const d = hyp(h.x - g.x, h.y - g.y); if (d < sd) { sd = d; s = h } }
  if (s) { g.m = Math.min(1, g.m + dt / (.32 + sd / FAR * 1.15) * (s.dis && g.k !== 'officer' ? .5 : 1) * (s.cr ? .8 : 1)); g.lk = { x: s.x, y: s.y }; if (g.m >= 1 && g.st !== 'alert') raise(g, s); else if ((g.st === 'patrol' || g.st === 'talk') && g.m > .25) { g.st = 'look'; g.t = 1.4 } } else if (g.st !== 'alert') g.m = Math.max(0, g.m - dt * .35);
  if (g.st !== 'alert' && g.st !== 'wake') for (const b of S.guards) if (b.ko && !b.lift && !b.seen && sees(g, { x: b.x, y: b.y, ko: 1, hid: inBam(b.x, b.y) })) { g.st = 'wake'; g.b = b; g.path = null; g.t = 1.4; sfx.huh(); break }
  const st = g.st;
  if (st === 'patrol') { if (g.wait > 0) { g.wait -= dt; turn(g, g.route[g.i][3] + Math.sin(g.wait * 1.7) * .5, 2.4, dt) } else { const n = (g.i + 1) % g.route.length, q = g.route[n]; if (walk(g, q[0], q[1], 1.3, dt)) { g.i = n; g.wait = q[2] } } }
  else if (st === 'look') { turn(g, Math.atan2(g.lk.y - g.y, g.lk.x - g.x), 4, dt); if ((g.t -= dt) < 0) { if (g.m > .4) { g.st = 'go'; g.path = null; g.t = 0 } else back(g) } }
  else if (st === 'talk') { const h = S.hero.find(h => h.id === 'lai'), d = hyp(h.x - g.x, h.y - g.y); if (d > 1.9) walk(g, h.x, h.y, 1.6, dt); else turn(g, Math.atan2(h.y - g.y, h.x - g.x), 5, dt); if ((g.t -= dt) < 0 || !h.dis || h.cr || d > 9) back(g) }
  else if (st === 'go') { if (g.t > 0) { g.t -= dt; turn(g, Math.atan2(g.lk.y - g.y, g.lk.x - g.x), 5, dt) } else if (walk(g, g.lk.x, g.lk.y, g.stay ? 2.7 : 2, dt)) { g.st = 'scan'; g.t = g.stay || 3; g.lb = g.stay && g.face ? Math.atan2(g.face.y - g.y, g.face.x - g.x) : g.a; g.stay = 0 } }
  else if (st === 'scan') { turn(g, g.lb + Math.sin(g.t * 2) * (g.t > 4 ? .3 : 1.5), 3, dt); if ((g.t -= dt) < 0) { if (g.hunt > 0) { g.hunt--; const a = Math.random() * TAU, r = 2 + Math.random() * 3; g.lk = { x: clamp(g.lk.x + Math.cos(a) * r, 3, L.W - 3), y: clamp(g.lk.y + Math.sin(a) * r, 3, L.D - 1.5) }; g.st = 'go'; g.t = 0; g.path = null } else back(g) } }
  else if (st === 'wake') { const b = g.b; if (!b.ko || b.lift) { g.st = 'scan'; g.t = 2; g.lb = g.a } else if (hyp(b.x - g.x, b.y - g.y) < .95 || walk(g, b.x, b.y, 2.3, dt)) { if ((g.t -= dt) < 0) { if (b.out) b.seen = 1; else { b.ko = false; b.m = 0; b.st = 'scan'; b.t = 3; b.lb = b.a; b.hunt = 1; b.lk = { x: b.x, y: b.y }; say('Lính tuần tra tìm thấy đồng đội và đánh thức anh ta.') } g.st = 'scan'; g.t = 3; g.lb = g.a; g.hunt = 2; g.lk = { x: g.x, y: g.y } } } }
  else {
    if (s) { g.lost = 0; turn(g, Math.atan2(s.y - g.y, s.x - g.x), 8, dt); if (sd > 5) walk(g, s.x, s.y, 2.9, dt); g.aim += dt; if (g.aim > .95) { g.aim = .05; const hit = Math.random() < (sd < 3 ? .85 : .6) - (s.cr ? .15 : 0), k = hit ? 0 : 1; S.shots.push({ x: g.x + Math.cos(g.a) * .8, y: g.y + Math.sin(g.a) * .8, X: s.x + k * .8, Y: s.y - k * .7, t: 0 }); S.boom = Math.max(S.boom, .12); S.bx = g.x; S.by = g.y; sfx.shot(); for (const o of S.guards) if (o !== g && awake(o) && o.st !== 'alert' && hyp(o.x - g.x, o.y - g.y) < 13) { o.st = 'go'; o.lk = { x: s.x, y: s.y }; o.path = null; o.t = .2 } if (hit) hurt(s, 1) } }
    else { g.lost += dt; g.aim = Math.max(0, g.aim - dt); if (g.lost < .6) { const h = free().reduce((a, b) => hyp(a.x - g.lk.x, a.y - g.lk.y) < hyp(b.x - g.lk.x, b.y - g.lk.y) ? a : b); g.lk = { x: h.x, y: h.y } } if (walk(g, g.lk.x, g.lk.y, 2.9, dt) || g.lost > 7) { g.st = 'scan'; g.t = 2.6; g.lb = g.a; g.m = .6; g.lost = 0; g.hunt = 2 } }
  }
}
function towerAI(l, dt) {
  l.dark = Math.max(0, l.dark - dt); if (l.out || l.dark > 0) return; const block = NOW.sight.filter(s => s.k !== 'fence'); let on = null; for (const h of free()) if (!h.hid && !h.dis && hyp(h.x - l.x, h.y - l.y) < 1.6 && los(l.px + 1.4, l.py + 1.4, h.x, h.y, block, [])) on = h;
  if (on) { l.m += dt * 1.3; l.hold = 1.5; if (l.m > 1) { l.m = 0; S.guards.filter(g => awake(g) && g.st !== 'alert').sort((a, b) => hyp(a.x - on.x, a.y - on.y) - hyp(b.x - on.x, b.y - on.y)).slice(0, 2).forEach(g => { g.st = 'go'; g.lk = { x: on.x, y: on.y }; g.path = null; g.t = .3; g.hunt = 1 }); sfx.huh(); say('Đèn pha chiếu trúng, lính đang tới kiểm tra.') } } else l.m = Math.max(0, l.m - dt * .5);
  l.hold -= dt; const [x, y] = on ? [on.x, on.y] : l.pts[l.i]; if (!on && l.hold > 0) return; const d = hyp(x - l.x, y - l.y), v = Math.min(d, (on ? 2.2 : 1.7) * dt); if (d < .1) { if (!on) l.i = (l.i + 1) % l.pts.length } else { l.x += (x - l.x) / d * v; l.y += (y - l.y) / d * v }
}
function hurt(h, n) { h.hp -= n; sfx.hit(); flashHurt(); if (h.hp <= 0 && !S.over) { S.over = 1.6; S.why = `${CREW[h.id].name} gục ngã.` } }

/* ---------- hành động của đội ---------- */
function target() { // việc phím E sẽ làm, hoặc null
  const p = me(), near = (x, y, r) => hyp(x - p.x, y - p.y) < r, civ = p.id === 'giao' || p.id === 'nam'; let best = null, m = 1.4;
  if (!civ && p.carry < 0) for (const g of S.guards) { const d = hyp(g.x - p.x, g.y - p.y); if (!g.ko && g.st !== 'alert' && d < m && Math.abs(angd(g.a, Math.atan2(p.y - g.y, p.x - g.x))) > 1.6 && los(p.x, p.y, g.x, g.y, NOW.sight, [])) { best = { k: 'hit', label: 'Đánh ngất', g, x: g.x, y: g.y }; m = d } } if (best) return best;
  for (const o of L.def.objs) if (o.use && !S.done[o.id] && ready(o) && near(...o.at, 1.5)) return { k: 'use', label: o.use, o, x: o.at[0], y: o.at[1] };
  const body = S.guards.filter(g => g.ko && !g.lift && near(g.x, g.y, 1.5)).sort((a, b) => hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y))[0];
  if (body && body.key) return { k: 'key', label: 'Lấy chìa khóa', g: body, x: body.x, y: body.y }; if (body && p.id === 'lai' && !p.dis && body.k === 'guard' && !body.strip && !body.out) return { k: 'wear', label: 'Lấy quân phục', g: body, x: body.x, y: body.y };
  if (p.id === 'bay') for (const c of L.cuts) if (!c.on && near(c.x, c.y, 1.7)) return { k: 'cut', label: 'Cắt rào', c, x: c.x, y: c.y };
  if (p.id === 'son') { if (p.carry >= 0) return { k: 'drop', label: 'Đặt xuống', x: p.x, y: p.y }; if (body && !body.out) return { k: 'lift', label: 'Vác đi', g: body, x: body.x, y: body.y } } return null
}
function act() {
  if (mode !== 'play' || S.over) return; const t = target(), p = me(); if (!t) return; const g = t.g; p.path = null; if (g) p.a = Math.atan2(g.y - p.y, g.x - p.x);
  if (t.k === 'hit') { knock(g); p.fig.hit = 1; sfx.thud(); if (!S.tip && S.hero.some(h => h.id === 'son')) { S.tip = 1; say(p.id === 'lai' && g.k === 'guard' ? 'Bấm E lần nữa để lấy quân phục.' : 'Sơn vác được lính ngất. Giấu vào tre để không ai tìm thấy.') } }
  else if (t.k === 'use') { p.fig.hit = 1; complete(t.o) } else if (t.k === 'key') { g.key = false; S.key = true; sfx.key(); complete(L.def.objs.find(o => o.key)) } else if (t.k === 'wear') { g.strip = true; wearFig(g, g.figs.strip); g.fig.k = 1; p.dis = true; p.cr = false; p.figs.dis.k = 0; wearFig(p, p.figs.dis); sfx.cloth(); uiTeam(); say('Đã cải trang. Tránh sĩ quan áo xanh, đừng cúi, đừng đứng sát lính.') }
  else if (t.k === 'cut') { t.c.on = 1; applyWorld(); sfx.key(); say('Đã cắt rào.') } else if (t.k === 'lift') { p.carry = S.guards.indexOf(g); p.cr = false; sfx.cloth() } else if (t.k === 'drop') { const b = S.guards[p.carry]; b.lift = 0; b.x = p.x + Math.cos(p.a) * .5; b.y = p.y + Math.sin(p.a) * .5; pushOut(b); p.carry = -1; sfx.cloth() } uiTick(true)
}
const knock = g => { g.ko = true; g.m = 0; g.st = 'patrol'; g.path = null; S.kos++ };
function skill() { // phím Q
  if (mode !== 'play' || S.over) return; const p = me(); if (aim) { aim = ''; uiTick(true); return } if (p.id === 'son' && p.ammo && p.carry < 0) aim = 'rock'; else if (p.id === 'men' && p.ammo) aim = 'dart';
  else if (p.id === 'bay' && p.ammo) { p.ammo--; S.bombs.push({ x: p.x, y: p.y }); p.fig.hit = 1; sfx.key(); say('Đã đặt thuốc nổ. Lùi ra xa rồi bấm F để kích nổ.') }
  else if (p.id === 'lai') { if (!p.dis) { say('Phải mặc quân phục mới bắt chuyện được.'); return } const g = S.guards.filter(g => awake(g) && g.k === 'guard' && ['patrol', 'look'].includes(g.st) && hyp(g.x - p.x, g.y - p.y) < 7).sort((a, b) => hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y))[0]; if (g) { g.st = 'talk'; g.t = 9; g.m = 0; g.path = null; sfx.huh(); say('Tên lính quay sang nói chuyện. Người khác tranh thủ đi đi.') } else say('Không có lính nào đủ gần để bắt chuyện.') } uiTick(true)
}
function detonate() { if (mode !== 'play' || !S.bombs.length || S.over) return; S.bombs.forEach((b, i) => S.blasts.push({ t: .15 + i * .4, x: b.x, y: b.y })); S.bombs = []; uiTick(true) }
function aimAt() {
  const p = me(); if (aim === 'dart') { let g = null, m = 46; for (const o of S.guards) if (awake(o)) { const [x, y] = scr(o.x, 1.1, o.y), d = hyp(x - mouse.x, y - mouse.y); if (d < m) { m = d; g = o } } if (!g) return {}; const far = hyp(g.x - p.x, g.y - p.y) > DART; return { g, far, ok: !far && los(p.x, p.y, g.x, g.y, NOW.sight, NOW.bam.filter(b => hyp(b.x - p.x, b.y - p.y) > b.r)) } }
  let l = null, m = 26; for (const o of L.lamps) if (!o.out && hyp(o.x - p.x, o.y - p.y) < ROCK) { const [x, y] = scr(o.x, o.h, o.y), d = hyp(x - mouse.x, y - mouse.y); if (d < m) { m = d; l = o } } if (l) return { x: l.x, y: l.y, lamp: l }; const g = toGround(mouse.x, mouse.y), a = Math.atan2(g.y - p.y, g.x - p.x), d = Math.min(hyp(g.x - p.x, g.y - p.y), ROCK, ray(p.x, p.y, a, ROCK, NOW.sight.filter(s => s.k === 'house' || s.k === 'train'), []) - .3); return { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d }
}
function shoot() { const p = me(), a = aimAt(); if (aim === 'rock') { p.ammo--; p.a = Math.atan2(a.y - p.y, a.x - p.x); p.fig.hit = 1; S.rock = { x: p.x, y: p.y, X: a.x, Y: a.y, t: 0, T: .35 + hyp(a.x - p.x, a.y - p.y) / 18, lamp: a.lamp }; sfx.whoosh() } else { if (!a.g || !a.ok) return; p.ammo--; p.a = Math.atan2(a.g.y - p.y, a.g.x - p.x); S.shots.push({ x: p.x, y: p.y, X: a.g.x, Y: a.g.y, t: -.1, dart: 1 }); knock(a.g); sfx.whoosh() } aim = ''; uiTick(true) }
const pickHero = id => { if (mode !== 'play') return; const h = S.hero.find(h => h.id === id); if (!h || h.locked) return; S.act = id; aim = ''; h.path = S.all ? null : h.path; uiTick(true) };
const swap = () => { const f = free(), i = f.indexOf(me()); pickHero(f[(i + 1) % f.length].id) };
const crouch = () => { if (mode !== 'play') return; const v = !me().cr; for (const h of S.all ? free() : [me()]) if (h.carry < 0) h.cr = v; uiTick(true) };
const group = () => { if (mode !== 'play') return; S.all = !S.all; if (!S.all) for (const h of free()) if (h !== me()) h.path = null; uiTick(true) };

/* ---------- một bước mô phỏng ---------- */
function step(dt) {
  S.t += dt; time += 0; if (S.over) { if ((S.over -= dt) <= 0) { S.over = 0; endMission(false); return } }
  const lead = me(), f = free(); if (S.all) f.forEach((h, i) => { if (h === lead) return; h.rep -= dt; const d = hyp(h.x - lead.x, h.y - lead.y), want = lead.hid ? .5 : .9 + i * .35; if (h.rep < 0) { h.rep = .35; h.path = d > want + .4 ? route(navHero, h.x, h.y, lead.x + Math.cos(i * 2.1) * want * .7, lead.y + Math.sin(i * 2.1) * want * .7) : null } });
  for (const p of f) {
    let sx = 0, sy = 0; if (p === lead) { sx = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0); sy = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0) } let dx = sx + sy, dy = sy - sx; if (sx || sy) p.path = null; else if (p.path && p.path.length) { const q = p.path[0]; dx = q[0] - p.x; dy = q[1] - p.y; if (hyp(dx, dy) < .08) { p.path.shift(); dx = dy = 0 } }
    p.hid = inBam(p.x, p.y) && p.carry < 0; const l = hyp(dx, dy), wet = L.wet(p.x, p.y); p.mv = l > 0; if (l) {
      const v = (p.carry >= 0 ? 1.55 : p.cr ? 1.5 : p.dis ? 2.1 : 2.95) * (p.hid || (wet && L.fields.length) ? .75 : 1) * dt, ox = p.x, oy = p.y, k = p.path ? Math.min(l, v) : v; p.x += dx / l * k; p.y += dy / l * k; p.a += clamp(angd(p.a, Math.atan2(dy, dx)), -12 * dt, 12 * dt); pushOut(p); const mv = hyp(p.x - ox, p.y - oy); p.ph += mv * (p.cr ? 4.2 : 3.1); p.step += mv; p.jam = p.path && mv < v * .1 ? (p.jam || 0) + dt : 0; if (p.jam > .4) p.path = null;
      if (p.step > (p.cr ? .75 : 1)) { p.step = 0; sfx.step(wet, p.cr); const r = p.dis && !p.cr ? 0 : p.cr ? (wet ? 1.3 : 0) : wet ? 4.6 : 2.3; if (r) noise(p.x, p.y, r, 'step') }
    }
    p.carrying = p.carry >= 0; if (p.carrying) { const b = S.guards[p.carry]; b.lift = 1.4; b.a = p.a + HP; b.x = p.x - Math.cos(b.a) * 1.08 - Math.cos(p.a) * .14; b.y = p.y - Math.sin(b.a) * 1.08 - Math.sin(p.a) * .14 }
  }
  for (const t of S.towers) towerAI(t, dt); for (const g of S.guards) guardAI(g, dt); stormTick(dt);
  if (S.rock) { const r = S.rock; r.t += dt / r.T; if (r.t >= 1) { S.rock = null; if (r.lamp) breakLamp(r.lamp); else sfx.rock(); noise(r.X, r.Y, ROCK_NOISE, 'rock') } }
  for (const f of S.fires) { f.t -= dt; f.c -= dt; for (let n = dt * (18 + f.r * 34); Math.random() < n; n--) fx.flame(f.x, f.y, f.r, f.h || (f.r > 1 ? .5 : 0)); if (f.c < 0) { f.c = .6; spread(f.x, f.y, f.r + .95); for (const h of free()) if (hyp(h.x - f.x, h.y - f.y) < f.r * .9) hurt(h, 1) } } S.fires = S.fires.filter(f => f.t > 0);
  for (const b of L.burn) if (b.lit && !b.burnt && (b.bt -= dt) < 0) { b.burnt = 1; for (const f of S.fires) if (f.h && burnD(b, f.x, f.y) < .1) f.h = 1.2; hayGone(b); refresh() }
  const due = S.blasts.filter(b => (b.t -= dt) <= 0); S.blasts = S.blasts.filter(b => b.t > 0); for (const b of due) blast(b.x, b.y, b.gas); if (due.length && !S.blasts.length && !S.bombs.length) { const b = S.hero.find(h => h.id === 'bay'); if (b && !b.ammo && L.def.objs.some(o => o.blow && !S.done[o.id])) say('Bảy hết thuốc nổ mà mục tiêu vẫn còn. Bấm L để tải lại điểm lưu.', 9) }
  for (const r of S.rings) r.t += dt; S.rings = S.rings.filter(r => r.t < .8); for (const q of S.shots) q.t += dt; S.shots = S.shots.filter(q => q.t < .12); S.boom = Math.max(0, S.boom - dt * 2.4); S.shake = Math.max(0, S.shake - dt * 1.1);
  const ex = L.def.objs.find(o => o.exit); if (!S.over && !S.done[ex.id] && ready(ex) && f.every(h => hyp(h.x - L.def.exit[0], h.y - L.def.exit[1]) < 2.5)) { S.done[ex.id] = 1; endMission(true) }
  if (S.autosave && !S.blasts.length && !S.guards.some(g => g.st === 'alert') && !S.over) { S.autosave = 0; save(true) }
}

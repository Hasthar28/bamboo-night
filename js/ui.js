'use strict';
/* Giao diện, hội thoại, lưu/tải, vòng lặp chính */
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('bamboo25.' + k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem('bamboo25.' + k, JSON.stringify(v)) } catch { } } };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e };
let saveSlot = store.get('save', null), sayT = 0, lastUi = '', lines = [], after = null; const FACE = {};
const say = (s, t = 4.5) => { $('say').firstChild.textContent = s; $('say').style.opacity = 1; sayT = t };
const flashHurt = () => { $('hurt').style.opacity = .9; setTimeout(() => $('hurt').style.opacity = 0, 170) };

function faces() { // chụp chân dung từ chính mô hình nhân vật
  const s = new T.Scene(); s.background = new T.Color('#31454d'); s.add(new T.HemisphereLight(0x9fc0dd, 0x4a3a28, 1.6)); const k = new T.DirectionalLight(0xffc27a, 3.2); k.position.set(2, 2.4, 2.5); s.add(k); const c = new T.PerspectiveCamera(24, 1, .1, 20); c.position.set(2.5, 2.25, 1.25); c.lookAt(0, 1.83, 0); ren.setSize(256, 256, false); ren.setRenderTarget(null);
  for (const id of [...Object.keys(CREW), 'guard']) { const b = figure(id); b.root.traverse(m => { if (m.renderOrder === 2) m.visible = false }); s.add(b.root); ren.render(s, c); const q = cv(128, 128); q.getContext('2d').drawImage($('c'), 0, 0, 128, 128); FACE[id] = q; s.remove(b.root); b.root.traverse(m => m.geometry && m.geometry.dispose()) }
}
const face = id => { const c = cv(128, 128); c.getContext('2d').drawImage(FACE[id], 0, 0); return c };

/* ---------- màn hình ngoài ---------- */
const show = (...ids) => { for (const i of ['menu', 'brief', 'end', 'load', 'hud', 'talk', 'gal']) $(i).hidden = !ids.includes(i) };
function menu() {
  mode = 'menu'; if (S && L.def.team) reset(); const done = store.get('done', {}); $('list').replaceChildren(...LEVELS.map((d, i) => { const b = el('button', done[d.id] ? 'ok' : ''); b.append(el('b', '', `Màn ${i + 1}. ${d.name}`), el('small', '', done[d.id] ? `Đã xong, tốt nhất ${clock(done[d.id].t)}, ${done[d.id].alerts} lần báo động` : d.when)); b.onclick = () => brief(i); return b })); $('cont').hidden = !saveSlot; if (saveSlot) $('cont').textContent = `Chơi tiếp màn ${saveSlot.lv + 1}`; show('menu')
}
const clock = t => `${t / 60 | 0}:${String(t % 60 | 0).padStart(2, '0')}`;
async function brief(i) {
  await loadLevel(i); mode = 'menu'; const d = LEVELS[i]; $('bname').textContent = d.name; $('bwhen').textContent = `Màn ${i + 1}, ${d.when.toLowerCase()}`; $('btext').replaceChildren(...d.brief.map(t => el('p', '', t))); $('bteam').replaceChildren(...d.team.filter(t => t[3] !== 'cage').map(t => { const r = el('div', 'mate'), w = el('div'); w.append(el('b', '', `${CREW[t[0]].name}, ${CREW[t[0]].role.toLowerCase()}${t[3] ? ' (gặp trong màn)' : ''}`), el('span', '', CREW[t[0]].bio)); r.append(face(t[0]), w); return r })); show('brief'); $('bgo').focus()
}
function begin() { audioOn(); reset(); fresh(); rainLevel(); look.x = me().x; look.z = me().y; save(true, true); talk(L.def.intro) }
function fresh() { mode = 'play'; keys = {}; lastUi = ''; show('hud'); uiTeam(); uiObjs(); uiTick(true); $('say').style.opacity = 0 }
function endMission(win) {
  mode = 'end'; aim = ''; const d = L.def, i = lv; (win ? sfx.win : sfx.lose)(); $('ename').textContent = win ? 'Xong nhiệm vụ' : 'Nhiệm vụ thất bại'; $('etext').textContent = win ? d.outro : `${S.why} Quay lại điểm lưu gần nhất hoặc chơi lại từ đầu màn.`;
  $('estat').textContent = `Thời gian ${clock(S.t)}, ${S.kos} lính bị hạ, ${S.alerts} lần báo động.`; const a = []; const btn = (t, f, c) => { const b = el('button', c, t); b.onclick = f; a.push(b) };
  if (win) { const all = store.get('done', {}), o = all[d.id]; if (!o || S.alerts < o.alerts || (S.alerts === o.alerts && S.t < o.t)) all[d.id] = { t: Math.round(S.t), alerts: S.alerts }; store.set('done', all); saveSlot = null; store.set('save', null); if (i < LEVELS.length - 1) btn(`Màn ${i + 2}. ${LEVELS[i + 1].name}`, () => brief(i + 1), 'go'); else $('ename').textContent = 'Hết chiến dịch' } else { if (saveSlot && saveSlot.lv === lv) btn('Tải điểm lưu', loadSave, 'go'); btn('Chơi lại màn', begin, saveSlot ? '' : 'go') } btn('Danh sách màn', menu, ''); $('eact').replaceChildren(...a); show('end'); a[0].focus()
}
function pause() { if (mode !== 'play') return; mode = 'end'; keys = {}; $('ename').textContent = 'Tạm dừng'; $('etext').textContent = 'Bấm chuột hoặc phím mũi tên để đi. D đổi người, G cả nhóm đi cùng, C cúi, Q kỹ năng riêng, E hành động, F kích nổ, K lưu, L tải.'; $('estat').textContent = ''; const a = []; for (const [t, f, c] of [['Chơi tiếp', fresh, 'go'], ['Chơi lại màn', begin, ''], ['Danh sách màn', menu, '']]) { const b = el('button', c, t); b.onclick = f; a.push(b) } $('eact').replaceChildren(...a); show('end'); a[0].focus() }
function save(auto, quiet) { if (!auto && (mode !== 'play' || S.over)) return; if (!auto && (S.blasts.length || S.guards.some(g => g.st === 'alert'))) { say('Đang bị truy đuổi, chưa lưu được.'); return } saveSlot = snap(); store.set('save', saveSlot); if (!quiet) say(auto ? 'Đã tự lưu.' : 'Đã lưu. Bấm L để quay lại đây.', 2.5) }
async function loadSave() { if (!saveSlot) return; audioOn(); if (saveSlot.lv !== lv || !L.def.team) await loadLevel(saveSlot.lv); restore(saveSlot); look.x = me().x; look.z = me().y; fresh(); rainLevel(); say('Đã tải điểm lưu.', 2) }

/* ---------- hội thoại ---------- */
function talk(l, then) { lines = l.slice(); after = then || null; mode = 'talk'; keys = {}; $('talk').hidden = false; nextLine() }
function nextLine() { if (mode !== 'talk') return; const q = lines.shift(); if (!q) { $('talk').hidden = true; mode = 'play'; lastUi = ''; if (after) after(); return } $('tface').replaceChildren(face(q[0])); $('tname').textContent = CREW[q[0]].name; $('ttext').textContent = q[1]; sfx.blip() }

/* ---------- bảng điều khiển trong màn ---------- */
function uiObjs() { $('objs').replaceChildren(...L.def.objs.map(o => el('li', S.done[o.id] ? 'ok' : ready(o) ? '' : 'wait', o.text))) }
function uiTeam() { $('team').replaceChildren(...free().map(h => { const b = el('button'), w = el('span'), hp = el('span', 'hp'); b.id = 'h_' + h.id; for (let i = 0; i < HP_MAX; i++) hp.append(el('i')); w.append(el('b', '', CREW[h.id].name), el('small'), hp); b.append(face(h.dis ? 'guard' : h.id), w); b.onclick = e => { pickHero(h.id); e.currentTarget.blur() }; b.setAttribute('aria-label', CREW[h.id].name); return b })) }
function uiTick(force) {
  const p = me(), t = target(), f = free(), hunted = S.guards.some(g => !g.ko && g.st === 'alert'), st = h => h.carry >= 0 ? 'Đang vác' : h.hid ? 'Đang nấp' : h.dis ? 'Cải trang' : h.cr ? 'Đang cúi' : 'Đang đứng', k = JSON.stringify([S.act, S.all, aim, hunted, S.deaf > 0, S.bombs.length, t && t.label, f.map(h => [h.id, st(h), h.hp, h.ammo, h.dis])]); if (k === lastUi && !force) return; lastUi = k; if ($('team').children.length !== f.length) uiTeam();
  for (const h of f) { const b = $('h_' + h.id); if (!b) continue; b.className = h === p ? 'on' : ''; b.querySelector('small').textContent = st(h); [...b.querySelectorAll('.hp i')].forEach((e, i) => e.className = i < h.hp ? '' : 'off') } const c = CREW[p.id];
  $('mood').textContent = hunted ? 'Đang bị truy đuổi' : S.deaf > 0 ? 'Sấm đang át tiếng động' : ''; $('mood').className = hunted ? 'bad' : ''; $('bG').className = S.all ? 'on' : ''; $('bC').className = p.cr ? 'on' : ''; $('bC').firstChild.textContent = p.cr ? 'Đứng dậy' : 'Cúi'; $('bQ').hidden = !c.q; $('bQ').className = aim ? 'on' : ''; $('bQ').disabled = !!c.ammo && !p.ammo || p.carry >= 0; $('bQ').firstChild.textContent = aim ? 'Chọn đích' : c.q + (c.ammo ? ` ×${p.ammo}` : ''); $('bE').disabled = !t; $('bE').className = t ? 'go' : ''; $('bE').firstChild.textContent = t ? t.label : 'Hành động'; $('bF').hidden = !S.bombs.length; $('bF').firstChild.textContent = `Kích nổ ${S.bombs.length} khối`
}

/* ---------- xem bộ asset ---------- */
const GALLERY = {
  id: 'gal', name: 'Bộ asset', W: 74, D: 56, yards: [[4, 4, 70, 52]], edge: 0, team: [['son', 4.6, 50]], exit: [4, 4], theme: { hemi: [0xb8c4cc, 0x6a5c48, 1.9], moon: [0xfff0d8, 2.6], fog: [.3, .34, .36], fogk: .06, rain: 0, storm: 0, bg: [.02, .025, .03] }, paths: [], puddles: [[60, 45, 1.6, 1]], bolts: [], guards: [], objs: [{ id: 'x', exit: 1, need: ['never'] }], tags: [],
  build(L) {
    const t = (x, y, s) => { const k = y === 18.4 ? 3.4 : y < 17 ? 2.2 : 1.1; this.tags.push([x + k, y - k, s]) }; this.tags = []; L.house(6, 8, 10, 7, { ver: 1 }); t(11, 18.4, 'Nhà gỗ mái ngói'); L.house(20, 8, 12, 7, { ver: 1, dinh: 1 }); t(26, 18.4, 'Đình làng'); L.hut(36, 10, 5, 4); t(38.5, 15.6, 'Nhà tranh vách đất'); L.store('a', 45, 10, 8, 4.6); t(49, 16.4, 'Kho vũ khí'); L.shed(57, 11); t(59, 16, 'Lán lợp tranh'); L.tower(66, 12, [[62, 20], [70, 20]]); t(66, 16.4, 'Chòi canh, đèn pha');
    L.kiln(8, 25); t(8, 29, 'Lò gạch'); L.tank(14, 25); t(14, 28, 'Tháp nước'); L.mast('b', 19, 25); t(19, 27.6, 'Cột điện đài'); L.ammo('c', 25, 25); t(25, 28.2, 'Kho đạn'); L.fuelDump('d', 31, 25); t(31, 28, 'Bãi xăng'); L.cage(36.4, 25); t(36.4, 27.6, 'Cũi tre'); L.well(41, 25); t(41, 27.6, 'Giếng làng'); L.truck(47.4, 25); t(47.4, 27.8, 'Xe tải'); L.boat(54, 25); t(54, 29, 'Thuyền'); L.coal(58.4, 25); t(58.4, 28, 'Đống than'); L.hay(63, 25); t(63, 27.6, 'Đống rơm'); L.palm(67.4, 25); t(67.4, 27.6, 'Cây cau');
    L.tracks(34, 5, 50); L.loco('e', 42, 34); t(42, 37, 'Đầu máy'); L.wagon(32, 34); t(32, 37, 'Toa hàng'); L.wagon(23, 34, '#5f5a44', 1); t(23, 37, 'Toa giam'); L.bridge(54, 63, 34, 4, ['f', 'g', 'h']); t(58.5, 38, 'Cầu gỗ ba nhịp');
    L.crate(7, 42); t(7.5, 45, 'Thùng'); L.crate(10, 42, 1.2, { stack: 1 }); t(10.6, 45, 'Thùng xếp'); L.bags(13.6, 42, 3.2); t(15.2, 45, 'Bao cát'); L.drum(20, 42.4); t(20, 45, 'Phuy'); L.gas(23, 42.4); t(23, 45, 'Phuy xăng'); L.bricks(25.6, 42); t(26.5, 45, 'Chồng gạch'); L.fence(30, 42.4, 34.5, 42.4); t(32.2, 45, 'Rào cọc'); L.wire(36.5, 42.4, 'x'); t(37.4, 45, 'Thép gai'); L.lamp(41, 2.1, 42.6); t(41, 45, 'Đèn dầu'); L.bam([45, 42.4, 1.5]); t(45, 45.4, 'Bụi tre'); L.field(49, 41, 6, 4); t(52, 47, 'Ruộng lúa'); t(60, 47.4, 'Vũng nước')
  }
};
async function gallery() {
  await loadLevel(-2); ['lai', 'men', 'bay', 'giao', 'nam', 'guard', 'officer'].forEach((k, i) => { const b = figure(k); levelGroup.add(b.root); pose(b, 1, { x: 8 + i * 3.4, y: 50, a: .8, ph: 0 }, 0); L.def.tags.push([8.5 + i * 3.4, 50.5, CREW[k] ? CREW[k].name : k === 'guard' ? 'Lính gác' : 'Sĩ quan']) }); L.def.tags.push([5.1, 50.5, 'Sơn']); mode = 'gallery'; look.x = 26; look.z = 22; zoom = .85; show('gal')
}

/* ---------- nạp màn ---------- */
async function loadLevel(i) {
  if (i === lv && L) { reset(); return } mode = 'load'; show('load'); const d = i === -2 ? GALLERY : LEVELS[i], tick = s => { $('lt').textContent = s; return new Promise(r => setTimeout(r, 40)) }; await tick(`Đang dựng ${d.name}`); seed = 1000 + i * 131; aim = ''; L = new World(d); await tick('Đang vẽ mặt đất'); mountLevel(L); await tick('Đang xếp lính gác'); lv = i; makePeople(); reset(); look.x = d.team[0][1]; look.z = d.team[0][2]; fc = -12; slow = 0; resize()
}

/* ---------- điều khiển ---------- */
const tap = (id, f) => $(id).onclick = e => { f(); e.currentTarget.blur() };
tap('bD', swap); tap('bG', group); tap('bC', crouch); tap('bQ', skill); tap('bE', act); tap('bF', detonate); tap('bK', () => save()); tap('bL', loadSave); tap('bP', pause); $('bgo').onclick = begin; $('bback').onclick = menu; $('cont').onclick = loadSave; $('galb').onclick = gallery; $('gback').onclick = async () => { zoom = 1; await loadLevel(0); menu() }; $('talk').onclick = nextLine; $('skip').onclick = e => { e.stopPropagation(); lines = []; nextLine() };
for (const b of document.querySelectorAll('.snd')) b.onclick = e => { mute = !mute; if (master) master.gain.value = mute ? 0 : .7; for (const q of document.querySelectorAll('.snd')) q.textContent = mute ? 'Bật tiếng' : 'Tắt tiếng'; e.currentTarget.blur() };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const c = e.code; if (mode === 'talk') { if (['Space', 'Enter', 'KeyE'].includes(c) && !e.repeat) { e.preventDefault(); nextLine() } if (c === 'Escape') $('skip').click(); return } if (mode !== 'play' && mode !== 'gallery') return; if (/^Arrow/.test(c)) e.preventDefault(); if (e.repeat) return; keys[c] = 1; if (mode !== 'play') return;
  const f = { KeyD: swap, KeyG: group, KeyC: crouch, KeyQ: skill, KeyE: act, KeyF: detonate, KeyK: () => save(), KeyL: loadSave, KeyP: pause, Escape: () => aim ? skill() : pause() }[c]; if (f) f(); if (/^Digit[1-9]$/.test(c)) { const h = free()[+c[5] - 1]; if (h) pickHero(h.id) }
}); addEventListener('keyup', e => keys[e.code] = 0); addEventListener('blur', () => keys = {});
let drag = null; const ov = $('o');
ov.addEventListener('pointermove', e => { mouse = { x: e.clientX, y: e.clientY, on: e.pointerType === 'mouse' }; if (drag && mode === 'gallery') { const a = toGround(drag.x, drag.y), b = toGround(e.clientX, e.clientY); look.x += a.x - b.x; look.z += a.y - b.y; drag = { x: e.clientX, y: e.clientY } } }); addEventListener('pointerup', () => drag = null); ov.addEventListener('contextmenu', e => { e.preventDefault(); if (aim) skill() });
ov.addEventListener('pointerdown', e => {
  mouse = { x: e.clientX, y: e.clientY, on: e.pointerType === 'mouse' }; drag = { ...mouse }; if (mode !== 'play' || e.button) return; if (aim) { shoot(); return } const hit = (x, h, y, r) => { const [a, b] = scr(x, h, y); return hyp(a - e.clientX, b - e.clientY) < r };
  for (const h of free()) if (h !== me() && hit(h.x, 1, h.y, 28)) { pickHero(h.id); return } const t = target(); if (t && t.k !== 'drop' && hit(t.x, t.g && !t.g.ko ? 1 : .3, t.y, 38)) { act(); return } const g = toGround(e.clientX, e.clientY), p = me(); p.path = route(navHero, p.x, p.y, g.x, g.y)
}); ov.addEventListener('wheel', e => { zoom = clamp(zoom * (e.deltaY < 0 ? 1.08 : .926), .6, 2) }, { passive: true }); addEventListener('resize', () => rt && resize()); $('c').addEventListener('webglcontextlost', () => location.reload());

/* trang được cập nhật giữa ván thì mở lại đúng chỗ đang chơi */
function keepState() { try { const hot = window.claude && window.claude.hot; if (!hot) return; hot.snapshot(() => mode === 'play' && !S.over ? snap() : null); const back = d => { if (d && d.hero) { saveSlot = d; loadSave() } }; hot.ready ? hot.ready(back) : back(hot.data) } catch (e) { console.warn(e) } }

/* ---------- vòng lặp ---------- */
let pt = 0, fc = -12, slow = 0, rsCap = 1;
/* tự chỉnh độ nét theo tốc độ máy: hạ nhanh khi chậm, nâng dần khi dư sức, không nâng lại quá mức từng gây chậm */
function tune(raw) {
  if (++fc <= 0) return; slow += Math.min(raw, .07); if (fc < 45) return; const avg = slow / fc; fc = 0; slow = 0;
  if (avg > .027 && rs > .55) { rsCap = rs * .96; rs = Math.max(.55, rs * clamp(Math.sqrt(.021 / avg), .62, .94)); resize() } else if (avg < .0178 && rs * 1.07 <= rsCap) { rs *= 1.07; resize() }
}
function frame(ts) {
  const raw = Math.min((ts - pt) / 1000, .25), dt = Math.min(raw, .05); pt = ts; time += dt; if (L && S && mode !== 'load') {
    if (mode === 'play') { step(dt); if (mode === 'play') uiTick() } if (mode === 'play' || mode === 'menu') tune(raw); if (sayT > 0 && mode !== 'talk' && (sayT -= dt) <= 0) $('say').style.opacity = 0;
    const V = [vw / zz, vh / zz]; let tx = me().x, tz = me().y; if (mode === 'menu') { const w = Math.sin(time * .05); tx = L.W * (.5 + .1 * w); tz = L.D * (.42 + .06 * w); for (const g of S.guards) { const p = g.route[(g.i + 1) % g.route.length]; g.mv = false; if (g.wait > 0) g.wait -= dt; else if (walk(g, p[0], p[1], 1.3, dt)) { g.i = (g.i + 1) % g.route.length; g.wait = p[2] } } for (const t of S.towers) { const [x, y] = t.pts[t.i], d = hyp(x - t.x, y - t.y); if (d < .1) t.i = (t.i + 1) % t.pts.length; else { t.x += (x - t.x) / d * 1.7 * dt; t.y += (y - t.y) / d * 1.7 * dt } } }
    else if (mode === 'gallery') { const sx = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), sy = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0); look.x += (sx + sy) * 14 * dt; look.z += (sy - sx) * 14 * dt; look.x = clamp(look.x, 4, L.W - 4); look.z = clamp(look.z, 4, L.D - 4); tx = look.x; tz = look.z }
    else if (mouse.on && mode === 'play') { const a = clamp((mouse.x / vw - .5) * 2, -1, 1) * V[0] * .13, b = clamp((mouse.y / vh - .5) * 2, -1, 1) * V[1] * .2; tx += a + b; tz += b - a } const e = mode === 'menu' ? 1 - Math.exp(-dt * 1.5) : 1 - Math.exp(-dt * 5); look.x = lerp(look.x, clamp(tx, 7, L.W - 6), e); look.z = lerp(look.z, clamp(tz, 6, L.D - 4), e); draw(dt)
  } requestAnimationFrame(frame)
}
(async () => {
  if (!window.THREE) { $('lt').textContent = 'Không tải được bộ dựng hình. Kiểm tra mạng rồi tải lại trang.'; return } try { await new Promise(r => setTimeout(r, 30)); initGL(); faces(); await loadLevel(0); menu(); keepState(); requestAnimationFrame(t => { pt = t; frame(t) }) } catch (e) { console.error(e); show('load'); $('lt').textContent = 'Không dựng được cảnh trên máy này: ' + e.message }
})();

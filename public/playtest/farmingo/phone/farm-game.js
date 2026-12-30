{
const $ = i => document.getElementById(i), wait = ms => new Promise(r => setTimeout(r, ms));
const KEY = 'farmingo-comic-1', MKEY = 'farmingo-comic-meta', C = '<i class="coin"></i>', T = '<i class="tix"></i>';
const META = { done: 1, open: [], fresh: null, sound: true, lang: 'ru', tut: 2 }, keep = () => {};
let CLARA = '', LV = {}, LI = 0, LN = 1, LJ = 0, LK = 1, LR = '', NEWR = true, WED = true, LOOK = '', MODE = '';
// Забег дня: у всех одинаковый случай, он зависит только от даты и номера дня
const reseed = n => { if (!LV.daily) return; let a = (LV.seed * 7919 + n * 104729) >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let q = Math.imul(a ^ (a >>> 15), 1 | a); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; }; };
const post = (farm, x = {}) => parent.postMessage({ farm, ...x }, '*'), pack = () => ({ S: { ...S, board: null }, at: S.board.map(c => c ? S.bag.indexOf(c) : -1) });
let drag = null, S, fast = false, busy = false, sel = -1, undo = null, sound = META.sound, ac, t = TXT[META.lang]; document.documentElement.lang = META.lang;
const name = k => t.veg[k][0], text = k => t.veg[k][1], quote = s => META.lang === 'ru' ? `«${s}»` : `“${s}”`;
function snap() {
  const set = (n, v) => document.documentElement.style.setProperty(n, v + 'px'), w = 0;
  set('--sp', 150); set('--card', innerWidth > 600 ? 150 : 88); set('--mini', 64); set('--hero', innerHeight > 700 ? 200 : 130); set('--king', innerWidth > 900 && innerHeight >= 800 ? 130 : 74);
}
// Ночной вид: лицо и ножки, три кадра в ряд. Дневной: обычный овощ
const WALK = new Set(['carrot', 'cabbage', 'wheat', 'mushroom', 'clover', 'pumpkin', 'rice', 'sunflower', 'hive', 'joker', 'weed', 'eggplant', 'seed', 'tomato', 'cucumber', 'pepper', 'berry', 'lotus', 'apple', 'iris', 'flytrap', 'amanita', 'hemp']);
const NEW = new Set(); // все уже с ножками
const veg = (k, cls = '') => NEW.has(k) ? `<i class="px1 veg solo ${cls}" role="img" aria-label="${name(k)}" style="background-image:url(img/n_${k}.webp)"></i>` : WALK.has(k) ? `<i class="px3 veg ${cls}" role="img" aria-label="${name(k)}" style="background-image:url(img/v_${k}.webp)"></i>` : pic(k, 'veg solo ' + cls);
const pic = (k, cls = '') => k === 'scarecrow' && LOOK ? `<i class="look ${cls}">${LOOK}</i>` : `<i class="px1 ${cls}" style="background-image:url(img/${WALK.has(k) || NEW.has(k) ? 'd_' + k : k}.${/^[lp]_/.test(k) ? 'svg' : 'webp'})"></i>`;
// Днём овощ стоит на грядке и спит; ночью просыпается, упирается руками и вытаскивает ноги
const plain = (k, cls = '') => k === 'scarecrow' && LOOK ? `<i class="look veg ${cls}">${LOOK}</i>` : `<i class="px1 veg ${cls}" style="background-image:url(img/d_${k}.webp)"></i>`;
const warm = new Set(), preload = () => S.bag.forEach(({ k }) => { if (WALK.has(k) && !warm.has(k)) { warm.add(k); for (const p of 'vwd') new Image().src = `img/${p}_${k}.webp`; } });
const glue = h => h.replace(/([+−]?\d+)(<i class="(?:coin|tix)"><\/i>[.,]?)/g, '<span class="nb">$1$2</span>');
const fx = x => glue(x.replaceAll('{c}', C).replaceAll('{t}', T));
const track = () => {}; // личная проба, без счётчика

function beep(f, d = .12, t = 'triangle') { if (!sound) return; try { ac ??= new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(); o.type = t; o.frequency.value = f; g.gain.setValueAtTime(.12, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch {} }
function save() {}

$('field').innerHTML = [...Array(SIZE).keys()].map(i => `<button class="bed" data-i="${i}" aria-label="${i + 1}"></button>`).join('');
const beds = [...$('field').children];
// Поле в перспективе: ряды расходятся книзу, но все жители одного размера
const ROW = [52, 152, 256, 364, 476], P = i => [390 + (i % N - 2) * (120 + (i / N | 0) * 9), ROW[i / N | 0]];
beds.forEach((b, i) => { b.style.left = P(i)[0] - 59 + 'px'; b.style.top = P(i)[1] - 50 + 'px'; b.style.setProperty('--wv', -((i % N) * .42 + (i / N | 0) * .75) + 's'); });
const mid = i => { const r = beds[i].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

function drawField(B = S.board, hide = new Set(), r = count(S, B)) {
  const eaten = new Set(r.eaten.map(e => e[1]));
  beds.forEach((b, i) => {
    const c = hide.has(i) ? null : B[i];
    b.className = 'bed' + ({ black: ' blk', shade: ' shd', hill: ' hil', water: ' wtr' }[S.land?.[i]] || '') + (S.gold.includes(i) ? ' gold' : '') + (S.lock?.includes(i) ? ' lock' : S.block?.includes(i) ? ' block' : '') + (S.twist === 'ring' && !S.found && S.dug.includes(i) ? ' dug' : '') + (S.twist === 'quiet' && [0, 4, 20, 24].includes(i) ? ' cnr' : '') + (i === sel ? ' sel' : sel >= 0 && near[sel]?.includes(i) ? ' near' : '');
    const ld = S.land?.[i], tag = !c ? '' : c.k === 'amanita' ? (fuse(c) ? t.inDays(fuse(c)) : t.boom) : c.k === 'cucumber' ? (c.age >= SELL - 1 ? t.boom : t.inDays(SELL - 1 - c.age)) : c.k === 'seed' ? t.inDays(Math.max(1, SPROUT - c.age)) : '';
    b.innerHTML = (ld && !['black', 'shade', 'hill'].includes(ld) ? `<i class="ld" style="background-image:url(img/l_${ld}.svg)"></i>` : '') + (tag ? `<span class="fuse ${tag === t.boom ? 'hot' : ''}">${tag}</span>` : '') + (c ? plain(c.k) + (r.eaten.some(e => e[0] === i) ? '<i class="coin loot"></i>' : c.k === 'mushroom' && !r.v[i] && !eaten.has(i) ? `<span class="loud">${t.noisy}</span>` : '') + (c.k === 'crow' ? '' : `<span class="v ${eaten.has(i) ? 'x' : r.v[i] ? '' : 'z'}">${r.v[i]}</span>`) : S.block?.includes(i) ? '' : S.twist === 'ring' && !S.found && S.dug.includes(i) ? '' : '') + (S.twist === 'ring' && !S.found && !S.dug.includes(i) && !S.block?.includes(i) ? '<span class="seek">?</span>' : '');
  });
  $('field').classList.toggle('sums', !!drag?.on || sel >= 0); perkBar(r);
  if (!drag?.on) drawHouse(r, hide.size > 0);
  const L = (t, col) => { const a = t[0], z = t[t.length - 1]; return `<line x1="${P(a)[0]}" y1="${P(a)[1]}" x2="${P(z)[0]}" y2="${P(z)[1]}" stroke="${col}"/>`; };
  const theft = ([f, t], cls = '') => { const [x, y] = P(f), dx = P(t)[0] - x, dy = P(t)[1] - y, q = Math.hypot(dx, dy), ux = dx / q, uy = dy / q, X = x + dx - ux * 34, Y = y + dy - uy * 34, a = 17;
    return `<path class="theft ${cls}" fill="none" stroke-linecap="round" stroke-linejoin="round" d="M${x + ux * 38} ${y + uy * 38}L${X} ${Y}M${X - ux * a - uy * a} ${Y - uy * a + ux * a}L${X} ${Y}L${X - ux * a + uy * a} ${Y - uy * a - ux * a}"/>`; };
  $('lines').innerHTML = hide.size ? '' : r.eaten.map(e => theft(e)).join('') + [...r.chew, ...r.kill].map(e => theft(e, 'chew')).join('') + r.turn.map(e => theft(e, 'turn')).join('') + r.lines.map(l => L(l, '#ffe27a')).join('') + Object.entries(r.rows).filter(([k]) => (S.pals[k] || 0) < 3).map(([, t]) => L(t, '#ff7f6b')).join('');
  return r;
}
// Купленные перки: значки над полем. Цифра показывает, что перк даёт; нажал или навёл, и видно описание
const owned = r => { const p = S.perks || {}, it = t.item, o = [];
  if (S.swaps > 1) o.push(['swap', IMG.swap, '×' + S.swaps, t.own.swap(S.swaps)]); if (S.line > 6) o.push(['line', IMG.line, '+' + S.line, t.own.line(S.line)]);
  for (const [k, n] of [['kinds', r?.kindsN], ['bank', r?.bank], ['edge', 1], ['crowd', 2]]) if (p[k]) o.push([k, IMG[k], '+' + (n || 0), it[k]()]);
  for (const [k, n] of Object.entries(S.up || {})) if (n) o.push(['feed-' + k, k, '+' + n, t.own.feed(name(k), n)]); return o; };
let perkHtml = '', perkWas = null;
function perkBar(r) {
  const o = owned(r), h = o.map(([id, img, n, x]) => `<button class="pk ${id.startsWith('feed') ? 'fd' : ''}" data-p="${id}" aria-label="${x[0]}">${pic(img)}<b ${n === '+0' ? 'class="zz"' : ''}>${n}</b></button>`).join(''); if (h !== perkHtml) { perkHtml = h; $('perks').innerHTML = h; perkTip(); }
  if ($('ov').classList.contains('on')) return; const now = Object.fromEntries(o.map(x => [x[0], /^(swap|line|feed)/.test(x[0]) ? x[2] : 1]));
  if (perkWas) o.forEach(([id]) => { if (now[id] !== perkWas[id]) perkHop(id, 'new1', 1500); }); perkWas = now;
}
const perkEl = id => document.querySelector(`.pk[data-p="${id}"]`);
function perkHop(id, cls = 'hit', ms = 450) { const e = perkEl(id); if (!e) return; e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); setTimeout(() => e.classList.remove(cls), ms); }
function perkTip(id) {
  let e = $('ptip'); if (!e) { e = document.createElement('div'); e.id = 'ptip'; e.className = 'box'; document.body.append(e); } const b = id && perkEl(id), x = b && owned(count(S)).find(q => q[0] === id); e.hidden = !x; e.dataset.p = x ? id : ''; if (!x) return;
  e.innerHTML = `<b>${x[3][0]}</b>${fx(x[3][1])}`; const r = b.getBoundingClientRect(), c = r.left + r.width / 2, L = Math.max(8, Math.min(innerWidth - e.offsetWidth - 8, c - e.offsetWidth / 2)); e.style.left = L + 'px'; e.style.top = r.bottom + 26 + 'px'; e.style.setProperty('--a', c - L + 'px');
}
// Дом виден, только когда овощей больше, чем грядок
function drawHouse(r, night) {
  const H = S.bag.length > cap(S) ? home(S) : []; $('house').hidden = !H.length; if (document.body.classList.contains('full') !== !!H.length) { document.body.classList.toggle('full', !!H.length); snap(); } if (!H.length) return;
  $('house').innerHTML = `<b>${t.house}</b><div>${H.map((c, h) => `<button class="hm ${sel === SIZE + h ? 'sel' : ''}" data-i="${SIZE + h}" aria-label="${name(c.k)}" ${night ? 'style="visibility:hidden"' : ''}>${plain(c.k)}${r.hv[h] ? `<span class="v">${r.hv[h]}</span>` : ''}</button>`).join('')}</div>`;
}
// План поля для лавки: куда ляжет покупка
const plan = n => `<span class="plan" role="img" aria-label="${t.bed} ${n + 1}">${[...Array(SIZE).keys()].map(i => `<u class="${i === n ? 'on' : S.lock?.includes(i) || S.block?.includes(i) ? 'no' : ''}">${i === 12 ? '<s></s>' : ''}</u>`).join('')}</span>`;
const cardAt = i => i < SIZE ? S.board[i] : home(S)[i - SIZE];
function quest() {
  let e = $('quest'); if (!e) { e = document.createElement('div'); e.id = 'quest'; e.className = 'box'; $('pals').before(e); }
  const q = task(S), nw = t.tour, tw = t.tw[S.twist], g = S.guest && t.asks[S.guest], ok = S.twist === 'quiet' ? [0, 4, 20, 24].some(i => S.board[i]?.k === 'mushroom') : S.found && S.twist === 'ring'; e.hidden = !tw && !g && !q; $('pals').hidden = (!!S.tour && S.day < PAL_DAY) || !Object.keys(PALS).some(k => S.pals[k] || S.pool?.includes(k) || S.tour || S.bag.some(c => c.k === k));
  e.innerHTML = (q ? `<div class="q job"><b>${nw.job}</b>${fx(nw.tasks[q[0]])}<small>${fx(nw.pay)}</small></div>` : '') + (tw ? `<div class="q ${ok ? 'ok' : ''}"><b>${tw[0]}</b>${ok ? t.met : tw[1]}${S.twist === 'ring' && !ok ? `<br><b>${t.quest.left(SIZE - new Set([...S.dug, ...S.block]).size)}</b>` : ''}</div>` : '') + (g ? `<div class="q ${S.friend ? 'ok' : ''}">${pic(S.guest)}<span><b>${S.friend ? (WED ? t.willcome : t.willcome0)(name(S.guest)) : (WED ? t.wants : t.wants0)(name(S.guest))}</b>${S.friend ? '' : g + (S.must ? t.must : '')}</span></div>` : '');
}
function hud(sum) {
  quest();
  const nd = need(S) ?? 0, d = payDay(S) - Math.max(1, S.day) + 1, from = S.tour ? payDay(S) - STAGE : S.end ? payDay(S) - LV.days : 0;
  $('rtext').innerHTML = LV.daily ? `${t.daily.name}<br><b>${t.daily.left(d)}</b>` : `${S.end ? t.endless(S.stage + 1) : S.tour ? t.tour.name(S.stage + 1, STAGES) : t.tour.level(LJ + 1, LK, LR)}<br><b>${nd}${C} ${t.due(d)}</b>`;
  $('have').innerHTML = S.coins + C; $('money').classList.toggle('sm', S.coins > 999); $('tix').innerHTML = S.tix + T; $('bar').firstElementChild.style.width = Math.min(100, 100 * S.coins / (nd || LV.goal || 1)) + '%';
  $('days').innerHTML = [...Array(payDay(S) - from)].map((_, i) => `<b class="${i + from < S.day ? 'on' : ''}"></b>`).join('');
  $('go').innerHTML = sum === undefined ? t.wait : fx(t.go(sum));
  const wt = !!S.tour && S.day === 3 && S.left > 0 && S.phase === 'day' && !S.moved && !busy; if (wt) $('go').innerHTML = t.tour.first; $('go').disabled = busy || wt; $('undo').disabled = busy || !undo; $('undo').textContent = t.undo; $('rule').textContent = t.rules; $('snd').textContent = t.snd(sound); $('bag').textContent = t.bag(S.bag.length);
  $('pals').innerHTML = Object.entries(PALS).filter(([k]) => S.pals[k] || S.pool?.includes(k) || S.tour || S.bag.some(c => c.k === k)).map(([k, id]) => { const h = S.pals[k] || 0, p = t.pals[id]; return `<div class="pal ${h ? '' : 'no'}">${pic(id)}<div>${h ? `<b>${p[0]} <span class="hr">${'♥'.repeat(h)}</span></b>${fx(p[1](h))}` : `<b>${t.who}</b>${t.comes(name(k))} ${fx(p[1](1))}`}</div></div>`; }).join('');
}
function info(r) {
  clue();
  document.body.classList.toggle('picked', sel >= 0); $('info').scrollTop = 0;
  if (sel >= 0) {
    const c = cardAt(sel);
    if (sel >= SIZE) { $('info').innerHTML = `<h3>${name(c.k)}, ${t.inHouse}</h3><p>${fx(c.k === 'mushroom' ? t.houseMush(HOME_MUSHROOM) : t.houseWhy)}</p>`; return; }
    $('info').innerHTML = c ? `<h3>${name(c.k)}</h3><p>${fx(text(c.k))}</p><ul>${r.w[sel].map(([n, w]) => `<li>${fx(n + ' ' + t.w[w])}</li>`).join('')}</ul>` : `<h3>${t.bed}</h3><p>${t.empty}${S.gold.includes(sel) ? t.goldbed : ''}</p>${S.land?.[sel] ? `<p><b>${t.land[S.land[sel]][0]}.</b> ${fx(t.land[S.land[sel]][1])}</p>` : ''}`;
    return;
  }
  const hearts = Object.keys(r.rows).filter(k => (S.pals[k] || 0) < 3), m = t.moves(S.left);
  info2(S.bag.length < 3 && S.day < 2 ? t.h1 : S.rent === 0 && S.day < 4 && S.left ? t.h2 : !$('house').hidden && S.left && !META.moved ? t.houseHint : hearts.length ? t.row3(S.pals[hearts[0]] && t.pals[PALS[hearts[0]]][0]) + m : r.lines.length ? t.bingo(r.lines.length, r.lines.length * S.line) + m : m);
}
function render() { if (!S) return; clue(); preload(); const r = drawField(); hud(r.sum); info(r); tip(); guide(); return r; }
// Подсказка у овоща, пока игрок ни разу не подвинул (и ещё раз, когда купил лишний ход)
function bestMove() {
  const now = count(S, S.board, false).sum; let best = null;
  for (let a = 0; a < SIZE; a++) if (S.board[a] && S.board[a].k !== 'crow') for (let b = 0; b < SIZE; b++) if (!S.board[b] && !S.block?.includes(b)) { const up = count(S, swapped(S, a, b), false).sum - now; if (up > (best?.up || 0)) best = { a, b, up }; }
  return best;
}
function tip() {
  const e = $('tip'); beds.forEach(b => b.classList.remove('to')); e.hidden = true;
  if (busy || drag?.on || sel >= 0 || S.phase !== 'day' || !S.left || (S.hint || 0) >= S.swaps || (S.rent === 0 && S.day < 3)) return;
  const m = bestMove(); if (!m) return;
  e.hidden = false; e.innerHTML = fx(S.swaps === 1 ? t.tipUp(m.up) : t.tipN(S.swaps)); beds[m.b].classList.add('to');
  const f = $('fieldbox').getBoundingClientRect(), b = beds[m.a].getBoundingClientRect(), x = b.left + b.width / 2 - f.left - 4, w = e.offsetWidth;
  const L = Math.max(4, Math.min(f.width - w - 12, x - w / 2)), dn = m.a < N; e.className = dn ? 'dn' : ''; e.style.left = L + 'px'; e.style.setProperty('--a', x - L + 'px');
  e.style.top = (dn ? b.bottom - f.top + 8 : b.top - f.top - e.offsetHeight - 12) + 'px';
}

// Билет: выскакивает сбоку от панели, висит, чтобы его успели узнать, и улетает в счётчик
function flyTicket(x, y) {
  const e = document.createElement('div'), b = $('tix').getBoundingClientRect(), dx = b.left + b.width / 2 - x, dy = b.top + b.height / 2 - y, at = (p, q, k, r = 0) => `translate(-50%,-50%) translate(${p}px,${q}px) scale(${k}) rotate(${r}deg)`;
  e.className = 'fly tkt'; e.innerHTML = '+1' + T; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.append(e);
  e.animate([{ opacity: 0, transform: at(0, 24, .3, -14), offset: 0 }, { opacity: 1, transform: at(0, 0, 1.2, 5), offset: .12, easing: 'ease-out' }, { opacity: 1, transform: at(0, 0, 1), offset: .2 }, { opacity: 1, transform: at(0, -6, 1), offset: .7, easing: 'ease-in' }, { opacity: 1, transform: at(dx, dy, .4), offset: 1 }], { duration: 1900 }).onfinish = () => { e.remove(); $('tix').innerHTML = S.tix + T; $('tix').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 320 }); beep(1200, .12); };
}
function flyText(x, y, txt, big) { const e = document.createElement('div'); e.className = 'fly'; e.innerHTML = txt; if (big) e.style.fontSize = '44px'; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.append(e); e.animate([{ opacity: 1, transform: 'translate(-50%,-50%) scale(.6)' }, { opacity: 1, transform: 'translate(-50%,-120%) scale(1.1)', offset: .3 }, { opacity: 0, transform: 'translate(-50%,-220%)' }], big ? 1200 : 850).onfinish = () => e.remove(); }

async function newDay() {
  closeOv(); busy = true; sel = -1; undo = null; document.body.classList.remove('picked');
  const old = new Map(S.board.map((c, i) => [c, i]).filter(e => e[0]));
  if (S.rent < 2) track(`rent${S.rent + 1}-day${S.day}`);
  reseed(S.day * 2); const ev = tour(S); S.clue = ev?.say ? S.day : 0; clue();
  const order = deal(S); if (easy() && S.bag.length === 4) { S.board.fill(null); const c = S.bag.filter(c => c.k !== 'scarecrow'), to = [7, 8, 13]; S.board[12] = S.bag.find(c => c.k === 'scarecrow'); c.forEach((x, i) => S.board[to[i]] = x); order.splice(0, order.length, 12, ...to); }
  const hide = new Set(order); save(); post('seen', { v: [...new Set(S.bag.map(c => c.k))] }); fast = false; preload();
  const dur = ms => fast ? ms / 5 : ms;
  drawField(S.board, hide); hud(); $('info').innerHTML = `<p>${t.night}</p>`;
  const F = $('fieldbox').getBoundingClientRect(), W = 120;
  $('night').classList.add('on'); post('night', { v: 1 }); if (easy()) hint($('fieldbox'), t.tut[2]), $('hint').classList.add('mid');
  // Не скользят, а прыгают: присел, подскочил дугой, шлёпнулся, снова. Двигаются только в воздухе
  // Кто ниже на поле, тот ближе: проходит перед Пугалом, кто выше, тот за ним
  const deep = y => 1 + Math.max(0, Math.round(y - F.top + 200));
  const run = (e, to, ms, one) => {
    const from = e.at, d = Math.hypot(to[0] - from[0], to[1] - from[1]), n = one ? 1 : Math.max(1, Math.min(5, Math.round(d / 120))), H = ms, up = one ? 34 + d * .3 : 46 + Math.random() * 26, k = []; e.at = to;
    if (Math.abs(to[0] - from[0]) > 6) e.el.classList.toggle('left', to[0] < from[0]);
    const at = q => `translate(${from[0] + (to[0] - from[0]) * q}px,${from[1] + (to[1] - from[1]) * q}px)`;
    const z = q => deep(from[1] + (to[1] - from[1]) * q);
    for (let i = 0; i < n; i++) k.push({ offset: (i + .24) / n, transform: at(i / n), zIndex: z(i / n) }, { offset: (i + .8) / n, transform: at((i + 1) / n), zIndex: z((i + 1) / n) });
    const p = e.el.firstElementChild; p?.animate([0, 1].flatMap(z => { const o = q => (z + q) / 2, t = z ? 9 : -9; return [{ offset: o(0), transform: 'scale(1.2,.76)' }, { offset: o(.24), transform: 'scale(.88,1.16)', easing: 'ease-out' }, { offset: o(.52), transform: `translateY(${-up}px) rotate(${t}deg) scale(.98,1.05)`, easing: 'ease-in' }, { offset: o(.8), transform: 'scale(.92,1.1)', easing: 'ease-out' }, { offset: o(.999), transform: 'scale(1.2,.76)' }]; }), { duration: H * 2, iterations: n / 2 });
    return e.el.animate([{ transform: at(0), zIndex: z(0) }, ...k, { transform: at(1), zIndex: z(1) }], { duration: H * n, fill: 'forwards' }).finished;
  };
  const spot = e => {
    const cl = (v, a, b) => Math.max(a, Math.min(b, v)), q = Math.random() * 6.28, d = 150 + Math.random() * 170, p = [cl(e.at[0] + Math.cos(q) * d, F.left + F.width * .07, F.right - F.width * .07), cl(e.at[1] + Math.sin(q) * d, F.top + F.height * .1, F.bottom - F.height * .08)];
    const s = guard && mid(guard.i); if (s && Math.abs(p[0] - s[0]) < 85 && Math.abs(p[1] - s[1]) < 62) p[1] = s[1] + (Math.random() < .5 ? -1 : 1) * 66; // не на самом Пугале, а перед ним или за ним
    return p;
  };
  const door = () => { const r = $('house').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const hp = x => `<span class="hp">${x}</span>`;
  $('walk')?.remove(); const walk = document.createElement('div'); walk.id = 'walk'; document.body.append(walk);
  // Пруд: овощи прыгают только с плота на плот, плот проседает под весом и пружинит вслед прыжку
  const pond = S.ranch === 'water', fr = $('field').getBoundingClientRect(), still = i => [fr.left + P(i)[0], fr.top + P(i)[1]], occ = Array(SIZE).fill(0), SINK = 8;
  const px = y => ({ translate: `0 ${y}px` }), add = { fill: 'forwards', composite: 'add' };
  const land = (e, ms) => { const j = e.on, k = [px(0), { ...px(17), offset: .28 }, { ...px(3), offset: .62 }, px(SINK)]; e.wt = [beds[j], e.el].map(x => x.animate(k, { duration: ms, easing: 'ease-out', ...add }));
    const [x, y] = still(j), w = document.createElement('i'); w.className = 'rip'; w.style.left = x + 'px'; w.style.top = y + 26 + 'px'; walk.prepend(w); w.animate([{ transform: 'translate(-50%,-50%) scale(.75)', opacity: .9 }, { transform: 'translate(-50%,-50%) scale(1.5)', opacity: 0 }], { duration: ms * 1.5, easing: 'ease-out' }).onfinish = () => w.remove(); };
  const lift = (e, ms, calm) => { if (!e.wt) return; e.wt.forEach(a => a.cancel()); e.wt = null; beds[e.on].animate(calm ? [px(SINK), px(0)] : [px(SINK), { ...px(-6), offset: .4 }, { ...px(3), offset: .72 }, px(0)], { duration: ms, easing: 'ease-out', composite: 'add' }); e.el.animate([px(SINK), px(0)], { duration: calm ? ms : ms * .5, easing: 'ease-out', composite: 'add' }); };
  const leap = async (e, j, ms) => { const to = still(j), d = Math.hypot(to[0] - e.at[0], to[1] - e.at[1]), H = ms * (1 + Math.min(.8, Math.max(0, d - 140) / 300)); lift(e, dur(620)); if (e.on >= 0) occ[e.on]--; e.on = j; occ[j]++; setTimeout(() => land(e, dur(520)), H * .8); await run(e, to, H, true); };
  const dry = j => !S.block?.includes(j) && !(guard && guard.i === j), beside = e => { const a = near[e.on].filter(dry), q = a.filter(j => !occ[j]); return q.length ? q : a; };
  // Кратчайшая дорога по плотам; если помосты перегородили путь, один прыжок подальше
  const road = (a, z) => { const from = { [a]: -1 }, q = [a]; while (q.length) { const c = q.shift(); if (c === z) { const o = []; for (let k = z; k !== a; k = from[k]) o.unshift(k); return o; } for (const j of near[c]) if (from[j] === undefined && (dry(j) || j === z)) { from[j] = c; q.push(j); } } return a === z ? [] : [z]; };
  const men = [...order, ...home(S).map(c => c)].map(i => {
    const c = typeof i === 'number' ? S.board[i] : i, el = document.createElement('div'); el.className = 'runner'; el.innerHTML = hp(plain(c.k));
    const o = old.get(c), at = o !== undefined ? mid(o) : typeof i !== 'number' ? door() : [F.left + F.width * Math.random(), F.bottom + W]; el.style.transform = `translate(${at[0]}px,${at[1]}px)`; el.style.zIndex = deep(at[1] - (c.k === 'scarecrow' ? F.height * .03 : 0)); walk.append(el); return { el, at, i, k: c.k, o };
  });
  const guard = men.find(e => e.k === 'scarecrow' && e.i === e.o);
  const first = e => [...Array(SIZE).keys()].filter(dry).sort((a, b) => Math.hypot(still(a)[0] - e.at[0], still(a)[1] - e.at[1]) + occ[a] * 90 - Math.hypot(still(b)[0] - e.at[0], still(b)[1] - e.at[1]) - occ[b] * 90)[0];
  if (pond) men.forEach(e => { e.on = e.o !== undefined ? e.o : -1; if (e.on >= 0) { e.at = still(e.on); occ[e.on]++; } });
  // Просыпаются вразнобой. Первую ночь показываем медленно, дальше чуть больше секунды
  const slow = S.rent === 0 && S.day === 2, len = slow ? 2100 : 950, body = (e, cls) => e.el.innerHTML = hp(WALK.has(e.k) || NEW.has(e.k) ? veg(e.k, cls) : plain(e.k, 'solo'));
  const dig = async (e, back) => {
    e.el.classList.remove('left'); if (!WALK.has(e.k)) return; const ms = dur(back ? 420 : len);
    e.el.innerHTML = `<i class="veg dig" style="background-image:url(img/w_${e.k}.webp);animation-duration:${ms}ms;animation-direction:${back ? 'reverse' : 'normal'}"></i>`;
    const b = beds[back ? e.i : e.o]; if (!back) setTimeout(() => b?.classList.add('hole'), ms * .55); await wait(ms); if (back) b?.classList.remove('hole');
  };
  await wait(dur(420));
  // Пугало ночью стоит на своём месте и сторожит
  await Promise.all(men.map(async e => { if (e.k === 'scarecrow') return; if (e.o !== undefined) { await wait(dur(Math.random() * (slow ? 500 : 420))); await dig(e); beep(260 + Math.random() * 120, .07); } body(e, 'run'); if (pond) { for (let q = 0; q < 3; q++) { const a = e.on < 0 ? [first(e)] : beside(e); if (a.length) await leap(e, a[rint(a.length)], dur((slow ? 480 : 400) + Math.random() * 90)); await wait(dur(60 + Math.random() * 120)); } return; } for (let q = 0; q < 2; q++) await run(e, spot(e), dur((slow ? 440 : 360) + Math.random() * 90)); }));
  // Ещё в темноте рассаживаются, с рассветом замирают и притворяются обычными
  await Promise.all(men.map(async (e, n) => { if (e.k === 'scarecrow' && e.i === e.o) return; await wait(dur(n * Math.min(70, 700 / men.length))); if (pond && typeof e.i === 'number') { for (const j of e.on < 0 ? [e.i] : road(e.on, e.i)) await leap(e, j, dur(slow ? 430 : 360)); } else { if (pond) lift(e, dur(620)); await run(e, typeof e.i === 'number' ? mid(e.i) : door(), dur(slow ? 400 : 330)); } beep(300 + n * 18, .06); if (typeof e.i === 'number') { await dig(e, true); } e.el.innerHTML = hp(plain(e.k)); }));
  beds.forEach(b => b.classList.remove('hole'));
  if (pond) men.forEach(e => lift(e, dur(700), true)); await wait(dur(350)); $('night').classList.remove('on'); post('night', { v: 0 }); hint(); $('info').innerHTML = `<p>${t.dawn}</p>`; await wait(dur(380));
  walk.remove(); men.forEach(e => { if (typeof e.i === 'number') beds[e.i].innerHTML = plain(S.board[e.i].k); });
  beep(660, .15); await wait(dur(300));
  if (META.tut === 1 && S.day > 2) { META.tut = 2; keep(); }
  busy = false; render(); if (S.day === 1 && !S.tour && !LV.daily && S.asked !== LI) { S.asked = LI; await questCard(); render(); }
}
// Задание показываем в начале уровня: что найти или сделать и до какого дня
function questCard() {
  const tw = t.quest[S.twist], g = S.guest && !S.friend && t.asks[S.guest]; if (!tw && !g) return;
  const img = { ring: 'img/ring.webp', quiet: 'img/d_mushroom.webp', build: LV.ranch === 'water' ? 'img/build_water.svg' : 'img/build.svg', nocar: 'img/d_carrot.webp' }[S.twist];
  return new Promise(ok => { openOv(`<div class="qcard">${tw ? `<img src="${img}" alt=""><h2>${tw[0]}</h2><ol>${tw[1].map(x => `<li>${fx(x)}</li>`).join('')}</ol>` : ''}${g ? `<div class="qg">${pic(S.guest)}<p><b>${(WED ? t.wants : t.wants0)(name(S.guest))}</b><br>${g}.${S.must ? t.must : ''}</p></div>` : ''}<button class="go" id="ok">${t.quest.ok}</button></div>`); on('ok', () => { closeOv(); ok(); }); });
}
let TOSHOP = null;
function kingLate() { return new Promise(ok => { openOv(`<img class="kbig" src="img/king0.webp" alt=""><h2>${t.tour.late[0]}</h2><p>${fx(t.tour.late[1](need(S) - S.coins))}</p><div class="row"><button class="go" id="ok">${t.next}</button></div>`); on('ok', () => { closeOv(); ok(); }); }); }
// Клара подсказывает: карканье и перевод
function clue() { let e = $('clue'); if (!e) { e = document.createElement('div'); e.id = 'clue'; $('info').before(e); } const x = S.clue && t.tour.say[S.clue]; e.hidden = !x || sel >= 0; $('info').hidden = !e.hidden; if (x) e.innerHTML = `<i class="cl">${CLARA}</i><p><b>${x[0]}</b>${fx(x[1])}</p>`; }
// Овощи на миг перестают притворяться: по очереди подпрыгивают и кричат каждый своё слово или букву
async function cheer(ids, words, quick) {
  const dur = ms => fast ? ms / 4 : ms;
  for (const [n, i] of ids.entries()) {
    const b = beds[i], c = S.board[i]; if (!c) continue;
    b.classList.add('over'); b.querySelector('.veg')?.remove(); b.querySelector('.loud')?.remove(); b.insertAdjacentHTML('beforeend', veg(c.k, 'hop') + `<span class="yell">${words[n]}</span>`);
    beep(520 + n * 90, .12); await wait(dur(quick ? 60 : 190));
  }
  await wait(dur(quick ? 220 : 650));
  ids.forEach(i => { const b = beds[i], c = S.board[i]; b.classList.remove('over'); b.querySelector('.yell')?.remove(); b.querySelector('.veg')?.remove(); if (c) b.insertAdjacentHTML('beforeend', plain(c.k)); });
}
async function collect() {
  if (busy) return; S.clue = 0; clue(); busy = true; fast = false; sel = -1; undo = null; document.body.classList.remove('picked'); $('tip').hidden = true;
  hint(); reseed(S.day * 2 + 1); const before = S.coins, r = harvest(S); save(); r.pals.forEach(k => S.pals[k]--); hud0(before, r.sum); r.pals.forEach(k => S.pals[k]++); $('tix').innerHTML = S.tix - r.tix + T;
  drawField(S.board, undefined, r); const got = r.v.map((v, i) => [v, i]).filter(a => a[0] > 0); let sum = before;
  const step = Math.min(120, 1300 / Math.max(1, got.length));
  for (const [n, [v, i]] of got.entries()) { const [x, y] = mid(i); beds[i].querySelector('.veg')?.classList.add('hop'); flyText(x, y, '+' + v); sum += v; r.w[i].forEach(q => ({ edge: 1, crowd2: 1, feed: 1 })[q[1]] && perkHop({ edge: 'edge', crowd2: 'crowd' }[q[1]] || 'feed-' + S.board[i]?.k)); $('have').innerHTML = sum + C; beep(420 + n * 25, .1); await wait(step); }
  for (const [h, v] of r.hv.entries()) if (v) { const b = document.querySelector(`.hm[data-i="${SIZE + h}"]`)?.getBoundingClientRect(); if (b) flyText(b.left + b.width / 2, b.top, '+' + v); sum += v; $('have').innerHTML = sum + C; beep(620, .1); await wait(step); }
  // Кто не дал ничего, говорит почему
  r.v.forEach((v, i) => { const z = !v && S.board[i] && r.w[i].map(q => t.zero[q[1]]).find(Boolean); if (z) flyText(...mid(i), `<small class="zero">${z}</small>`); });
  for (const [k, n] of [['kinds', r.kindsN], ['bank', r.bank]]) if (n) { const b = perkEl(k)?.getBoundingClientRect(); perkHop(k); if (b) flyText(b.left + b.width / 2, b.bottom + 22, '+' + n + C); sum += n; $('have').innerHTML = sum + C; beep(700, .12); await wait(fast ? 80 : 420); }
  for (const [n, l] of r.lines.entries()) { const [x, y] = mid(l[2]); await cheer(l, l.length < 5 ? t.bingo3 : t.bingoWord, n > 0); perkHop('line'); flyText(x, y, '+' + S.line + C, true); sum += S.line; $('have').innerHTML = sum + C; beep(880, .2); await wait(fast ? 60 : n ? 120 : 420); }
  if (r.tix) { const b = $('rent').getBoundingClientRect(), q = $('tix').getBoundingClientRect(); flyTicket(b.right + 105, q.top + q.height / 2); beep(980, .25); }
  if (r.task) { const b = $('quest').getBoundingClientRect(); flyTicket(b.left - 95, b.top + b.height / 2); beep(980, .3); $('quest').classList.add('yay'); setTimeout(() => $('quest').classList.remove('yay'), 900); await wait(fast ? 200 : 800); quest(); }
  if (r.ring) { flyText(...mid(S.hid), t.ringFound, true); beep(980, .4); await wait(900); }
  if (r.friend) { beep(520, .15); setTimeout(() => beep(780, .3), 130); quest(); await friend(S.guest); }
  for (const k of r.pals) { track('friend-' + PALS[k]); await wait(200); await cheer(r.rows[k], t.join); await meet(k); }
  for (const [i, z] of [...r.chew, ...r.kill]) {
    const a = mid(i), b = mid(z), W = beds[z].querySelector('.veg'), dx = a[0] - b[0], dy = a[1] - b[1]; if (!W) continue;
    track('weed-eat'); W.style.zIndex = 5; beep(180, .2, 'square');
    await W.animate([{ transform: 'none' }, { transform: `translate(${dx * .5}px,${dy * .5}px) rotate(20deg)` }, { transform: `translate(${dx}px,${dy}px) scale(0)` }], { duration: 480, easing: 'ease-in' }).finished;
    beds[z].innerHTML = ''; flyText(...a, t.yum);
  }
  for (const i of r.sold) { const W = beds[i].querySelector('.veg'); if (!W) continue; beep(880, .25); flyText(...mid(i), '+20' + C, true); await W.animate([{ transform: 'none' }, { transform: 'translateY(-160px) scale(.4)', opacity: 0 }], { duration: fast ? 120 : 500 }).finished; W.remove(); }
  for (const [i, k] of [...r.turn.map(e => [e[1], e[2]]), ...r.born]) { const b = beds[i]; b.querySelector('.veg')?.remove(); b.querySelector('.fuse')?.remove(); b.insertAdjacentHTML('beforeend', veg(k, 'hop pop')); new Image().src = `img/d_${k}.webp`; flyText(...mid(i), t.becomes(name(k)), true); beep(560, .2); await wait(fast ? 200 : 900); }
  await wait(450); if (S.lateNow) await kingLate();
  busy = false; next();
}
function hud0(coins, sum) { const c = S.coins, d = S.day; S.coins = coins; hud(sum); S.coins = c; S.day = d; $('go').disabled = true; $('bar').firstElementChild.style.width = Math.min(100, 100 * c / (need(S) || LV.goal || 1)) + '%'; }
function next() { if (LV.daily && S.phase === 'pick' && S.day === LV.shopDay && !S.mid) { S.mid = 1; S.nopick = 1; S.shop = shopItems(S); return void new Promise(ok => { TOSHOP = ok; showShop(); }).then(showPick); } if (S.phase === 'pick' && S.day === 1 && easy()) return firstNight(); guide(); ({ day: render, pick: showPick, rent: showRent, shop: showShop, lose: showEnd, win: showEnd })[S.phase](); }

function openOv(h) { $('in').innerHTML = glue(h.replace(/<span class="nb">(.*?)<\/span>/g, '$1')); $('ov').classList.add('on'); $('ov').scrollTop = 0; ($('in').querySelector('.go') || $('in').querySelector('button'))?.focus({ preventScroll: true }); }
function closeOv() { $('ov').classList.remove('on'); }
const HELP = () => `<div class="help"><p>${fx(t.helpC(S.line))}</p><p>${fx(t.helpT)}</p></div>`;
const on = (id, f) => $(id).onclick = f;

function friend(k) { return new Promise(ok => { post('friend', { k }); openOv(`<img class="gst pop" src="img/g_${k}.webp" alt=""><h2>${t.friendH(name(k))}</h2><p>${WED ? t.friendP : t.friendP0}</p><div class="row"><button class="go" id="ok">${t.next}</button></div>`); on('ok', () => { closeOv(); ok(); }); }); }
function meet(k) { return new Promise(ok => { const h = S.pals[k], p = t.pals[PALS[k]]; beep(520, .15); setTimeout(() => beep(780, .3), 130);
  openOv(`${pic(PALS[k], 'hero pop')}<h2>${t.lives(p[0], h)} ${h > 1 ? `<span class="hr">${'♥'.repeat(h)}</span>` : ''}</h2><p>${quote(p[2][h - 1])}<br>${fx(p[1](h))}</p><div class="row"><button class="go" id="ok">${t.next}</button></div>`);
  on('ok', () => { closeOv(); ok(); }); }); }
function showPick() {
  if (S.day && noPick(S)) { skipPick(S); return void newDay(); }
  hud(0); const left = payDay(S) - S.day, miss = need(S) - S.coins, first = !S.day;
  openOv(`<h2>${first ? t.first : t.ask}</h2><p>${first ? t.firstP : LV.daily ? t.daily.pick(left) : fx(miss > 0 ? t.miss(miss, left) : t.enough)}</p>
  <div class="cards">${S.offer.map(k => { const have = S.bag.filter(c => c.k === k).length, nw = k === S.hot && !have; return `<button class="card fr fveg${VEG[k].r} ${nw ? 'newv' : ''}" data-k="${k}"><span class="pc">${veg(k)}</span><b>${name(k)}</b><div class="tx"><span>${fx(text(k))}</span><i>${quote(t.veg[k][2])}</i></div><small ${nw ? 'class="nw"' : ''}>${nw ? t.isnew : t.have(have)}</small></button>`; }).join('')}</div>
  <div class="row" ${first || easy() ? 'hidden' : ''}><button id="rr" ${S.tix < 1 ? 'disabled' : ''}>${fx(t.reroll)}</button><button id="no">${fx(t.nobody)}</button><button id="see">${t.see}</button></div>`);
  document.querySelectorAll('.card').forEach(b => b.onclick = () => { const k = b.dataset.k; if (first) { track('start'); track('run-' + Math.min(10, META.done + 1)); track('first-' + k); } if (VEG[k].lock) track('take-' + k); beep(600); if (full(S)) return showRoom(k); pick(S, k); newDay(); });
  on('rr', () => { S.tix--; S.offer = offer(S); save(); showPick(); }); on('no', () => { pick(S, null); newDay(); }); on('see', () => showBag(showPick));
}
function showBag(back, onPick) {
  const g = {}; S.bag.forEach(c => (g[c.k] ??= []).push(c)); const tag = onPick ? 'button' : 'div';
  openOv(`<h2>${onPick ? t.send : t.all(S.bag.length)}</h2><p>${onPick ? t.sendP : S.bag.length > cap(S) ? t.many : t.walk}</p><div class="mini">${Object.entries(g).map(([k, a]) => `<${tag} class="box" data-k="${k}">${veg(k)}<span><b>${name(k)} ×${a.length}</b><br>${fx(text(k))}</span></${tag}>`).join('')}</div><div class="row"><button class="go" id="ok">${t.back}</button></div>`);
  on('ok', back); if (onPick) document.querySelectorAll('.mini button').forEach(b => b.onclick = () => onPick(b.dataset.k));
}
// Мест нет: взять вместо кого-то или поселить в доме
function showRoom(k) {
  const g = {}; S.bag.forEach(c => { if (c.k !== 'crow') (g[c.k] ??= []).push(c); }); track('full');
  openOv(`${veg(k, 'hero')}<h2>${t.roomH(name(k))}</h2><p>${t.roomP}</p><div class="row" style="margin-bottom:14px">${roomy(S) ? `<button class="go" id="ok">${t.roomHouse}</button>` : ''}<button id="bk">${t.back}</button></div><div class="mini">${Object.entries(g).map(([q, a]) => `<button class="box" data-k="${q}">${veg(q)}<span><b>${t.roomFor(name(q))} ×${a.length}</b><br>${fx(text(q))}</span></button>`).join('')}</div>`);
  if (roomy(S)) on('ok', () => { pick(S, k); newDay(); }); on('bk', showPick);
  document.querySelectorAll('.mini button').forEach(b => b.onclick = () => { track('replace'); pick(S, k, b.dataset.k); newDay(); });
}
// Экран оплаты рисует внешняя игра: большой Король поверх поля
function showRent() { if (LV.daily) return post('score', { v: S.total, best: S.best, bag: [...new Set(S.bag.map(c => c.k))] }); post('rent', { have: S.coins, need: need(S), stage: S.tour || S.end ? S.stage + 1 : 0, early: early(S), zoo: Object.values(S.pals).filter(Boolean).length, crow: !S.tour && crowAt(S.rent + 1), pals: Object.entries(S.pals).filter(p => p[1]).map(p => t.pals[PALS[p[0]]][0]) }); }
function showShop() {
  hud(0);
  openOv(`<img class="bdg" src="img/badger.webp" alt=""><h2>${t.shop}</h2><p>${fx(TOSHOP && S.tour && S.stage < 2 ? t.tour.shop(S.tix) : t.shopP(S.tix))}</p><div class="cards">${S.shop.map((it, i) => { const [n, d] = it.g === 'land' && it.id !== 'gold' ? [t.land[it.id === 'pond' ? 'water' : it.id][0], t.land[it.id === 'pond' ? 'water' : it.id][1]] : t.item[it.id]({ feed: name(it.k || 'carrot'), line: S.line, swap: S.swaps }[it.id]), low = !S.taken && !it.sold && it.cost > S.tix; return `<button class="card fr fperk${it.cost < 4 ? 1 : it.cost < 5 ? 2 : 3} gr-${it.g} ${it.sold ? 'got' : ''}" data-i="${i}" ${it.sold || low || S.taken ? 'disabled' : ''}><em>${t.groups[it.g]}</em><span class="pc ${it.g === 'land' ? 'two' : ''}">${pic(it.img)}${it.g === 'land' ? plan(it.n) : ''}</span><b ${n.length > 19 ? 'class="lg"' : ''}>${n}</b><div class="tx"><span>${fx(d)}</span></div><span class="c ${low ? 'no' : it.sold ? 'ok1' : ''}">${it.sold ? t.sold : fx(t.price(it.cost))}${low ? `<small>${fx(t.lack(it.cost - S.tix))}</small>` : ''}</span></button>`; }).join('')}</div><div class="row" ${S.taken ? 'style="visibility:hidden"' : ''}><button id="rr" ${S.tix < 1 || S.taken ? 'disabled' : ''}>${fx(t.restock)}</button><button class="go" id="ok" ${S.taken ? 'disabled' : ''}>${t.farm}</button></div>`); if (MODE === 'shop') $('ok').textContent = t.yard;
  on('rr', () => { S.tix--; S.shop = shopItems(S); save(); showShop(); });
  document.querySelectorAll('.card').forEach(b => b.onclick = () => { const it = S.shop[b.dataset.i];
    if (it.id === 'spade') return showBag(showShop, k => { buy(S, it); S.taken = 1; track('buy-spade'); S.bag.splice(S.bag.findIndex(c => c.k === k), 1); save(); showShop(); });
    buy(S, it); S.taken = 1; track('buy-' + it.id); beep(660); setTimeout(() => beep(990, .15), 110); save(); showShop(); });
  // Берут одно: купленная карточка подсвечивается, и лавка закрывается сама
  const leave = () => { S.shop = null; S.taken = 0; if (TOSHOP) { const f = TOSHOP; TOSHOP = null; closeOv(); return f(); } if (MODE === 'shop') return post('closed', { s: pack() }); newDay(); };
  on('ok', leave); if (S.taken) setTimeout(leave, 1300);
}
// Не хватило: репетиция, уровень начнётся заново
function showEnd() {
  const miss = need(S) - S.coins, why = miss > 0 ? fx(t.lack2(miss)) : S.must && S.guest && !S.friend ? t.lackGuest(name(S.guest)) : t.lackTw[S.twist] || '';
  post('late', { n: S.stage, days: S.day, h: t.reh, why, v: [...new Set(S.bag.map(c => c.k))].filter(k => WALK.has(k) || NEW.has(k)).slice(0, 3) });
}

addEventListener('pointerdown', () => fast = true); addEventListener('pointerup', () => post('tap'));
// Перетаскивание: пока тащишь, поле показывает новые суммы
const at = e => { const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.bed,.hm'); return b && !S.block?.includes(+b.dataset.i) ? +b.dataset.i : -1; };
const grab = e => { const i = at(e); if (busy || i < 0) return; drag = { i, x: e.clientX, y: e.clientY, on: false, to: -1 }; };
$('fieldbox').addEventListener('pointerdown', grab); $('house').addEventListener('pointerdown', grab);
addEventListener('pointermove', e => {
  if (!drag) return;
  if (!drag.on) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8 || !cardAt(drag.i)) return; if (!S.left) { info2(t.nomove(S.swaps)); drag = null; return; } drag.on = true; sel = -1; $('tip').hidden = true; beds.forEach(b => b.classList.remove('to')); $('ghost').innerHTML = plain(cardAt(drag.i).k); beep(700, .08); $('ghost').style.display = 'block'; }
  $('ghost').style.left = e.clientX + 'px'; $('ghost').style.top = e.clientY + 'px';
  const z = at(e); if (z === drag.to) return; drag.to = z;
  const r = z >= 0 && z !== drag.i ? drawField(swapped(S, drag.i, z)) : drawField(); $('go').innerHTML = fx(t.go(r.sum)); document.querySelectorAll('.hm').forEach(b => b.classList.toggle('over', +b.dataset.i === z)); if (z >= 0 && z < SIZE) beds[z].classList.add('over');
});
const info2 = x => $('info').innerHTML = `<p>${fx(x)}</p>`;
function drop(e) {
  if (!drag) return; const d = drag; drag = null; $('ghost').style.display = 'none';
  if (d.on) {
    const lo = Math.min(d.i, d.to), hi = Math.max(d.i, d.to), ok = e.type === 'pointerup' && d.to >= 0 && d.to !== d.i && lo < SIZE, crow = ok && hi >= SIZE && S.board[lo]?.k === 'crow';
    if (crow) { render(); info2(t.houseCrow); return; }
    if (ok) { undo = [...S.board]; if (hi >= SIZE) { track('house-swap'); META.moved = true; keep(); } swap(S, d.i, d.to); S.hint = S.swaps; track('first-move'); beep(500); save(); } render(); }
  else { sel = sel === d.i ? -1 : d.i; render(); }
}
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
for (const box of ['field', 'house']) $(box).addEventListener('click', e => { if (e.detail === 0 && !busy) { const b = e.target.closest('.bed,.hm'); if (b) { sel = +b.dataset.i; render(); } } });
$('perks').addEventListener('pointerover', e => { const b = e.target.closest('.pk'); if (b && e.pointerType === 'mouse') perkTip(b.dataset.p); }); $('perks').addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') perkTip(); });
addEventListener('click', e => { const b = e.target.closest('.pk'); if (b) perkTip(e.pointerType !== 'mouse' && $('ptip')?.dataset.p === b.dataset.p ? '' : b.dataset.p); else if ($('ptip')?.dataset.p) perkTip(); });
addEventListener('click', e => { if (sel >= 0 && !busy && !e.target.closest('#fieldbox,#house,#act,#ov')) { sel = -1; render(); } });
on('undo', () => { if (!undo || busy) return; S.board = undo; S.bag.forEach(c => c.home = !S.board.includes(c)); S.left++; undo = null; save(); render(); });
on('go', collect); on('bag', () => { if (!busy) showBag(closeOv); });
on('rule', showRules);
function showRules() { if (busy) return; const list = Object.keys(VEG).filter(k => S.pool?.includes(k) || S.bag.some(c => c.k === k));
  const own = owned(count(S)); openOv(`<h2>${t.rules}</h2>${HELP()}<div class="mini">${own.length ? `<h3>${t.own.h}</h3>${own.map(([id, img, n, x]) => `<div class="box pkb">${pic(img)}<span><b>${x[0]}</b><br>${fx(x[1])}</span></div>`).join('')}<h3>${t.own.veg}</h3>` : ''}${list.map(k => `<div class="box">${veg(k)}<span><b>${name(k)}</b><br>${fx(text(k))}</span></div>`).join('')}</div><div class="row"><button class="go" id="ok">${t.back}</button></div>`);
  on('ok', closeOv); }
on('snd', () => { sound = !sound; META.sound = sound; keep(); post('sound', { v: sound }); $('snd').textContent = t.snd(sound); });
function flip() { META.lang = META.lang === 'en' ? 'ru' : 'en'; t = TXT[META.lang]; document.documentElement.lang = META.lang; keep(); }
let sizing; addEventListener('resize', () => { clearTimeout(sizing); sizing = setTimeout(() => { snap(); if (!busy && S.phase === 'day') { tip(); guide(); } }, 150); });

// Первый вход: вместо правил и вопросов сразу грядка с морковкой и короткие подсказки.
// Первый вопрос («кто попросился жить») приходит только после первой ночи
const easy = () => META.tut === 1 && S.rent === 0 && S.day <= 2;
function hint(el, text, up = true) {
  let e = $('hint'); if (!e) { e = document.createElement('div'); e.id = 'hint'; document.body.append(e); }
  document.querySelectorAll('.aim').forEach(x => x.classList.remove('aim')); e.hidden = !el; if (!el) return;
  el.classList.add('aim'); e.innerHTML = fx(text); e.className = up ? '' : 'dn'; const b = el.getBoundingClientRect(), x = b.left + b.width / 2, L = Math.max(8, Math.min(innerWidth - e.offsetWidth - 8, x - e.offsetWidth / 2));
  e.style.left = L + 'px'; e.style.setProperty('--a', Math.max(14, Math.min(e.offsetWidth - 14, x - L)) + 'px'); e.style.top = (up ? b.top - e.offsetHeight - 18 : b.bottom + 18) + 'px';
}
// Подсказка ждёт касания, но не дольше пары секунд
const read = ms => new Promise(ok => { const f = () => { clearTimeout(q); removeEventListener('pointerdown', f); ok(); }, q = setTimeout(f, ms); setTimeout(() => addEventListener('pointerdown', f), 250); });
function guide() {
  document.body.classList.toggle('tut', easy()); if (busy || S.phase !== 'day' || !easy()) return hint();
  hint($('go'), S.day === 1 ? t.first3[4] : t.first3[5]);
}
// Самое начало: грядки, потом овощи, потом монеты и кнопка, и только после первых монет аренда
const stageOf = n => { document.body.classList.remove('s1', 's2', 's3'); if (n) document.body.classList.add('s' + n); };
function step(x, btn = t.next) {
  return new Promise(ok => { let e = $('step'); if (!e) { e = document.createElement('div'); e.id = 'step'; document.body.append(e); }
    e.hidden = false; e.innerHTML = `<i class="cl">${CLARA}</i><p><b>${x[0]}</b>${fx(x[1])}</p><button class="go">${btn}</button>`; beep(420, .12); e.querySelector('button').onclick = () => { e.hidden = true; ok(); }; });
}
const FIRST = [6, 8, 17];
async function teach() {
  META.tut = 1; stageOf(1); S.board.fill(null); S.phase = 'day'; S.left = S.swaps; busy = true;
  const veg3 = S.bag.filter(c => c.k !== 'scarecrow'), open = beds.filter((_, i) => !S.block.includes(i)); S.board[12] = S.bag.find(c => c.k === 'scarecrow'); veg3.forEach((c, i) => S.board[FIRST[i]] = c);
  drawField(S.board, new Set(FIRST)); hud(0); open.forEach(b => b.classList.add('glow'));
  await step(t.first3[0]); beds.forEach(b => b.classList.remove('glow'));
  const r = count(S);
  for (const i of FIRST) { const b = beds[i]; if (!S.board[i]) continue; b.innerHTML = veg(S.board[i].k, 'hop'); beep(380 + i * 14, .12); await wait(420); }
  await wait(250); await step(t.first3[1]);
  for (const i of FIRST) { if (!S.board[i]) continue; const [x, y] = mid(i); flyText(x, y, '+' + r.v[i] + C, true); beep(620 + i * 10, .1); await wait(320); }
  stageOf(2); busy = false; render();
}
async function firstNight() {
  busy = true; stageOf(3); document.body.classList.add('tut'); hud(0); hint(); $('rent').classList.add('glow2'); beep(200, .3, 'square');
  await step([t.first3[2][0], t.first3[2][1](need(S), payDay(S))]); $('rent').classList.remove('glow2'); await step(t.first3[3], t.sleep); stageOf(0);
  busy = false; S.offer = null; S.day++; newDay();
}

// Уровень приходит снаружи: { S, at } фермы, описание уровня, облик Пугала
addEventListener('message', e => {
  const m = e.data; if (e.source !== parent || !m) return;
  if (m.farm === 'start') {
    if (m.lang && m.lang !== META.lang) flip(); if (m.sound !== undefined) { sound = META.sound = m.sound; $('snd').textContent = t.snd(sound); }
    LV = m.L; LI = m.i; LN = m.total; LJ = m.j; LK = m.k; LR = m.rn; NEWR = m.first; WED = m.wed !== false; document.body.dataset.r = LV.ranch || 'home'; LOOK = m.look; CLARA = m.clara || ''; MODE = m.mode || ''; closeOv(); sel = -1; undo = null; busy = false; perkWas = null;
    if (m.s) { S = m.s.S; S.board = m.s.at.map(i => i < 0 ? null : S.bag[i]); } else S = newGame(), S.bag = [];
    S.known = m.known || S.known || []; reseed(0); if (m.tix !== undefined) S.tix = m.tix; if (m.share) { S.swaps = Math.max(S.swaps, m.share.swaps); S.line = Math.max(S.line, m.share.line); S.perks = { ...m.share.perks, ...S.perks }; } RENT.length = 0; for (let q = 0; q <= m.total; q++) RENT.push(LV.rent);
    const first = !m.s; snap();
    if (MODE === 'shop') { drawField(); hud(0); return showShop(); }
    level(S, LV, LJ, first); preload(); snap();
    if (first && S.tour) return void teach();
    if (S.shop && !first) { drawField(S.board, new Set([...Array(SIZE).keys()])); hud(0); return showShop(); }
    newDay();
  }
  if (m.farm === 'pay' && early(S)) { payMid(S); beep(200, .3, 'square'); drawField(); hud(0); return void new Promise(ok => { TOSHOP = ok; showShop(); }).then(showPick); }
  if (m.farm === 'pay') { payRent(S); post('done', { s: pack() }); }
  if (m.farm === 'skip') { // для проверки: дни доигрывает бот, аренда закрывается сама
    fast = true; TOSHOP = null;
    for (let q = 0; q < 99; q++) {
      if (S.phase === 'day') { if (S.day >= payDay(S)) S.coins = Math.max(S.coins, need(S)); S.found = true; const f = S.friend; S.friend = true; harvest(S); if (!f && S.guest) post('friend', { k: S.guest }); }
      if (S.phase === 'rent' || S.phase === 'lose') { if (!early(S)) break; payMid(S); }
      if (S.phase === 'pick') { S.shop = null; const o = S.offer || offer(S); if (S.day && noPick(S)) skipPick(S); else pick(S, full(S) ? null : o[rint(o.length)]); tour(S); deal(S); }
    }
    payRent(S); post('done', { s: pack() });
  }
});
post('ready');
}

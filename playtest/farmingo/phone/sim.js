// Сценарий -> уровни, и бот, который играет по настоящим правилам фермы (FARM)
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };

// Бот-новичок: видит только часть ходов, иногда берёт первого попавшегося
function botMove(S, tries) {
  const now = FARM.count(S, S.board, false).sum, own = [...Array(25).keys()].filter(i => S.board[i] && S.board[i].k !== 'crow'); let best = null, top = now;
  for (let q = 0; q < tries; q++) { const a = pick(own), b = rnd(25); if (a === b || a === undefined || S.block.includes(b)) continue; const v = FARM.count(S, FARM.swapped(S, a, b), false).sum; if (v > top) { top = v; best = [a, b]; } }
  if (best) FARM.swap(S, ...best);
}
function botShop(S) { if (!S.shop) return; const o = S.shop.filter(x => x.cost <= S.tix && x.id !== 'spade'), it = (Math.random() < .75 && o.find(x => x.g === 'perk')) || pick(o); if (it) FARM.buy(S, it); S.shop = null; }
function botDays(S, L, from, to) {
  for (let d = from; d <= to; d++) {
    S.day = d; FARM.tour(S); FARM.deal(S); for (let m = 0; m < S.swaps; m++) botMove(S, 26);
    if (d >= FARM.payDay(S)) { const c = S.coins; S.coins = 1e7; FARM.harvest(S); S.coins += c - 1e7; } else FARM.harvest(S);
    if (S.phase === 'pick') if (S.day && FARM.noPick(S)) FARM.skipPick(S); else FARM.pick(S, FARM.full(S) ? null : pick(S.offer));
  }
}
// Промежуточная аренда первого уровня
function botMid(S, g) { S.goals[S.stage] = g; S.coins = Math.max(S.coins, g); FARM.payMid(S); botShop(S); FARM.skipPick(S); }
// Чем дальше уровень, тем больше дней на каждую аренду: от 5 до 9
const dayN = (i, total) => 5 + Math.round(4 * i / Math.max(3, total - 1));
const rentsOf = L => L.long ? 3 : L.rents || 1, stepOf = L => L.long ? FARM.STAGE : L.days; // сколько раз приходит Король и через сколько дней
const i0 = L => !L.long; // первый уровень ранчо: троих выбирает игрок
const order = levels => Object.keys(RANCH).flatMap(r => levels.map((l, i) => i).filter(i => levels[i].ranch === r)); // в каком порядке проходят
const idx = (levels, i) => levels.slice(0, i).filter(l => l.ranch === levels[i].ranch).length, inRanch = (levels, r) => levels.filter(l => l.ranch === r).length;
function botLevel(S, L, i, first) {
  FARM.level(S, first && i0(L) ? { ...L, start: [...RANCH[L.ranch].first.slice(0, 3), ...L.start] } : L, i, first); botShop(S);
  const n = rentsOf(L), d = stepOf(L);
  for (let k = 0; k < n; k++) { botDays(S, L, k * d + 1, (k + 1) * d); if (k < n - 1) botMid(S, L.goals?.[k] || 1); }
}
function botPay(S, L) { FARM.RENT.length = 0; for (let q = 0; q < 60; q++) FARM.RENT.push(L.rent); S.coins = Math.max(S.coins, L.rent); FARM.payRent(S); }
const farmNew = () => { const S = FARM.newGame(); S.bag = []; return S; };
// Ферма ранчо r, как если бы кто-то прошёл все его уровни до i
function farmAt(levels, i, r = levels[i]?.ranch) { const ls = levels.slice(0, i).filter(l => l.ranch === r); if (!ls.length) return null; const S = farmNew(); ls.forEach((L, j) => { botLevel(S, L, j, !j); botPay(S, L); }); return { S: { ...S, board: null }, at: S.board.map(c => c ? S.bag.indexOf(c) : -1) }; }
// Прогон всей игры толпой новичков. all: подобрать все аренды, only: только этому уровню, иначе только пустым
let runId = 0;
async function campaign(levels, { all = false, only = -1, N = 24, step } = {}) {
  const id = ++runId, farms = {}, pass = [];
  let last = null; for (const i of order(levels)) {
    const L = levels[i], j = idx(levels, i), T = farms[L.ranch] ||= [...Array(N)].map((_, q) => { const S = farmNew(), P = last?.[q]; if (P) { S.swaps = P.swaps; S.line = P.line; S.perks = { ...P.perks }; S.tix = P.tix; S.zoo = { ...P.zoo }; } return S; }); last = T; if (!L.rent) L.rent = 1; FARM.RENT.length = 0; for (let q = 0; q < 60; q++) FARM.RENT.push(1);
    // Чем дальше уровень и чем позже аренда, тем ближе она к тому, что реально собирает новичок
    const n = rentsOf(L), d = stepOf(L), far = levels.length > 1 ? i / (levels.length - 1) : 0, fit = all || only === i || L.rent <= 1 || (L.goals || []).length !== n - 1 || L.goals.some(g => !g), at = (c, q, m) => { const x = c[Math.floor(N * q)] * m; return Math.max(2, x < 40 ? Math.floor(x) : Math.floor(x / 5) * 5); };
    if (fit) L.goals = Array(n - 1).fill(1); T.forEach(S => { S.lv = i + 1; S.lvN = levels.length; }); T.forEach(S => FARM.level(S, j || L.long ? L : { ...L, start: [...RANCH[L.ranch].first.slice(0, 3), ...L.start] }, j, !j)); T.forEach(S => { S.lv = i + 1; S.lvN = levels.length; botShop(S); }); let ok = T.map(() => 1);
    for (let k = 0; k < n; k++) {
      T.forEach(S => botDays(S, L, k * d + 1, (k + 1) * d)); const c = T.map(S => S.coins).sort((a, b) => a - b), end = k === n - 1; let g = L.long ? at(c, .15, [.65, .75, .85][k]) : at(c, .1 + .22 * far, .7 - .3 * far + .14 * (k + 1) / n);
      if (fit) { const was = k && !L.long ? Math.ceil(L.goals[k - 1] * 1.07 / 5) * 5 : 0; g = Math.max(g, was); if (end) L.rent = g; else L.goals[k] = g; } const need = end ? L.rent : L.goals[k]; T.forEach((S, q) => { if (S.coins < need) ok[q] = 0; if (!end) botMid(S, need); }); await new Promise(r => setTimeout(r)); if (id !== runId) return null;
    }
    pass[i] = Math.round(100 * ok.filter(Boolean).length / N); T.forEach(S => botPay(S, L)); step?.(i, pass);
  }
  return pass;
}

const KEYS = { 'награда': 'reward', 'аренда': 'rent', 'дни': 'days', 'дней': 'days', 'условие': 'twist', 'заставка': 'cutIn', 'заставка в конце': 'cutOut', 'гость': 'guest', 'ранчо': 'ranch' };
const CUTRE = { meet: /встреч/i, proposal: /предлож/i, aisle: /вед[её]т/i, altar: /алтар/i, kiss: /поцел/i, chest: /сундук/i, night: /ноч/i, ring: /кольц/i };
const TWRE = { ring: /(ищ|найти|потерял|под\s\S*\s?\S*\s?грядк)[^.]*(кольц)?/i, quiet: /тишин|никого рядом/i, build: /стро(йк|ят)/i, nocar: /(терпеть не может|ненавидит|без|не должно)[^.]*морков|каприз/i };
const ORDER = ['carrot', 'cabbage', 'wheat', 'mushroom', 'pumpkin', 'clover', 'sunflower', 'rice', 'hive', 'eggplant', 'weed', 'joker'];
const findKey = (o, t, re) => Object.keys(o).find(k => re(o[k], k).test(t));
const isOne = L => (L.one ?? L.reward === 'ring') && !!ITEMS[L.reward];
// Что привезли в магазин после уровня: вещь уровня (если ещё не куплена) и случайные из остальных
function trio(L, own, levels, p, skip = []) {
  const main = ITEMS[L.reward] && !own.includes(L.reward) ? L.reward : ''; if (main && isOne(L)) return [main];
  const kept = [...levels.filter(isOne).map(l => l.reward), ...Object.values(RANCH).flatMap(r => r.set)], base = k => ITEMS[k].who + ITEMS[k].slot, out = main ? [main] : [];
  for (const strict of [1, 0]) while (out.length < 3) {
    const who = out.length === 2 && ITEMS[out[0]].who === ITEMS[out[1]].who ? (ITEMS[out[0]].who === 's' ? 'c' : 's') : '';
    let c = Object.keys(ITEMS).filter(k => !own.includes(k) && !out.includes(k) && !kept.includes(k) && (!strict || (!skip.includes(k) && !out.some(q => base(q) === base(k)) && (!who || ITEMS[k].who === who))));
    if (!c.length) break; const w = c.map(k => ITEMS[k].rare ? .3 + .6 * p : 1); let r = Math.random() * w.reduce((a, b) => a + b, 0); out.push(c.find((k, j) => (r -= w[j]) < 0) || c[0]);
  }
  return shuffle(out);
}
function norm(L, i, used, total) {
  const kinds = a => (Array.isArray(a) ? a : []).filter(k => VEG[k]), int = (v, a, b, d) => Number.isFinite(+v) && v !== '' && v != null ? Math.max(a, Math.min(b, Math.round(+v))) : d;
  const p = total > 1 ? i / (total - 1) : 0, o = { v: 6, id: L.id || 'l' + Math.random().toString(36).slice(2, 8), name: String(L.name || 'Уровень').slice(0, 60), story: String(L.story || '').slice(0, 400) };
  o.long = !i && L.long !== false; o.rents = o.long ? 3 : int(L.rents, 1, 9, total > 3 && i === total - 1 ? 6 : 3 + Math.floor(i / 4)); o.goals = Array(o.rents - 1).fill(0).map((_, k) => int(L.goals?.[k], 0, 99999, 0)); o.days = o.long ? 15 : int(L.days, 2, 12, dayN(i, total)); o.twist = TWISTS[L.twist] ? L.twist : 'none'; o.cutIn = CUTS[L.cutIn] ? L.cutIn : ''; o.cutOut = CUTS[L.cutOut] ? L.cutOut : '';
  o.start = kinds(L.start).slice(0, 8); if (!i && !o.start.length) o.start = ['carrot']; o.fresh = VEG[L.fresh] ? L.fresh : ''; o.size = [9, 15, 25].includes(+L.size) ? +L.size : i ? 25 : 9;
  o.ranch = i && RANCH[L.ranch] ? L.ranch : 'home'; o.offer = [...new Set(kinds(L.offer))]; for (const k of poolAt(o.ranch, 1)) if (o.offer.length < 3 && !o.offer.includes(k)) o.offer.push(k);
  if (o.twist === 'quiet' && !o.start.includes('mushroom')) o.start.push('mushroom');
  if (o.long) { o.size = 9; o.start = kinds(L.start).slice(0, 3); while (o.start.length < 3) o.start.push(['carrot', 'cabbage', 'wheat'][o.start.length]); o.fresh = ''; o.twist = 'none'; o.offer = [...RANCH.home.pool]; if (!GUESTS.includes(L.guest)) L.guest = 'carrot'; }
  o.guest = GUESTS.includes(L.guest) ? L.guest : ''; o.must = !!L.must && !!o.guest;
  o.reward = L.reward === '' && L.id ? '' : ITEMS[L.reward] && !used.has(L.reward) ? L.reward : 'any'; if (ITEMS[o.reward]) used.add(o.reward); o.one = typeof L.one === 'boolean' ? L.one : o.reward === 'ring';
  o.rent = int(L.rent, 0, 99999, 0); return o;
}
// Каждому гостю хотя бы один уровень, где его можно подружить
function seatGuests(levels) {
  const have = new Set(levels.map(l => l.guest)), seen = [];
  levels.forEach(l => { [...l.start, l.fresh, ...l.offer].forEach(k => k && !seen.includes(k) && seen.push(k)); if (l.guest) return; const g = GUESTS.find(k => [...l.start, l.fresh, ...l.offer].includes(k) && !have.has(k)); if (g) { l.guest = g; have.add(g); if (!l.start.includes(g) && !l.fresh) l.fresh = g; } });
  return levels;
}
// Ранчо не указаны: наши уровни узнаём по названию, чужие делим подряд на четыре места: огород, парник, лес, пруд
function spread(raw) {
  const ours = Object.fromEntries(SCENARIO.split(/\n\s*\n/).map(p => { const l = p.split('\n'); return [l[0].trim(), (p.match(/^Ранчо: (.+)$/m) || [])[1]]; })), ks = Object.keys(RANCH);
  raw.forEach((o, i) => { o.ranch = !i ? 'огород' : ours[o.name] || RANCH[ks[Math.min(3, Math.floor(i * 4 / raw.length))]].n.toLowerCase(); });
}
function parse(text) {
  const used = new Set(), raw = text.replace(/\r/g, '').split(/\n\s*\n/).map(s => s.trim()).filter(Boolean).map(p => {
    const o = {}, body = []; let ls = p.split('\n').map(s => s.trim()).filter(Boolean);
    ls = ls.filter(l => { const m = l.match(/^([А-Яа-яЁё ]{3,18}):\s*(.+)$/), k = m && KEYS[m[1].toLowerCase()]; if (!k) return true; o[k] = m[2]; return false; });
    let head = (ls.shift() || 'Уровень').replace(/^(уровень\s*)?\d+[.):]?\s*/i, ''); if (!ls.length && head.length > 60) { const c = head.split(/(?<=[.!?])\s/); ls = c.slice(1); head = c[0]; }
    o.name = head.replace(/[.]$/, '') || 'Уровень'; o.story = ls.join(' '); return o;
  });
  raw.forEach(o => { if (o.reward) { o.reward = findKey(ITEMS, o.reward, x => x.re) || 'any'; if (o.reward !== 'any') used.add(o.reward); } });
  if (raw.length > 3 && !raw.some(o => o.ranch)) spread(raw);
  const taken = new Set(used), seen = {}, count = {}, gone = new Set(['carrot']);
  return seatGuests(raw.map((o, i) => {
    const t = o.name + '. ' + o.story, fresh = new Set(taken); if (o.reward) fresh.delete(o.reward); else { const g = Object.keys(ITEMS).find(k => ITEMS[k].re.test(t) && !taken.has(k)); if (g) o.reward = g; }
    if (typeof o.twist === 'string') o.twist = findKey(TWRE, o.twist, x => x) || 'none'; else o.twist = findKey(TWRE, t, x => x) || 'none';
    for (const c of ['cutIn', 'cutOut']) if (o[c]) o[c] = findKey(CUTRE, o[c], x => x) || '';
    o.ranch = !i ? 'home' : (o.ranch && Object.keys(RANCH).find(k => RANCH[k].re.test(o.ranch) || RANCH[k].n.toLowerCase() === o.ranch.toLowerCase().trim())) || findKey(RANCH, t, x => x.re) || 'home';
    const R = o.ranch, j = count[R] = (count[R] ?? -1) + 1, was = seen[R] ||= [], said = Object.keys(VEG).filter(k => VEG[k][2].test(t));
    o.fresh = freshAt(R, j); o.offer = [...new Set([...poolAt(R, j), ...was, ...(i ? said : [])])]; const news = said.filter(k => !was.includes(k) && k !== o.fresh && k !== 'seed'); was.push(...o.offer.filter(k => !was.includes(k)));
    o.start = !i ? said.slice(0, 1) : o.twist === 'quiet' ? ['mushroom'] : j ? news.slice(0, 1) : []; if (!j && o.twist === 'nocar') o.fresh = 'carrot'; if (!i) o.fresh = '';
    const ask = o.guest && GUESTS.find(k => VEG[k][2].test(o.guest)); o.guest = ask || said.find(k => GUESTS.includes(k) && !gone.has(k)) || ''; if (o.guest) gone.add(o.guest); if (ask && !o.offer.includes(ask)) { o.offer.push(ask); o.start = [ask]; o.fresh = ask; }
    if (i && !j && !o.size) o.size = 15;
    const L = norm(o, i, fresh, raw.length); if (L.reward) taken.add(L.reward); return L;
  }));
}

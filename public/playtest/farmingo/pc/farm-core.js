// Те же правила для редактора и бота (собрано из farm-rules.js)
const FARM = (() => { const module = { exports: {} };
// Правила прототипа. Без экрана: этот же файл гоняют боты.
const N = 5, SIZE = 25; let DAYS = 3;
const RENT = [15];
const OPEN = { 9: [6, 7, 8, 11, 12, 13, 16, 17, 18], 15: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19] }; // какие грядки открыты, остальные под замком
const corners = S => { const o = [...Array(SIZE).keys()].filter(i => !S.lock?.includes(i)); const c = f => o.reduce((a, b) => f(b) > f(a) ? b : a); return [c(i => -i), c(i => i % 5 * 9 - i), c(i => i - i % 5 * 9), c(i => i)]; };
const cap = S => SIZE - (S.block?.length || 0), crowAt = r => r === 2 || r === 5; // после каких аренд Король подселяет ворону
// За что житель придёт на свадьбу
const ASK = {
  carrot: S => S.board.some((c, i) => c?.k === 'carrot' && near[i].some(j => S.board[j]?.k === 'carrot')),
  cabbage: S => S.board.some((c, i) => c?.k === 'cabbage' && new Set(near[i].map(j => S.board[j]?.k).filter(k => k && k !== 'cabbage' && k !== 'crow')).size >= 3),
  wheat: S => Q.some(y => Q.filter(x => S.board[y * N + x]?.k === 'wheat').length >= 2),
  mushroom: S => S.board.some((c, i) => c?.k === 'mushroom' && near[i].filter(j => S.board[j]).length <= 3),
  pumpkin: S => S.board.some((c, i) => c?.k === 'pumpkin' && near[i].some(j => S.board[j]?.k === 'scarecrow')),
  sunflower: S => S.board.some((c, i) => c?.k === 'sunflower' && near[i].filter(j => S.board[j]).length >= 5),
  eggplant: (S, r) => S.board.some((c, i) => c?.k === 'eggplant' && r.v[i] >= 15),
  weed: (S, r) => r.chew.length > 0,
};
// r: редкость, base: монеты сами по себе, lock: открывается после сыгранного забега
const VEG = {
  carrot: { r: 1, base: 1 }, cabbage: { r: 1, base: 1 }, wheat: { r: 1, base: 1 }, mushroom: { r: 1, base: 5 }, clover: { r: 1, base: 1 },
  pumpkin: { r: 2, base: 1 }, rice: { r: 2, base: 2 }, sunflower: { r: 2, base: 0 }, scarecrow: { r: 3, base: 0 },
  eggplant: { r: 2, base: 1, lock: 1 }, hive: { r: 2, base: 1, lock: 2 }, weed: { r: 2, base: 1, lock: 3 }, joker: { r: 3, base: 3, lock: 4 },
  seed: { r: 1, base: 0 }, tomato: { r: 1, base: 2 }, cucumber: { r: 1, base: 2 }, pepper: { r: 1, base: 7 }, berry: { r: 1, base: 1 }, lotus: { r: 1, base: 2 },
  apple: { r: 2, base: 1 }, iris: { r: 2, base: 1 }, flytrap: { r: 2, base: 1 }, amanita: { r: 2, base: 10 }, hemp: { r: 2, base: 1 },
  crow: { r: 0, base: 0 },
};
// Ранчо: у каждого своя ферма, свои жители и свой ландшафт с первого дня
const RANCH = { home: {}, green: { land: ['black', 'black', 'black'], warm: 1 }, forest: { land: ['shade', 'shade', 'shade', 'hill'] }, water: { land: ['water', 'water', 'water'] } };
const FLOWERS = ['sunflower', 'clover', 'lotus', 'iris'], GROW = ['pumpkin', 'apple'], DIET = ['carrot', 'clover', 'berry', 'seed', 'crow'], SELL = 3, SPROUT = 2, BOOM = 3;
const born = () => { const ks = Object.keys(VEG).filter(k => VEG[k].r && !['seed', 'scarecrow'].includes(k)), w = k => [0, 5, 4, 2][VEG[k].r]; let x = Math.random() * ks.reduce((a, k) => a + w(k), 0); return ks.find(k => (x -= w(k)) < 0) || 'carrot'; };
const fuse = c => BOOM - 1 - c.age % BOOM; // мухомор: сколько вечеров до вспышки, 0 значит сегодня
const LOCKED = Object.keys(VEG).filter(k => VEG[k].lock).sort((a, b) => VEG[a].lock - VEG[b].lock);
const PALS = { carrot: 'hamster', cabbage: 'rabbit', mushroom: 'mole', wheat: 'hedgehog' };
const rint = n => Math.floor(Math.random() * n);
const near = [...Array(SIZE)].map((_, i) => {
  const x = i % N, y = (i / N) | 0, o = [];
  for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++)
    if ((a || b) && x + a >= 0 && x + a < N && y + b >= 0 && y + b < N) o.push((y + b) * N + x + a);
  return o;
});
const LINES = [], TRIPLES = [];
const Q = [0,1,2,3,4];
for (const i of Q) { LINES.push(Q.map(k => i*N+k)); LINES.push(Q.map(k => k*N+i)); }
LINES.push(Q.map(k => k*N+k), Q.map(k => k*N+N-1-k));
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (const [a,b] of [[1,0],[0,1],[1,1],[-1,1]]) {
  const X = x+2*a, Y = y+2*b;
  if (X >= 0 && X < N && Y < N) TRIPLES.push([0,1,2].map(k => (y+b*k)*N + x+a*k));
}
const CORNERS = [0, N-1, SIZE-N, SIZE-1];

// open: кого уже открыли, fresh: новичок, которого надо показать в первый же вечер
function newGame(open = [], fresh = null) {
  return { v: 6, open, fresh, hint: 0, rent: 0, day: 0, coins: 0, tix: 0, phase: 'pick', bag: [],
    board: Array(SIZE).fill(null), swaps: 1, left: 1, gold: [], up: {}, line: 6, pals: {}, total: 0, best: 0, offer: ['carrot', 'cabbage', 'wheat'], shop: null, crows: 0, land: {}, perks: {}, ranch: 'home' };
}
function card(k) { return { k, age: 0, luck: false }; }
// Дом: кому не хватило грядки, живёт там, пока игрок сам не поменяет. Ворону в дом не пускают
const HOME_MUSHROOM = 5; // в доме тихо, гриб доволен
const home = (S, B = S.board) => S.bag.filter(c => !B.includes(c));
function settle(S) {
  let out = S.bag.filter(c => !c.home);
  for (const c of S.bag) if (out.length < cap(S) && c.home) { c.home = false; out.push(c); }
  for (const c of [...S.bag].reverse()) if (out.length > cap(S) && !c.home && c.k !== 'crow' && c.k !== 'scarecrow') { c.home = true; out = out.filter(x => x !== c); }
}
function deal(S) {
  settle(S);
  const beds = shuffle([...Array(SIZE).keys()].filter(i => !S.block?.includes(i))), bag = shuffle(S.bag.filter(c => !c.home)).slice(0, cap(S));
  if (S.twist === 'ring' && !S.found && S.day > 2) beds.sort((a, b) => S.dug.includes(a) - S.dug.includes(b)); // под конец сами садятся туда, где ещё не искали
  S.board = Array(SIZE).fill(null);
  const me = bag.findIndex(c => c.k === 'scarecrow'), z = beds.indexOf(12); if (me >= 0 && z >= 0) [beds[me], beds[z]] = [beds[z], beds[me]]; // Пугало утром всегда посередине
  bag.forEach((c, i) => { c.luck = c.k === 'clover' && Math.random() < 0.2; S.board[beds[i]] = c; });
  S.left = S.swaps; S.phase = 'day';
  return bag.map((_, i) => beds[i]);
}
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = rint(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// Сколько даст каждая грядка и почему
function count(S, B = S.board, why = true) {
  const v = Array(SIZE).fill(0), w = B.map(() => []), hearts = k => S.pals[k] || 0;
  const add = (i, n, t) => { v[i] += n; if (why) w[i].push(['+' + n + '{c}', t]); };
  const is = (c, k) => c && (c.k === k || c.k === 'joker'), edge = S.lock?.length ? corners(S) : CORNERS;
  const land = S.land || {}, perks = S.perks || {}, wet = i => land[i] === 'water' || near[i].some(j => land[j] === 'water');
  const safe = i => land[i] === 'fence' || near[i].some(j => B[j]?.k === 'iris'); // ирис бережёт соседей, забор бережёт свою грядку
  B.forEach((c, i) => {
    if (!c || c.k === 'crow') return;
    const nb = near[i].filter(j => B[j]), k = c.k;
    if (k === 'pepper' && nb.some(j => B[j].k === 'pepper')) { if (why) w[i].push(['0{c}', 'rival']); return; }
    if (k === 'carrot' && S.twist === 'nocar') { if (why) w[i].push(['0{c}', 'whim']); return; }
    if (k === 'mushroom') {
      const bad = land[i] === 'shade' ? 0 : nb.filter(j => !(hearts(k) && is(B[j], 'mushroom'))).length;
      if (bad) { if (why) w[i].push(['0{c}', 'crowd']); return; }
      add(i, 5, 'self');
    } else if (k === 'clover') add(i, c.luck ? 9 : 1, c.luck ? 'luck' : 'self');
    else if (k === 'rice') add(i, edge.includes(i) ? 8 : 2, edge.includes(i) ? 'corner' : 'self');
    else if (VEG[k].base) add(i, VEG[k].base, 'self');
    let n = 0;
    if (k === 'carrot' && (n = nb.filter(j => is(B[j], 'carrot')).length)) add(i, n, 'carrots');
    if (k === 'cabbage' && (n = new Set(nb.map(j => B[j].k).filter(q => q !== 'cabbage' && q !== 'crow')).size)) add(i, n, 'kinds');
    if (k === 'wheat') { const y = (i / N) | 0; n = Q.filter(x => y*N+x !== i && is(B[y*N+x], 'wheat')).length; if (n) add(i, 2*n, 'row'); }
    if (k === 'pumpkin' && (n = Math.min(8, c.age >> 1))) add(i, n, 'grew');
    if (k === 'weed' && c.fat) add(i, 3 * c.fat, 'ate'); if (k === 'flytrap' && c.fat) add(i, 4 * c.fat, 'ate');
    if (k === 'apple' && c.age) add(i, c.age, 'grew');
    if (k === 'tomato' && (n = nb.filter(j => ['cucumber', 'pepper', 'joker'].includes(B[j].k)).length)) add(i, 2 * n, 'mates');
    if (k === 'berry' && (n = Math.min(6, B.filter((q, j) => j !== i && is(q, 'berry')).length))) add(i, n, 'berries');
    if (k === 'cucumber' && c.age >= SELL - 1) add(i, 20, 'sold');
    if (k === 'hemp' && nb.some(j => FLOWERS.includes(B[j].k) && !safe(j))) add(i, 5, 'mix');
    if (k === 'hive' && (n = nb.filter(j => ['sunflower','clover','pumpkin','joker'].includes(B[j].k)).length)) add(i, 3*n, 'flowers');
    if (k === 'scarecrow' && (n = nb.filter(j => B[j].k === 'crow').length)) add(i, 6*n, 'crows');
    if (PALS[k] && hearts(k)) add(i, hearts(k), 'pal');
    if (S.up[k]) add(i, S.up[k], 'feed');
    if (k !== 'scarecrow' && k !== 'seed') {
      if (land[i] === 'black') add(i, 3, 'black'); if (land[i] === 'shade') add(i, 1, 'shade'); if (land[i] === 'fence') add(i, 1, 'fence');
      if (wet(i)) add(i, k === 'lotus' ? 5 : 1, 'water'); if (land[i] === 'hill' && (n = near[i].filter(j => !B[j] && !S.block?.includes(j)).length)) add(i, n, 'hill');
      if (perks.edge && (i < N || i >= SIZE - N || i % N === 0 || i % N === N - 1)) add(i, 1, 'edge'); if (perks.crowd && nb.length >= 5) add(i, 2, 'crowd2');
    }
  });
  const top = B.map((c, i) => c && c.k === 'eggplant' ? Math.max(0, ...near[i].map(j => B[j] && B[j].k !== 'eggplant' ? v[j] : 0)) : 0);
  top.forEach((n, i) => { if (n) add(i, n, 'copy'); });
  B.forEach((c, i) => {
    if (!c || c.k === 'crow') return;
    const nb = near[i], sun = nb.filter(j => B[j] && B[j].k === 'sunflower').length;
    if (sun && !(c.k === 'mushroom' && !v[i])) add(i, sun, 'sun');
    if (v[i] && nb.some(j => B[j] && B[j].k === 'scarecrow') && c.k !== 'scarecrow') { v[i] *= 2; w[i].push(['×2', 'scare']); }
    if (v[i] && S.gold.includes(i)) { v[i] *= 2; w[i].push(['×2', 'gold']); }
  });
  const eaten = [];
  B.forEach((c, i) => {
    if (!c || c.k !== 'crow' || near[i].some(j => B[j] && B[j].k === 'scarecrow')) return;
    const t = near[i].filter(j => v[j] > 0 && !safe(j)).sort((a, b) => v[b] - v[a])[0];
    if (t !== undefined) { eaten.push([i, t]); w[t].push(['−' + v[t] + '{c}', 'stolen']); v[t] = 0; }
  });
  // Сорняк: ворона вкуснее всех, подсолнух и пугало он трогает, только если остальные дороже 6
  const chew = [], gone = new Set(), taste = j => B[j].k === 'crow' ? -1 : ['sunflower', 'scarecrow'].includes(B[j].k) ? 6 : v[j];
  B.forEach((c, i) => {
    if (!c || (c.k !== 'weed' && c.k !== 'flytrap')) return;
    if (c.full) { w[i].push(['', 'full' + c.full]); return; }
    const t = near[i].filter(j => B[j] && !gone.has(j) && !safe(j) && (c.k === 'weed' ? B[j].k !== 'weed' : DIET.includes(B[j].k))).sort((a, b) => taste(a) - taste(b))[0];
    if (t !== undefined) { gone.add(t); chew.push([i, t]); w[t].push(['', c.k === 'weed' ? 'eaten' : 'eaten2']); }
  });
  // Мухомор: раз в три вечера губит двух самых слабых обычных соседей. Конопля: превращает один цветок рядом
  const kill = [], turn = [], sold = [];
  B.forEach((c, i) => {
    if (!c) return;
    if (c.k === 'amanita') { if (fuse(c)) w[i].push(['', 'fuse' + fuse(c)]); else near[i].filter(j => B[j] && VEG[B[j].k].r === 1 && B[j].k !== 'mushroom' && !gone.has(j) && !safe(j)).sort((a, b) => v[a] - v[b]).slice(0, 2).forEach(j => { gone.add(j); kill.push([i, j]); w[j].push(['', 'poison']); }); }
    if (c.k === 'cucumber' && c.age >= SELL - 1 && !gone.has(i)) { sold.push(i); gone.add(i); }
  });
  B.forEach((c, i) => { if (c?.k !== 'hemp') return; const t = near[i].find(j => B[j] && FLOWERS.includes(B[j].k) && !gone.has(j) && !safe(j)); if (t !== undefined) { gone.add(t); turn.push([i, t]); w[t].push(['', 'turns']); } });
  const lines = S.tour && S.day < LINE_DAY ? [] : LINES.map(l => S.lock?.length ? l.filter(i => !S.lock.includes(i)) : l).filter(l => l.length > 2 && l.every(i => B[i] && B[i].k !== 'crow'));
  const rows = {};
  if (!S.tour || S.day >= PAL_DAY) for (const k in PALS) { const t = TRIPLES.find(t => t.every(i => is(B[i], k)) && t.some(i => B[i].k === k)); if (t) rows[k] = t; }
  const hv = S.bag.length > cap(S) ? home(S, B).map(c => c.k === 'mushroom' ? HOME_MUSHROOM : 0) : [];
  const kindsN = perks.kinds ? new Set(B.filter(c => c && !['crow', 'scarecrow'].includes(c.k)).map(c => c.k)).size : 0, bank = perks.bank ? Math.min(10, Math.floor(S.coins / 10)) : 0, extra = kindsN + bank;
  return { v, w, hv, eaten, chew, kill, turn, sold, extra, kindsN, bank, lines, rows, sum: extra + v.reduce((a, b) => a + b, 0) + hv.reduce((a, b) => a + b, 0) + lines.length * S.line };
}
// Первый уровень: три аренды по пять дней, как этапы в рогаликах. Что нового утром каждого дня
const STAGE = 5, STAGES = 3;
const TOUR = {
  2: { pool: 'clover' }, 3: { say: 1 }, 4: { say: 1 }, 5: { guest: 1, say: 1 }, 6: { open: 15, pool: 'mushroom', say: 1 }, 7: { say: 1 }, 8: { pool: 'sunflower' }, 9: { say: 1 },
  11: { open: 25, pool: 'pumpkin', say: 1 }, 12: { join: 'crow', say: 1 }, 13: { pool: 'rice' }, 15: { say: 1 },
};
const LINE_DAY = 7, PAL_DAY = 4; // бинго и звери начинаются, когда про них рассказали
// Без конца: Король приходит каждые 4 дня, аренда растёт, пока хватает монет
const ENDS = { home: [75, 145, 225, 350, 500, 680, 800, 870], green: [185, 215, 330, 430, 560, 740, 980, 1150], forest: [85, 200, 310, 440, 610, 830, 1020, 1250], water: [130, 205, 295, 420, 570, 765, 900, 980] }, HARD = [.7, .75, .8, .86, .92, 1, 1.1, 1.2];
const endRent = (r, k) => Math.round((k < 8 ? ENDS[r][k] * HARD[k] : ENDS[r][7] * 1.2 * 1.3 ** (k - 7)) / 5) * 5;
const early = S => !!S.end || !!S.tour && S.stage < STAGES - 1, need = S => S.end ? endRent(S.ranch, S.stage) : early(S) ? S.goals[S.stage] : RENT[S.rent], payDay = S => S.end ? DAYS * (S.stage + 1) : S.tour ? STAGE * (S.stage + 1) : DAYS;
function payMid(S) { S.coins -= need(S); S.tix += RENT_TIX; S.stage++; if (S.end) { S.rent++; if (S.stage % 3 === 2) S.crowDue = 1; } S.shop = shopItems(S); S.phase = 'pick'; S.offer = null; S.nopick = 1; }
// За раз приходит только один: после лавки и в вечер, когда кто-то приезжает сам, выбора нет
const noPick = S => !!S.nopick || !!S.crowDue || (!!S.tour && !!TOUR[S.day + 1]?.join && S.told < S.day + 1);
function skipPick(S) { S.nopick = 0; if (S.crowDue) { S.crowDue = 0; S.bag.push(card('crow')); S.crows++; } S.offer = null; S.day++; }
// Дела: появляются с этого дня, по одному, за каждое билет
const TASKS = [
  ['move', 3, S => S.moved > 0], ['three', 4, (S, r) => Object.keys(r.rows).length > 0], ['kinds', 5, S => new Set(S.board.filter(c => c && c.k !== 'scarecrow').map(c => c.k)).size >= 4],
  ['alone', 6, (S, r) => S.board.some((c, i) => c?.k === 'mushroom' && r.v[i])], ['line', 7, (S, r) => r.lines.length > 0], ['sum40', 9, (S, r) => r.sum >= 40],
  ['crow', 12, (S, r) => S.board.some((c, i) => c?.k === 'crow' && near[i].some(j => S.board[j]?.k === 'scarecrow'))], ['sum80', 13, (S, r) => r.sum >= 80],
];
const task = S => S.tour ? TASKS.filter(q => S.day >= q[1] && !S.jobs.includes(q[0]) && (q[0] !== 'alone' || S.bag.some(c => c.k === 'mushroom'))).pop() || null : null; // самое новое из несделанных: старое не держит
function openBeds(S, n) { S.lock = OPEN[n] ? [...Array(SIZE).keys()].filter(j => !OPEN[n].includes(j)) : []; S.block = [...S.lock]; }
function tour(S) {
  const e = S.tour ? TOUR[S.day] : null; if (!e || S.told >= S.day) return null; S.told = S.day;
  if (e.open) openBeds(S, e.open); if (e.guest) S.guest = S.later; if (e.pool) { S.fresh = e.pool; S.pool = [...new Set([...S.pool, e.pool])]; }
  if (e.join) { S.bag.push(card(e.join)); if (e.join !== 'crow') S.pool = [...new Set([...S.pool, e.join])]; else S.crows++; } if (e.shop) { S.tix += e.shop; S.shop = shopItems(S); }
  return e;
}
const met = S => (S.found || !['ring', 'quiet'].includes(S.twist)) && (!S.must || !S.guest || S.friend); // выполнено ли условие уровня
function harvest(S) {
  const r = count(S); r.pals = [];
  for (const k in r.rows) if ((S.pals[k] || 0) < 3) { S.pals[k] = (S.pals[k] || 0) + 1; r.pals.push(k); }
  r.ring = false; S.board.forEach((c, i) => { if (c && !S.dug.includes(i)) S.dug.push(i); });
  if (S.twist === 'ring' && !S.found && S.board[S.hid]) r.ring = S.found = true;
  if (S.twist === 'quiet') S.found = CORNERS.some(i => S.board[i]?.k === 'mushroom'); // угол свободен всегда: туда хватает одного хода
  if (S.guest && !S.friend && ASK[S.guest]?.(S, r)) r.friend = S.friend = true;
  home(S).forEach(c => { if (c.full) c.full--; });
  S.board.forEach(c => { if (!c) return; c.age += RANCH[S.ranch]?.warm && GROW.includes(c.k) ? 2 : 1; if (c.full) c.full--; });
  const out = i => { const n = S.bag.indexOf(S.board[i]); if (n >= 0) S.bag.splice(n, 1); };
  for (const [i, t] of r.chew) { const c = S.board[i]; c.fat = (c.fat || 0) + 1; c.full = c.k === 'weed' ? 2 : 1; out(t); }
  r.kill.forEach(e => out(e[1])); r.sold.forEach(out); r.born = [];
  for (const e of r.turn) { const c = S.board[e[1]], ks = [...FLOWERS, 'joker'].filter(k => k !== c.k); e[2] = c.k = ks[rint(ks.length)]; c.age = 0; }
  S.board.forEach((c, i) => { if (!r.born.length && c?.k === 'seed' && c.age >= SPROUT && S.bag.includes(c)) { c.k = born(); c.age = 0; r.born.push([i, c.k]); } });
  r.tix = r.lines.length ? 1 : 0; S.tix += r.tix; const q = task(S); if (q && q[2](S, r)) { r.task = q[0]; S.jobs.push(q[0]); S.tix++; }
  S.coins += r.sum; S.total += r.sum; S.best = Math.max(S.best, r.sum);
  S.lateNow = !!S.tour && S.day >= payDay(S) && S.coins < need(S); if (S.lateNow) S.day--; // в обучении не проигрывают: день повторяется, Король ждёт
  if (S.lateNow || S.day < payDay(S)) { S.phase = 'pick'; S.offer = noPick(S) ? null : offer(S); }
  else S.phase = S.coins >= need(S) && (early(S) || met(S)) ? 'rent' : 'lose';
  return r;
}
function offer(S) {
  const w = { 1: 6, 2: 3 + S.rent * 0.4, 3: 0.4 + S.rent * 0.35 }, ks = S.pool.filter(k => VEG[k]?.r), out = [];
  // Каждый вечер в выборе есть кто-то новый, пока новые не кончатся: сначала те, кого игрок не видел нигде
  const seen = S.seen ||= [], known = S.known || []; S.bag.forEach(c => { if (!seen.includes(c.k)) seen.push(c.k); });
  if (S.fresh && !seen.includes(S.fresh)) out.push(S.fresh); else { const un = ks.filter(k => !seen.includes(k)), k = un.filter(k => !known.includes(k)).pop() || un.pop(); if (k) out.push(k); } S.fresh = null;
  S.hot = out[0] && !known.includes(out[0]) ? out[0] : ''; if (out[0]) seen.push(out[0]);
  while (out.length < Math.min(3, ks.length)) {
    const rest = ks.filter(k => !out.includes(k)), old = rest.filter(k => seen.includes(k)), pool = old.length ? old : rest; let x = Math.random() * pool.reduce((a, k) => a + w[VEG[k].r], 0);
    for (const k of pool) if ((x -= w[VEG[k].r]) < 0) { out.push(k); break; }
  }
  out.forEach(k => { if (!seen.includes(k)) seen.push(k); }); return shuffle(out);
}
// Мест нет: новичка можно взять вместо кого-то. Уходит самый молодой из этого вида
const HOUSE = 6, full = S => S.bag.length >= cap(S), roomy = S => S.bag.length < cap(S) + HOUSE; // в доме шесть мест
function pick(S, k, instead) {
  if (instead) { const c = S.bag.filter(c => c.k === instead).sort((a, b) => a.age + 9 * (a.fat || 0) - b.age - 9 * (b.fat || 0))[0]; S.bag.splice(S.bag.indexOf(c), 1); }
  if (k) S.bag.push(card(k)); else S.tix++; S.offer = null; S.day++; }
const RENT_TIX = 3; // билетов за каждую оплату, ещё 1 за день с бинго и 1 за отказ от новичка
function payRent(S) {
  S.coins -= RENT[S.rent]; S.tix += RENT_TIX; S.rent++; S.day = 1;
  if (crowAt(S.rent)) S.crowDue = 1; // приедет сама после первого дня, чтобы не вместе с другими
  S.phase = 'shop'; S.shop = shopItems(S);
}
// Лавка: по одному товару из каждой группы. Предмет действует сразу, перк навсегда, ландшафт меняет грядку
const SHOP = {
  item: { feed: 3, seeds: 1, water: 2, sack: 2, spade: 1 },
  perk: { swap: 3, line: 4, kinds: 5, edge: 4, bank: 3, crowd: 4 },
  land: { black: 3, water: 3, shade: 2, hill: 3, fence: 2, gold: 4 },
}, SACK = 25;
const IMG = { feed: 'compost', seeds: 'seed', water: 'can', sack: 'coin', spade: 'basket', swap: 'p_swap', line: 'ribbon', kinds: 'p_kinds', edge: 'p_edge', bank: 'p_bank', crowd: 'p_crowd' };
function shopItems(S) {
  const have = [...new Set(S.bag.map(b => b.k))].filter(k => VEG[k].base), beds = [...Array(SIZE).keys()].filter(i => !S.gold.includes(i) && !S.land[i] && i !== 12 && !S.lock?.includes(i)), any = a => a[rint(a.length)];
  const item = any(Object.keys(SHOP.item).filter(k => (k !== 'water' || S.bag.some(c => GROW.includes(c.k))) && (k !== 'feed' || have.length) && (k !== 'spade' || S.bag.length > 6)));
  const perk = S.swaps === 1 && S.rent < 3 ? 'swap' : any(Object.keys(SHOP.perk).filter(k => k === 'swap' ? S.swaps < 4 : k === 'line' || !S.perks[k])), land = beds.length ? any(Object.keys(SHOP.land)) : null;
  return [{ g: 'item', id: item, k: item === 'feed' ? any(have) : undefined, img: IMG[item], cost: SHOP.item[item] }, { g: 'perk', id: perk, img: IMG[perk], cost: perk === 'swap' && S.swaps > 1 ? 7 : SHOP.perk[perk] },
    ...(land ? [{ g: 'land', id: land === 'water' ? 'pond' : land, n: any(beds), img: land === 'gold' ? 'bed_glow' : 'l_' + land, cost: SHOP.land[land] }] : [])];
}
function buy(S, it) {
  S.tix -= it.cost; it.sold = true; const id = it.id;
  if (it.g === 'land') { if (id === 'gold') S.gold.push(it.n); else S.land[it.n] = id === 'pond' ? 'water' : id; return; }
  if (id === 'feed') S.up[it.k] = (S.up[it.k] || 0) + 1; if (id === 'seeds') S.bag.push(card('seed')); if (id === 'sack') S.coins += SACK;
  if (id === 'water') S.bag.forEach(c => { if (GROW.includes(c.k)) c.age += 3; });
  if (id === 'line') S.line += 4; if (id === 'swap') S.swaps++; if (it.g === 'perk') S.perks[id] = (S.perks[id] || 0) + 1;
}
// Номера 0..24 это грядки, 25 и дальше это жители дома по порядку
const at25 = (S, i, B = S.board) => i < SIZE ? B[i] : home(S, B)[i - SIZE];
function swapped(S, a, b) {
  const B = [...S.board]; if (S.block?.includes(a) || S.block?.includes(b)) return B; if (a > b) [a, b] = [b, a];
  if (b < SIZE) [B[a], B[b]] = [B[b], B[a]];
  else if (a < SIZE && B[a]?.k !== 'crow') B[a] = at25(S, b);
  return B;
}
function swap(S, a, b) { S.moved = (S.moved || 0) + 1; S.board = swapped(S, a, b); S.bag.forEach(c => c.home = !S.board.includes(c)); S.left--; }
// Новый уровень поверх той же фермы
function level(S, L, i, first) {
  S.rent = i; S.day = 1; S.twist = L.twist; S.found = false; S.dug = []; S.friend = false; S.guest = L.guest || ''; S.must = !!L.must; S.pool = L.offer; S.fresh = first ? null : L.fresh || null; DAYS = L.days;
  S.lock = OPEN[L.size] ? [...Array(SIZE).keys()].filter(j => !OPEN[L.size].includes(j)) : []; const free = shuffle([...Array(SIZE).keys()].filter(j => j !== 12 && !S.lock.includes(j)));
  S.block = [...S.lock, ...(L.twist === 'build' ? free.slice(0, 5) : [])]; S.hid = L.twist === 'ring' ? free[0] : -1;
  S.end = L.end ? 1 : 0; S.tour = L.long ? 1 : 0; S.told = 0; S.jobs = []; S.stage = 0; S.goals = [...(L.goals || [40, 200])]; S.moved = 0;
  if (S.tour) { openBeds(S, 9); S.later = S.guest; S.guest = ''; S.pool = S.pool.filter(k => !['mushroom', 'pumpkin', 'clover', 'sunflower', 'rice'].includes(k)); }
  S.land ??= {}; S.perks ??= {}; S.ranch = L.ranch || 'home';
  if (first && RANCH[S.ranch]?.land) { const o = shuffle([...Array(SIZE).keys()].filter(j => j !== 12 && !S.lock.includes(j))); RANCH[S.ranch].land.forEach(k => S.land[o.pop()] = k); }
  L.start.forEach(k => { if (!(L.twist === 'quiet' && k === 'mushroom' && S.bag.some(c => c.k === k))) S.bag.push(card(k)); }); // гриб для задания только если своего нет
  if (!S.bag.some(c => c.k === 'scarecrow')) S.bag.push(card('scarecrow'));
}
if (typeof module !== 'undefined') module.exports = { noPick, skipPick, RANCH, payMid, need, early, payDay, STAGE, tour, task, TASKS, roomy, level, met, ASK, near, home, full, swapped, LOCKED, RENT, VEG, PALS, newGame, deal, count, harvest, pick, shopItems, payRent, buy, swap, offer, card, rint, IMG, endRent, SIZE };

return module.exports; })();

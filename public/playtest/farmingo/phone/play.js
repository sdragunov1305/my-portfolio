// Прохождение: меню -> заставка -> уровень -> Король -> вещь -> магазин -> двор -> ... -> свадьба
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const wait = t => new Promise(r => setTimeout(r, t));
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('farmingo-levels-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('farmingo-levels-' + k, JSON.stringify(v)); } catch { } } };
const fresh = () => ({ v: 3, eco: 1, done: [], farms: {}, starts: {}, sets: [], tix: 0, open: [], own: [], wear: {}, hearts: {}, guests: [], place: 'yard', cake: '', paid: 0, photos: [], fails: 0 });
const load = () => { const g = store.get('run', null); if (g && !g.eco) { g.eco = 1; g.tix = Math.min(g.tix || 0, 10); if (g.mid?.s?.S) g.mid.s.S.tix = Math.min(g.mid.s.S.tix || 0, 10); } return g?.v === 3 ? g : fresh(); }; // в старой версии билетов копилось слишком много
let G = load(), single = false, token = 0;
const LV = () => project.levels, saveRun = () => { if (!single) store.set('run', G); };
// Ранчо: уровни идут по порядку внутри своего ранчо, а само ранчо выбирает игрок
const usedR = () => Object.keys(RANCH).filter(r => inRanch(LV(), r)), of = r => LV().map((L, i) => i).filter(i => LV()[i].ranch === r), isDone = i => G.done.includes(i), nextIn = r => of(r).find(i => !isDone(i)), planted = r => nextIn(r) === undefined, plantedN = () => usedR().filter(planted).length;
// Что мешает начать уровень: '' если можно. Места открываются по порядку: пока не засажено прошлое, следующее закрыто
const seq = () => order(LV()), numOf = i => seq().indexOf(i) + 1;
function gate(i) { const rs = usedR(), wait1 = rs.slice(0, rs.indexOf(LV()[i].ranch)).find(r => !planted(r)); return wait1 ? `Сначала засади ${RANCH[wait1].n.toLowerCase()}` : ''; }
// Перки покупает игрок за общие билеты, поэтому они действуют на всех ранчо
const perksAll = () => { const o = { swaps: 1, line: 6, perks: {} }; for (const f of Object.values(G.farms)) if (f?.S) { o.swaps = Math.max(o.swaps, f.S.swaps || 1); o.line = Math.max(o.line, f.S.line || 6); for (const [k, n] of Object.entries(f.S.perks || {})) o.perks[k] = Math.max(o.perks[k] || 0, +n); } return o; };
// Свадьба это сюрприз: до предложения про неё нигде не говорим
const isWed = () => { const L = LV(), k = L.findIndex(l => l.cutOut === 'proposal' || l.cutIn === 'proposal' || l.twist === 'ring'); return k < 0 || isDone(k); };
const petsAll = () => { const o = {}; for (const f of Object.values(G.farms)) for (const [k, n] of Object.entries(f?.S.pals || {})) o[k] = Math.max(o[k] || 0, n); return o; };
const stage = $('#stage');

// ---------- картинки
const ICON = {
  ring: '<img src="img/ring.webp" alt="">',
  any: '<svg viewBox="0 0 100 100"><text x="50" y="80" text-anchor="middle" font-size="88" font-weight="700" fill="#ffc93c" stroke="#2e1710" stroke-width="9" paint-order="stroke">?</text></svg>',
};
const veg = (k, c = '') => `<i class="veg ${c}" style="background-image:url(img/${c.includes('walk') ? 'v' : 'd'}_${k}.webp)"></i>`;
// Герои собраны из слоёв: голое Пугало на палке и босая Клара, вещи сверху
const L1 = (n, c = '') => `<img src="${wsrc(n)}" class="${c}" alt="">`, im = k => ITEMS[k].img;
const scareLayers = w => L1(w.suit ? im(w.suit) : 'sb_none', w.boot ? 'nofoot' : '') + (w.boot ? L1(im(w.boot)) : '') + L1(w.hat ? im(w.hat) : 'sh_none') + (w.face ? L1(im(w.face)) : '');
const scare = (h, w = G.wear) => `<div class="fig scare" style="height:${h}px">${scareLayers(w)}</div>`;
const RING = '<svg viewBox="0 0 800 960"><ellipse cx="452" cy="828" rx="21" ry="10" fill="none" stroke="#2e1710" stroke-width="17"/><ellipse cx="452" cy="828" rx="21" ry="10" fill="none" stroke="#ffc93c" stroke-width="9"/><path d="M438 818l12 -18 18 4 4 16 -16 10z" fill="#aeeaff" stroke="#2e1710" stroke-width="5" stroke-linejoin="round"/></svg>';
const clara = (h, w = G.wear) => `<div class="fig clara" style="height:${h}px">${L1(w.chat ? im(w.chat).replace('c_hat', 'cb') : 'cb_bow', w.shoe ? 'nofeet' : '')}${['dress', 'veil', 'neck', 'shoe', 'hand'].map(s => w[s] ? L1('i_' + im(w[s])) : '').join('')}${w.ring ? RING : ''}</div>`;
const itemArt = k => ITEMS[k] ? k === 'ring' ? ICON.ring : `<img src="${wsrc('t_' + im(k))}" alt="">` : ICON.any;
const coinI = '<img class="bi" src="img/coin.webp" alt="монет">', tixI = '<svg class="bi" viewBox="-24 -16 48 32" aria-label="билетов"><path d="M-22 -13h44v9a5 5 0 0 0 0 9v8h-44v-8a5 5 0 0 0 0 -9z" fill="#ff9fb8" stroke="#2e1710" stroke-width="3"/><path d="M0 -8l2.6 5.4 6 .8 -4.4 4 1 6 -5.2 -2.9 -5.2 2.9 1 -6 -4.4 -4 6 -.8z" fill="#fff"/></svg>';
const cakeArt = k => `<img class="cake" src="img/cake_${k}.webp" alt="">`, arch = '<img class="arch" src="img/arch.webp" alt="">';
const guestImg = k => `<img src="img/g_${k}${G.gl?.[k] || ''}.webp" alt="">`, KL = ['', 'wedding', 'hawaii', 'robe', 'apron'], kingImg = () => `<img class="kg" src="img/${KL[G.kl || 0] ? 'kl_' + KL[G.kl] : 'king3'}.webp" alt="Король Ворон">`;

// ---------- экраны
function show(cls, html) { iris.leave(cls, html); music.scene(cls); stage.className = cls; stage.innerHTML = html + dev(); fill(); iris.enter(); return stage; }
// Поля по бокам: та же картинка, размытая
function fill() { const i = stage.querySelector('.v0,:scope>img'), u = i ? `url(${i.getAttribute('src')})` : (getComputedStyle(stage).backgroundImage.match(/url\([^)]*\)/) || [''])[0]; $('#fill').style.backgroundImage = u; wide(u); }
// Дорисованные поля: та же картинка, но шире, стоит ровно под сценой
function wide(u) { const w = $('#wide'), n = (u.match(/([a-z0-9_]+)\.webp/) || [])[1], c = getComputedStyle(stage), tn = stage.querySelector('.tint'), in1 = stage.matches('.inhome'); w.hidden = !WIDE.has(n) || stage.matches('.farm'); if (w.hidden) return; w.style.backgroundImage = `url(img/${n}_w.webp)`; const m = tn ? getComputedStyle(tn).backgroundColor : c.backgroundBlendMode.includes('multiply') ? c.backgroundColor : ''; w.style.backgroundColor = !m || m === 'rgba(0, 0, 0, 0)' ? '#fff' : m; w.style.setProperty('--in', in1 ? 'translate(19px,-36px) scale(1.1)' : 'scale(1)'); }
const dev = () => `<div id="dev">${single ? '' : ''}<button data-a="skip" hidden>Пройти уровень</button><button data-a="exit">Во двор</button></div>`;
const click = sel => new Promise(r => { const t = token, h = e => { if (t !== token) return stage.removeEventListener('click', h); const b = e.target.closest(sel); if (!b || b.disabled) return; stage.removeEventListener('click', h); r(b); }; stage.addEventListener('click', h); });
const purse = () => `<div class="purse"><b>${G.tix}${tixI}</b></div>`;
async function cut(id, text) {
  if (!id) return; show('cut', `<img src="img/c_${id}.webp" alt=""><p>${esc(text || CUTS[id][1])}</p><button class="big next">Дальше</button>`); await click('.next,img');
}
// Двор это главное меню: отсюда видно все уровни. Двор -> уровень -> двор, пока не засажены все
async function tour(t) {
  while (t === token && G.done.length < LV().length) {
    const i = await yard(); if (t !== token) return;
    await level(LV()[i], i); if (t !== token) return; if (!isDone(i)) G.done.push(i); saveRun();
    if (!single || G.done.length < LV().length) await unlocked(i);
  }
}
// Поздравление: окно с картинкой и списком того, что открылось
const vilPic = i => { const r = LV()[i].ranch, o = slotsOf(r).findIndex(ls => ls.includes(i)), p = VIL.obj[r][o].p, k = Math.min(300 / p[2], 210 / p[3]); return `<img class="ob1" src="img/vil_${r}${o}.webp" alt="" style="width:${p[2] * k}px;height:${p[3] * k}px">`; };
const faces = ks => `<span class="faces">${ks.map(k => `<i>${veg(k)}<b>${VEG[k][0]}</b></i>`).join('')}</span>`;
const congrats = (title, pics, lines, btns = '') => `<div class="paper congr"><h2>Поздравляем!</h2><p class="t1">${title}</p><div class="cpic">${pics}</div>${lines.length ? `<ul>${lines.map(x => `<li>${/faces/.test(x) ? x : `<span>${x}</span>`}</li>`).join('')}</ul>` : ''}<div class="row">${btns}<button class="big next">Дальше</button></div></div>`;
// После промежуточной аренды: новые грядки
async function openedBeds(stage1) {
  $('.over.rent')?.remove(); const one = stage1 < 2, n = one ? 6 : 10;
  stage.insertAdjacentHTML('beforeend', `<div class="over opened">${congrats(one ? 'Открылось 6 новых грядок' : 'Открылось всё поле: ещё 10 грядок', `<div class="bedx"><img src="img/bed.webp" alt=""><b>×${n}</b></div>`, [`Теперь на ферму просится: ${faces([one ? 'mushroom' : 'pumpkin'])}`, `Билеты для барсука: 3${tixI}`])}</div>`); confetti(); await click('.opened .next'); $('.conf')?.remove(); $('.over.opened')?.remove();
}
// После уровня: что открылось в деревне
async function unlocked(i) {
  const r = LV()[i].ranch, R = RANCH[r], nx = seq().find(q => !isDone(q)); if (nx === undefined && !planted(r)) return; const lines = [], N = LV()[nx], over = planted(r);
  const had = new Set(seq().filter(isDone).flatMap(q => LV()[q].offer)), news = N ? [...new Set([...N.start, N.fresh, ...N.offer])].filter(k => k && !had.has(k)).slice(0, 5) : [];
  if (news.length) lines.push(`Новые жители: ${faces(news)}`);
  if (isWed() && !G.saidWed) { G.saidWed = 1; lines.push('Клара согласна! Открылись <b>гости</b>, <b>место и торт</b>'); }
  let title, pics, btns = '', w = null;
  if (over) {
    G.sets.push(r); R.set.forEach(k => G.own.includes(k) || G.own.push(k)); w = { ...G.wear }; R.set.forEach(k => w[ITEMS[k].slot] = k); const n = plantedN();
    title = N ? `${R.n} засажен. Открыт ${RANCH[N.ranch].n.toLowerCase()}!` : 'Засажено всё!'; pics = (N ? `<div class="place" style="background-image:url(img/${RANCH[N.ranch].img}.webp)"><b>${RANCH[N.ranch].n}</b></div>` : '') + `<div class="cos">${scare(215, w)}<b>Костюм «${R.sn}»</b></div>`; btns = '<button class="on1">Надеть костюм</button>';
    if (isWed()) { const c = Object.values(CAKES).find(c => c[3] === n), p = Object.values(PLACES).find(p => p[1] === n); if (c || p) lines.push(`Для свадьбы: ${[c && `торт «${c[0]}»`, p && `место «${p[0]}»`].filter(Boolean).join(', ')}`); }
  } else { title = `Открыт уровень ${numOf(nx)}: «${esc(N.name)}»`; pics = vilPic(nx); }
  saveRun(); show('prize', congrats(title, pics, lines, btns)); confetti();
  if ((await click('.on1,.next')).matches('.on1')) { G.wear = w; saveRun(); }
}
async function run(t) {
  await tour(t);
  if (t !== token) return; await wedding(); if (t === token) return run(t);
}
// До начала: кого взять с собой. Можно одинаковых
async function choose(L) {
  const R = RANCH[L.ranch], FIRST = R.first, FT = Object.fromEntries(FIRST.map(k => [k, VEG[k][1]]));
  const t = token, got = [];
  for (; ;) {
    const full = got.length === 3;
    show('prize pick3 choose', `<h2>${L.long ? 'Кого возьмёшь на ферму?' : `${R.n}: кого посадишь первыми?`}</h2><p class="sub">Выбери троих, можно одинаковых. Каждый день они будут приносить монеты.</p><div class="cards">${FIRST.map(k => `<button class="card vg fr fveg${FARM.VEG[k].r}" data-k="${k}" ${full ? 'disabled' : ''}><span class="pc">${veg(k)}</span><b>${VEG[k][0]}</b><div class="tx"><span>${FT[k]}</span></div></button>`).join('')}</div><div class="row bask">${[0, 1, 2].map(j => got[j] ? `<button class="slot" data-j="${j}" aria-label="Убрать: ${VEG[got[j]][0]}">${veg(got[j])}</button>` : '<span class="slot"></span>').join('')}<button class="big ok" ${full ? '' : 'disabled'}>${full ? 'В путь' : `Ещё ${3 - got.length}`}</button></div>`);
    const b = await click('.vg,button.slot,.ok'); if (t !== token) return;
    if (b.matches('.ok')) { G.starts[L.ranch] = got; saveRun(); return; } if (b.dataset.j) got.splice(+b.dataset.j, 1); else got.push(b.dataset.k);
  }
}
// Аренды внутри уровня: сколько всего и на какой остановились (после каждой оплаты игра запоминает ферму)
const sumOf = L => (L.goals || []).reduce((a, b) => a + b, 0) + L.rent, midOf = i => G.mid?.i === i ? G.mid : null, days = n => n + ' ' + (n % 10 === 1 && n !== 11 ? 'день' : n < 5 ? 'дня' : 'дней');
const goalText = (L, i) => { const n = (L.goals || []).length + 1, m = midOf(i), a = [...(L.goals || []), L.rent]; return m ? `Продолжаем: аренда <b>${m.k + 1} из ${n}</b>, нужно <b>${a[m.k]}${coinI}</b>` : n > 1 ? `Король придёт за арендой <b>${n} ${n < 5 ? 'раза' : 'раз'}</b>, каждые ${days(L.days)}.<br>Первая <b>${a[0]}${coinI}</b>, последняя <b>${L.rent}${coinI}</b>` : `Собери <b>${L.rent}${coinI}</b> за ${days(L.days)}`; };
async function level(L, i) {
  const t = token;
  const j = idx(LV(), i); if (!j && !G.starts[L.ranch]) await choose(L);
  await cut(L.cutIn);
  const tw = L.twist !== 'none' ? `<p class="tw"><b>${TWISTS[L.twist][0]}.</b> ${TWISTS[L.twist][1]}</p>` : '', it = L.reward, one = isOne(L), g = guestOf(L);
  if (!L.long) { show('intro', `<div class="paper"><small>${RANCH[L.ranch].n}, уровень ${j + 1} из ${inRanch(LV(), L.ranch)}</small><h2>${esc(L.name)}</h2><p>${esc(L.story)}</p><p class="goal">${goalText(L, i)}</p>${L.long ? '<p>Поле будет расти, а Клара подскажет. Это уровень минут на десять.</p>' : ''}${tw}${g && !L.long ? `<p class="tw gg"><img src="img/g_${g}.webp" alt=""><span><b>${VEG[g][0]} ${isWed() ? 'хочет на свадьбу' : 'хочет подружиться'}.</b> Условие: ${ASKS[g]}.${L.must ? ' Без этого Король аренду не примет.' : ''}</span></p>` : ''}<button class="big next">${midOf(i) ? 'Продолжить' : 'На грядки'}</button>${midOf(i) ? '<button class="bk anew">Начать уровень заново</button>' : ''}</div>${it ? `<div class="paper prize"><small>В конце уровня</small>${one ? `<div class="dark">${itemArt(it)}</div><b>${ITEMS[it].who === 's' ? 'вещь для Пугала' : 'вещь для Клары'}</b>` : `<div class="q3">${ICON.any.repeat(3)}</div><b>одна вещь из трёх</b>`}</div>` : ''}`);
  if ((await click('.next,.anew')).matches('.anew')) { delete G.mid; saveRun(); } }
  while (!(await farm(L, i))) { if (t !== token) return; G.fails++; }
  G.paid += sumOf(L); saveRun();
  if (it) await prize(L, i);
  await cut(L.cutOut);
}

// ---------- поле: настоящая игра целиком, в своём окне
const FARM_HTML = `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="color-scheme" content="only light"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="${document.baseURI.split('#')[0]}"><link rel="stylesheet" href="farm.css"></head><body><div id="nbg"></div><div id="boat"></div><main id="game"><div id="perks"></div><div id="left"><section id="rent" class="box"><i class="px1" id="king" style="background-image:url(img/king.webp)"></i><div id="rtext"></div><div id="money"><span id="have"></span><span id="tix"></span></div><div id="bar"><i></i></div><div id="days"></div></section><section id="info" class="box"></section><section id="act"><div><button id="undo"></button><button id="bag"></button><button id="snd"></button><button id="rule"></button></div><button id="go" class="go"></button></section></div><section id="fieldbox"><div id="field"></div><svg id="lines" viewBox="0 0 5 5"></svg><div id="tip" hidden></div></section><section id="side"><i class="px1" id="home" style="background-image:url(img/house.svg)"></i><div id="house" class="box" hidden></div><div id="pals" class="box"></div></section></main><div id="ghost"></div><div id="night"><i class="px1" style="background-image:url(img/moon.webp)"></i></div><div id="ov"><div class="in" id="in"></div></div><script src="farm-rules.js"></script><script src="farm-lang.js"></script><script src="farm-game.js"></script></body></html>`;
// Если у уровня своего гостя нет или он уже друг, просится тот, с кем не вышло раньше
const guestOf = L => L.guest && !G.hearts[L.guest] ? L.guest : L.must ? '' : GUESTS.find(k => !G.hearts[k] && L.offer.includes(k) && LV().some((q, i) => q.guest === k && isDone(i))) || '';
const beepless = () => { const s = $('[data-a=skip]'); if (s) s.hidden = true; };
// Король пришёл за арендой
function king(win, L, m) {
  stage.insertAdjacentHTML('beforeend', `<div class="over rent ${win ? '' : 'lost'}"><img src="img/king${win ? 2 : 1}.webp" alt="Король Ворон"><div class="paper"><h2>${win ? `Аренда ${m.stage} из ${m.n}: ${m.need}${coinI}` : m.h}</h2><p>${win ? `У тебя ${m.have}${coinI}. ${m.have > m.need ? `Останется ${m.have - m.need}${coinI}.` : 'Ровно хватает.'}${m.crow ? ' Король оставляет на ферме свою ворону.' : ''}` : `<span class="lbar"><i style="width:${Math.min(100, 100 * m.have / (m.need || 1))}%"></i><b>${m.have} / ${m.need}${coinI}</b></span>` + m.why.replace(/<i class="coin"><\/i>/g, coinI) + '<br>Король Ворон закрывает ферму.' + (m.best ? ` Лучший день: <b>${m.best}${coinI}</b>.` : '')}</p>${win ? `<ul>${m.early ? L.long ? `<li>Новые грядки <b>${m.stage < 2 ? '+6' : '+10'}</b></li>` : `${m.wide ? `<li>Новые грядки <b>+${m.wide}</b></li>` : ''}<li>Следующая аренда <b>${m.next}${coinI}</b></li>` : `<li>Откроется одежда <b>1 из 3</b></li>`}<li>Билеты для барсука <b>+3${tixI}</b></li><li>Звери <b>${m.zoo} из ${4 + ZOO2.length}</b>${m.pals.length && m.pals.length < 5 ? ': ' + m.pals.join(', ') : ''}</li></ul>` : ''}${win ? '' : `<div class="plea">${clara(84)}<span>Клара уговорила отца дать тебе ещё один шанс.${m.n ? ` Оплачено аренд: <b>${m.n} из ${m.of}</b>, они останутся.` : ''}</span></div>`}<button class="big next">${win ? 'Заплатить' : m.n ? `Вернуться к аренде ${m.n + 1}` : 'Начать уровень заново'}</button>${!win && m.n ? '<button class="bk anew">Начать уровень заново</button>' : ''}</div></div>`);
  return click('.next,.anew');
}
function farm(L, i, mode = '') {
  return new Promise(done => {
    const t = token; show('farm', '<iframe title="Ферма"></iframe>'); const f = $('iframe'), skip = $('[data-a=skip]'); skip.hidden = !!mode;
    const look = scareLayers(G.wear);
    const send = m => f.contentWindow?.postMessage(m, '*'), guest = guestOf(L), mid = mode ? null : midOf(i);
    const end = v => { removeEventListener('message', on); music.fade(); iris.close().then(() => done(v)); };
    const on = e => {
      if (t !== token) return removeEventListener('message', on); const m = e.data; if (e.source !== f.contentWindow || !m) return;
      if (m.farm === 'ready') iris.ready(); if (m.farm === 'ready') send({ farm: 'start', lang: LANG, s: mid?.s || G.farms[L.ranch] || null, resume: !!mid, tix: mid ? undefined : G.tix, share: perksAll(), L: { ...L, name: T(L.name), start: G.farms[L.ranch] ? L.start : L.long ? G.starts.home || L.start : [...(G.starts[L.ranch] || RANCH[L.ranch].first.slice(0, 3)), ...L.start], guest, must: L.must && !!guest }, i, j: idx(LV(), i), k: inRanch(LV(), L.ranch), rn: T(RANCH[L.ranch].n), wed: isWed(), known: [...seenAll()], zoo: G.zoo, lv: Math.max(i, ...G.done, 0) + 1, lvN: project.full, first: !G.farms[L.ranch], sound: music.on, total: LV().length, look, clara: clara(170), mode });
      if (m.farm === 'seen') meet(m.v);
      if (m.farm === 'zoo') { (G.zoo ||= {})[m.k] = Math.max(G.zoo[m.k] || 0, m.h || 1); saveRun(); }
      if (m.farm === 'friend') { G.hearts[m.k] = 1; saveRun(); }
      if (m.farm === 'paid') { G.mid = { i, k: m.s.S.stage, s: m.s }; saveRun(); }
      if (m.farm === 'done' || m.farm === 'closed') { if (m.farm === 'done') delete G.mid; G.farms[L.ranch] = m.s; G.tix = m.s.S.tix; saveRun(); end(true); }
      if (m.farm === 'rent') { beepless(); king(true, L, m).then(() => m.early && L.long && t === token ? openedBeds(m.stage) : 0).then(() => { if (t !== token) return; if (m.early) { $$('.over').forEach(e => e.remove()); skip.hidden = false; } send({ farm: 'pay' }); }); }
      if (m.farm === 'late') { G.photos.push({ w: { ...G.wear }, l: L.name, v: m.v }); G.photos = G.photos.slice(-4); saveRun(); king(false, L, m).then(b => { if (b.matches('.anew')) { delete G.mid; saveRun(); } end(false); }); }
    };
    addEventListener('message', on); skip.onclick = () => send({ farm: 'skip' }); f.srcdoc = FARM_HTML;
  });
}

// ---------- вещь и магазины
const progress = i => LV().length > 1 ? i / (LV().length - 1) : 1;
// На карточке цветная только сама вещь, герой под ней серый и полупрозрачный
const wearing = (k, h) => {
  const it = ITEMS[k], w = { ...G.wear }; if (it.slot === 'chat') delete w.veil; delete w[it.slot];
  const layer = it.img === 'ring' ? RING : L1((/^s[fg]_/.test(it.img) ? '' : 'i_') + it.img), cls = it.who === 's' ? 'scare' : 'clara'; h = it.who === 's' ? h : h * .86;
  return `<div class="ghost">${it.who === 's' ? scare(h, w) : clara(h, w)}<div class="fig ${cls}" style="height:${h}px">${layer}</div></div>`;
};
const gain = k => { G.own.push(k); G.wear[ITEMS[k].slot] = k; };
async function prize(L, i) {
  const hide = isWed() || L.cutOut === 'proposal' ? [] : Object.keys(ITEMS).filter(k => ITEMS[k].slot === 'veil' && k !== L.reward), mineX = () => [...G.own, ...hide]; let o = trio(L, mineX(), LV(), progress(i)); if (!o.length) return;
  for (; ;) {
    const more = o.length > 1 && Object.keys(ITEMS).length - G.own.length > 3;
    show('prize pick3', `${purse()}<h2>${o.length > 1 ? 'Открылась одежда. Возьми одно' : 'Вот и оно'}</h2><div class="cards">${o.map(k => { const it = ITEMS[k]; return `<button class="card it fr fwear${it.epic ? 3 : it.rare ? 2 : 1}" data-k="${k}"><small>${it.who === 's' ? 'Пугалу' : 'Кларе'}${it.epic ? ', эпическое' : it.rare ? ', редкое' : ''}</small><div class="pc"><div class="fit">${wearing(k, 256)}</div></div><b>${it.n}</b><div class="tx"><span>${it.t}</span></div></button>`; }).join('')}</div><div class="row">${more ? `<button class="again" ${G.tix ? '' : 'disabled'}>Показать другие, 1${tixI}</button>` : ''}</div>`);
    const b = await click('.card,.again');
    if (b.matches('.again')) { G.tix--; saveRun(); o = trio(L, mineX(), LV(), progress(i), o); continue; }
    const k = b.dataset.k, it = ITEMS[k];
    gain(k); saveRun();
    show('prize', `<div class="paper"><h2>${it.n}</h2><div class="rays won">${it.who === 's' ? scare(330) : clara(290)}</div><p>Уже надето.</p><div class="row"><button class="bk">Открыть гардероб</button><button class="big next">${G.done.length + 1 < LV().length ? 'Во двор' : 'Дальше'}</button></div></div>`);
    if ((await click('.bk,.next')).matches('.bk')) await homeYard(it.who, k); return;
  }
}
const TAB = [['veg', 'Овощи'], ['perk', 'Перки'], ['wed', 'Свадьба'], ['guests', 'Гости'], ['pals', 'Звери'], ['place', 'Место'], ['album', 'Альбом']];
// Книга овощей: кого встретил, тот в цвете. Тексты берутся из farm-lang.js (vegbook.js)
const WHERE = { home: 'в огороде', green: 'в парнике', forest: 'в лесу', water: 'в пруду' };
const REL = { carrot: [['carrot'], []], wheat: [['wheat'], []], clover: [['hive'], []], pumpkin: [['hive'], []], sunflower: [['hive'], []], hive: [['sunflower', 'clover', 'pumpkin'], []], tomato: [['cucumber', 'pepper'], []], cucumber: [['tomato'], []], pepper: [['tomato'], ['pepper']], berry: [['berry'], []], flytrap: [['berry', 'apple', 'pumpkin', 'tomato', 'hive'], []] };
const DANGER = { clover: ['hemp'], sunflower: ['hemp'], lotus: ['hemp'], iris: ['hemp'] };
const growAt = k => { const L = LV().find(l => [...l.start, l.fresh, ...l.offer].includes(k)); return L ? WHERE[L.ranch] : 'в семечке'; };
const growOrder = () => { const o = [...new Set(LV().flatMap(l => [...l.start, l.fresh, ...l.offer]))]; return [...new Set([...o, ...Object.keys(VEG)])].filter(k => VEG[k]); };
const seenAll = () => new Set([...(G.seen || []), ...Object.values(G.farms).flatMap(f => (f?.S?.bag || []).map(c => c.k))].filter(k => VEG[k]));
function meet(ks) {
  const was = seenAll(), now = ks.filter(k => VEG[k] && !was.has(k)); G.seen = [...new Set([...was, ...ks.filter(k => VEG[k])])]; if (!now.length) return; saveRun();
  $('.met')?.remove(); stage.insertAdjacentHTML('beforeend', `<div class="met">${now.slice(0, 3).map(k => veg(k)).join('')}<b>${now.length > 1 ? 'Новые в книге' : 'Новый в книге'}</b></div>`); setTimeout(() => $('.met')?.remove(), 3200);
}

const wardrobe = (w, hot) => { const all = Object.keys(ITEMS).filter(k => ITEMS[k].who === w && (isWed() || ITEMS[k].slot !== 'veil' || G.own.includes(k))), ks = all.filter(k => G.own.includes(k)), sets = w === 's' ? usedR().filter(r => !G.sets.includes(r)) : []; return `<h3>Гардероб: ${ks.length} из ${all.length}</h3>${ks.length ? '' : '<p>Пока пусто. Вещи открываются после каждой аренды.</p>'}<div class="goods">${Object.keys(SLOTS).flatMap(s => ks.filter(k => ITEMS[k].slot === s)).map(k => { const it = ITEMS[k], on = G.wear[it.slot] === k; return `<button class="good own ${on ? 'on' : ''} ${k === hot ? 'hot' : ''}" data-item="${k}"><span>${itemArt(k)}</span><b>${it.n}</b><u>${on ? 'снять' : 'надеть'}</u></button>`; }).join('')}${sets.map(r => `<div class="good locked"><span class="dark">${itemArt(RANCH[r].set[1])}</span><b>${RANCH[r].sn}</b><u>засади: ${RANCH[r].n.toLowerCase()}</u></div>`).join('')}</div>`; };
function book(tab, hot) {
  return new Promise(done => {
    const t = token; let note = '', cur = ''; if (!isWed() && (tab === 'wed' || tab === 'place')) tab = 'album';
    const wed = () => { const own = w => Object.keys(ITEMS).filter(k => ITEMS[k].who === w && k !== 'ring' && G.own.includes(k)).length, R = [['Наряд Пугала', own('s'), 2], ['Кольцо', G.own.includes('ring') ? 1 : 0, 1], ['Наряд Клары', own('c'), 2], ['Гости', G.guests.length, 4], ['Торт', G.cake ? 1 : 0, 1], ['Ранчо засажены', plantedN(), usedR().length]]; return [`<h3>Пугало и Клара</h3><div class="duo">${scare(330)}${clara(215)}</div>`, `<h3>До свадьбы</h3>${R.map(([n, a, b]) => `<div class="prog ${a >= b ? 'ok' : ''}"><b>${n}</b><span>${a >= b ? 'готово' : a + ' из ' + b}</span><div class="bar"><i style="width:${Math.min(100, a / b * 100)}%"></i></div></div>`).join('')}`]; };
    const shop = w => [`<h3>${w === 's' ? 'Примерка Пугала' : 'Примерка Клары'}</h3><div class="duo one">${w === 's' ? scare(410) : clara(350)}</div>`, wardrobe(w, hot)];
    const pals = () => { const own = petsAll(), h = q => q.map(([k, id, n, v]) => { const c = own[k] || 0; return `<div class="guest zoo z4 ${c ? 'on' : ''}"><span class="${c ? '' : 'dark'}"><img src="img/${id}.webp" alt=""></span><b>${c ? n : 'Кто это?'}</b><small>${c ? `${v} +${c} за каждую штуку` : `Поставь подряд 3: ${VEG[k][0].toLowerCase()}`}</small><u>${'♥'.repeat(c)}${'♡'.repeat(3 - c)}</u></div>`; }).join(''); const gz = G.zoo || {}, z6 = ZOO2.map(([id, n, v, how, g]) => { const c = gz[id] || 0; return `<div class="guest zoo z6 ${c ? 'on' : ''}"><span class="${c ? '' : 'dark'}"><img src="img/z_${id}.webp" alt=""></span><b>${c ? n : 'Кто это?'}</b><small>${c ? v : Math.max(-1, ...G.done) + 2 >= Math.ceil(g * LV().length / 12) ? how : `Придёт с уровня ${Math.ceil(g * LV().length / 12)}`}</small><u>${'♥'.repeat(c)}${'♡'.repeat(3 - c)}</u></div>`; }).join(''); if (!ZOO2.length) return [`<h3>Звери: ${Object.values(own).filter(Boolean).length} из 4</h3><div class="gs">${h(ZOO.slice(0, 2))}</div>`, `<h3>Живут у тебя</h3><div class="gs">${h(ZOO.slice(2))}</div>`]; return [`<h3>Звери: ${Object.values(own).filter(Boolean).length + Object.keys(gz).length} из ${4 + ZOO2.length}</h3><div class="gs">${h(ZOO)}</div>`, `<h3>Выбегают по вечерам</h3><div class="gs g6">${z6}</div>`]; };
    const guests = () => { const h = q => q.map(k => { const fr = G.hearts[k], go = G.guests.includes(k), li = LV().findIndex(l => l.guest === k); return `<button class="guest ${go ? 'on' : ''}" data-guest="${k}" ${fr ? '' : 'disabled'}><span class="${fr ? '' : 'dark'}">${guestImg(k)}</span><b>${VEG[k][0]}</b><small>${fr ? 'друг' : ASKS[k]}</small><u>${go ? 'сменить наряд' : fr ? (isWed() ? 'позвать' : 'в гостях') : li < 0 ? 'нет в уровнях' : RANCH[LV()[li].ranch].n.toLowerCase()}</u></button>`; }).join(''); return [`<h3>Сначала подружись</h3><div class="gs">${h(GUESTS.slice(0, 4))}</div>`, `<h3>${isWed() ? 'Придут' : 'Друзей'}: ${isWed() ? G.guests.length : GUESTS.filter(k => G.hearts[k]).length} из ${isWed() ? GUESTS.filter(k => G.hearts[k]).length + ' друзей' : GUESTS.length}</h3><div class="gs">${h(GUESTS.slice(4))}</div>${isWed() ? `<button class="papa" data-king="1">${kingImg()}<span><b>Папа Клары</b>придёт в любом случае</span></button>` : ''}`]; };
    const place = () => [`<h3>Место</h3><div class="scene mini ${G.place}">${arch}</div><div class="opts">${Object.entries(PLACES).map(([k, [n, p]]) => `<button data-place="${k}" class="${G.place === k ? 'on' : ''}" ${plantedN() < p ? 'disabled' : ''}>${n}${plantedN() < p ? `, засади ранчо: ${p}` : ''}</button>`).join('')}</div>`, `<h3>Торт</h3><div class="cakes">${Object.keys(CAKES).map(k => `<button data-cake="${k}" class="${G.cake === k ? 'on' : ''}" ${plantedN() < (CAKES[k][3] || 0) ? 'disabled' : ''}>${cakeArt(k)}<b>${CAKES[k][0]}</b><u>${G.cake === k ? 'выбран' : plantedN() < (CAKES[k][3] || 0) ? `засади ранчо: ${CAKES[k][3]}` : 'выбрать'}</u></button>`).join('')}</div>`];
    const album = () => { const c = G.photos.map(p => `<figure>${scare(130, p.w)}${clara(85, p.w)}${p.v.map(k => veg(k)).join('')}<figcaption>Проигрыш: ${esc(p.l)}</figcaption></figure>`); return [`<h3>Проигрыши</h3><div class="ph">${c.join('') || '<p>Пока ни одной. Снимок появится, если не хватит на аренду.</p>'}</div>`, `<h3>${isWed() ? 'Свадьба' : 'Пустая страница'}</h3><div class="empty">${G.wed ? scene(.42) : isWed() ? 'Здесь будет открытка' : 'Что-то тут будет. Клара не говорит'}</div>`]; };
    const vegs = () => {
      const seen = seenAll(), ks = growOrder(); if (!cur) cur = ks.find(k => seen.has(k)) || ks[0]; const on = seen.has(cur), v = (LANG === 'en' ? VB_EN : VB)[cur], [good, bad] = REL[cur] || [[], []], dng = DANGER[cur] || [];
      const row = (n, q) => q.length ? `<p class="rel"><b>${n}</b>${q.map(k => `<i class="${seen.has(k) ? '' : 'unk'}" title="${seen.has(k) ? VEG[k][0] : '???'}">${veg(k)}</i>`).join('')}</p>` : '';
      return [`<h3>Овощи: ${seen.size} из ${ks.length}</h3><div class="vgrid">${ks.map(k => `<button data-veg="${k}" aria-label="${seen.has(k) ? VEG[k][0] : 'Ещё не встретился'}" class="${k === cur ? 'on' : ''} ${seen.has(k) ? '' : 'unk'}">${veg(k)}</button>`).join('')}</div>`,
        `<div class="vone ${on ? '' : 'unk'}">${VWALK.has(cur) && on ? veg(cur, 'walk') : `<i class="veg ${on ? 'hopv' : ''}" style="background-image:url(img/${'d'}_${cur}.webp)"></i>`}</div><h3>${on ? VEG[cur][0] : 'Кто это?'}</h3>${on ? `<p class="say1">«${v[1]}»</p><p class="give1">${v[0].replaceAll('{c}', coinI).replace(/<br>(\{i:\w+\})+/, '')}</p>${row('Хорошо рядом', good)}${row('Плохо рядом', bad)}${row('Берегись', dng)}` : '<p class="say1">Вы ещё не знакомы.</p>'}<p class="at1">Растёт ${growAt(cur)}</p>`];
    };
    // Перки: купленные в цвете, остальные ждут в лавке
    const perks = () => { const o = perksAll(), V = LANG === 'en' ? VP_EN : VP, n = { swap: o.swaps, line: o.line }, has = k => k === 'swap' ? o.swaps > 1 : k === 'line' ? o.line > 6 : !!o.perks[k], ks = Object.keys(V), row = q => q.map(k => { const on = has(k), lv = Math.max(1, Math.min(3, +o.perks[k] || 1)), [a, d] = (Array.isArray(V[k][0]) ? V[k][lv - 1] : V[k]).map(x => x.replaceAll('{n}', on ? n[k] : { swap: 2, line: 10 }[k])); return `<div class="perk1 ${on ? 'on' : ''}"><img src="img/${FARM.IMG[k]}.${k === 'line' ? 'webp' : 'svg'}" alt=""><span><b>${a}</b>${d.replaceAll('{c}', coinI)}<u>${on ? Array.isArray(V[k][0]) ? `Ступень ${lv} из 3. Работает на всех ранчо` : 'Есть. Работает на всех ранчо' : 'Бывает в лавке барсука'}</u></span></div>`; }).join('');
      return [`<h3>Перки: ${ks.filter(has).length} из ${ks.length}</h3>${row(ks.slice(0, 4))}`, `<h3>${ks.some(has) ? 'Помогают каждый день' : 'Пока ни одного'}</h3>${row(ks.slice(4))}`]; };
    const pages = { veg: vegs, perk: perks, wed, guests, place, album, pals };
    const draw = () => { const [a, b] = pages[tab](); show('book', `<nav>${TAB.filter(([k]) => isWed() || !['wed', 'place'].includes(k)).map(([k, n]) => [k, k === 'guests' && !isWed() ? 'Друзья' : n]).map(([k, n]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</nav>${purse()}<div class="pg l">${a}</div><div class="pg rr">${b}</div>${note ? `<div class="note">${note}</div>` : ''}<button class="big close">Готово</button>`); note = ''; };
    const h = e => {
      if (t !== token) return stage.removeEventListener('click', h); const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
      if (b.matches('.close')) { stage.removeEventListener('click', h); saveRun(); return done(); }
      if (d.tab) tab = d.tab;
      else if (d.veg) { cur = d.veg; return draw(); }
      else if (d.item) { const k = d.item, s = ITEMS[k].slot; hot = ''; if (G.wear[s] === k) delete G.wear[s]; else G.wear[s] = k; }
      else if (d.king) G.kl = ((G.kl || 0) + 1) % 5; else if (d.guest) { if (!isWed()) return; G.gl ||= {}; if (!G.guests.includes(d.guest)) G.guests.push(d.guest); else G.gl[d.guest] = ((G.gl[d.guest] || 0) + 1) % 3; }
      else if (d.place) G.place = d.place;
      else if (d.cake && G.cake !== d.cake) G.cake = d.cake;
      else if (!d.tab && !d.cake) return; saveRun(); draw();
    };
    draw(); stage.addEventListener('click', h);
  });
}
// Деревня: одна картина. Внизу лежит вариант под мешковиной, сверху кусочки света там, где уже открыто
const YARD = [['home', 'Дом', 300, 150, 372, 270, 520, 300], ['guests', 'Гости', 686, 368, 110, 84, 742, 446], ['place', 'Место и торт', 748, 175, 170, 246, 836, 296], ['daily', 'Забег дня', 924, 296, 128, 144, 988, 434]];
const slotsOf = r => { const ls = of(r), n = ls.length; return [0, 1, 2, 3].map(o => n > 4 ? ls.filter((_, j) => Math.floor(j * 4 / n) === o) : [ls[Math.floor(o * n / 4)]]); };
// Открытие места: мешковина вздрагивает и улетает вверх, над местом маленький салют
function opening(key, p) {
  const [x, y, w, h] = p, big = key.startsWith('area'), n = big ? 34 : 20, cx = x + w / 2, cy = y + h * .35;
  const cloth = big ? '' : `<i class="cloth" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background-position:${-x}px ${-y}px;-webkit-mask-image:url(img/vil_${key}.webp);mask-image:url(img/vil_${key}.webp)"></i>`;
  return cloth + `<div class="burst" style="left:${cx}px;top:${cy}px">${[...Array(n)].map((_, i) => { const a = -Math.PI / 2 + (i / (n - 1) - .5) * 3.6, d = (big ? 130 : 80) + rnd(60); return `<i style="--x:${Math.round(Math.cos(a) * d)}px;--y:${Math.round(Math.sin(a) * d)}px;--r:${rnd(720) - 360}deg;animation-delay:${900 + rnd(160)}ms;background:${pick(['#ff9fc0', '#ffd75e', '#fff', '#e2574c', '#8ed0ff', '#8fdc6a'])};border-radius:${i % 3 ? '3px' : '50%'}"></i>`; }).join('')}</div>`;
}
// Главный экран: название, продолжить, начать сначала и язык. Язык меняется только здесь
async function title() {
  let sure = false; const t = token;
  for (; ;) {
    const some = G.done.length || Object.keys(G.farms).length || Object.keys(G.starts).length;
    show('title', `<div class="logo">Farmingo</div><div class="tb"><button class="big start1">${some ? 'Продолжить' : 'Играть'}</button>${some ? `<button class="again">${sure ? 'Точно? Всё сотрётся' : 'Начать сначала'}</button>` : ''}
    <button class="lng" aria-label="Русский, English"><i class="${LANG === 'ru' ? 'on' : ''}">Русский</i><i class="${LANG === 'en' ? 'on' : ''}">English</i></button><button class="snd1">${music.on ? 'Звук: да' : 'Звук: нет'}</button></div>
    <div class="tw1">${scare(400)}</div><div class="tw2">${clara(230)}</div>${['carrot', 'eggplant', 'mushroom', 'pumpkin'].map((k, n) => `<span class="tv" style="--n:${n}">${veg(k, 'walk')}</span>`).join('')}`);
    const b = await click('.start1,.again,.lng,.snd1'); if (t !== token) return; if (b.matches('.snd1')) { music.set(!music.on); continue; }
    if (b.matches('.lng')) { LANG = LANG === 'en' ? 'ru' : 'en'; store.set('lang', LANG); document.documentElement.lang = LANG; sure = false; continue; }
    if (b.matches('.again')) { if (!sure) { sure = true; continue; } G = fresh(); saveRun(); return; }
    return;
  }
}
async function yard() {
  const t0 = token; let note = '', sel = null, was = null;
  if (!G.lit && G.done.length) G.lit = null; // старое сохранение: ничего не показываем заново
  for (; ;) {
    if (t0 !== token) return; const next = usedR().map(nextIn).filter(i => i !== undefined && !gate(i)), pc = (n, p, c = '') => `<img class="lt ${c}" src="img/vil_${n}.webp" alt="" style="left:${p[0]}px;top:${p[1]}px;width:${p[2]}px;height:${p[3]}px">`;
    const px = b => `left:${b[0]}px;top:${b[1]}px;width:${b[2]}px;height:${b[3]}px`; let light = '', hit = '', tags = ''; const lit = [], add = (key, p, c = '') => { lit.push([key, p]); const nw = G.lit !== null && !(G.lit || []).includes(key); return pc(key, p, c + (nw ? ' rev' : '')) + (nw ? opening(key, p) : ''); };
    usedR().forEach(r => {
      const R = RANCH[r], full = planted(r), sl = slotsOf(r), at = { home: [14, 424], green: [14, 8], forest: [1090, 262], water: [1100, 410] }[r];
      if (full) light += add('area_' + r, VIL.area[r]); else if (of(r).some(i => isDone(i) || next.includes(i))) light += pc('lamp_' + r, VIL.lamp[r]);
      sl.forEach((ls, o) => { const V = VIL.obj[r][o], i = ls.find(i => !isDone(i)), ok = i === undefined, go = !ok && next.includes(i), id = ok ? ls[ls.length - 1] : i, first = sl.findIndex(q => q.includes(id)) === o;
        if ((ok || go) && !full) light += add(r + o, V.p, go ? 'go' : '');
        hit += `<button class="ob ${o < 3 ? 'sm' : ''} ${ok ? 'ok' : go ? 'now' : 'shut'}" data-i="${id}" data-o="${r}${o}" style="${px(V.b)}" aria-label="Уровень ${numOf(id)}: ${esc(LV()[id].name)}${ok ? ', пройден' : go ? '' : ', закрыт'}">${first ? `<span class="bdg1" ${V.b[1] < 30 ? 'style="top:44px"' : ''}>${ok ? '✓' : go ? numOf(id) : '<img src="img/lock.svg" alt="">'}</span>` : ''}</button>`; });
      tags += `<div class="tag ${full ? 'full' : gate(of(r)[0]) ? 'shut' : ''}" style="left:${at[0]}px;top:${at[1]}px"><b>${usedR().indexOf(r) + 1}. ${R.n}</b> ${full ? 'засажено' : `${of(r).filter(isDone).length} из ${of(r).length}`}</div>`;
    });
    ['y1', 'y2', 'y3'].forEach((n, q) => { if (plantedN() > q) light += pc('lamp_' + n, VIL.lamp[n]); });
    let pop = ''; if (sel) { const i = sel.i, L = LV()[i], V = VIL.obj[sel.o.slice(0, -1)][+sel.o.slice(-1)].b, ok = isDone(i), go = next.includes(i), x = Math.max(16, Math.min(1280 - 356, V[0] + V[2] / 2 - 170)), up = V[1] > 330;
      pop = `<div class="vpop ${go ? 'go2' : ''}" style="left:${x}px;${up ? `bottom:${720 - V[1] + (go ? 46 : 32)}px` : `top:${V[1] + V[3] + 14}px`};--a:${V[0] + V[2] / 2 - x}px" data-up="${up ? 1 : 0}"><small>${RANCH[L.ranch].n}, уровень ${of(L.ranch).indexOf(i) + 1} из ${of(L.ranch).length}. Аренд: ${(L.goals || []).length + 1}</small><h3>${numOf(i)}. ${esc(L.name)}</h3><p>${ok ? `Уже пройден${G.ends?.[i] ? `. Рекорд без конца: ${G.ends[i]}` : ''}` : go ? esc(L.story.split(/(?<=[.!?])\s/)[0]) : gate(i) || `Сначала «${esc(LV()[nextIn(L.ranch)].name)}»`}</p>${go ? `<button class="big go3" data-go="${i}">Играть</button>` : ok && canEnd() ? `<button class="big" data-end="${i}">Играть без конца</button>` : ''}</div>`; }
    const wd = isWed(), fresh1 = wd && !G.seenWed; if (fresh1) { G.seenWed = 1; saveRun(); if (!note && !G.saidWed) note = 'Клара сказала «Кар!». Будет свадьба!'; }
    show('yard vil ' + G.place, `<img class="v0" src="img/vil0.webp" alt="">${light}<div class="tint"></div>${hit}${tags}
    ${wd ? '' : `<img class="cover" src="img/vil_cover.webp" alt="">`}${fresh1 ? '<img class="cover off" src="img/vil_cover.webp" alt="">' : ''}${YARD.map(([k, n, x, y, w, h, lx, ly]) => [k, wd ? n : k === 'guests' ? 'Друзья' : k === 'place' ? '???' : n, x, y, w, h, lx, ly]).map(([k, n, x, y, w, h, lx, ly]) => `<button class="yo" data-b="${k}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" aria-label="${n}"><span style="left:${lx - x}px;top:${ly - y}px">${n}</span></button>`).join('')}
    <button class="yo castle" data-castle="1" style="left:586px;top:8px;width:142px;height:112px" aria-label="Замок Короля"></button>
    <div class="pair"><button class="who1" data-b="home" data-w="s" aria-label="Пугало: наряды">${scare(176)}</button><button class="who1" data-b="home" data-w="c" aria-label="Клара: наряды">${clara(116)}</button></div>
    <div class="logo">Farmingo</div><div class="vt"><b>${G.tix}${tixI}</b></div><button class="menu1">Меню</button>${note ? `<div class="note">${note}</div>` : ''}${pop}`); note = '';
    const news = lit.filter(q => G.lit !== null && !(G.lit || []).includes(q[0])).map(q => q[0]); G.lit = lit.map(q => q[0]); if (news.length) { saveRun(); const i = next.find(i => news.some(k => k === LV()[i].ranch + slotsOf(LV()[i].ranch).findIndex(q => q.includes(i)))); if (i !== undefined) stage.insertAdjacentHTML('beforeend', `<div class="opn"><small>Открыт уровень ${numOf(i)}</small><b>${esc(LV()[i].name)}</b></div>`); }
    if (was) $(`[data-o=${was}]`)?.classList.add('shake'); was = null;
    const b = await click('[data-b],[data-i],[data-go],[data-end],[data-castle],.menu1,.v0,.tint'), d = b.dataset; if (t0 !== token) return;
    if (b.matches('.menu1')) { sel = null; await title(); continue; }
    if (d.go) return +d.go; if (d.end) { sel = null; await endless(+d.end); if (t0 !== token) return; continue; }
    if (d.b === 'daily') { sel = null; await board(); continue; } if (d.b === 'home') { sel = null; await homeYard(d.w); continue; } if (d.b === 'place' && !wd) { sel = null; note = 'Под мешковиной что-то большое. Клара не говорит что'; continue; } if (d.b) { sel = null; await book(d.b); continue; }
    if (d.castle) { const left = LV().length - G.done.length; sel = null; note = left > 1 ? `${wd ? 'Король ждёт на свадьбе' : 'Тут живёт Король Ворон, папа Клары'}. Осталось уровней: ${left}` : 'Осталась последняя аренда'; continue; }
    if (d.i) { const same = sel?.o === d.o; if (!isDone(+d.i) && !next.includes(+d.i)) was = d.o; sel = same ? null : { i: +d.i, o: d.o }; continue; }
    sel = null;
  }
}

// Двор у дома: Пугало и Клара крупно, наряды меняются прямо здесь
async function homeYard(who = '', hot = '') {
  let first = true, top = 0;
  for (; ;) {
    const wd = isWed();
    show('yard inhome ' + G.place + (first ? ' in1' : ''), `<button class="yo" data-b="${wd ? 'wed' : 'veg'}" style="left:40px;top:140px;width:420px;height:330px" aria-label="Дом: книга"><span style="left:92px;top:34px">Дом: книга</span></button>
    <button class="yo" data-b="guests" style="left:850px;top:385px;width:190px;height:160px" aria-label="Стол"><span style="left:80px;top:-26px">${wd ? 'Стол: гости' : 'Стол: друзья'}</span></button>${wd ? '<button class="yo" data-b="place" style="left:900px;top:90px;width:330px;height:280px" aria-label="Дерево: место и торт"><span style="left:160px;top:-30px">Дерево: место и торт</span></button>' : ''}
    <div class="pair big2"><button class="who1 ${who === 's' ? 'on' : ''}" data-w="s" aria-label="Пугало: одежда">${scare(430)}</button><button class="who1 ${who === 'c' ? 'on' : ''}" data-w="c" aria-label="Клара: наряды">${clara(290)}</button></div>
    ${who ? `<div class="closet ${who}">${wardrobe(who, hot)}<button class="x" aria-label="Закрыть">×</button></div>` : '<div class="hint1">Нажми на Пугало или Клару, чтобы переодеть</div>'}
    <div class="vt2"><b>${G.tix}${tixI}</b></div><button class="back">В деревню</button>`); first = false; const gd = $('.closet .goods'); if (gd) { gd.scrollTop = top; if (hot) $('.good.hot')?.scrollIntoView({ block: 'nearest' }); }
    const b = await click('[data-b],[data-w],[data-item],.x,.back'), d = b.dataset; top = $('.closet .goods')?.scrollTop || 0; hot = '';
    if (b.matches('.back')) return; if (b.matches('.x')) { who = ''; continue; }
    if (d.item) { const k = d.item, q = ITEMS[k].slot; if (G.wear[q] === k) delete G.wear[q]; else G.wear[q] = k; saveRun(); continue; }
    if (d.w) { who = who === d.w ? '' : d.w; top = 0; continue; }
    await book(d.b); first = true;
  }
}
const ZOO = [['carrot', 'hamster', 'Хомяк', 'Морковь'], ['cabbage', 'rabbit', 'Кролик', 'Капуста'], ['mushroom', 'mole', 'Крот', 'Гриб'], ['wheat', 'hedgehog', 'Ёжик', 'Пшеница']];
const ZOO2 = [];
function scene(k = 1) { const g = G.guests; return `<div class="scene ${G.place}" style="zoom:${k}">${arch}${kingImg()}<div class="pair">${scare(340)}${clara(235)}</div>${G.cake ? cakeArt(G.cake) : ''}<div class="gl">${g.slice(0, 4).map(guestImg).join('')}</div><div class="gr">${g.slice(4).map(guestImg).join('')}</div><div class="zz">${ZOO.filter(z => petsAll()[z[0]]).map(z => `<img src="img/${z[1]}.webp" alt="">`).join('')}</div></div>`; }
async function wedding() {
  show('intro', `<div class="paper"><small>Все аренды заплачены</small><h2>Завтра свадьба</h2><p>Последний шанс переодеться, позвать гостей и выбрать торт.</p><div class="row"><button class="bk">Проверить наряды</button><button class="big next">Готовы</button></div></div>`);
  for (; ;) { const b = await click('.bk,.next'); if (b.matches('.next')) break; await book('wed'); return wedding(); }
  await cut('aisle'); await cut('altar');
  show('wed', scene() + `<p class="cap">${G.guests.length ? 'Пришли: ' + G.guests.map(k => VEG[k][0].toLowerCase()).join(', ') + '.' : 'Гостей не звали. Зато тихо.'} ${G.cake ? CAKES[G.cake][0] + ' торт.' : 'Торт забыли.'}</p><button class="big next">Дальше</button>`); confetti(); await click('.next');
  await cut('ring'); await cut('kiss'); await cut('chest', `В сундуке ${G.paid} монет. Вся аренда, с первого дня. На последней странице: «Кларе на свадьбу».`); await cut('night'); G.wed = 1; saveRun();
  show('wed post', `<div class="card0">${scene(.72)}<h2>Пугало и Клара</h2><p>Уровней: ${LV().length}. Проигрышей: ${G.fails}. ${G.guests.length ? 'Гостей: ' + G.guests.length + '.' : ''}</p></div><button class="big next">Сыграть ещё раз</button>`); await click('.next'); const f = fresh(); G = f; saveRun();
}
// Салют: один залп, и убираем, как только нажали дальше
function confetti() { $('.conf')?.remove(); stage.insertAdjacentHTML('beforeend', `<div class="conf">${[...Array(40)].map((_, i) => `<i style="left:${rnd(100)}%;animation-delay:${rnd(700)}ms;background:${pick(['#ff9fc0', '#ffd75e', '#fff', '#e2574c', '#8ed0ff'])};border-radius:${i % 3 ? '50% 10%' : '50%'}"></i>`).join('')}</div>`);const c = stage.lastElementChild; setTimeout(() => c.remove(), 3600); }

// ---------- запуск
let keep = null;
function fit() { const b = $('#play'), w = b.clientWidth, h = b.clientHeight, up = h > w * 1.1; $('#wide').style.setProperty('--fit', `translate(-50%,-50%) rotate(${up ? 90 : 0}deg) scale(${up ? Math.min(h / 1280, w / 720) : Math.min(w / 1280, h / 720)})`); stage.style.setProperty('--w', Math.round(Math.max(1280, Math.min(1640, 720 * (up ? h / w : w / h)))) + 'px'); stage.style.transform = `translate(-50%,-50%) rotate(${up ? 90 : 0}deg) scale(${up ? Math.min(h / 1280, w / 720) : Math.min(w / 1280, h / 720)})`; }
addEventListener('resize', fit);
function openPlay() { token++; document.body.classList.add('playing'); fit(); return token; }
async function playAll(reset) { single = false; if (reset) G = fresh(); else G = load(); G.done = G.done.filter(i => i < LV().length); if (G.done.some(i => !G.farms[LV()[i].ranch])) G = fresh(); saveRun(); const t = openPlay(); await title(); if (t === token) run(t); }
const autoTake = (L, i) => { if (L.reward) { const o = trio(L, G.own, LV(), progress(i)); if (o.length) gain(pick(o)); } };
async function playOne(i) {
  const t = openPlay(); single = true; keep = G; G = { ...fresh(), tix: 3 };
  for (let j = 0; j < i; j++) { autoTake(LV()[j], j); G.paid += sumOf(LV()[j]); const g = LV()[j].guest; if (g) G.hearts[g] = 1; } G.done = seq().slice(0, numOf(i) - 1); for (const r of usedR()) { const f = r === LV()[i].ranch ? farmAt(LV(), i, r) : planted(r) ? farmAt(LV(), LV().length, r) : null; if (f) { G.farms[r] = f; G.starts[r] = []; } if (planted(r)) { G.sets.push(r); G.own.push(...RANCH[r].set); } }
  // после уровня попадаем во двор и можно идти дальше, как в полной игре
await level(LV()[i], i); if (t !== token) return; G.done.push(i); await unlocked(i); if (t !== token) return; await tour(t);
  if (t !== token) return; await wedding(); if (t === token) closePlay();
}
async function playWed() { const t = openPlay(); single = true; G = { ...fresh(), tix: 3, done: LV().map((_, i) => i), sets: usedR(), guests: GUESTS.slice(), cake: 'honey', paid: LV().reduce((a, l) => a + sumOf(l), 0) }; LV().forEach(autoTake); await wedding(); if (t === token) closePlay(); }
function closePlay() { token++; document.body.classList.remove('playing'); stage.innerHTML = ''; iris.drop(); music.stop(); if (single) { single = false; G = load(); } drawEditor(); }
stage.addEventListener('click', e => { if (e.target.closest('[data-a=exit]')) { e.stopPropagation(); music.fade(); iris.close().then(closePlay); } });

var WIDE = new Set(['bg_forest', 'bg_forest_n', 'bg_green', 'bg_green_n', 'bg_water', 'bg_water_n', 'c_aisle', 'c_altar', 'c_book', 'c_chest', 'c_kiss', 'c_meet', 'c_night', 'c_proposal', 'c_ring', 'c_yard', 'farm_bg', 'farm_bg_n', 'vil0']);
// Засаженное ранчо светлеет до самого края экрана, а не до края картинки
{ const base = wide; wide = u => { base(u); const w = $('#wide'); w.innerHTML = stage.matches('.vil') ? $$('img.lt[src*=vil_area_]', stage).map(e => { const n = e.getAttribute('src').match(/area_(\w+)/)[1]; return `<img class="sd ${/green|home/.test(n) ? 'l' : 'r'} ${e.matches('.rev') ? 'rev' : ''}" src="img/vil_side_${n}.webp" alt="">`; }).join('') : ''; }; }

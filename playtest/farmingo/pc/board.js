// Забег дня и таблица: у всех в этот день одно ранчо, одни товары и одни гости. Считаются монеты за 10 дней
const DAYS10 = 10, dayKey = (n = 0) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10), seedOf = k => +k.replace(/-/g, '');
const dayRanch = k => Object.keys(RANCH)[Math.floor(Date.parse(k) / 864e5) % 2], dayName = k => new Date(k + 'T12:00:00Z').toLocaleDateString(LANG, { day: 'numeric', month: 'long', timeZone: 'UTC' });
function dayLevel(k) { const r = dayRanch(k); return { daily: 1, seed: seedOf(k), shopDay: 5, days: DAYS10, rent: 0, ranch: r, twist: 'none', size: 25, start: [...RANCH[r].first, RANCH[r].pool[0]], offer: poolAt(r, 2), fresh: '', guest: '', must: false }; }
// Для сравнения: сколько собирает бот-новичок (середина из 15 забегов)
const botMemo = {};
function botScore(k) {
  if (botMemo[k]) return botMemo[k]; const L = dayLevel(k), a = [];
  for (let q = 0; q < 15; q++) { FARM.RENT.length = 0; FARM.RENT.push(0); const S = farmNew(); FARM.level(S, L, 0, true); S.tix = 4; for (let d = 1; d <= DAYS10; d++) { FARM.RENT[0] = 0; botDays(S, L, d, d); if (d === L.shopDay - 1) { S.shop = FARM.shopItems(S); botShop(S); } } a.push(S.total); }
  return botMemo[k] = a.sort((x, y) => x - y)[7];
}
// Общая таблица, если страница умеет хранить данные; иначе только свои результаты и вызовы друзей
const mine = () => store.get('board', null) || { name: '', best: {}, tries: {}, pals: [] }, keepMine = m => store.set('board', m);
let shared = null, players = [], redraw = null;
(async () => {
  try {
    const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]); const id = user && await user.id(); if (!db || !id) return;
    shared = { db, id }; db.collection('players').onSnapshot(s => { players = s.docs.map(d => ({ id: d.id, ...d.data() })); redraw?.(); }, () => { shared = null; redraw?.(); });
  } catch { shared = null; }
})();
let sending = Promise.resolve();
function send() {
  if (!shared) return sending; const m = mine(), best = {}; Object.keys(m.best).sort().slice(-14).forEach(k => best[k] = { v: m.best[k], n: m.tries[k] || 1 }); const s = shared;
  return sending = sending.then(() => s.db.doc('players/' + s.id).set({ name: m.name, best })).catch(() => { if (shared) { shared.ro = true; redraw?.(); } });
}
const num = v => Number.isFinite(+v) ? Math.max(0, Math.min(99999, Math.round(+v))) : 0;
function rows(tab) {
  const m = mine(), days = tab === 'day' ? [dayKey()] : [...Array(7).keys()].map(n => dayKey(n)), sum = f => days.reduce((a, k) => a + num(f(k)), 0);
  const out = [{ me: 1, name: m.name || 'Ты', v: sum(k => m.best[k]), n: m.tries[dayKey()] }];
  players.forEach(p => { if (p.id !== shared?.id) out.push({ name: String(p.name || 'Без имени').slice(0, 16), v: sum(k => p.best?.[k]?.v), n: num(p.best?.[dayKey()]?.n) }); });
  Object.entries(Object.groupBy ? Object.groupBy(m.pals, p => p.name) : m.pals.reduce((o, p) => ((o[p.name] ||= []).push(p), o), {})).forEach(([name, a]) => out.push({ name, v: sum(k => Math.max(0, ...a.filter(p => p.k === k).map(p => p.v))), pal: 1 }));
  out.push({ name: 'Бот-новичок', v: tab === 'day' ? botScore(dayKey()) : 0, bot: 1 });
  return out.filter(x => x.v > 0).sort((a, b) => b.v - a.v);
}
const CODE = /Farmingo\s+(\d{4}-\d{2}-\d{2})\s+(.{1,16}?):\s*(\d{1,5})/i;
async function copyText(t) { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } }
function board(last) {
  return new Promise(done => {
    const t = token, k = dayKey(), R = RANCH[dayRanch(k)]; let tab = 'day', note = last ? (last.record ? 'Новый личный рекорд!' : '') : '';
    const text = () => { const m = mine(); return LANG === 'en' ? `Farmingo ${k} ${m.name || 'Friend'}: ${m.best[k] || 0} coins. Can you beat it?` : `Farmingo ${k} ${m.name || 'Друг'}: ${m.best[k] || 0} монет. Обгонишь?`; };
    const draw = () => {
      if (t !== token) return; const m = mine(), list = rows(tab), typed = $('#bn')?.value, paste = $('#bp')?.value, foc = document.activeElement?.id;
      show('board', `<div class="paper bl"><h2>Забег дня</h2><div class="pic" style="background-image:url(img/${R.img}.webp)"><b>${dayName(k)}: ${R.n}</b></div><p>${DAYS10} дней, кто больше соберёт монет. У всех одинаковые жители, гости и лавка. Завтра будет другое ранчо.</p>${last ? `<p class="res">Ты собрал <b>${last.v}${coinI}</b>${note ? '<br>' + note : ''}</p>` : ''}
        <label>Имя в таблице<input id="bn" maxlength="16" autocomplete="off" placeholder="Как тебя назвать"></label><button class="big play1">${m.tries[k] ? 'Ещё попытка' : 'Начать забег'}</button></div>
        <div class="paper br"><div class="tabs"><button data-t="day" class="${tab === 'day' ? 'on' : ''}">Сегодня</button><button data-t="week" class="${tab === 'week' ? 'on' : ''}">За 7 дней</button></div>
        <ol>${list.map((x, i) => `<li class="${x.me ? 'me' : x.bot ? 'bot' : ''}"><i>${i + 1}</i><span>${esc(x.name)}${x.me && m.name ? ' (ты)' : ''}${tab === 'day' && x.n > 1 ? `<small>попыток: ${x.n}</small>` : ''}${x.pal ? '<small>вызов друга</small>' : ''}</span><b>${x.v}${coinI}</b></li>`).join('') || '<li class="none">Пока никого. Будь первым.</li>'}</ol>
        <p class="how">${shared && !shared.ro ? 'Таблица общая: имя и счёт видят все, у кого открыта эта страница.' : 'Общая таблица тут недоступна. Обменяйтесь вызовами: скопируй свой и вставь вызов друга.'}</p>
        <div class="row"><button class="cp" ${m.best[k] ? '' : 'disabled'}>Скопировать вызов</button><input id="bp" placeholder="Вставь вызов друга" autocomplete="off" aria-label="Вызов друга"><button class="add1">Добавить</button></div></div><button class="back">Назад</button>`);
      $('#bn').value = typed ?? m.name; $('#bp').value = paste || ''; if (foc === 'bn' || foc === 'bp') $('#' + foc).focus();
      $('#bn').onchange = e => { const m = mine(), v = e.target.value.trim().slice(0, 16); if (v === m.name) return; m.name = v; keepMine(m); if (Object.keys(m.best).length) send(); };
    };
    const end = v => { redraw = null; stage.removeEventListener('click', h); done(v); };
    const h = async e => {
      if (t !== token) return end(); const b = e.target.closest('button'); if (!b || b.disabled || b.dataset.a) return; $('#bn')?.onchange({ target: $('#bn') });
      if (b.dataset.t) { tab = b.dataset.t; return draw(); }
      if (b.matches('.back')) return end();
      if (b.matches('.cp')) { const ok = await copyText(text()); if (!ok) $('#bp').value = text(); say(T(ok ? 'Скопировано, отправь другу' : 'Скопируй текст из поля')); return; }
      if (b.matches('.add1')) { const q = $('#bp').value.match(CODE); if (!q) return say(T('Это не похоже на вызов Farmingo')); const m = mine(), p = { k: q[1], name: q[2].trim(), v: num(q[3]) }; m.pals = [...m.pals.filter(x => !(x.k === p.k && x.name === p.name)), p].slice(-60); keepMine(m); $('#bp').value = ''; say(LANG === 'en' ? (p.k === k ? `${p.name} is in the table` : `This is the run of ${dayName(p.k)}, it counts for the week`) : p.k === k ? `${p.name} в таблице` : `Это забег за ${dayName(p.k)}, он пойдёт в счёт недели`); return draw(); }
      if (b.matches('.play1')) {
        redraw = null; stage.removeEventListener('click', h); const v = await dailyRun(k); if (t !== token) return done();
        const m = mine(), was = m.best[k] || 0; if (v) { m.tries[k] = (m.tries[k] || 0) + 1; m.best[k] = Math.max(was, v.v); keepMine(m); send(); }
        await board(v && { v: v.v, record: v.v > was }); done();
      }
    };
    redraw = draw; draw(); stage.addEventListener('click', h);
  });
}
// Пройденный уровень без конца: новая ферма, аренда каждые 4 дня всё выше. Считается, сколько аренд заплачено
const canEnd = () => !window.NOEND;
function endLevel(i) { const L = LV()[i]; return { end: 1, days: 4, rent: 0, name: L.name, ranch: L.ranch, twist: 'none', size: 25, start: [...new Set([...RANCH[L.ranch].first, ...L.start, L.fresh].filter(k => VEG[k]))].slice(0, 6), offer: L.offer, fresh: '', guest: '', must: false }; }
function endless(i) {
  return new Promise(ok => {
    const t = token, L = endLevel(i), was = G.ends?.[i] || 0; let paid = 0; show('farm', '<iframe title="Без конца"></iframe>'); const f = $('iframe'), look = scareLayers(G.wear), post = m => f.contentWindow?.postMessage(m, '*');
    $('#dev').insertAdjacentHTML('afterbegin', T('<button class="quit">Закончить</button>')); const leave = () => { removeEventListener('message', on); music.fade(); iris.close().then(ok); };
    const over = async m => { if ($('.over.rent')) return; const rec = paid > was;
      stage.insertAdjacentHTML('beforeend', `<div class="over rent"><img src="img/king1.webp" alt="Король Ворон"><div class="paper"><h2>Заплачено аренд: ${paid}</h2><p>${m ? m.why.replace(/<i class="coin"><\/i>/g, coinI) + '<br>' : ''}${rec ? '<b>Новый рекорд!</b>' : was ? `Твой рекорд: ${was}` : 'Попробуй ещё раз.'}</p><div class="row"><button class="bk">В деревню</button><button class="big next">Ещё раз</button></div></div></div>`); if (rec) confetti();
      const b = await click('.over .bk,.over .next'), again = b.matches('.next'); if (t !== token) return; removeEventListener('message', on); music.fade(); await iris.close(); if (t !== token) return; if (again) await endless(i); ok(); };
    const on = async e => { if (t !== token) return removeEventListener('message', on); const m = e.data; if (e.source !== f.contentWindow || !m) return;
      if (m.farm === 'ready') { iris.ready(); post({ farm: 'start', lang: LANG, s: null, tix: 4, share: perksAll(), L: { ...L, name: T(L.name) }, i: 1, j: 0, k: 1, rn: T(RANCH[L.ranch].n), wed: isWed(), zoo: G.zoo, known: [...seenAll()], first: true, sound: music.on, total: 1, look, clara: clara(170), mode: '' }); }
      if (m.farm === 'seen') meet(m.v);
      if (m.farm === 'rent') { paid = m.stage; if (paid > (G.ends?.[i] || 0)) { (G.ends ||= {})[i] = paid; saveRun(); }
        stage.insertAdjacentHTML('beforeend', `<div class="over rent"><img src="img/king2.webp" alt="Король Ворон"><div class="paper"><h2>Аренда ${paid}: ${m.need}${coinI}</h2><p>У тебя ${m.have}${coinI}. ${m.have > m.need ? `Останется ${m.have - m.need}${coinI}.` : 'Ровно хватает.'}</p><ul><li>Следующая аренда <b>${FARM.endRent(L.ranch, paid)}${coinI}</b></li><li>Билеты для барсука <b>+3${tixI}</b></li><li>Рекорд <b>${G.ends[i]}</b></li></ul><button class="big next">Заплатить</button></div></div>`);
        await click('.over .next'); if (t !== token) return; $('.over.rent')?.remove(); post({ farm: 'pay' }); }
      if (m.farm === 'late') over(m); };
    $('.quit').onclick = () => paid ? over() : leave(); addEventListener('message', on); f.srcdoc = FARM_HTML;
  });
}
function dailyRun(k) {
  return new Promise(ok => {
    const t = token, L = dayLevel(k); show('farm', '<iframe title="Забег дня"></iframe>'); const f = $('iframe'), look = scareLayers(G.wear);
    $('#dev').insertAdjacentHTML('afterbegin', T('<button class="quit">Сдаться</button>')); const end = v => { removeEventListener('message', on); music.fade(); iris.close().then(() => ok(v)); };
    const on = e => { if (t !== token) return removeEventListener('message', on); if (e.source !== f.contentWindow || !e.data) return; if (e.data.farm === 'ready') iris.ready(); if (e.data.farm === 'ready') f.contentWindow.postMessage({ farm: 'start', lang: LANG, s: null, tix: 4, L: { ...L, goal: Math.max(mine().best[k] || 0, botScore(k)) }, i: 1, j: 0, k: 1, rn: T(RANCH[L.ranch].n), first: true, sound: music.on, total: 1, look, clara: clara(170), mode: '' }, '*'); if (e.data.farm === 'score') end({ v: num(e.data.v) }); };
    $('.quit').onclick = () => end(null); addEventListener('message', on); f.srcdoc = FARM_HTML;
  });
}

window.NOEND = 1; // бесконечный режим только в полной игре
// Демо: пять уровней до предложения, потом благодарность
{ const last = () => LV().findIndex(l => l.cutOut === 'proposal'), over = () => isDone(last());
  const thanks = async () => {
    const en = LANG === 'en', t = token;
    show('title thx', `<div class="logo">Farmingo</div><div class="paper thp"><h2>${en ? 'Thank you for playing the demo!' : 'Спасибо, что поиграли в демо-версию!'}</h2><p>${en ? 'The forest, the pond and many new neighbours are waiting in the full game.' : 'Лес, пруд и ещё много новых соседей ждут в полной игре.'}</p><div class="row"><button class="big bk2">${en ? 'Back to the menu' : 'В меню'}</button></div></div><div class="tw1">${scare(340)}</div><div class="tw2">${clara(210)}</div>`);
    confetti(); await click('.bk2'); return t === token;
  };
  const lv1 = level; level = async (L, i) => { const t = token; const r = await lv1(L, i); if (t !== token) return r; if (i === last()) { if (!isDone(i)) G.done.push(i); saveRun(); if (await thanks()) playAll(false); } return r; };
  // Демо уже пройдено: «Продолжить» снова ведёт на благодарность
  const run0 = run; run = async t => { if (over()) { if (await thanks()) playAll(false); return; } return run0(t); }; }

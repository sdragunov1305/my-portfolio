// Счётчик: только какие уровни начали и прошли. Без имени и куки
{ const hit = n => { try { window.goatcounter?.count?.({ path: 'farm/' + (/\/phone\//.test(location.pathname) ? 'phone' : 'pc') + '/' + n, title: n, event: true }); } catch {} };
  const lv0 = level; level = async (L, i) => { const t = token; hit('start-' + numOf(i)); const r = await lv0(L, i); if (t === token) hit('done-' + numOf(i)); return r; };
  const wd0 = wedding; wedding = async () => { hit('wedding'); return wd0(); }; const dr0 = dailyRun; dailyRun = async k => { hit('daily-start'); const v = await dr0(k); if (v) hit('daily-done'); return v; }; }

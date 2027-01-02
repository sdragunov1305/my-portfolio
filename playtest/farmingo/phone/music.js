// Музыка: деревня и день на грядках. Ночью дневной трек не меняется, а слышится как издалека:
// глуше, чуть медленнее, с эхом и сверчками. Утром всё плавно возвращается
// Записи CC0: StarvingPony «Banjo Improv», SwimmingRock «Krasnodar Fury theme»
const music = (() => {
  const LEN = { village: 63.6, run: 38.3964 }, VOL = { village: .28, run: .28 }, OUT = .8, IN = 1.1, SLOW = .88, T = {};
  let ac, fx, on = store.get('sound', true), cur = '', want = '', known = 0, dark = false, quiet = 0; // quiet: когда прежний трек совсем стихнет
  // Эхо и сверчки считаются на месте, отдельных файлов нет
  function room(c) { const n = c.sampleRate * 2.6 | 0, b = c.createBuffer(2, n, c.sampleRate); for (let q = 0; q < 2; q++) { const d = b.getChannelData(q); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2.8; } return b; }
  function bugs(c) {
    const s = c.sampleRate, n = s * 6, b = c.createBuffer(2, n, s);
    for (const [at, f, pan] of [[.3, 4150, .25], [1.15, 4150, .25], [2.05, 4620, .8], [2.9, 4150, .25], [3.35, 4620, .8], [4.4, 4150, .25], [5.05, 4620, .8]]) for (let p = 0; p < 4; p++) { const st = (at + p * .062) * s | 0, L = .042 * s | 0; for (let i = 0; i < L; i++) { const v = Math.sin(2 * Math.PI * f * i / s) * Math.sin(Math.PI * i / L) ** 2 * (.6 + p * .13); b.getChannelData(0)[st + i] += v * (1 - pan); b.getChannelData(1)[st + i] += v * pan; } }
    return b;
  }
  function chain(c) {
    const low = c.createBiquadFilter(), dry = c.createGain(), wet = c.createGain(), rev = c.createConvolver(), cr = c.createBufferSource(), cg = c.createGain();
    low.type = 'lowpass'; low.frequency.value = 20000; low.Q.value = .4; wet.gain.value = 0; cg.gain.value = 0; rev.buffer = room(c); cr.buffer = bugs(c); cr.loop = true; cr.start();
    low.connect(dry).connect(c.destination); low.connect(rev).connect(wet).connect(c.destination); cr.connect(cg).connect(c.destination);
    return { in: low, set(v, src, t, k = .45) { low.frequency.setTargetAtTime(v ? 340 : 20000, t, v ? k : k * 1.6); dry.gain.setTargetAtTime(v ? .8 : 1, t, k); wet.gain.setTargetAtTime(v ? 1.1 : 0, t, k); cg.gain.setTargetAtTime(v ? .032 : 0, t, k * 1.5); src?.playbackRate.setTargetAtTime(v ? SLOW : 1, t, k); } };
  }
  const load = n => T[n] ||= { at: 0, buf: fetch(`snd/${n}.mp3`).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).catch(() => { delete T[n]; return null; }) };
  const mark = t => { const x = ac.currentTime; t.at = (t.at + (x - t.t0) * t.rate) % LEN[cur]; t.t0 = x; };
  function halt(n, sec) { const t = T[n]; if (!t?.src) return; mark(t); const { src, g } = t; t.src = null; const x = ac.currentTime, v = g.gain.value; g.gain.cancelScheduledValues(x); g.gain.setValueAtTime(v, x); g.gain.linearRampToValueAtTime(0, x + sec); src.stop(x + sec + .05); quiet = x + sec; }
  function dusk() { if (!ac || !fx) return; const v = dark && cur === 'run', t = T[cur]; if (t?.src) { mark(t); t.rate = v ? SLOW : 1; } fx.set(v, cur === 'run' ? t?.src : null, ac.currentTime); }
  async function go() {
    if (!ac || ac.state !== 'running') return; const n = on && !document.hidden ? want : ''; if (n === cur) return; const id = ++known; if (cur) halt(cur, OUT); cur = n; if (!n) { dusk(); return; }
    const t = load(n), buf = await t.buf; if (!buf || id !== known) { if (id === known) cur = ''; return; }
    fx ||= chain(ac); const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = buf; src.loop = true; src.loopStart = .1; src.loopEnd = .1 + LEN[n]; const x = Math.max(ac.currentTime, quiet); g.gain.setValueAtTime(0, ac.currentTime); g.gain.setValueAtTime(0, x); g.gain.linearRampToValueAtTime(VOL[n], x + IN); src.connect(g).connect(n === 'run' ? fx.in : ac.destination); src.start(0, .1 + t.at); Object.assign(t, { src, g, t0: ac.currentTime, rate: 1 }); dusk();
  }
  // Звук в браузере включается только после первого касания
  const wake = () => { try { ac ??= new AudioContext(); if (ac.state !== 'running') ac.resume().then(go); else go(); } catch {} };
  for (const e of ['pointerup', 'keydown', 'click']) addEventListener(e, wake, true);
  document.addEventListener('visibilitychange', () => { if (!ac) return; document.hidden ? (halt(cur, .1), cur = '', ac.suspend()) : ac.resume().then(go); });
  addEventListener('message', e => { const m = e.data; if (m?.farm === 'tap') wake(); if (m?.farm === 'night') { dark = !!m.v; dusk(); } if (m?.farm === 'sound') set(m.v); });
  const set = v => { on = !!v; store.set('sound', on); go(); };
  const scene = cls => { const n = cls.startsWith('farm') ? 'run' : /^(yard|title|book|board|wed)/.test(cls) || !want ? 'village' : want; if (dark) { dark = false; dusk(); } if (n !== want) { want = n; go(); } };
  // Уходим с фермы: музыка стихает вместе с закрывающейся морковкой
  const fade = () => { want = ''; go(); };
  return { scene, set, chain, fade, stop() { want = ''; go(); }, get on() { return on; }, get now() { return { cur, want, dark, rate: T.run?.src?.playbackRate.value, state: ac?.state }; } };
})();

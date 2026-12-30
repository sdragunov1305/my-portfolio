// Переход между сценами, как в старых мультиках: чёрное поле с дыркой в форме морковки.
// Дырка сжимается, замирает на миг и захлопывается; новая сцена открывается так же
const iris = (() => {
  const body = new Path2D('M-31 -12C-36 -31 -14 -37 0 -30C14 -37 36 -31 31 -12C28 22 13 72 0 98C-13 72 -28 22 -31 -12Z');
  const leaf = new Path2D('M0 -24C-19 -42 -17 -74 0 -92C17 -74 19 -42 0 -24Z'), still = matchMedia('(prefers-reduced-motion: reduce)');
  let cv, c, big = 40, now = 0, run = 0, scene = '', ghost = null, shut = true, wait = false, late, at = [.5, .5];
  addEventListener('pointerdown', e => at = [e.clientX / innerWidth, e.clientY / innerHeight], true);
  const box = () => document.getElementById('play');
  const canvas = () => { if (!cv) { cv = document.createElement('canvas'); cv.id = 'iris'; box().append(cv); c = cv.getContext('2d'); } return cv; };
  function draw(k, [px, py]) {
    now = k; const b = box(), w = b.clientWidth, h = b.clientHeight, q = Math.min(devicePixelRatio || 1, 1.5); canvas(); cv.hidden = false;
    if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); }
    c.setTransform(q, 0, 0, q, 0, 0); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#0d0605'; c.clearRect(0, 0, w, h); c.fillRect(0, 0, w, h); if (k <= 0) return;
    c.globalCompositeOperation = 'destination-out'; c.translate(w * px, h * py); if (h > w * 1.1) c.rotate(Math.PI / 2); c.scale(k, k); c.rotate(.14); c.fill(body);
    for (const a of [-.62, 0, .62]) { c.save(); c.translate(0, -24); c.rotate(a); c.translate(0, 24); c.fill(leaf); c.restore(); }
  }
  // Насколько большой должна быть морковка, чтобы её тело накрыло весь экран
  const full = p => { const b = box(), w = b.clientWidth, h = b.clientHeight; return Math.hypot(Math.max(p[0], 1 - p[0]) * w, Math.max(p[1], 1 - p[1]) * h) / 21; };
  const small = () => Math.min(box().clientWidth, box().clientHeight) / 440;
  const move = (a, b, ms, p, id) => new Promise(ok => { const t0 = performance.now(), f = t => { if (id !== run) return ok(false); const x = Math.min(1, Math.max(0, (t - t0) / ms)), e = x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2; draw(b > 0 && a > 0 ? Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * e) : a + (b - a) * x, p); x < 1 ? requestAnimationFrame(f) : ok(true); }; requestAnimationFrame(f); });
  const nap = ms => new Promise(r => setTimeout(r, ms));
  const keep = p => [Math.min(.85, Math.max(.15, p[0])), Math.min(.8, Math.max(.2, p[1]))];
  async function close() {
    if (shut || still.matches || !box().clientWidth) return; const id = ++run; clearTimeout(late); late = setTimeout(() => { if (shut && id === run) open(); }, 6000);
    const p = keep(at); shut = true;
    const a = now > .01 && now < full(p) ? now : full(p); if (!await move(a, small(), 380, p, id)) return; await nap(170); if (id !== run) return; await move(small(), 0, 110, p, id);
  }
  async function open() {
    if (still.matches) { if (cv) cv.hidden = true; shut = false; return; }
    clearTimeout(late); wait = false; const id = ++run, p = [.5, .46]; shut = false; document.getElementById('stage').classList.remove('hold'); draw(0, p); await nap(70); if (id !== run) return;
    if (!await move(0, small(), 120, p, id)) return; await nap(60); if (!await move(small(), full(p), 430, p, id)) return; cv.hidden = true;
  }
  const group = (cls, html) => cls.startsWith('yard') || /^(book|board)/.test(cls) ? 'yard' : /^(intro|prize)/.test(cls) ? 'card' : cls.startsWith('cut') ? 'cut ' + (html.match(/src="([^"]+)/) || [])[1] : cls.split(' ')[0];
  // Зовётся из show() до смены экрана: старый экран остаётся картинкой поверх нового, пока дырка закрывается
  function leave(cls, html) {
    const g = group(cls, html), was = scene; scene = g; if (still.matches || g === was && !(shut && !ghost && !wait)) return; wait = g === 'farm'; leave.next = true;
    if (shut || !was) { shut = true; return; }
    ghost?.remove(); ghost = document.createElement('div'); ghost.className = 'ghostly'; for (const e of box().children) if (e !== cv && !e.classList.contains('ghostly')) ghost.append(e.cloneNode(true));
    ghost.querySelectorAll('iframe,.cloth,.burst,.conf,.opn,.cover.off').forEach(e => e.remove()); box().insertBefore(ghost, canvas());
  }
  async function enter() {
    if (!leave.next) return; leave.next = false; const st = document.getElementById('stage'); st.classList.add('hold'); canvas(); const g = ghost;
    if (g) { await close(); g.remove(); if (ghost === g) ghost = null; } else draw(0, [.5, .5]);
    if (wait) { clearTimeout(late); late = setTimeout(open, 3500); } else open();
  }
  // Ферма грузится в своём окне: открываемся, когда она готова
  const ready = () => { if (wait) { clearTimeout(late); late = setTimeout(open, 220); } };
  const drop = () => { run++; clearTimeout(late); ghost?.remove(); ghost = null; scene = ''; shut = true; if (cv) cv.hidden = true; };
  return { leave, enter, close, ready, drop };
})();

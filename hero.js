/* Pembuka: barang berceceran, satu klik, lalu semuanya menumpuk rapi dan masuk ke panel di samping.
   Tempat asli setiap barang adalah di dalam panel. Berantakannya hanya geseran dari tempat itu. */
(() => {
  const hero = document.querySelector('.hero'), desk = hero.querySelector('.desk'), bits = [...desk.querySelectorAll('.bit')], button = hero.querySelector('#tidy');
  /* x dan y dalam persen bidang pandang, lalu putaran dan ukurannya. */
  const WIDE = [[13, 27, -9, 1.45], [31, 19, 7, 1.4], [52, 16, -5, 1.35], [72, 23, 9, 1.55], [15, 57, 11, 1.2], [84, 60, -7, 1.15], [29, 82, -10, 1.2], [89, 36, -11, 1.5], [12, 83, 8, 1.45], [52, 86, 5, 1.4], [73, 83, -13, 1.5]];
  const TALL = [[24, 17, -9, .95], [74, 15, 7, .95], [22, 33, 8, .9], [79, 31, -8, 1], [34, 68, 9, .85], [68, 74, -7, .85], [30, 81, -6, .8], [80, 60, 11, .9], [17, 58, -10, .85], [22, 92, 6, .95], [74, 90, -9, .95]];
  let state = 'mess';
  const wide = () => innerWidth >= 860;
  const T = (x, y, a, b, h, r, s) => `translate(${x}px, ${y}px) rotateX(${a}deg) rotateZ(${b}deg) translateZ(${h}px) rotate(${r}deg) scale(${s})`;

  /* Titik tengah asli, tanpa transform. */
  const home = el => { let x = el.offsetWidth / 2, y = el.offsetHeight / 2; for (let e = el; e && e !== hero; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return [x, y]; };
  function layout() {
    if (state !== 'mess') return;
    const W = hero.clientWidth, H = Math.min(hero.clientHeight, innerHeight - 20);
    bits.forEach((el, i) => {
      const [x, y, r, s] = (wide() ? WIDE : TALL)[i], [hx, hy] = home(el);
      el.from = [x / 100 * W - hx, y / 100 * H - hy, r, s];
      el.style.transform = T(el.from[0], el.from[1], 0, 0, 0, r, s);
    });
  }
  function frame() {
    const shape = desk.querySelector('.desk-shape'), w = desk.clientWidth, h = desk.clientHeight, k = w / (SHEET + DEPTH), H = h / k;
    const tabs = [...desk.querySelectorAll('.desk-tabs span')].map((el, i) => { const top = 30 + i * 62; el.style.top = (top + 11) * k + 'px'; el.style.height = 62 * k + 'px'; el.style.width = DEPTH * k + 'px'; return { top, bottom: top + 62 + OVER * 24, s: 24 }; });
    shape.setAttribute('viewBox', `0 0 ${SHEET + DEPTH} ${H}`);
    shape.innerHTML = tabs.slice(1).reverse().map(t => `<path class="off" d="${tabPath(t, 1)}"/>`).join('') + `<path d="${sheetPath(H, tabs[0], 1)}"/>`;
  }
  async function tidy(quick) {
    if (state !== 'mess') return;
    state = 'moving'; button.blur();
    if (quick || quiet.matches) { bits.forEach(el => { el.style.transform = ''; }); state = 'tidy'; hero.classList.add('go', 'tidy', 'quick'); return; }
    hero.classList.add('go');
    const W = hero.clientWidth, H = Math.min(hero.clientHeight, innerHeight), cx = W * .5, cy = H * .5, n = bits.length, gap = Math.min(40, H / 22);
    await Promise.all(bits.map((el, i) => {
      const [hx, hy] = home(el), [x, y, r, s] = el.from, k = Math.min(210, W * .42) / el.offsetWidth, level = n - 1 - i - (n - 1) / 2;
      const iso = (g, sc = k) => T(cx - hx, cy - hy, 58, -45, level * g, 0, sc);
      el.style.zIndex = n - i;
      const run = el.animate([
        { transform: T(x, y, 0, 0, 0, r, s), easing: 'cubic-bezier(.6,0,.1,1)' },
        { transform: iso(gap), offset: .36 },
        { transform: iso(gap), offset: .42, easing: 'cubic-bezier(.7,0,.2,1)' },
        { transform: iso(7), offset: .6 },
        { transform: iso(7), offset: .65 + i * .008, easing: 'cubic-bezier(.5,0,.1,1)' },
        { transform: T(0, 0, 0, 0, 0, 0, 1) }
      ], { duration: 2500, fill: 'both' });
      return run.finished.then(() => { el.style.transform = ''; el.style.zIndex = ''; run.cancel(); });
    }).concat(new Promise(r => setTimeout(() => { hero.classList.add('tidy'); r(); }, 1500))));
    state = 'tidy';
  }

  for (const el of desk.querySelectorAll('[data-icon]')) el.innerHTML = icon(el.dataset.icon);
  button.addEventListener('click', () => tidy());
  hero.querySelector('.hero-body').addEventListener('focusin', () => tidy(true));
  addEventListener('resize', () => { frame(); layout(); });
  /* Yang langsung menggulir juga langsung rapi. */
  addEventListener('scroll', () => {
    if (scrollY > 60) tidy(scrollY > innerHeight * .6);
    if (wide()) desk.style.setProperty('--gone', Math.max(0, Math.min(1, scrollY / innerHeight * 1.5 - .15)));
    document.body.classList.toggle('past', scrollY > innerHeight * .55);
  }, { passive: true });
  hero.addEventListener('pointermove', e => {
    if (state !== 'mess' || e.pointerType !== 'mouse' || quiet.matches) return;
    desk.style.setProperty('--mx', (e.clientX / innerWidth - .5).toFixed(3)); desk.style.setProperty('--my', (e.clientY / innerHeight - .5).toFixed(3));
  });
  frame(); layout(); hero.classList.add('ready');
  if (scrollY > 60 || location.hash) tidy(true);
  document.fonts?.ready.then(() => { frame(); layout(); });
  window.sideproHero = { tidy, state: () => state };
})();

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* Bingkai berlekuk seperti map: garis atas turun di tempat navigasi. */
for (const svg of $$('.frame')) {
  const host = svg.parentElement, path = $('path', svg);
  const draw = () => {
    const w = host.clientWidth, h = host.clientHeight, r = 14, nav = $('.nav', host), drop = 40;
    const x = nav ? nav.offsetLeft - 26 : w * .46, a = x - 34;
    path.setAttribute('d', `M${r} .5H${a - 8}q8 0 12 7L${x - 5} ${drop - 7}q4 7 12 7H${w - r}q${r} 0 ${r} ${r}V${h - r}q0 ${r} ${-r} ${r}H${r}q${-r} 0 ${-r} ${-r}V${r}Q0 .5 ${r} .5Z`);
  };
  new ResizeObserver(draw).observe(host);
  document.fonts?.ready.then(draw);
  draw();
}

/* Panel samping di tepi halaman ini */
const side = $('#side'), handle = $('#handle');
let opener = null, hoverTimer;
const drawer = new Panel($('.drawer-panel'), {
  onTimer(on, f) { handle.classList.toggle('running', on); handle.style.setProperty('--left', on ? Math.max(f, .03) : .34); },
  onClose: () => closeSide(),
  onFinish: () => openSide('focus')
});
drawer.host.inert = true;
const fitDrawer = () => { const w = innerWidth, k = Math.min(1, w / 432); side.style.transform = k < 1 ? `scale(${k})` : ''; drawer.layout(innerHeight / k - 16); };
addEventListener('resize', fitDrawer); fitDrawer();
function openSide(id, from) {
  opener = from || null; side.inert = false; side.classList.add('open'); handle.setAttribute('aria-expanded', 'true');
  drawer.open(id || drawer.tab); if (id && drawer.tab !== id) drawer.select(id);
  if (from) drawer.$('[aria-selected=true]').focus({ preventScroll: true });
}
function closeSide() {
  if (!side.classList.contains('open')) return;
  const back = side.contains(document.activeElement) ? opener || handle : null;
  drawer.close(); side.classList.remove('open'); side.inert = true; handle.setAttribute('aria-expanded', 'false');
  back?.focus({ preventScroll: true });
}
side.inert = true;
handle.addEventListener('click', () => openSide(null, handle));
handle.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hoverTimer = setTimeout(openSide, 180); });
handle.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
for (const el of $$('[data-open]')) el.addEventListener('click', e => { e.preventDefault(); openSide(el.dataset.open, el); });
document.addEventListener('pointerdown', e => { if (!side.contains(e.target) && !handle.contains(e.target)) closeSide(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeSide();
  if (e.ctrlKey && e.altKey && e.code === 'KeyN') { e.preventDefault(); side.classList.contains('open') ? closeSide() : openSide(null, handle); }
});

/* Warna stabilo */
for (const i of $$('.pens input')) i.addEventListener('change', () => document.documentElement.style.setProperty('--hl', i.value));

/* Tip dan geser langkah */
{
  const tips = [
    'Prefer the keyboard? Press ⌃⌥N in any app to open the panel. You can change the shortcut.',
    'Need something you copied? Press ⌃⌥V, type a word from it, then press Return to copy it again.',
    'Press ⌘/ in the panel to see every shortcut. Click one to change it.',
    'Sudden idea? ⌃⌥M goes straight to a new note, ready to type.',
    'Drag text or a file onto the bar at the edge and let go. It becomes a note.',
    'Clicking a card in the clipboard copies it again. Then paste it with ⌘V.'
  ];
  let n = 0;
  $('#tip-next').addEventListener('click', () => { $('#tip-text').textContent = tips[n = (n + 1) % tips.length]; });
  $('#tip-close').addEventListener('click', () => { $('.tip').hidden = true; $('#next').focus({ preventScroll: true }); });
}

/* Cara pakai: gulir ke bawah menggeser langkahnya ke samping.
   Layar yang terlalu pendek dan gerak yang dikurangi memakai geseran biasa. */
{
  const sec = $('.steps'), view = $('.steps-view'), track = $('.track'), steps = $$('.step'), prev = $('#prev'), next = $('#next'), line = $('.steps-line i');
  const can = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 600px)');
  const HOLD = .07;
  let max = 0, room = 0, pinned = false;
  const x = () => pinned ? Math.max(0, Math.min(1, (progress() - HOLD) / (1 - 2 * HOLD))) * max : view.scrollLeft;
  const progress = () => room ? -sec.getBoundingClientRect().top / room : 0;
  function paint() {
    const at = x(), w = view.clientWidth;
    if (pinned) track.style.transform = `translate3d(${-at}px, 0, 0)`;
    line.style.transform = `scaleX(${max ? at / max : 1})`;
    const top = sec.getBoundingClientRect(), near = top.top < innerHeight * .55 && top.bottom > innerHeight * .4;
    for (const s of steps) { const mid = s.offsetLeft + s.offsetWidth * .5 - at; s.classList.toggle('on', near && mid > w * .06 && mid < w * .97); }
    prev.disabled = at < 4; next.disabled = at > max - 4;
  }
  function measure() {
    pinned = can.matches; sec.classList.toggle('pinned', pinned); track.style.transform = ''; if (pinned) view.scrollLeft = 0;
    max = Math.max(0, track.scrollWidth - view.clientWidth);
    const tall = $('.steps-pin').offsetHeight; /* 100svh: tidak berubah saat bilah alamat HP menyusut */
    room = pinned ? Math.max(max * 1.25, tall * .9) : 0;
    sec.style.height = pinned ? `${tall + room}px` : '';
    view.tabIndex = pinned ? -1 : 0; paint();
  }
  const go = d => {
    const step = steps[0].offsetWidth, to = Math.max(0, Math.min(max, (Math.round(x() / step) + d) * step)), behavior = calm.matches ? 'auto' : 'smooth';
    if (!pinned) return view.scrollTo({ left: to, behavior });
    scrollTo({ top: scrollY + sec.getBoundingClientRect().top + room * (HOLD + (to / max) * (1 - 2 * HOLD)), behavior });
  };
  prev.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
  addEventListener('scroll', paint, { passive: true }); view.addEventListener('scroll', paint, { passive: true });
  /* Fokus papan tik tidak boleh menggeser jendela langkah yang disematkan. */
  can.addEventListener('change', measure); addEventListener('resize', measure); document.fonts?.ready.then(measure); measure();
}

/* Alamat dengan #bagian: tinggi halaman baru pasti setelah semua skrip jalan, jadi lompatannya diulang tanpa geseran halus. */
addEventListener('load', () => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));

/* Tab di logo besar masuk dari samping begitu bagian unduh terlihat. */
const glass = $('.glass');
if (!calm.matches && glass.getBoundingClientRect().top > innerHeight) {
  glass.classList.add('wait');
  new IntersectionObserver((all, watch) => { if (all.at(-1).isIntersecting) { glass.classList.remove('wait'); watch.disconnect(); } }, { threshold: .6 }).observe(glass);
}

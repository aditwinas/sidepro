/* Laptop contoh: layar, panel, kursor, dan alat untuk memainkan adegan.
   Dipakai oleh tour.js. */
class Stop extends Error {}

const win = (cls, title, body) => `<div class="win ${cls}"><div class="win-t"><i></i><i></i><i></i><span>${title}</span></div><div class="win-b">${body}</div></div>`;
const TICKS = Array.from({ length: 59 }, (_, i) => `<i style="top:${(100 - (i + 1) / 60 * 100).toFixed(2)}%"${(i + 1) % 5 ? '' : ' class="long"'}></i>`).join('');

class Stage {
  constructor(root, { onTimer } = {}) {
    this.root = root; this.run = 0; this.seen = false;
    root.innerHTML = `<div class="lid"><div class="world">
        <div class="mb" aria-hidden="true"><span><b>Finder</b><span>File</span><span>Edit</span><span>View</span></span><svg class="mb-logo" viewBox="0 0 100 100"><rect class="tile" width="100" height="100" rx="23"/><path d="M86.754 2.171C86.145 2.507 85.52 2.845 84.88 3.186C74.08 9.014 64 13.471 64 26.5L64 39.5C64 52.529 74.08 56.986 84.88 62.814C93.377 67.346 99.307 71.267 99.943 78.615A23 23 0 0 0 100 77L100 23A23 23 0 0 0 86.754 2.171Z"/><path d="M13.246 97.829C13.855 97.493 14.48 97.155 15.12 96.814C25.92 90.986 36 86.529 36 73.5L36 60.5C36 47.471 25.92 43.014 15.12 37.186C6.623 32.654 0.693 28.733 0.057 21.385A23 23 0 0 0 0 23L0 77A23 23 0 0 0 13.246 97.829Z"/></svg><span class="mb-r"></span></div><span class="notch" aria-hidden="true"></span>
        <div class="wins" aria-hidden="true"></div><div class="ruler" aria-hidden="true">${TICKS}<div class="fill">${TICKS}</div></div>
        <button type="button" class="ebar" aria-label="Open or close the sample panel"></button><div class="stage-panel pnl"></div>
        <div class="marquee"></div><div class="flash"></div><div class="keys" aria-hidden="true"></div><div class="ghost" aria-hidden="true"><img src="gambar/chart.webp" alt="" width="480" height="300"></div>
        <div class="cur" aria-hidden="true"><svg viewBox="0 0 25 32"><path d="M4 2v22l5.5-5 3.8 8.5 4-1.8-3.8-8.3 7.500-.6z" fill="#000" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg></div>
      </div></div><div class="base" aria-hidden="true"></div>`;
    for (const k of ['world', 'wins', 'ruler', 'ebar', 'marquee', 'flash', 'keys', 'ghost', 'cur']) this[k] = this.$('.' + k);
    const clockEl = this.$('.mb-r'); let left = '';
    const show = () => { clockEl.textContent = [left, clock()].filter(Boolean).join('   '); };
    this.panel = new Panel(this.$('.stage-panel'), {
      onTimer: (on, f, text) => { this.ruler.classList.toggle('on', on); this.ruler.style.setProperty('--f', f); left = on ? text : ''; show(); onTimer?.(on, f); }
    });
    this.panel.host.inert = true;
    setInterval(show, 20000);
    new IntersectionObserver(all => { this.seen = all.at(-1).isIntersecting; }, { threshold: .3 }).observe(root.parentElement);
  }
  $(s) { return this.root.querySelector(s); }

  /* Ukuran logis. Di layar sempit hanya sisi kanan laptopnya yang terlihat. */
  size(narrow) {
    if (this.narrow === narrow) return;
    this.narrow = narrow;
    this.w = narrow ? 430 : 1240; this.h = narrow ? 700 : 802;
    this.ox = narrow ? 0 : 130; this.oy = 18;
    this.total = narrow ? [474, 796] : [1500, 912];
    this.root.classList.toggle('narrow', narrow);
    this.root.style.cssText += `;width:${this.total[0]}px;height:${this.total[1]}px`;
    this.world.style.width = this.w + 'px'; this.world.style.height = this.h + 'px';
    this.panel.layout(this.h - 28 - 16);
  }
  get scale() { return this.world.getBoundingClientRect().width / this.w || 1; }
  at(el, fx = .5, fy = .5) {
    const a = el.getBoundingClientRect(), b = this.world.getBoundingClientRect(), k = this.scale;
    return [(a.left - b.left + a.width * fx) / k, (a.top - b.top + a.height * fy) / k];
  }
  reveal(el) {
    const b = this.panel.$('.bd'), d = el.getBoundingClientRect().bottom - b.getBoundingClientRect().bottom;
    if (d > 0) b.scrollTop += d / this.scale + 20;
  }
  place(x, y) { this.cur.style.transitionDuration = '0ms'; this.cur.style.transform = `translate(${x}px, ${y}px)`; }
  settle() {
    this.ebar.classList.remove('hot'); this.cur.classList.remove('dn'); this.keys.classList.remove('on');
    this.marquee.style.opacity = this.ghost.style.opacity = 0;
  }

  /* Setiap adegan punya nomor. Begitu nomornya berganti, adegan lama berhenti sendiri. */
  async nap(ms, id) {
    let left = ms, last = performance.now();
    do {
      await new Promise(r => setTimeout(r, Math.min(left, 60)));
      if (id !== this.run) throw new Stop();
      const now = performance.now();
      if (this.seen && !document.hidden) left -= Math.min(now - last, 200);
      last = now;
    } while (left > 0);
  }
  async play(scene) {
    const id = ++this.run;
    try { await scene(this.hands(id)); return true; } catch (e) { if (!(e instanceof Stop)) throw e; return false; }
  }
  hands(id) {
    const { panel, cur, keys, ebar } = this, nap = ms => this.nap(ms, id);
    const T = {
      wait: nap,
      move: async (to, ms = 650, fx, fy) => {
        const [x, y] = Array.isArray(to) ? to : this.at(to, fx, fy);
        cur.style.transitionDuration = ms + 'ms'; cur.style.transform = `translate(${x}px, ${y}px)`; await nap(ms + 60);
      },
      click: async (el, ms, fx, fy) => {
        if (panel.$('.bd').contains(el)) this.reveal(el);
        await T.move(el, ms, fx, fy); cur.classList.add('dn'); await nap(110); cur.classList.remove('dn'); el.click(); await nap(180);
      },
      key: async t => { keys.textContent = t; keys.classList.add('on'); await nap(520); keys.classList.remove('on'); },
      type: async (el, text, ms = 38) => {
        for (const c of text) {
          if ('value' in el) { el.value += c; el.dispatchEvent(new Event('input')); }
          else { let n = el.lastChild; if (!n || n.nodeType !== 3) { n = document.createTextNode(''); el.append(n); } n.data += c; }
          await nap(ms + (c === ' ' ? 20 : 0));
        }
      },
      reach: async tab => { ebar.classList.add('hot'); await T.move([this.w - 3, 330], 750); await nap(200); panel.open(tab); await nap(950); },
      leave: async () => { panel.close(); ebar.classList.remove('hot'); await nap(420); },
      select: async (el, ms = 520) => { await T.move(el, 600, 0, .6); el.classList.add('sel'); await T.move(el, ms, 1, .6); }
    };
    return T;
  }
}

/* Potongan adegan yang dipakai bersama: menulis catatan rapat, menstabilo tenggatnya, lalu menambah centang. */
async function writeNote(stage, t, onMark) {
  const { panel } = stage, add = panel.$('[data-pane=general] .add');
  await t.click(add);
  const card = add.previousElementSibling, ed = card.querySelector('.ed'); stage.reveal(add);
  await t.type(ed, 'Vendor meeting', 45);
  const line = document.createElement('div'); ed.append(line); await t.type(line, 'New prices by ', 40);
  const due = document.createElement('span'); line.append(due); await t.type(due, 'Friday noon', 40);
  onMark?.(); await t.wait(300);
  await t.select(due, 420); getSelection().selectAllChildren(due); await t.click(card.querySelector('.pen'), 450); due.classList.remove('sel');
  const todo = document.createElement('div'); todo.className = 'ck';
  todo.innerHTML = '<input type="checkbox" contenteditable="false" aria-label="Ask for the shipping cost"><span></span>'; ed.append(todo); stage.reveal(add);
  await t.type(todo.lastChild, 'Ask for the shipping cost', 40);
}
async function writeEvent(stage, t, onRead) {
  const { panel } = stage;
  await t.click(panel.$('.new')); const input = panel.$('.ev-f input'); stage.reveal(panel.$('.ev-f'));
  await t.type(input, 'Vendor call Friday 15:00', 48); onRead?.(); await t.wait(900);
  await t.click(panel.$('.ev-f .hlb'));
}

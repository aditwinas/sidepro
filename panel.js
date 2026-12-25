/* Panel Sidepro versi web. Garis luar map, ukuran tab, dan warnanya memakai angka yang sama dengan aplikasinya. */
const SHEET = 372, DEPTH = 42, R = 26, OVER = .88;
const CURVE = [[0, 0], [0, .24], [.17, .36], [.42, .5], [.72, .67], [1, .8], [1, 1.18]];
const pt = (d, y, out) => `${(DEPTH - d * DEPTH * out).toFixed(1)} ${y.toFixed(1)}`;
const rise = (y, s, out) => { const c = CURVE.map(([d, k]) => pt(d, y - k * s, out)); return `C${c[1]} ${c[2]} ${c[3]}C${c[4]} ${c[5]} ${c[6]}`; };
const fall = (y, s, out) => { const c = CURVE.map(([d, k]) => pt(d, y + k * s, out)); return `C${c[5]} ${c[4]} ${c[3]}C${c[2]} ${c[1]} ${c[0]}`; };
const tabPath = (t, out) => `M${pt(0, t.bottom, out)}${rise(t.bottom, t.s, out)}L${pt(1, t.top + 1.18 * t.s, out)}${fall(t.top, t.s, out)}Z`;
function sheetPath(h, t, out) {
  const x0 = DEPTH, x1 = DEPTH + SHEET, k = R * .4477;
  return `M${x0 + R} 0H${x1 - R}C${x1 - k} 0 ${x1} ${k} ${x1} ${R}V${h - R}C${x1} ${h - k} ${x1 - k} ${h} ${x1 - R} ${h}H${x0 + R}C${x0 + k} ${h} ${x0} ${h - k} ${x0} ${h - R}`
    + (t ? `L${x0} ${t.bottom.toFixed(1)}${rise(t.bottom, t.s, out)}L${pt(1, t.top + 1.18 * t.s, out)}${fall(t.top, t.s, out)}` : '')
    + `V${R}C${x0} ${k} ${x0 + k} 0 ${x0 + R} 0Z`;
}

const ICON = {
  calendar: '<path d="M3.5 5h17v15h-17zM3.5 9.5h17"/><path d="M7 13h.01M12 13h.01M17 13h.01M7 16.5h.01M12 16.5h.01" stroke-width="2.2"/>',
  clipboard: '<path d="M5.5 5h13v16h-13zM9 3h6v4H9z"/>',
  screenshots: '<path d="M3.5 8V4.5H7M17 4.5h3.5V8M20.5 16v3.5H17M7 19.5H3.5V16"/><path d="M7 9h2.5l1-1.5h3l1 1.5H17v7H7z"/><circle cx="12" cy="12.3" r="1.7"/>',
  focus: '<path d="M12 4a8.5 8.5 0 1 1-6.5 3M12 4v3.5M12 12.5L8 8.5"/>',
  tambah: '<path d="M12 5v14M5 12h14"/>', salin: '<path d="M8.5 3.5h7l3.5 3.5v9.5H8.5zM15.5 7.5V20.5H5V7.5h3.5"/>', tautan: '<path d="M10 14l4-4M8.5 11.5L6 14a3 3 0 0 0 4.2 4.2l2.5-2.5M15.5 12.5L18 10a3 3 0 0 0-4.2-4.2l-2.5 2.5"/>',
  tutup: '<path d="M6 5l7 7-7 7M12 5l7 7-7 7"/>', sampah: '<path d="M5 7h14M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 10.5v6M14 10.5v6"/>', cari: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
  atur: '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h9M17 17h3"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="15" cy="17" r="2"/>', kunci: '<path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>'
};
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
const TOOLS = ['calendar', 'clipboard', 'screenshots', 'focus'], FOLDERS = [['general', 'General', '#21907f'], ['work', 'Work', '#3a7bcb']];
const TITLE = { calendar: 'Calendar', clipboard: 'Clipboard', screenshots: 'Screenshots', focus: 'Focus', general: 'General', work: 'Work' };
const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const pad = n => String(n).padStart(2, '0');
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clock = (d = new Date()) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const quiet = matchMedia('(prefers-reduced-motion: reduce)');
let serial = 0;

/* "Vendor call Friday 15:00" menjadi judul, tanggal, dan jam. */
function readEvent(text) {
  const now = new Date(); let rest = ` ${text} `, date = addDays(now, 0), min = null;
  rest = rest.replace(/\s(?:at\s)?(\d{1,2})(?:[.:](\d{2}))?\s?(am|pm)?\s/i, (m, h, n, half) => {
    if (n === undefined && !half) return m;
    h = +h % (half ? 12 : 24) + (/pm/i.test(half) ? 12 : 0); if (+(n || 0) > 59) return m;
    min = h * 60 + +(n || 0); return ' ';
  });
  rest = rest.replace(/\s(today|tomorrow)\s/i, (m, w) => { date = addDays(now, w.toLowerCase() === 'today' ? 0 : 1); return ' '; });
  rest = rest.replace(new RegExp(`\\s(?:on\\s)?(${DAYS.join('|')})\\s`, 'i'), (m, w) => { date = addDays(now, (DAYS.indexOf(w.toLowerCase()) - now.getDay() + 7) % 7 || 7); return ' '; });
  return { title: rest.trim().replace(/\s+/g, ' '), date, min };
}

class Panel {
  constructor(host, { onClose, onTimer, onCopy, onFinish } = {}) {
    Object.assign(this, { host, onClose, onTimer, onCopy, onFinish, id: 'n' + ++serial, tab: 'general', isOpen: false, kind: '', time: { total: 1500, left: 1500, end: 0, timer: 0, rest: false } });
    this.sample(); this.build();
  }
  sample() {
    const now = new Date();
    this.events = [[1, 600, 'Vendor meeting'], [1, 810, 'Send the report'], [5, 960, 'Check stock']].map(([d, min, title]) => ({ date: addDays(now, d), min, title }));
    this.clips = [
      { kind: 'Text', text: 'Thank you, your order has arrived safely.', app: 'Mail', at: '09:41' },
      { kind: 'Links', text: 'https://en.wikipedia.org/wiki/Highlighter', app: 'Safari', at: '09:12' },
      { kind: 'Images', img: 'map', text: 'Map of the venue', app: 'Safari', at: '08:50' },
      { kind: 'Text', text: '#3B6152', app: 'Figma', at: '08:32' }];
    this.shots = [['chart', '09:38'], ['invoice', '09:02'], ['map', 'Yesterday'], ['design', 'Yesterday']];
  }
  $(s) { return this.host.querySelector(s); }
  $$(s) { return [...this.host.querySelectorAll(s)]; }

  build() {
    const i = this.id, tabBtn = (k, inner) => `<button type="button" role="tab" id="${i}-t-${k}" data-tab="${k}" aria-controls="${i}-p-${k}" aria-label="${TITLE[k]}">${inner}</button>`;
    const pane = (k, body, extra = '') => `<section class="pn" role="tabpanel" id="${i}-p-${k}" data-pane="${k}" aria-labelledby="${i}-t-${k}" hidden><div class="pn-h"><h3>${TITLE[k]}</h3>${extra}</div>${body}</section>`;
    const note = html => `<div class="nt it"><div class="ed" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Note text" spellcheck="false">${html}</div><div class="nt-f"><span>${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${clock()}</span><button type="button" class="pen">Highlight</button></div></div>`;
    this.note = note;
    const box = (on, t) => `<div class="ck"><input type="checkbox" contenteditable="false" aria-label="${t}"${on ? ' checked' : ''}><span>${t}</span></div>`;
    const plus = '<button type="button" class="blk add it">' + icon('tambah') + 'New note</button>';
    this.host.classList.add('pnl');
    this.host.innerHTML = `<svg class="shade" aria-hidden="true"><defs><mask id="${i}-m"><rect x="-80" y="-80" width="640" height="2400" fill="#fff"/><path fill="#000"/></mask></defs><g mask="url(#${i}-m)"><path class="sh"/></g></svg>
      <div class="gl-w"><div class="gl gl-t"></div></div><div class="gl gl-s"></div>
      <div class="tb" role="tablist" aria-orientation="vertical" aria-label="Tools and folders">${TOOLS.map(k => tabBtn(k, icon(k) + '<i></i>')).join('')}${FOLDERS.map(([k, n, c]) => tabBtn(k, `<span><b style="background:${c}"></b>${n}</span>`)).join('')}</div>
      <div class="bd">${
        pane('general', note(`This week’s errands${box(true, 'Coffee beans')}${box(false, 'AA batteries')}${box(false, 'Printer paper')}`) + plus)
      }${pane('work', note('Send the report<div>Use the numbers from <mark>week four</mark>, not week five.</div>') + plus)
      }${pane('calendar', `<div class="sg it" role="group" aria-label="View"><button type="button" aria-pressed="true" data-mode="month">Month</button><button type="button" aria-pressed="false" data-mode="agenda">Agenda</button></div><div class="mo it"><p class="mo-t"></p><table><thead><tr>${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<th scope="col">${d}</th>`).join('')}</tr></thead><tbody></tbody></table></div>
        <div class="rw it"><strong>Coming up</strong><button type="button" class="blk sm new">+ Event</button></div>
        <form class="nt ev-f" hidden><input type="text" aria-label="New event" autocomplete="off" placeholder="Vendor call Friday 15:00"><div class="chips"></div><div class="two"><button class="hlb" type="submit">Save</button><button class="gry" type="button">Cancel</button></div></form><div class="evs"></div>`)
      }${pane('clipboard', `<label class="srch it">${icon('cari')}<input type="search" placeholder="Search clipboard" aria-label="Search clipboard"></label><div class="kinds it" role="group" aria-label="Kind">${['All', 'Text', 'Links', 'Images'].map((k, n) => `<button type="button" aria-pressed="${!n}" data-kind="${n ? k : ''}">${k}</button>`).join('')}</div><div class="cl"></div>`)
      }${pane('screenshots', '<p class="sub it">Latest from the Desktop</p><div class="gr"></div>')
      }${pane('focus', `<div class="dl it"><svg viewBox="0 0 220 220" aria-hidden="true"><defs><linearGradient id="${i}-g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#e9e9ee"/></linearGradient></defs><circle cx="110" cy="110" r="108" fill="url(#${i}-g)"/><circle class="arc" cx="110" cy="110" r="87" fill="none" stroke-width="24" pathLength="1"/><g class="tk"></g><path class="hd" d="M110 6v32"/><circle cx="110" cy="110" r="72" fill="url(#${i}-g)" class="kn"/></svg><div class="dl-t"><span class="ph">Focus</span><strong role="timer">25:00</strong><span class="un"></span></div></div>
        <input class="wh it" type="text" placeholder="What are you working on?" aria-label="What are you working on?" autocomplete="off"><div class="sg it pr" role="group" aria-label="Session length">${[[25, 5], [50, 10], [15, 3]].map(([a, b]) => `<button type="button" data-min="${a}" aria-pressed="${a === 25}">${a}/${b}</button>`).join('')}</div><div class="two it"><button type="button" class="blk go">Start</button><button type="button" class="wht st">End</button></div>
        <div class="wk it"><div class="rw"><strong>This week</strong><span>4 sessions</span></div><div class="bars">${[2, 1, 0, 1, 0, 0, 0].map((n, k) => `<span><i style="height:${n ? n * 18 : 2}px"></i>${'MTWTFSS'[k]}</span>`).join('')}</div></div>`)
      }</div>
      <div class="ft"><span aria-hidden="true">${icon('sampah')}Trash</span><span class="ft-r" aria-hidden="true">${icon('cari')}${icon('atur')}${icon('kunci')}</span><button type="button" class="cls" aria-label="Close panel">${icon('tutup')}</button></div><p class="tst" role="status"></p>`;
    this.tabs = this.$$('[role=tab]');
    this.tabs.forEach((t, n) => {
      t.addEventListener('click', () => this.select(t.dataset.tab));
      t.addEventListener('keydown', e => {
        const to = { ArrowDown: n + 1, ArrowUp: n - 1, Home: 0, End: this.tabs.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault(); const next = this.tabs[(to + this.tabs.length) % this.tabs.length]; this.select(next.dataset.tab); next.focus({ preventScroll: true });
      });
    });
    this.$('.cls').addEventListener('click', () => { this.close(); this.onClose?.(); });
    for (const b of this.$$('.add')) b.addEventListener('click', e => this.addNote(b, e.isTrusted));
    this.host.addEventListener('pointerdown', e => { if (e.target.closest('.pen')) e.preventDefault(); });
    this.host.addEventListener('click', e => { if (e.target.closest('.pen')) this.highlight(e.target.closest('.nt')); });
    this.host.addEventListener('paste', e => { if (!e.target.closest('.ed')) return; e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); });
    this.setupCalendar(); this.setupClips(); this.renderShots(); this.setupFocus();
    this.select('general', true);
  }

  /* Bentuk */
  layout(h) {
    this.h = h ?? this.h; if (!this.h) return;
    const t = [], tool = 54, ts = 23, fs = 40;
    TOOLS.forEach((k, n) => t.push({ k, top: 28 + n * tool, bottom: 28 + n * tool + tool + OVER * ts, s: ts }));
    let y = 28 + TOOLS.length * tool + OVER * ts + 12;
    const natural = FOLDERS.map(([, n]) => Math.max(74, n.length * 7.9 + 44)), free = this.h - R - y - 66 - OVER * fs;
    const level = Math.min(126, Math.max(...natural)), even = level * natural.length <= free ? natural.map(() => Math.min(126, Math.max(level, free / natural.length))) : natural;
    FOLDERS.forEach(([k], n) => { t.push({ k, top: y, bottom: y + even[n] + OVER * fs, s: fs }); y += even[n]; });
    this.shapes = t; this.host.style.height = this.h + 'px';
    for (const s of t) { const b = this.$(`[data-tab=${s.k}]`); b.style.top = s.top + s.s * .5 + 'px'; b.style.height = s.bottom - s.top - s.s + 'px'; }
    this.draw();
  }
  /* Bentuknya dipasang sebagai mask, karena clip-path tidak ikut memotong blur di Chrome. */
  draw() {
    if (!this.shapes) return;
    const on = this.shapes.find(s => s.k === this.tab), rest = this.shapes.filter(s => s !== on).map(s => tabPath(s, 1)).join(''), main = sheetPath(this.h, on, 1);
    const url = d => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${DEPTH + SHEET}" height="${this.h}"><path d="${d}"/></svg>`)}`;
    const urls = [url(main), url(rest)], turn = this.turn = (this.turn || 0) + 1;
    const put = () => { if (turn === this.turn) [this.$('.gl-s'), this.$('.gl-t')].forEach((e, i) => { e.style.webkitMaskImage = e.style.maskImage = `url("${urls[i]}")`; }); };
    Promise.all(urls.map(u => { const im = new Image(); im.src = u; return im.decode(); })).then(put, put);
    this.$('.shade .sh').setAttribute('d', main + rest); this.$('.shade mask path').setAttribute('d', main + rest);
  }
  /* Isi contoh kembali seperti semula. */
  restore() {
    this.sample(); this.kind = ''; this.$('.srch input').value = '';
    for (const o of this.$$('[data-kind]')) o.setAttribute('aria-pressed', !o.dataset.kind);
    for (const o of this.$$('[data-mode]')) o.setAttribute('aria-pressed', o.dataset.mode === 'month');
    const pane = this.$('[data-pane=general]'), first = pane.querySelector('.nt'), plus = pane.querySelector('.add');
    pane.replaceChildren(pane.querySelector('.pn-h'), first, plus);
    this.$('.mo').hidden = false; this.$('.ev-f').hidden = true; this.$('[data-tab=screenshots]').classList.remove('dot');
    this.renderCalendar(); this.renderClips(); this.renderShots(); this.reset();
  }
  open(tab) {
    if (tab) this.select(tab, true);
    if (this.isOpen) return;
    this.isOpen = true; this.host.inert = false; this.host.classList.add('on'); this.enter(180);
  }
  close() {
    if (!this.isOpen) return;
    this.isOpen = false; this.host.inert = true; this.host.classList.remove('on');  }
  enter(delay = 0) {
    const pane = this.$(`[data-pane=${this.tab}]`);
    [...pane.querySelectorAll('.it')].filter(e => !e.closest('[hidden]')).forEach((e, n) => {
      e.getAnimations().forEach(a => a.cancel());
      if (!quiet.matches) e.animate([{ transform: 'translateX(70px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: delay + n * 38, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    });
  }
  select(tab, still) {
    this.tab = tab;
    for (const t of this.tabs) { const on = t.dataset.tab === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on) t.classList.remove('dot'); }
    for (const p of this.$$('[data-pane]')) p.hidden = p.dataset.pane !== tab;
    this.$('.bd').scrollTop = 0; this.draw(); if (!still) this.enter();
  }
  toast(text) {
    const t = this.$('.tst'); t.textContent = text; t.classList.add('on');
    clearTimeout(this.tt); this.tt = setTimeout(() => t.classList.remove('on'), 1700);
  }

  /* Catatan */
  addNote(before, focus) {
    before.insertAdjacentHTML('beforebegin', this.note(''));
    const card = before.previousElementSibling, ed = card.querySelector('.ed');
    if (!quiet.matches) card.animate([{ transform: 'translateX(70px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
    if (focus) ed.focus();
    return ed;
  }
  highlight(card) {
    const s = getSelection(), ed = card.querySelector('.ed');
    if (!s.rangeCount || s.isCollapsed || !ed.contains(s.anchorNode) || !ed.contains(s.focusNode)) return this.toast('Select some text first');
    const r = s.getRangeAt(0), m = document.createElement('mark');
    m.append(r.extractContents()); for (const x of m.querySelectorAll('mark')) x.replaceWith(...x.childNodes);
    r.insertNode(m); s.removeAllRanges();
  }

  /* Kalender */
  setupCalendar() {
    const p = this.$('[data-pane=calendar]'), form = p.querySelector('.ev-f'), input = form.querySelector('input'), chips = form.querySelector('.chips');
    const label = d => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    this.label = label;
    const read = () => {
      const e = readEvent(input.value);
      chips.innerHTML = `<span class="hit">${label(e.date)}</span><span class="${e.min === null ? '' : 'hit'}">${e.min === null ? 'All day' : `${pad(e.min / 60 | 0)}:${pad(e.min % 60)}`}</span><span>10 min reminder</span>`;
      return e;
    };
    this.readForm = read;
    p.querySelector('.new').addEventListener('click', e => { form.hidden = false; input.value = ''; read(); if (e.isTrusted) input.focus(); });
    form.querySelector('.gry').addEventListener('click', () => { form.hidden = true; });
    input.addEventListener('input', read);
    form.addEventListener('submit', e => {
      e.preventDefault(); const ev = read();
      if (!ev.title) { this.toast('Give the event a name first'); return input.focus(); }
      this.events.push(ev); form.hidden = true; this.renderCalendar(); this.toast('Event saved');
    });
    for (const b of p.querySelectorAll('[data-mode]')) b.addEventListener('click', () => {
      for (const o of p.querySelectorAll('[data-mode]')) o.setAttribute('aria-pressed', o === b);
      p.querySelector('.mo').hidden = b.dataset.mode === 'agenda'; this.enter();
    });
    this.renderCalendar();
  }
  renderCalendar() {
    const now = new Date(), y = now.getFullYear(), m = now.getMonth(), lead = (new Date(y, m, 1).getDay() + 6) % 7, p = this.$('[data-pane=calendar]');
    this.events.sort((a, b) => a.date - b.date || (a.min ?? -1) - (b.min ?? -1));
    p.querySelector('.mo-t').textContent = now.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    let html = '';
    for (let r = 0; r < Math.ceil((lead + new Date(y, m + 1, 0).getDate()) / 7); r++) {
      html += '<tr>';
      for (let c = 0; c < 7; c++) {
        const d = new Date(y, m, 1 - lead + r * 7 + c), n = this.events.filter(e => e.date.toDateString() === d.toDateString()).length, today = d.toDateString() === now.toDateString();
        html += `<td class="${d.getMonth() !== m ? 'out ' : ''}${today ? 'now' : ''}"${today ? ' aria-current="date"' : ''}><span>${d.getDate()}</span>${n ? `<i>${'<b></b>'.repeat(Math.min(n, 3))}</i>` : ''}</td>`;
      }
      html += '</tr>';
    }
    p.querySelector('tbody').innerHTML = html;
    p.querySelector('.evs').innerHTML = this.events.map(e => `<div class="nt ev it"><div><strong>${e.min === null ? 'All day' : `${pad(e.min / 60 | 0)}:${pad(e.min % 60)}`}</strong><small>${this.label(e.date)}</small></div><i></i><div><span>${esc(e.title)}</span><small>Work, reminder on</small></div></div>`).join('');
  }

  /* Clipboard */
  setupClips() {
    this.$('.srch input').addEventListener('input', () => this.renderClips());
    for (const b of this.$$('[data-kind]')) b.addEventListener('click', () => { this.kind = b.dataset.kind; for (const o of this.$$('[data-kind]')) o.setAttribute('aria-pressed', o === b); this.renderClips(); });
    this.$('.cl').addEventListener('click', async e => {
      const b = e.target.closest('.cp'); if (!b) return;
      const clip = this.clips[b.dataset.i];
      if (e.isTrusted) { try { await navigator.clipboard.writeText(clip.text); } catch { return this.toast('This browser blocked the copy'); } }
      this.toast('Copied, paste with ⌘V'); this.onCopy?.(clip);
    });
    this.renderClips();
  }
  addClip(clip) { this.clips = [{ kind: 'Text', at: clock(), ...clip }, ...this.clips.filter(c => c.text !== clip.text)]; this.renderClips(); }
  renderClips() {
    const q = this.$('.srch input').value.trim().toLowerCase();
    const list = this.clips.map((c, i) => [c, i]).filter(([c]) => (!this.kind || c.kind === this.kind) && (!q || `${c.text} ${c.app}`.toLowerCase().includes(q)));
    this.$('.cl').innerHTML = list.map(([c, i]) => `<div class="nt cb it">${c.img ? `<img src="gambar/${c.img}.webp" alt="${esc(c.text)}" width="480" height="300">` : `<p>${esc(c.text)}</p>`}<div class="nt-f"><span>${c.at}, ${c.app}</span><button type="button" class="cp" data-i="${i}" aria-label="Copy: ${esc(c.text)}">${icon('salin')}</button></div></div>`).join('') || '<p class="emp">Nothing matches. Clear the search or choose All.</p>';
  }

  /* Screenshot */
  addShot(img) { this.shots = [[img, clock()], ...this.shots.filter(s => s[0] !== img)]; this.renderShots(); if (!this.isOpen || this.tab !== 'screenshots') this.$('[data-tab=screenshots]').classList.add('dot'); }
  renderShots() { this.$('.gr').innerHTML = this.shots.map(([s, t]) => `<figure class="it"><img src="gambar/${s}.webp" alt="Screenshot ${s}" width="480" height="300"><figcaption>${t}</figcaption></figure>`).join(''); }

  /* Fokus */
  setupFocus() {
    this.$('.tk').innerHTML = Array.from({ length: 60 }, (_, n) => `<path d="M110 ${n % 5 ? 14 : 12}V${n % 5 ? 24 : 30}" transform="rotate(${n * 6} 110 110)"${n % 5 ? '' : ' stroke-width="2"'}/>`).join('');
    this.$('.go').addEventListener('click', () => this.time.timer ? this.pause() : this.start());
    this.$('.st').addEventListener('click', () => this.reset());
    for (const b of this.$$('[data-min]')) b.addEventListener('click', () => { this.time.total = b.dataset.min * 60; for (const o of this.$$('[data-min]')) o.setAttribute('aria-pressed', o === b); this.reset(); });
    this.tick();
  }
  start() { const t = this.time; if (t.left <= 0) t.left = t.total; t.end = Date.now() + t.left * 1000; clearInterval(t.timer); t.timer = setInterval(() => { t.left = (t.end - Date.now()) / 1000; if (t.left <= 0) return this.finish(); this.tick(); }, 250); this.tick(); }
  pause() { clearInterval(this.time.timer); this.time.timer = 0; this.tick(); }
  reset() { const t = this.time; clearInterval(t.timer); Object.assign(t, { timer: 0, rest: false, left: t.total }); this.tick(); }
  finish() { const t = this.time; clearInterval(t.timer); Object.assign(t, { timer: 0, rest: true, left: t.total / 5 }); this.tick(); this.onFinish ? this.onFinish() : this.open('focus'); this.toast('Session done, time for a break'); }
  jump(f) { const t = this.time; t.left = t.total * f; t.end = Date.now() + t.left * 1000; if (f <= 0) return this.finish(); this.tick(); }
  tick() {
    const t = this.time, total = t.rest ? t.total / 5 : t.total, f = Math.max(0, Math.min(1, t.left / total)), s = Math.ceil(t.left), run = !!t.timer;
    this.$('.dl-t strong').textContent = `${pad(s / 60 | 0)}:${pad(s % 60)}`;
    this.host.classList.toggle('rest', t.rest); this.$('.ph').textContent = t.rest ? 'Break' : 'Focus';
    this.$('.un').textContent = run ? `ends ${clock(new Date(Date.now() + t.left * 1000))}` : f < 1 ? 'paused' : 'ready';
    this.$('.arc').setAttribute('stroke-dasharray', `${f} 1`); this.$('.arc').setAttribute('transform', `rotate(${-90 + 360 * (1 - f)} 110 110)`); this.$('.arc').style.opacity = f ? 1 : 0;
    this.$('.hd').setAttribute('transform', `rotate(${360 * (1 - f)} 110 110)`);
    this.$('.go').textContent = run ? 'Pause' : f < 1 ? 'Resume' : 'Start'; this.$('.pr').classList.toggle('dim', run);
    this.onTimer?.(run, f, `${pad(s / 60 | 0)}:${pad(s % 60)}`);
  }
}

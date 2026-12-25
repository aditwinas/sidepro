/* Fitur: satu layar yang diam. Gulir mengganti fiturnya, dan tiap fitur dimainkan dalam satu kejadian nyata:
   jendela kerjanya dulu, lalu kamera bergeser ke panel di samping dan kursor memakainya. */
(() => {
  const sec = document.querySelector('.tour'), pin = sec.querySelector('.tour-pin'), view = sec.querySelector('.tour-view'), note = sec.querySelector('.left-note'), items = [...sec.querySelectorAll('.tour-list li')];
  const can = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 560px)');
  let pinned = false, now = -1, cam = 'full', left = 1, ready = false, desk = '';
  const stage = new Stage(sec.querySelector('.mac'), { onTimer(on, f) { left = f; if (ready) mark(); } }), { panel, root } = stage, $ = s => stage.$(s);
  root.inert = true;

  /* Kamera. Titik di layar laptop diletakkan di posisi tertentu pada bidang pandang.
     work: jendela kerja, panel: sisi kanan, upper: panel dari dekat, low: bawah layar di HP, edge: garis waktu. */
  let shot = { z: 1, x: 0, y: 0 };
  function look(name = cam) {
    cam = name;
    const W = view.clientWidth, H = view.clientHeight; stage.size(W < 640);
    const { w, h, ox, oy, total } = stage, slim = stage.narrow, near = slim ? W / 474 : Math.min(H * .93 / h, W * .95 / 925); // jendela di samping panel harus tetap terlihat utuh
    const top = [ox + w, slim ? 0 : oy + h / 2, near, slim ? .935 : .95, slim ? .03 : .5];
    const S = {
      full: () => slim ? top : [total[0] / 2, total[1] / 2, Math.min(W * .97 / total[0], H * .9 / total[1]), .5, .5],
      work: () => slim ? top : [ox + (desk.includes('w-m') ? 520 : 410), oy + h / 2, Math.min(near, W * .97 / 800), .5, .5],
      panel: () => top,
      low: () => slim ? [ox + w, oy + 655, near, .935, .93] : top,
      upper: () => slim ? top : [ox + w, 0, near * 1.32, .95, .035],
      edge: () => [ox + w, oy + h * .5, (slim ? 1.7 : 2.5) * near, .8, .5]
    }[name]();
    const [px, py, z, ax, ay] = S;
    shot = { z, x: ax * W - px * z, y: ay * H - py * z };
    root.style.transform = `translate(${shot.x}px, ${shot.y}px) scale(${z})`;
    view.classList.toggle('at-edge', name === 'edge'); mark();
  }
  /* Keterangan sisa waktu mengikuti ujung garisnya. */
  function mark() {
    const top = 40, tall = stage.h - 52;
    note.style.transform = `translate(${shot.x + (stage.ox + stage.w - 6) * shot.z}px, ${shot.y + (stage.oy + top + tall * (1 - left)) * shot.z}px)`;
    note.firstElementChild.textContent = `${Math.ceil(left * 25)} min left`;
  }

  /* Dari jendela kerja ke panel: dorong kursor ke tepi, lalu klik tab yang dituju. */
  async function toPanel(t, tab) {
    look('panel');
    if (!panel.isOpen) await t.reach(now === 0 ? tab : panel.tab);
    if (panel.tab !== tab) { await t.click($(`[data-tab=${tab}]`), 600); await t.wait(500); }
  }
  const voice = (n, s) => { root.querySelectorAll('.face').forEach((f, i) => f.classList.toggle('talk', i === n)); $('.cap').textContent = s; };
  const reply = text => { const p = document.createElement('p'); p.className = 'me'; p.textContent = text; $('.ch').append(p); };
  const attach = () => { $('.att').innerHTML = '<img src="gambar/chart.webp" alt="" width="480" height="300">'; };

  const CALL = win('w-m', 'Vendor meeting', '<div class="call"><div class="face f1"><b>D</b><span>Dana</span></div><div class="face f2"><b>O</b><span>Omar</span></div><div class="face f3"><b>S</b><span>Sofia</span></div><div class="face f4"><b>Y</b><span>You</span></div></div><p class="cap"></p>');
  const ASK = ['Dana: You’ll have the new prices by Friday noon.', 'Omar: Could you break down the shipping cost?', 'Omar: Shall we talk again on Friday at three?'];
  const MAIL = 'Week four was our best. Chart attached.', SEEN = 'It’s BRS 0048 2217, going to 12 Rose Lane, Bristol.';
  const DRAFT = ['A crowded desk keeps asking your eyes to choose. ', 'Every object wants a little attention, and little by little that attention is spent before the work begins. Tidying up means choosing once, and then getting on with it.'];

  /* set: jendelanya. play: adegannya. end: hasil akhirnya, untuk pengunjung yang mematikan gerakan. */
  const SCENES = [
    { tab: 'general', set: CALL,
      async play(t) {
        voice(0, ASK[0]);
        if (!panel.isOpen) { look('work'); await t.wait(1900); }
        await toPanel(t, 'general'); await writeNote(stage, t, () => voice(1, ASK[1]));
      },
      end() {
        voice(1, ASK[1]);
        panel.addNote($('[data-pane=general] .add')).innerHTML = 'Vendor meeting<div>New prices by <mark>Friday noon</mark></div><div class="ck"><input type="checkbox" contenteditable="false" aria-label="Ask for the shipping cost"><span>Ask for the shipping cost</span></div>';
      } },
    { tab: 'calendar', set: CALL,
      async play(t) {
        voice(1, ASK[2]); if (!panel.isOpen) { look('work'); await t.wait(1500); }
        await toPanel(t, 'calendar'); await t.wait(500); look('upper'); await t.wait(700);
        await writeEvent(stage, t); await t.wait(900); look('panel'); voice(3, 'You: Friday at three, it’s in my calendar.');
      },
      end() { voice(1, ASK[2]); panel.events.push(readEvent('Vendor call Friday 15:00')); panel.renderCalendar(); } },
    { tab: 'clipboard',
      set: win('w-a', 'Order 0148', '<dl><div><dt>Customer</dt><dd>Clara Jensen</dd></div><div><dt>Address</dt><dd><span class="adr">12 Rose Lane, Bristol</span></dd></div><div><dt>Shipping</dt><dd>Standard, 2 days</dd></div><div><dt>Tracking</dt><dd><span class="res">BRS 0048 2217</span></dd></div></dl>')
        + win('w-b', 'Messages', '<div class="ch"><p>Hi! Could I have my tracking number? And is the address right?</p></div><div class="cmp"><span class="txt"></span></div>'),
      async play(t) {
        const adr = $('.adr'), res = $('.res'), txt = $('.txt'), cmp = $('.cmp');
        panel.close(); look('work'); await t.wait(900);
        await t.select(adr, 380); await t.key('⌘C'); panel.addClip({ text: adr.textContent, app: 'Orders' }); adr.classList.remove('sel');
        await t.select(res, 380); await t.key('⌘C'); panel.addClip({ text: res.textContent, app: 'Orders' }); res.classList.remove('sel');
        await toPanel(t, 'clipboard'); await t.wait(400); await t.click($('.cp[data-i="0"]')); await t.wait(400); await t.leave(); look('low');
        await t.click(cmp, 600, .3); await t.type(txt, 'It’s ', 30); await t.key('⌘V'); txt.lastChild.data += 'BRS 0048 2217'; await t.type(txt, ', going to ', 30);
        look('panel'); await t.reach('clipboard'); await t.click($('.cp[data-i="1"]')); await t.wait(300); await t.leave(); look('low');
        await t.move(cmp, 500, .5); await t.key('⌘V'); txt.lastChild.data += '12 Rose Lane, Bristol.'; await t.wait(400); await t.key('Return');
        reply(txt.textContent); txt.textContent = ''; await t.wait(1600); look('panel'); await t.reach('clipboard');
      },
      end() { for (const text of [$('.adr').textContent, $('.res').textContent]) panel.addClip({ text, app: 'Orders' }); reply(SEEN); } },
    { tab: 'screenshots',
      set: win('w-a w-c', 'Report', '<h4>Sales per week</h4><div class="graf"><i style="height:48%"></i><i style="height:61%"></i><i style="height:55%"></i><i class="best" style="height:92%"></i><i style="height:74%"></i></div>')
        + win('w-b w-d', 'New email', '<p class="fld">To: Sales team</p><p class="fld">Subject: Week four is up</p><p class="txt mail"></p><div class="att"></div>'),
      async play(t) {
        const g = $('.graf'), att = $('.att'), { marquee, flash, ghost, cur } = stage;
        panel.close(); look('work'); await t.wait(900); await t.key('⇧⌘4');
        const [x, y] = stage.at(g, -.04, -.08), [x2, y2] = stage.at(g, 1.04, 1.08); await t.move([x, y], 550);
        Object.assign(marquee.style, { left: x + 'px', top: y + 'px', width: 0, height: 0, opacity: 1 }); marquee.offsetWidth;
        Object.assign(marquee.style, { width: x2 - x + 'px', height: y2 - y + 'px' }); await t.move([x2, y2], 750);
        marquee.style.opacity = 0; flash.classList.add('on'); await t.wait(120); flash.classList.remove('on'); panel.addShot('chart'); await t.wait(500);
        await toPanel(t, 'screenshots'); await t.wait(500);
        await t.move($('.gr img')); cur.classList.add('dn'); ghost.style.opacity = 1; ghost.style.transitionDuration = '0ms'; ghost.style.transform = cur.style.transform; ghost.offsetWidth; await t.wait(300);
        look('low'); const [ax, ay] = stage.at(att, .3, .6); ghost.style.transitionDuration = '1000ms'; ghost.style.transform = `translate(${ax}px, ${ay}px)`;
        await t.wait(200); panel.close(); await t.move([ax, ay], 1000);
        stage.settle(); attach(); await t.wait(400); await t.type($('.mail'), MAIL, 32); await t.wait(1500);
        look('panel'); await t.reach('screenshots');
      },
      end() { panel.addShot('chart'); attach(); $('.mail').textContent = MAIL; } },
    { tab: 'focus', set: win('w-m w-doc', 'Draft', '<h4>Why a tidy desk makes for a tidy head</h4><p class="txt doc"></p>'),
      async play(t) {
        const txt = $('.doc'); let f = 1;
        panel.close(); look('work'); await t.wait(400); await t.type(txt, DRAFT[0], 22); await t.wait(300);
        await toPanel(t, 'focus'); await t.click($('[data-min="25"]')); await t.click($('.go')); await t.wait(1000); await t.leave();
        await t.move([stage.w * .55, stage.h * .8], 500);
        look('edge'); for (; f > .72; f -= .02) { panel.jump(f); await t.wait(60); }
        for (; f > .4; f -= .0045) { panel.jump(f); await t.wait(60); }
        await t.wait(1000); look('full'); await t.wait(900);
        const words = DRAFT[1].split(/(?<= )/), cut = (f - .01) / words.length;
        for (const w of words) { await t.type(txt, w, 14); panel.jump(f = Math.max(.01, f - cut)); }
        await t.wait(300); look('panel'); await t.wait(1250); /* Kamera sampai dulu: Chrome bisa melewatkan isi panel yang masuk saat layarnya membesar. */
        panel.jump(0); // waktunya habis, jadi panelnya datang sendiri
      },
      end() { $('.doc').textContent = DRAFT.join(''); } }
  ];
  function dress(n) {
    if (desk === SCENES[n].set && n < 2) return; // Catatan dan kalender terjadi di rapat yang sama.
    desk = stage.wins.innerHTML = SCENES[n].set;
  }
  async function show(n, still) {
    if (n === now) return;
    const before = now; now = n;
    items.forEach((li, i) => { li.classList.toggle('on', i === n); li.querySelector('button').setAttribute('aria-expanded', i === n); });
    const { tab, play, end } = SCENES[n];
    stage.run++; stage.settle(); if (before !== 0 || n !== 1) panel.restore();
    dress(n);
    if (still) { panel.open(tab); panel.select(tab); end(); look('panel'); return; }
    if (before < 0) stage.place(stage.w * .4, 560);
    await stage.play(play);
  }

  const step = () => (sec.offsetHeight - pin.offsetHeight) / items.length;
  function follow() {
    if (!pinned) return;
    const y = -sec.getBoundingClientRect().top;
    if (y < -innerHeight * .35) return; // laptopnya tetap utuh sampai bagian ini hampir penuh
    show(Math.max(0, Math.min(items.length - 1, Math.floor(y / step()))));
  }
  function measure() {
    pinned = can.matches; sec.classList.toggle('pinned', pinned); root.classList.toggle('still', !pinned);
    look(); if (pinned) follow(); else if (now < 0) show(0, true);
  }
  items.forEach((li, i) => li.querySelector('button').addEventListener('click', () => {
    if (!pinned) return show(i, true);
    scrollTo({ top: scrollY + sec.getBoundingClientRect().top + step() * (i + .4), behavior: 'smooth' });
  }));
  dress(0); voice(0, ASK[0]); ready = true; look('full');
  addEventListener('scroll', follow, { passive: true }); can.addEventListener('change', measure);
  new ResizeObserver(measure).observe(view); measure();
  window.sideproTour = { stage, look, state: () => ({ now, cam, pinned }) };
})();

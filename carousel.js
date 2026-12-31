// Spinning photo carousel. Every <section class="spin"> on the page becomes one.
// Without this script the photos show as a plain gallery.
(() => {
  const HOLD = 4500;      // ms a photo stays in front
  const REST = 9000;      // ms to wait after someone touches it
  const SLOTS = 9;        // photos around the ring at one time
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const mod = (a, n) => ((a % n) + n) % n;

  const box = document.createElement('dialog');
  box.className = 'big-photo';
  const bigImg = document.createElement('img');
  const bigPh = document.createElement('span');   // a photo that sits on a picture sheet
  bigPh.setAttribute('role', 'img');
  const bigCap = document.createElement('p');
  const shut = document.createElement('button');
  shut.type = 'button';
  shut.textContent = 'Close';
  const bigStory = document.createElement('div');
  bigStory.className = 'story';
  const words = document.createElement('div');
  words.className = 'words';
  words.append(bigCap, bigStory, shut);
  box.append(bigImg, bigPh, words);
  document.body.append(box);
  box.addEventListener('click', e => { if (e.target === shut || e.target === box) box.close(); });

  document.querySelectorAll('.spin').forEach(root => {
    const ring = root.querySelector('.ring');
    const items = [...ring.children];
    const n = items.length;
    if (!n) return;
    const names = items.map(f => f.querySelector('figcaption').textContent);
    const stories = items.map(f => f.querySelector('.story'));
    const slots = Math.max(3, Math.min(n, SLOTS));
    const step = 2 * Math.PI / slots;

    root.classList.add('live');
    const cap = document.createElement('p');
    cap.className = 'float-name';
    const bar = document.createElement('div');
    bar.className = 'spin-bar';
    const button = (label, text) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.textContent = text;
      bar.append(b);
      return b;
    };
    const prev = button('Previous photo', '\u2039');
    const play = button('Stop spinning', 'Stop');
    play.className = 'play';
    const next = button('Next photo', '\u203A');
    const count = document.createElement('span');
    count.className = 'count';
    bar.append(count);
    const tell = document.createElement('button');
    tell.type = 'button';
    tell.className = 'tell';
    tell.textContent = 'Read the full description';
    ring.after(cap, bar);
    if (stories.some(Boolean)) cap.after(tell);
    if (n === 1) bar.hidden = true;

    let pos = 0, goal = 0, shown = -1, on = !still.matches, seen = false;
    let nextAt = performance.now() + HOLD, last = 0, frame = 0, timer = 0, drag = null, dragged = false;

    function draw() {
      const w = ring.clientWidth;
      const rx = Math.min(w * .44, 480), depth = Math.min(w * .75, 620);
      items.forEach((el, i) => {
        let d = mod(i - pos, n);
        if (d > n / 2) d -= n;
        const away = Math.abs(d);
        if (away >= slots / 2 && n > slots) { el.style.display = 'none'; return; }
        const a = d * step, z = Math.cos(a);
        el.style.display = '';
        el.style.transform = `translate(-50%,-50%) translate3d(${(Math.sin(a) * rx).toFixed(1)}px,${((z - 1) * 26).toFixed(1)}px,${((z - 1) * depth).toFixed(1)}px) rotateY(${(-Math.sin(a) * 32).toFixed(1)}deg)`;
        el.style.zIndex = Math.round((z + 1) * 100);
        const edge = n > slots ? Math.min(1, (slots / 2 - away) * 1.6) : 1;
        el.style.opacity = edge.toFixed(3);
        el.style.filter = `brightness(${(.28 + .72 * Math.max(0, (z + 1) / 2) ** 1.6).toFixed(3)})`;
      });
      const front = mod(Math.round(pos), n);
      if (front !== shown) {
        shown = front;
        items.forEach((el, i) => {
          el.classList.toggle('front', i === front);
          const link = el.querySelector('a');
          link.tabIndex = i === front ? 0 : -1;
          if (i === front) el.removeAttribute('aria-hidden'); else el.setAttribute('aria-hidden', 'true');
        });
        cap.textContent = names[front];
        tell.style.visibility = stories[front] ? '' : 'hidden';
        cap.classList.remove('in'); void cap.offsetWidth; cap.classList.add('in');
        count.textContent = `${front + 1} of ${n}`;
      }
    }

    function tick(now) {
      frame = 0;
      const dt = Math.min(50, now - (last || now));
      last = now;
      if (!drag) {
        pos += (goal - pos) * (1 - Math.exp(-dt / 260));
        if (Math.abs(goal - pos) < .002) { pos = goal = mod(goal, n); last = 0; draw(); plan(); return; }
      }
      draw();
      wake();
    }
    const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };
    function plan() {
      clearTimeout(timer);
      if (n < 2 || !on || !seen || document.hidden || box.open) return;
      timer = setTimeout(() => { if (drag) return plan(); nextAt = performance.now() + HOLD; go(1); }, Math.max(60, nextAt - performance.now()));
    }
    function go(by) {
      if (n < 2) return;
      goal = Math.round(goal) + by;
      if (still.matches) { pos = goal = mod(goal, n); draw(); plan(); } else wake();
    }
    const touched = () => { nextAt = performance.now() + REST; plan(); };
    function setOn(v) {
      on = v;
      play.textContent = on ? 'Stop' : 'Spin';
      play.setAttribute('aria-label', on ? 'Stop spinning' : 'Start spinning');
      cap.setAttribute('aria-live', on ? 'off' : 'polite');
      nextAt = performance.now() + (on ? 300 : HOLD);
      plan();
    }

    function open(i) {
      const ph = items[i].querySelector('.ph');
      bigImg.hidden = !!ph;
      bigPh.hidden = !ph;
      if (ph) {
        bigPh.className = ph.className;
        bigPh.setAttribute('aria-label', names[i] || 'Family photo');
      } else {
        bigImg.src = items[i].querySelector('a').href;
        bigImg.alt = names[i] || 'Family photo';
      }
      bigCap.textContent = names[i];
      bigStory.replaceChildren(...(stories[i] ? stories[i].cloneNode(true).childNodes : []));
      box.classList.toggle('told', !!stories[i]);
      box.showModal();
      box.scrollTop = 0;
      clearTimeout(timer);
    }
    tell.onclick = () => open(shown);

    prev.onclick = () => { go(-1); touched(); };
    next.onclick = () => { go(1); touched(); };
    play.onclick = () => setOn(!on);
    root.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { go(-1); touched(); e.preventDefault(); }
      if (e.key === 'ArrowRight') { go(1); touched(); e.preventDefault(); }
    });

    ring.addEventListener('pointerdown', e => {
      if (e.button) return;
      dragged = false;
      drag = { id: e.pointerId, x: e.clientX, from: pos, lastX: e.clientX, t: e.timeStamp, v: 0 };
    });
    addEventListener('pointermove', e => {
      if (n < 2 || !drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, gap = Math.max(110, ring.clientWidth * .26);
      if (!dragged && Math.abs(dx) < 8) return;
      if (!dragged) { dragged = true; ring.classList.add('held'); }
      const dt = e.timeStamp - drag.t;
      if (dt > 0) drag.v = .6 * drag.v + .4 * (e.clientX - drag.lastX) / dt;
      drag.lastX = e.clientX; drag.t = e.timeStamp;
      pos = drag.from - dx / gap;
      wake();
    });
    const drop = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const gap = Math.max(110, ring.clientWidth * .26);
      const v = e.timeStamp - drag.t > 90 ? 0 : drag.v;
      if (dragged) goal = Math.round(pos - Math.max(-4, Math.min(4, v * 260 / gap)));
      drag = null;
      ring.classList.remove('held');
      if (dragged) { last = 0; wake(); }
      touched();
    };
    addEventListener('pointerup', drop);
    addEventListener('pointercancel', drop);
    ring.addEventListener('dragstart', e => e.preventDefault());

    ring.addEventListener('click', e => {
      const el = e.target.closest('figure');
      if (!el) return;
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      if (dragged) { dragged = false; return; }
      const i = items.indexOf(el);
      if (i !== shown) {
        let d = mod(i - goal, n);
        if (d > n / 2) d -= n;
        go(d); touched();
        return;
      }
      open(i);
    });
    box.addEventListener('close', touched);

    new IntersectionObserver(es => { seen = es[0].isIntersecting; nextAt = Math.max(nextAt, performance.now() + 1500); plan(); }, { threshold: .35 }).observe(ring);
    document.addEventListener('visibilitychange', plan);
    new ResizeObserver(draw).observe(ring);
    // Some browsers leave a photo blank if it finishes loading while the ring is still, so repaint it.
    items.forEach(el => {
      const im = el.querySelector('img');
      if (!im) return;
      const paint = () => im.decode().catch(() => {}).then(() => { el.style.filter = 'none'; requestAnimationFrame(() => requestAnimationFrame(draw)); });
      if (im.complete && im.naturalWidth) paint(); else im.addEventListener('load', paint, { once: true });
    });
    setOn(on);
    nextAt = performance.now() + HOLD;
    draw();
  });
})();

// A recording that isn't on the site yet stays out of sight, and so does a group with none left.
document.querySelectorAll('.tracks audio').forEach((a) => {
  const gone = () => {
    a.closest('.track').hidden = true;
    const group = a.closest('.tracks');
    if (!group.querySelector('.track:not([hidden])')) group.hidden = true;
  };
  if (a.error || a.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) gone();
  else a.addEventListener('error', gone);
});

// The jaguar on Ishtar's page: its eyes appear first, then the rest, once it scrolls into view
(function(){
  var j=document.querySelector('.jaguar');
  if(!j||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  j.classList.add('waiting');
  var o=new IntersectionObserver(function(e){
    if(!e.some(function(x){return x.isIntersecting}))return;
    o.disconnect();j.classList.remove('waiting');j.classList.add('here');
  },{threshold:.55});
  o.observe(j);
})();

// The candle on The Family Legacy Project banner. One picture holds three things: the banner with its
// candle unlit, the light the flame throws on it, and the flame. The flame is drawn here, slow and soft.
// Visitors with Reduce Motion on see it lit and still.
(() => {
  const flag = document.querySelector('.flag');
  if (!flag) return;
  const pic = flag.querySelector('img');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const light = document.createElement('span');
  light.className = 'flag-light';
  const cv = document.createElement('canvas');
  cv.className = 'flag-flame';
  cv.setAttribute('aria-hidden', 'true');
  const g = cv.getContext('2d');
  const FLAME = [0, 1503, 175, 211];               // where the flame sits in the picture; its last row is the foot
  const TALL = 470, WIDE = 350, FOOT = 462;        // the canvas, measured in the same units as the candle artwork
  const w = 2 * Math.PI / 12;                      // everything repeats gently every 12 seconds
  const sum = (t, a) => a.reduce((v, [size, speed, start]) => v + size * Math.sin(w * speed * t + start), 0);
  const small = document.createElement('canvas');
  let k = 0, n = 0, seen = true, last = 0, waiting = 0;

  const fit = () => {
    const box = cv.getBoundingClientRect();
    const W = Math.max(60, Math.round(box.width * Math.min(devicePixelRatio || 1, 3)));
    if (W === cv.width && k) return;
    cv.width = W;
    cv.height = Math.round(W * TALL / WIDE);
    k = W / WIDE;
    n = Math.round(FLAME[3] * 2 * k);
    small.width = W;
    small.height = n;
    const s = small.getContext('2d');
    s.imageSmoothingQuality = 'high';
    s.drawImage(pic, ...FLAME, 0, 0, W, n);
  };
  const draw = t => {
    const W = cv.width, foot = Math.round(FOOT * k);
    const tall = 1 + sum(t, [[.035, 3, .9], [.022, 5, 2.6], [.014, 9, 1]]);
    const lean = sum(t, [[.55, 2, 0], [.30, 5, 1.3], [.15, 7, 3.7]]);
    const m = Math.round(n * tall);
    light.style.opacity = (.9 + sum(t, [[.045, 3, .4], [.03, 5, 2.1], [.018, 8, 4]])).toFixed(3);
    g.clearRect(0, 0, W, cv.height);
    for (let i = 0; i < m; i++) {                  // row by row; the foot stays on the wick
      const u = 1 - (i + .5) / m;
      const row = Math.max(0, Math.min(n - 1, (i + .5) / m * n - .5));
      const dx = k * (34 * lean * u ** 1.7 + 7 * u ** 1.3 * Math.sin(w * 9 * t - 3.2 * u) + 4 * u * Math.sin(w * 13 * t - 5 * u));
      const ww = W * (1 + .05 * u * Math.sin(w * 6 * t - 2.5 * u) - .25 * (tall - 1));
      g.drawImage(small, 0, row, W, 1, dx + (W - ww) / 2, foot - m + i, ww, 1);
    }
  };
  const tick = now => {
    waiting = 0;
    if (still.matches || !seen || document.hidden) return;
    if (now - last > 30) { last = now; draw(now / 1000); }
    waiting = requestAnimationFrame(tick);
  };
  const go = () => {
    if (still.matches) draw(3);
    else if (!waiting) waiting = requestAnimationFrame(tick);
  };
  const start = () => {
    flag.querySelector('.flag-in').append(light, cv);
    fit(); draw(3); go();
    addEventListener('resize', () => { fit(); draw(still.matches ? 3 : performance.now() / 1000); });
    still.addEventListener('change', go);
    document.addEventListener('visibilitychange', go);
    new IntersectionObserver(e => { seen = e[0].isIntersecting; go(); }).observe(flag);
  };
  pic.decode().then(start, () => {});
})();

/* Players from other sites (YouTube, the Internet Archive, ReverbNation). Each .outplay box holds the plain link;
   this adds a button that opens the player on the page. Nothing is asked of the other site before the tap,
   and closing takes the player away, which stops the sound. */
(() => {
  // The private preview shows the page inside another page, where YouTube answers with an error. The live site stands on its own.
  const preview = window.top !== window || location.origin === 'null' || /claude/.test(location.hostname);
  let open = null;
  document.querySelectorAll('.outplay').forEach(part => {
    const { src, name, sandbox } = part.dataset, link = part.querySelector('a');
    const make = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls, textContent: text || '' });
    const play = make('button', 'btn', part.dataset.button), close = make('button', 'btn', part.dataset.close);
    const box = make('div', 'screen'), note = make('p', '');
    play.type = close.type = 'button';
    play.setAttribute('aria-label', part.dataset.button + ': ' + name);
    note.setAttribute('role', 'status');
    box.append(note);
    box.hidden = close.hidden = true;
    part.prepend(box, play);
    part.append(close);
    let frame = null, wait = 0;
    const clear = () => { clearTimeout(wait); if (frame) frame.remove(); frame = null; };
    const shut = () => { clear(); box.hidden = close.hidden = true; play.hidden = false; if (open === me) open = null; };
    const refuse = () => { clear(); box.classList.add('says'); note.textContent = `This plays on the live site, not in the preview. For now, use “${link.textContent}”.`; };
    const me = { shut, refuse };
    play.addEventListener('click', () => {
      if (open) open.shut();                       // one player at a time
      document.querySelectorAll('.film video').forEach(v => v.pause());
      open = me;
      box.hidden = close.hidden = false;
      play.hidden = true;
      if (preview) refuse();
      else {
        note.textContent = 'Opening…';
        frame = document.createElement('iframe');
        const shown = () => { if (frame) frame.className = 'on'; };
        frame.title = name + ', player';
        frame.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture';
        frame.allowFullscreen = true;
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        if (sandbox) frame.setAttribute('sandbox', sandbox);
        frame.addEventListener('load', shown);
        frame.src = src;
        box.append(frame);
        wait = setTimeout(shown, 6000);
      }
      close.focus({ preventScroll: true });
    });
    close.addEventListener('click', () => { shut(); play.focus({ preventScroll: true }); });
  });
  document.querySelectorAll('.film video').forEach(v => v.addEventListener('play', () => { if (open) open.shut(); }));
  document.addEventListener('securitypolicyviolation', e => {
    if (open && /^(frame|child|default)-src/.test(e.effectiveDirective || e.violatedDirective)) open.refuse();
  });
})();

// Crystal Tyrant, The Dining Room Sessions: one player for every song in the list (data-song is its sound file).
// It goes on to the next song by itself. While the sound files aren't on the site, the whole box stays out of sight.
(() => {
  const box = document.querySelector('.sessions');
  if (!box || typeof Audio === 'undefined') return;
  const $ = (c) => box.querySelector(c);
  const deck = $('.console'), big = $('.big'), slide = $('.slide'), at = $('.at'), of = $('.of'), word = $('.word'),
    back = $('.back1'), next = $('.next1'), audio = new Audio();
  let here = 0, started = false, dragging = false;
  const songs = [...box.querySelectorAll('li[data-song]')].map((li, i) => {
    const key = document.createElement('button');
    key.type = 'button'; key.className = 'tap';
    key.addEventListener('click', () => { if (i === here && started) toggle(); else play(i); });
    li.prepend(key);
    return { li, key, name: li.querySelector('h4').textContent, time: li.querySelector('time').textContent, src: li.dataset.song };
  });
  /* The feathers behind the page shimmer while a song plays (backgrounds.css) */
  const shimmer = document.createElement('div');
  shimmer.className = 'shimmer'; shimmer.setAttribute('aria-hidden', 'true');
  shimmer.append(document.createElement('i'), document.createElement('i'));
  if (document.body.matches('.bg-musick')) document.body.prepend(shimmer);
  const clock = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const show = () => {
    const on = !audio.paused;
    shimmer.classList.toggle('on', on && !audio.error);
    $('.now').textContent = songs[here].name;
    deck.classList.toggle('on', on);
    big.setAttribute('aria-label', (on ? 'Pause ' : 'Play ') + songs[here].name);
    songs.forEach((s, i) => {
      const me = started && i === here;
      s.li.classList.toggle('lit', me); s.li.classList.toggle('on', me && on);
      if (me) s.li.setAttribute('aria-current', 'true'); else s.li.removeAttribute('aria-current');
      s.key.setAttribute('aria-label', (me && on ? 'Pause ' : 'Play ') + s.name);
    });
    back.disabled = here === 0; next.disabled = here === songs.length - 1;
  };
  const meter = () => {
    const d = audio.duration, known = isFinite(d) && d > 0;
    if (!dragging) { slide.max = known ? Math.floor(d) : 100; slide.value = known ? Math.floor(audio.currentTime) : 0; }
    slide.disabled = !known;
    const v = dragging ? +slide.value : audio.currentTime;
    at.textContent = clock(v); of.textContent = known ? clock(d) : songs[here].time;
    slide.setAttribute('aria-valuetext', at.textContent + ' of ' + of.textContent);
    deck.style.setProperty('--done', known ? (v / d * 100).toFixed(2) + '%' : '0%');
  };
  const start = () => {
    started = true; word.textContent = '';
    const p = audio.play();
    if (p) p.catch((e) => { if (e.name === 'NotAllowedError') word.textContent = 'Tap play to start.'; show(); });
    if ('mediaSession' in navigator && typeof MediaMetadata !== 'undefined') navigator.mediaSession.metadata = new MediaMetadata({
      title: songs[here].name, artist: 'Crystal Tyrant', album: box.querySelector('h3').textContent,
      artwork: [{ src: $('.sleeve img').src, sizes: '1294x1400', type: 'image/jpeg' }] });
  };
  const play = (i) => { if (i !== here || audio.error) { here = i; audio.src = songs[i].src; } start(); show(); meter(); };
  const toggle = () => { if (audio.error) play(here); else if (audio.paused) start(); else audio.pause(); };
  const step = (n) => { if (songs[here + n]) play(here + n); };
  if ('mediaSession' in navigator) [['play', start], ['pause', () => audio.pause()], ['previoustrack', () => step(-1)], ['nexttrack', () => step(1)]].forEach(([a, f]) => {
    try { navigator.mediaSession.setActionHandler(a, f); } catch (e) { /* not offered here */ }
  });
  big.addEventListener('click', toggle);
  back.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  slide.addEventListener('input', () => { dragging = true; meter(); });
  slide.addEventListener('change', () => { audio.currentTime = +slide.value; dragging = false; meter(); });
  ['play', 'pause'].forEach((e) => audio.addEventListener(e, show));
  ['timeupdate', 'durationchange', 'seeked'].forEach((e) => audio.addEventListener(e, meter));
  audio.addEventListener('ended', () => { if (songs[here + 1]) step(1); else show(); });
  audio.addEventListener('error', () => { if (started) { word.textContent = 'This song could not play here.'; show(); } else {
    box.hidden = true;
    document.querySelectorAll('.jump a[href="#listen"]').forEach((b) => { b.closest('li').hidden = true; });
  } });
  audio.preload = 'metadata'; audio.src = songs[0].src;
  deck.hidden = false; show(); meter();
})();

// Three quiet effects. Visitors with Reduce Motion on see none of them; the pictures themselves are never changed.
(function () {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const layer = (name) => {
    const c = document.createElement('canvas');
    c.className = name; c.setAttribute('aria-hidden', 'true');
    return c;
  };

  // Les: touch the white dragon and its green eyes glow for a moment. The light is made from the green of the eyes.
  const dragon = document.querySelector('.dragon'), face = dragon && dragon.querySelector('img');
  if (face && !still.matches) {
    const X = 480, Y = 250, W = 360, H = 180;          // the part of the picture that holds both eyes
    const glow = layer(''), touch = document.createElement('button');
    touch.type = 'button'; touch.setAttribute('aria-label', 'Make the dragon’s eyes glow');
    let ready = false, timer = 0;
    const light = () => {
      if (still.matches) return;
      if (!ready) {
        if (!face.naturalWidth) return;
        glow.width = W; glow.height = H;
        const g = glow.getContext('2d');
        g.drawImage(face, X, Y, W, H, 0, 0, W, H);
        const px = g.getImageData(0, 0, W, H), d = px.data;
        for (let i = 0; i < d.length; i += 4) {
          const green = d[i + 1] - Math.max(d[i], d[i + 2]), much = Math.min(1, Math.max(0, (green - 22) / 60));
          d[i] = 90 + d[i + 1] * .5; d[i + 1] = 255; d[i + 2] = 110 + d[i + 1] * .1; d[i + 3] = 235 * much;
        }
        g.putImageData(px, 0, 0); ready = true;
      }
      dragon.classList.add('lit');
      clearTimeout(timer); timer = setTimeout(() => dragon.classList.remove('lit'), 2200);
    };
    touch.addEventListener('click', light);
    touch.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') light(); });
    dragon.append(glow, touch);
    // by themselves: soon after he comes into view, then every few seconds while he stays there
    let again = 0;
    const byItself = () => { if (!document.hidden) light(); again = setTimeout(byItself, 6500); };
    new IntersectionObserver((e) => {
      clearTimeout(again);
      if (e[e.length - 1].isIntersecting) again = setTimeout(byItself, 700);
    }, { threshold: .45 }).observe(dragon);
  }

  // Greg: now and then one white feather drifts down the page.
  if (document.body.classList.contains('bg-greg') && !still.matches) {
    const f = layer('drift'), W = 150, H = 400;
    f.width = W; f.height = H;
    const g = f.getContext('2d');
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const shaft = (t) => [75 + 26 * Math.sin(t * 2.5 - .4) - 8, 12 + t * 376];     // 0 is the tip, 1 the end of the quill
    g.lineCap = 'round';
    for (let k = 0; k < 1500; k++) {                   // the vane: fine barbs, sweeping up towards the tip
      const t = .02 + .7 * rnd(), side = k % 2 ? 1 : -1, [x, y] = shaft(t);
      const wide = (side > 0 ? 40 : 30) * Math.pow(Math.sin(Math.PI * Math.min(1, t * .95 + .06)), .55) * (.93 + .07 * rnd());
      const shade = 232 + 23 * rnd() - (side > 0 ? 0 : 8);
      g.strokeStyle = 'rgba(' + shade + ',' + shade + ',' + (shade + 2) + ',.6)'; g.lineWidth = 1 + rnd();
      g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + side * wide * .6, y - 8, x + side * wide, y - 26 - 8 * rnd()); g.stroke();
    }
    for (let k = 0; k < 420; k++) {                    // the down near the quill: loose and curling
      const t = .66 + .2 * rnd(), side = k % 2 ? 1 : -1, [x, y] = shaft(t), long = (16 + 34 * rnd()) * (1.25 - (t - .66) * 3);
      g.strokeStyle = 'rgba(250,249,250,' + (.25 + .35 * rnd()) + ')'; g.lineWidth = .8;
      g.beginPath(); g.moveTo(x, y);
      g.bezierCurveTo(x + side * long * .5, y - 6, x + side * long, y + 14 * rnd(), x + side * long * (.8 + .4 * rnd()), y + 10 - 34 * rnd()); g.stroke();
    }
    g.strokeStyle = '#d9d2c6'; g.lineWidth = 2.4;
    g.beginPath(); for (let t = .04; t <= 1; t += .02) { const p = shaft(t); g.lineTo(p[0], p[1]); } g.stroke();
    g.strokeStyle = '#fffdf8'; g.lineWidth = 1; g.stroke();
    const fall = () => {
      if (still.matches) return;
      if (document.hidden) { setTimeout(fall, 8000); return; }
      const wide = innerWidth, high = innerHeight, last = 15000 + 3000 * Math.random(), turn = Math.random() < .5 ? 1 : -1;
      const sway = Math.min(90, wide * .16), x0 = sway + Math.random() * (wide - 2 * sway - 58);
      let from = 0;
      document.body.append(f);
      const step = (now) => {
        from = from || now;
        const p = (now - from) / last, a = p * Math.PI * 6.4;
        if (p >= 1 || still.matches) { f.remove(); if (!still.matches) setTimeout(fall, 22000 + 16000 * Math.random()); return; }
        const x = x0 + turn * sway * Math.sin(a), y = -190 + (high + 220) * p - 16 * Math.cos(a * 2);
        f.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + (turn * (38 * Math.cos(a) + 18)).toFixed(2) + 'deg) scaleX(' + (.82 + .18 * Math.cos(a * .7)).toFixed(3) + ')';
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    setTimeout(fall, 4000);
  }

  // Helen: a slow light passes along the string of pearls in the background picture.
  if (document.body.classList.contains('bg-helen') && !still.matches) {
    // where each pearl lies in the picture, and its size, as parts of the picture's width
    const pearls = [[5, 385, 45], [35, 455, 55], [75, 523, 56], [131, 580, 56], [210, 635, 56], [320, 661, 56], [427, 686, 57], [532, 672, 54],
      [635, 650, 54], [724, 592, 58], [801, 507, 59], [894, 420, 59], [977, 383, 57]].map((p) => p.map((v) => v / 1040));
    const c = layer('pearl-light'), g = c.getContext('2d'), LAST = 5200, REST = 6500;
    document.body.append(c);
    const lay = () => {                                // the same place and size as the background in backgrounds.css
      const w = document.documentElement.clientWidth, h = parseFloat(getComputedStyle(document.body, '::before').height) || innerHeight;
      const small = matchMedia('(max-width:640px)').matches, side = small ? 1.25 * h : Math.max(w, h), dpr = Math.min(2, devicePixelRatio || 1);
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
        c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.width = w + 'px'; c.style.height = h + 'px';
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      return [(w - side) * (small ? .46 : .5), small ? 0 : (h - side) * .3, side];
    };
    const pass = () => {
      if (still.matches) return;
      if (document.hidden) { setTimeout(pass, 4000); return; }
      let from = 0;
      const step = (now) => {
        from = from || now;
        const p = (now - from) / LAST, [left, top, side] = lay();
        if (p >= 1 || still.matches) { if (!still.matches) setTimeout(pass, REST); return; }
        const at = -2 + p * (pearls.length + 3);
        pearls.forEach(([px, py, pr], i) => {
          const s = Math.exp(-Math.pow((i - at) / 1.15, 2));
          if (s < .02) return;
          const x = left + px * side, y = top + py * side, r = pr * side, hx = x - r * .08, hy = y - r * .22;
          g.save(); g.beginPath(); g.arc(x, y, r * .97, 0, 7); g.clip();
          const m = g.createRadialGradient(hx, hy, 0, hx, hy, r * 1.15);
          m.addColorStop(0, 'rgba(255,255,255,' + s + ')'); m.addColorStop(.16, 'rgba(255,255,255,' + .8 * s + ')'); m.addColorStop(.42, 'rgba(255,246,240,' + .3 * s + ')'); m.addColorStop(1, 'rgba(255,236,240,0)');
          g.fillStyle = m; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore();
          const b = g.createRadialGradient(hx, hy, 0, hx, hy, r * 1.7);
          b.addColorStop(0, 'rgba(255,255,255,' + .3 * s + ')'); b.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = b; g.fillRect(x - 2 * r, y - 2 * r, 4 * r, 4 * r);
        });
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    setTimeout(pass, 1800);
  }
})();

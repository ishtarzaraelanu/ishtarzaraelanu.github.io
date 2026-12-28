/* Three card apps that share this one engine: The Crystal Tarot of Atlantis,
   The Wisdom Scrolls Oracle and The Mirror of Emotion Oracle.
   <main data-deck="tarot|scrolls|mirror"> says which app the page is. Each app draws
   only from its own deck. To add a spread, add it to SPREADS and to that deck's list. */
(function () {
  'use strict';
  var CARDS = window.VEIL_CARDS;
  var DECKS = {
    tarot: { name: 'The Crystal Tarot of Atlantis', pre: 't', back: 0, spreads: ['one', 'three', 'tree', 'light', 'roads', 'mind', 'celtic'] },
    scrolls: { name: 'The Wisdom Scrolls Oracle', pre: 's', back: 1, spreads: ['scroll', 'ponder', 'three', 'tree', 'light', 'roads', 'mind', 'celtic'] },
    mirror: { name: 'The Mirror of Emotion Oracle', pre: 'm', back: 2, spreads: ['emotion', 'both', 'three', 'tree', 'light', 'roads', 'mind', 'celtic'] }
  };
  var SPREADS = {
    one: { name: 'One Card', slots: ['Your card'] },
    scroll: { name: 'One Scroll', slots: ['Your scroll'] },
    ponder: { name: 'Three to Ponder', slots: ['First scroll', 'Second scroll', 'Third scroll'] },
    emotion: { name: 'One Emotion', slots: ['Your emotion or state of being'] },
    both: { name: 'Celebrate and Work On', slots: ['To celebrate', 'To work on'] },
    three: { name: 'Past, Present, Future', slots: ['Past', 'Present', 'Future'] },
    tree: { name: 'Cosmic Tree', slots: ['Roots', 'Trunk', 'Branches', 'Crown'] },
    light: { name: 'Black Light, White Light', slots: ['The shadow', 'The light', 'What joins them'] },
    roads: { name: 'Crossroads', slots: ['First path', 'Second path', 'Advice for the first path', 'Advice for the second path'] },
    mind: { name: 'Mind, Body, Spirit', slots: ['Mind', 'Body', 'Spirit'] },
    celtic: { name: 'Celtic Cross', slots: ['Present', 'Challenge', 'Foundation', 'Recent past', 'Above you', 'Near future', 'Yourself', 'Around you', 'Hopes and fears', 'Outcome'] }
  };
  var main = document.querySelector('main[data-deck]');
  if (!main || !CARDS) return;
  var home = main.getAttribute('data-deck');
  var $ = function (id) { return document.getElementById(id); };
  var state = { spread: DECKS[home].spreads[0], reversals: true, extras: true, drawn: [] };

  /* ---------- small helpers ---------- */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function rand(n) {                       // fair random whole number, 0 to n-1
    var a = new Uint32Array(1), top = Math.floor(4294967296 / n) * n;
    do { crypto.getRandomValues(a); } while (a[0] >= top);
    return a[0] % n;
  }
  function isExtra(deck, i) { return deck === 'tarot' && i >= 78; }
  /* Yes, No, Maybe and Upgrade are the answer itself, so they are never reversed. */
  function isAnswer(deck, i) { return CARDS[deck][i].g === 'Easter eggs'; }
  function card(d) { return CARDS[d.deck][d.i]; }
  function title(d) { return card(d).n; }
  function way(d) { return d.rev ? 'Reversed' : 'Upright'; }

  /* ---------- pictures: nine cards to a sheet ---------- */
  var W = 600, H = 1036;
  function picture(d) {
    var c = el('canvas', 'art' + (d.rev ? ' rev' : ''));
    c.width = W; c.height = H;
    var img = new Image(), n = Math.floor(d.i / 9) + 1, k = d.i % 9;
    img.onload = function () {
      c.getContext('2d').drawImage(img, k % 3 * W, Math.floor(k / 3) * H, W, H, 0, 0, W, H);
      c.classList.add('ready');
    };
    img.onerror = function () {
      var x = c.getContext('2d');
      x.fillStyle = '#F1F5F9'; x.font = '44px Orbitron, sans-serif'; x.textAlign = 'center';
      x.fillText(title(d), W / 2, H / 2, W - 60);
      c.classList.add('ready');
    };
    img.src = 'cards/' + DECKS[d.deck].pre + (n < 10 ? '0' : '') + n + '.webp';
    return c;
  }

  /* ---------- the words for a card ---------- */
  function words(d, box) {
    var c = card(d);
    function p(label, text, cls) {
      var e = el('p', cls);
      if (label) e.appendChild(el('b', null, label + ' '));
      e.appendChild(document.createTextNode(text));
      box.appendChild(e);
    }
    if (c.s) p('', c.s, 'theme');
    if (c.t) c.t.forEach(function (t) { p('', t); });
    if (c.u) p(way(d) + ':', d.rev ? c.r : c.u);
    if (c.w) {
      if (d.rev && c.x) p('Reversed:', c.x); else p(c.x ? 'Upright:' : '', c.w);
      if (c.draft) p('', 'Draft write-up from the book', 'draft');
    }
    if (c.c) p(c.c.indexOf('|') < 0 ? 'Crystal:' : 'Crystals:', c.c);
    if (c.a) p('Special Assistance:', c.a);
    if (c.k) p('', c.k);
    if (c.p) c.p.forEach(function (t) { p('', t); });
    if (d.deck === 'mirror' && !(state.spread === 'both' && d.label)) p('', 'Celebrate or work on this emotion or state of being.');
  }

  /* ---------- drawing ---------- */
  function draw() {
    var left = [];
    CARDS[home].forEach(function (c, i) {
      if (!state.extras && isExtra(home, i)) return;
      if (!state.drawn.some(function (d) { return d.i === i; })) left.push(i);
    });
    var i = left[rand(left.length)];
    return { deck: home, i: i, rev: state.reversals && !isAnswer(home, i) && rand(2) === 1 };
  }
  function deal() {
    var s = SPREADS[state.spread];
    state.drawn = [];
    s.slots.forEach(function (label) {
      var d = draw();
      d.label = label; d.up = false;
      state.drawn.push(d);
    });
    layout(); keep();
    $('table').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  /* ---------- the table ---------- */
  function cardButton(d, n) {
    var b = el('button', 'card'), inner = el('span', 'inner');
    b.type = 'button';
    inner.appendChild(el('span', 'face back b' + DECKS[d.deck].back));
    var front = el('span', 'face front'); front.appendChild(picture(d)); inner.appendChild(front);
    b.appendChild(inner);
    function name() {
      b.setAttribute('aria-label', d.label + ': ' + (d.up ? title(d) + (isAnswer(d.deck, d.i) ? '' : ', ' + way(d)) + '. Open the card.' : 'face down. Turn it over.'));
    }
    name();
    b.addEventListener('click', function () { if (d.up) { open(d); } else { turn(d); } });
    d.button = b;
    d.show = function () { d.up = true; b.classList.add('up'); name(); };
    return b;
  }
  function slot(d, n, celtic) {
    var s = el('div', 'slot s' + (n + 1));
    s.appendChild(cardButton(d, n));
    s.appendChild(el('span', 'pos', (celtic ? (n + 1) + '. ' : '') + d.label));
    return s;
  }
  function layout() {
    var t = $('spread'), celtic = state.spread === 'celtic';
    t.textContent = '';
    t.className = 'spread ' + state.spread;
    if (celtic) {
      var cross = el('div', 'cross'), staff = el('div', 'staff');
      state.drawn.forEach(function (d, n) { (n < 6 ? cross : staff).appendChild(slot(d, n, true)); });
      t.appendChild(cross); t.appendChild(staff);
    } else {
      state.drawn.forEach(function (d, n) { t.appendChild(slot(d, n, false)); });
    }
    $('table').hidden = false;
    $('entries').textContent = '';
    status();
  }
  function status() {
    var left = state.drawn.filter(function (d) { return !d.up; }).length;
    $('hint').textContent = left ? 'Tap a card to turn it over.' : 'Tap a card to see it larger.';
    $('all').hidden = left < 2;
    $('go').textContent = 'Shuffle and draw again';
  }
  function turn(d) { d.show(); dust([d]); entries(); status(); keep(); }

  /* Fairy dust: sparkles in the deck's own metal float up from a card as it turns (colours in cards.css).
     Turning a whole spread shares the sparkles out, so it stays light. None with Reduce Motion on. */
  function between(a, b) { return a + Math.random() * (b - a); }
  function dust(turned) {
    if (!turned.length || !document.body.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var box = el('div', 'dust'), each = turned.length === 1 ? 26 : Math.max(7, Math.round(56 / turned.length)), left = 0;
    box.setAttribute('aria-hidden', 'true');
    turned.forEach(function (d) {
      var r = d.button.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      for (var n = 0; n < each; n++) {
        var s = el('i', 'd' + (n % 3)), size = between(7, turned.length === 1 ? 20 : 15), side = n % 4;
        var drift = between(-30, 30), rise = between(50, 150), spin = between(-120, 120);
        s.style.width = s.style.height = size + 'px';
        s.style.left = (side === 0 ? r.left : side === 1 ? r.right : between(r.left, r.right)) + between(-6, 6) + 'px';
        s.style.top = (side < 2 ? between(r.top, r.bottom) : side === 2 ? r.top : between(r.top, r.bottom)) + 'px';
        box.appendChild(s); left++;
        s.animate([
          { transform: 'translate(-50%,-50%) scale(0)', opacity: 0 },
          { transform: 'translate(calc(-50% + ' + drift * .3 + 'px),calc(-50% - ' + rise * .25 + 'px)) scale(1) rotate(' + spin * .3 + 'deg)', opacity: 1, offset: .22 },
          { transform: 'translate(calc(-50% + ' + drift * .8 + 'px),calc(-50% - ' + rise * .65 + 'px)) scale(.6) rotate(' + spin * .7 + 'deg)', opacity: .95, offset: .6 },
          { transform: 'translate(calc(-50% + ' + drift + 'px),calc(-50% - ' + rise + 'px)) scale(0) rotate(' + spin + 'deg)', opacity: 0 }
        ], { duration: between(900, 1600), delay: between(120, 420), easing: 'ease-out', fill: 'both' }).onfinish = function () { if (!--left) box.remove(); };
      }
    });
    if (left) document.body.appendChild(box);
  }

  /* The reading stays on the table when someone opens another app and comes back. */
  function keep() {
    try {
      sessionStorage.setItem('veil-' + home, JSON.stringify({ spread: state.spread, drawn: state.drawn.map(function (d) { return [d.i, d.rev, d.up]; }) }));
    } catch (e) { /* storage is off: nothing to keep */ }
  }
  function restore() {
    try {
      var k = JSON.parse(sessionStorage.getItem('veil-' + home)), s = k && SPREADS[k.spread];
      if (!s || DECKS[home].spreads.indexOf(k.spread) < 0 || k.drawn.length !== s.slots.length) return;
      if (!k.drawn.every(function (x) { return CARDS[home][x[0]]; })) return;
      state.spread = k.spread;
      state.drawn = k.drawn.map(function (x, n) { return { deck: home, i: x[0], rev: !!x[1] && !isAnswer(home, x[0]), label: s.slots[n], up: false }; });
      layout();
      k.drawn.forEach(function (x, n) { if (x[2]) state.drawn[n].show(); });
      entries(); status();
    } catch (e) { /* nothing kept */ }
  }

  /* ---------- the reading, in words ---------- */
  function entries() {
    var box = $('entries');
    state.drawn.forEach(function (d, n) {
      if (!d.up || d.entry) return;
      var a = d.entry = el('article', 'entry');
      a.appendChild(el('p', 'where', d.label));
      a.appendChild(el('h3', null, title(d) + (d.rev ? ', reversed' : '')));
      words(d, a);
      var next = null;
      for (var i = n + 1; i < state.drawn.length && !next; i++) next = state.drawn[i].entry || null;
      box.insertBefore(a, next);
    });
  }
  /* ---------- one card, large ---------- */
  var dlg = $('big');
  function open(d) {
    var body = $('bigbody');
    function fill(d) {
      /* Yes, No, Maybe and Upgrade are the whole answer: no line about the book */
      if ($('bookline')) $('bookline').hidden = isAnswer(d.deck, d.i);
      body.textContent = '';
      var pic = el('div', 'bigpic'); pic.appendChild(picture(d));
      var t = el('div', 'bigwords');
      t.appendChild(el('p', 'where', (d.label ? d.label + ' · ' : '') + DECKS[d.deck].name));
      var h = el('h2', null, title(d)); h.id = 'bigname'; t.appendChild(h);
      if (!isAnswer(d.deck, d.i)) t.appendChild(el('p', 'way', way(d)));
      words(d, t);
      if (d.look && !isAnswer(d.deck, d.i)) {
        var b = el('button', 'chip', d.rev ? 'Turn it upright' : 'Turn it to reversed');
        b.type = 'button';
        b.addEventListener('click', function () {
          fill({ deck: d.deck, i: d.i, rev: !d.rev, look: true }); body.querySelector('.chip').focus();
        });
        t.appendChild(b);
      }
      body.appendChild(pic); body.appendChild(t);
    }
    fill(d);
    dlg.showModal(); dlg.scrollTop = 0;
  }
  $('close').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

  /* ---------- choices ---------- */
  function press(b, on) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  restore();
  DECKS[home].spreads.forEach(function (k) {
    var b = el('button', 'chip', SPREADS[k].name);
    b.type = 'button'; press(b, k === state.spread);
    b.addEventListener('click', function () {
      state.spread = k;
      Array.prototype.forEach.call($('spreads').children, function (x) { press(x, x === b); });
    });
    $('spreads').appendChild(b);
  });
  $('reversals').addEventListener('change', function () { state.reversals = this.checked; });
  if ($('extras')) $('extras').addEventListener('change', function () { state.extras = this.checked; });
  $('go').addEventListener('click', deal);
  $('all').addEventListener('click', function () {
    var down = state.drawn.filter(function (d) { return !d.up; });
    down.forEach(function (d) { d.show(); }); dust(down); entries(); status(); keep();
  });

  /* ---------- look up any card of this deck ---------- */
  function look(i) { open({ deck: home, i: i, rev: false, look: true }); }
  var sel = $('look'), groups = {};
  if (sel.tagName === 'SELECT') {
    CARDS[home].forEach(function (c, i) {
      var o = el('option', null, c.n); o.value = i;
      var into = sel;
      if (c.g) {
        if (!groups[c.g]) { groups[c.g] = el('optgroup'); groups[c.g].label = c.g; sel.appendChild(groups[c.g]); }
        into = groups[c.g];
      }
      into.appendChild(o);
    });
    $('lookgo').addEventListener('click', function () { if (sel.value !== '') look(+sel.value); });
  } else {                                 // Mirror and Scrolls: every card by name, one tap
    CARDS[home].forEach(function (c, i) {
      var b = el('button', 'chip', c.n); b.type = 'button';
      b.addEventListener('click', function () { look(i); });
      sel.appendChild(b);
    });
  }
}());

/* A reading on YouTube that plays on this page (crystaltarot.html, #helen).
   Nothing is asked of YouTube until the tap. The frame stays dark while the player loads, and Close takes the player away. */
(function () {
  'use strict';
  var part = document.getElementById('helen');
  if (!part) return;
  var row = part.querySelector('.chips'), name = part.getAttribute('data-name'), frame = null, wait = 0;
  var play = document.createElement('button'), box = document.createElement('div'), note = document.createElement('p'), close = document.createElement('button');
  play.type = close.type = 'button'; play.className = 'btn'; close.className = 'chip';
  play.textContent = 'Watch Here'; close.textContent = 'Close the Reading';
  play.setAttribute('aria-label', 'Watch here: ' + name);
  box.className = 'frame player'; box.hidden = true; close.hidden = true;
  note.setAttribute('role', 'status'); box.appendChild(note);
  row.insertBefore(play, row.firstChild); row.appendChild(close); part.insertBefore(box, row);

  function clear() { clearTimeout(wait); if (frame) { frame.remove(); frame = null; } }
  function shown() { if (frame) frame.className = 'on'; }

  play.addEventListener('click', function () {
    clear();
    note.textContent = 'Opening the reading…';
    box.hidden = false; close.hidden = false; play.hidden = true;
    frame = document.createElement('iframe');
    frame.title = name + ', YouTube player';
    frame.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.addEventListener('load', shown);
    frame.src = 'https://www.youtube-nocookie.com/embed/' + part.getAttribute('data-video') + '?autoplay=1&playsinline=1&rel=0';
    box.appendChild(frame);
    wait = setTimeout(shown, 6000);
    close.focus({ preventScroll: true });
  });
  close.addEventListener('click', function () { clear(); box.hidden = true; close.hidden = true; play.hidden = false; play.focus({ preventScroll: true }); });

  /* The private preview does not let other sites open inside it. The live site does. */
  document.addEventListener('securitypolicyviolation', function (e) {
    if (!frame || !/^(frame|child|default)-src/.test(e.effectiveDirective || e.violatedDirective)) return;
    clear();
    note.textContent = 'This plays on the live site, not in the preview. For now, use “Open on YouTube”.';
  });
})();

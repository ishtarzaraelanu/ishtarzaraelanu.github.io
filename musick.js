/* The Atlantis Ascension: one player for every song on the page.
   The songs are the list items in the page. To add one, copy a list item and change its words and links:
   data-song is the address of its sound file on the Internet Archive. The player finds it by itself.
   Nothing is asked of the Archive until the first tap. */
(function () {
  'use strict';
  var box = document.querySelector('.jukebox');
  if (!box || typeof Audio === 'undefined') return;
  var rows = Array.prototype.slice.call(box.querySelectorAll('li[data-song]'));
  if (!rows.length) return;
  var $ = function (c) { return box.querySelector(c); };
  var deck = $('.deck'), orb = $('.orb'), prev = $('.prev'), next = $('.next'), seek = $('.seek'),
    title = $('.now-title'), bank = $('.now-bank'), at = $('.at'), left = $('.of'), note = $('.deck-note');
  /* The feathers behind the page shimmer while a song plays (backgrounds.css) */
  var shimmer = document.createElement('div');
  shimmer.className = 'shimmer'; shimmer.setAttribute('aria-hidden', 'true');
  shimmer.appendChild(document.createElement('i')); shimmer.appendChild(document.createElement('i'));
  document.body.insertBefore(shimmer, document.body.firstChild);
  var audio = new Audio(), here = 0, loaded = -1, dragging = false;
  audio.preload = 'none';

  var songs = rows.map(function (li, i) {
    var name = li.querySelector('h3').textContent.replace(/^\d+\.\s*/, '');
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'key'; b.setAttribute('aria-label', 'Play ' + name);
    b.addEventListener('click', function () { if (here === i && loaded === i) toggle(); else play(i); });
    li.insertBefore(b, li.firstChild);
    return { li: li, key: b, name: name, src: li.getAttribute('data-song'), time: li.querySelector('time').textContent,
      bank: li.closest('section').querySelector('h2').textContent, page: li.querySelector('a.archive').href };
  });

  function clock(s) {
    s = Math.max(0, Math.floor(s || 0));
    var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (x < 10 ? '0' : '') + x;
  }
  function show() {
    var s = songs[here], on = loaded === here && !audio.paused && !audio.error;
    title.textContent = s.name; bank.textContent = s.bank;
    deck.classList.toggle('on', on); shimmer.classList.toggle('on', on);
    orb.setAttribute('aria-label', (on ? 'Pause ' : 'Play ') + s.name);
    songs.forEach(function (o, i) {
      var me = i === here && loaded === i;
      o.li.classList.toggle('lit', me); o.li.classList.toggle('on', me && on);
      if (me) o.li.setAttribute('aria-current', 'true'); else o.li.removeAttribute('aria-current');
      o.key.setAttribute('aria-label', (me && on ? 'Pause ' : 'Play ') + o.name);
    });
    prev.disabled = here === 0; next.disabled = here === songs.length - 1;
  }
  function meter() {
    var d = audio.duration, known = isFinite(d) && d > 0, t = loaded === here ? audio.currentTime : 0;
    if (!dragging) { seek.max = known ? Math.floor(d) : 100; seek.value = known ? Math.floor(t) : 0; }
    seek.disabled = !known || loaded !== here;
    var v = dragging ? +seek.value : t;
    at.textContent = clock(v);
    left.textContent = known && loaded === here ? clock(d) : songs[here].time;
    seek.setAttribute('aria-valuetext', at.textContent + ' of ' + left.textContent);
    deck.style.setProperty('--done', known ? (v / d * 100).toFixed(2) + '%' : '0%');
  }
  function say(text, link) {
    note.textContent = text || '';
    if (link) { var a = document.createElement('a'); a.href = link; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Open it on the Archive'; note.appendChild(document.createTextNode(' ')); note.appendChild(a); }
  }
  function start() {
    var p = audio.play();
    if (p) p.catch(function (e) { if (e && e.name === 'NotAllowedError') { say('Tap play to start.'); show(); } });
  }
  function play(i) {
    here = i; loaded = i; say('');
    audio.src = songs[i].src;
    deck.classList.add('wait');
    start(); show(); meter(); tell();
  }
  function toggle() {
    if (loaded !== here || audio.error) return play(here);
    if (audio.paused) start(); else audio.pause();
  }
  function step(n) { var i = here + n; if (i >= 0 && i < songs.length) play(i); }

  /* Song name and buttons on a phone's lock screen */
  function tell() {
    if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: songs[here].name, artist: 'Ishtar Zarael Anu', album: songs[here].bank,
      artwork: [{ src: new URL('atlantis-ascension-logo.webp', location.href).href, sizes: '900x1041', type: 'image/webp' }] });
  }
  if ('mediaSession' in navigator) [['play', function () { start(); }], ['pause', function () { audio.pause(); }], ['previoustrack', function () { step(-1); }], ['nexttrack', function () { step(1); }]].forEach(function (a) {
    try { navigator.mediaSession.setActionHandler(a[0], a[1]); } catch (e) { /* not offered here */ }
  });

  orb.addEventListener('click', toggle);
  prev.addEventListener('click', function () { step(-1); });
  next.addEventListener('click', function () { step(1); });
  seek.addEventListener('input', function () { dragging = true; meter(); });
  seek.addEventListener('change', function () { audio.currentTime = +seek.value; dragging = false; meter(); });
  ['play', 'pause'].forEach(function (e) { audio.addEventListener(e, show); });
  ['timeupdate', 'durationchange', 'seeked'].forEach(function (e) { audio.addEventListener(e, meter); });
  audio.addEventListener('waiting', function () { deck.classList.add('wait'); });
  audio.addEventListener('playing', function () { deck.classList.remove('wait'); say(''); });
  audio.addEventListener('ended', function () { if (here < songs.length - 1) step(1); else show(); });
  audio.addEventListener('error', function () { deck.classList.remove('wait'); show(); say('This song could not play here.', songs[here].page); });

  deck.hidden = false; box.classList.add('ready');
  show(); meter();
})();

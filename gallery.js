/* Art Gallery: "Digital Transmutation" at the top plays silently by itself (the film has no sound), with no title or button.
   Tapping the film pauses it and tapping again plays it. For visitors with Reduce Motion on, it stays on a still picture until they tap it. */
(function () {
  'use strict';
  var film = document.querySelector('.film video');
  if (!film) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, wanted = !still, STILL_AT = 10;

  function play() { var p = film.play(); if (p) p.catch(function () {}); }
  function toggle() { wanted = film.paused; if (wanted) play(); else film.pause(); }

  film.removeAttribute('controls');
  film.muted = true;
  film.tabIndex = 0;
  film.addEventListener('click', toggle);
  film.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); } });

  if (still) {
    film.preload = 'auto';
    if (film.readyState > 0) film.currentTime = STILL_AT;
    else film.addEventListener('loadedmetadata', function () { film.currentTime = STILL_AT; }, { once: true });
  }
  /* It rests while it is off the screen */
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) {
    if (!e[e.length - 1].isIntersecting) film.pause(); else if (wanted) play();
  }).observe(film);
  else if (wanted) play();
})();
/* Page menus, on every page that has one: touching an option sends up silver sparkles, then the menu closes and the visitor goes there.
   With Reduce Motion on there are no sparkles and no wait. */
(function () {
  'use strict';
  var calm = matchMedia('(prefers-reduced-motion: reduce)'), WAIT = 480;

  function between(a, b) { return a + Math.random() * (b - a); }

  function sparkle(x, y, wide) {
    var dust = document.createElement('div'), left = 26;
    dust.className = 'dust';
    dust.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dust);
    for (var n = left; n--;) {
      var s = document.createElement('i'), size = between(7, 20), drift = between(-34, 34), rise = between(70, 190), turn = between(-120, 120);
      s.className = 'd' + (n % 3);
      s.style.width = s.style.height = size + 'px';
      s.style.left = x + between(-wide, wide) + 'px';
      s.style.top = y + between(-12, 12) + 'px';
      dust.appendChild(s);
      s.animate([
        { transform: 'translate(-50%,-50%) scale(0)', opacity: 0 },
        { transform: 'translate(calc(-50% + ' + drift * .3 + 'px),calc(-50% - ' + rise * .25 + 'px)) scale(1) rotate(' + turn * .3 + 'deg)', opacity: 1, offset: .22 },
        { transform: 'translate(calc(-50% + ' + drift * .8 + 'px),calc(-50% - ' + rise * .65 + 'px)) scale(.6) rotate(' + turn * .7 + 'deg)', opacity: .95, offset: .6 },
        { transform: 'translate(calc(-50% + ' + drift + 'px),calc(-50% - ' + rise + 'px)) scale(0) rotate(' + turn + 'deg)', opacity: 0 }
      ], { duration: between(900, 1600), delay: between(0, 220), easing: 'ease-out', fill: 'both' }).onfinish = function () { if (!--left) dust.remove(); };
    }
  }

  document.querySelectorAll('.rooms details').forEach(function (menu) {
    var going = 0;
    menu.addEventListener('click', function (e) {
      var link = e.target.closest('a');
      if (!link) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (calm.matches || !link.animate) { menu.open = false; return; }
      e.preventDefault();
      var r = link.getBoundingClientRect(), byKey = !e.detail;
      sparkle(byKey ? r.left + 60 : e.clientX, byKey ? r.top + r.height / 2 : e.clientY, 46);
      clearTimeout(going);
      going = setTimeout(function () { menu.open = false; location.href = link.href; }, WAIT);
    });
    menu.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
  });
})();

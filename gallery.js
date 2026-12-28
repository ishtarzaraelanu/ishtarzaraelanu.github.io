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

  /* Portals: the link buttons send up silver stars, then open as usual */
  document.querySelectorAll('.uranus .tile').forEach(function (link) {
    var going = 0, ready = false;
    link.addEventListener('click', function (e) {
      if (ready || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || calm.matches || !link.animate) return;
      e.preventDefault();
      var r = link.getBoundingClientRect(), byKey = !e.detail;
      sparkle(byKey ? r.left + r.width / 2 : e.clientX, byKey ? r.top + r.height / 2 : e.clientY, 70);
      clearTimeout(going);
      going = setTimeout(function () { ready = true; link.click(); ready = false; }, WAIT);
    });
  });
})();
/* Art Gallery: light slides across the silver frame of a touched picture, then the picture opens.
   Evolutions: touching any stage opens the piece and melts it from its first version into its last. The pictures themselves are never changed:
   whenever a melt is over, the page shows the picture itself. Touch it to hold the melt, touch again to go on.
   Next and Previous also play the melt when they lead into another evolution. Inside one, they show each version still.
   With Reduce Motion on, pictures simply open. */
(function () {
  'use strict';
  var room = document.querySelector('.fx-art main');
  if (!room) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)'), WAIT = 560, HOLD = 1300, MELT = 2600, going = 0, asked = 0;

  function gleam(link) {
    if (calm.matches || link.querySelector('.gleam')) return;
    var g = document.createElement('i');
    g.className = 'gleam';
    link.appendChild(g);
    setTimeout(function () { g.remove(); }, 1000);
  }
  function framed(e) { return e.target.closest ? e.target.closest('figure>a') : null; }
  room.addEventListener('pointerdown', function (e) { var a = framed(e); if (a) gleam(a); });
  room.addEventListener('pointerover', function (e) {
    var a = framed(e);
    if (a && e.pointerType === 'mouse' && !a.contains(e.relatedTarget)) gleam(a);
  });

  room.addEventListener('click', function (e) {
    var a = framed(e);
    if (!a || e.defaultPrevented || calm.matches || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!/^#v\d+$/.test(a.getAttribute('href') || '')) return;
    e.preventDefault();
    gleam(a);
    var set = a.closest('.evo'), ready = set ? melt.prepare(set) : null;
    clearTimeout(going);
    going = setTimeout(function () { show(a.getAttribute('href'), ready, a.parentNode.id); }, WAIT);
  });

  /* Opens a picture: with its melt when its evolution is ready, otherwise as it is */
  function show(href, ready, from) {
    var me = ++asked, open = function () { if (me === asked) location.hash = href; };
    if (!ready) { open(); return; }
    var late = new Promise(function (r) { setTimeout(r, 2500); });
    Promise.race([ready, late]).then(function (stages) { if (me === asked && (!stages || !melt.play(stages, from))) open(); }).catch(open);
  }
  addEventListener('hashchange', function () { asked++; });

  function evolution(hash) { var a = room.querySelector('.evo figure>a[href="' + hash + '"]'); return a ? a.closest('.evo') : null; }
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.view .btn') : null, to = b ? b.getAttribute('href') : '';
    if (!/^#v\d+$/.test(to) || e.defaultPrevented || calm.matches || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var set = evolution(to);
    if (!set || set === evolution('#' + b.closest('.view').id)) return;
    e.preventDefault();
    show(to, melt.prepare(set), room.querySelector('.evo figure>a[href="' + to + '"]').parentNode.id);
  });

  /* The melt is drawn on one canvas that is used again each time */
  var melt = (function () {
    var canvas, gl, at = {}, run = 0, stop = null;
    var VERTEX = 'attribute vec2 p;varying vec2 q;void main(){q=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
    var PIXEL = 'precision highp float;varying vec2 q;uniform sampler2D a,b;uniform vec2 sa,sb;uniform float t,seed;' +
      'float h(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7))+seed)*43758.5453);}' +
      'float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
      'float w(vec2 v){return n(v)*.55+n(v*2.1+7.)*.3+n(v*4.3+3.)*.15;}' +
      'vec4 pic(sampler2D s,vec2 u){vec2 i=step(vec2(0.),u)*step(u,vec2(1.));return texture2D(s,clamp(u,0.,1.))*i.x*i.y;}' +
      'void main(){' +
      'float drip=w(vec2(q.x*9.,q.y*1.4)),line=q.y*.55+drip*.75-.15;' +            /* wax runs from the top, in uneven streams */
      'float k=smoothstep(t*1.5-.32,t*1.5-.02,line);' +                             /* how much of the older version is left here */
      'float go=smoothstep(0.,1.,t);' +
      'vec2 ua=(q-.5)*sa+.5,ub=(q-.5)*sb+.5;' +
      'ua.y-=(1.-k)*(.05+.16*drip)*(1.-step(1.,1.-t))+go*.03*drip;ua.x+=(w(q*5.)-.5)*.05*(1.-k)*step(.0001,t);' +
      'ub.y-=k*.05*drip*step(t,.9999);' +
      'vec4 c=mix(pic(b,ub),pic(a,ua),k);' +
      'float rim=k*(1.-k)*4.;c.rgb+=vec3(.35,.62,.68)*rim*rim*.22*c.a;' +            /* a thin glow where one becomes the other */
      'gl_FragColor=c;}';

    function begin() {
      if (canvas) return !gl.isContextLost();
      canvas = document.createElement('canvas');
      canvas.className = 'melt';
      gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false });
      if (!gl) { canvas = null; return false; }
      var prog = gl.createProgram();
      [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, PIXEL]].forEach(function (s) {
        var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); gl.attachShader(prog, o);
      });
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas = null; return false; }
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p');
      gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
      ['a', 'b', 'sa', 'sb', 't', 'seed'].forEach(function (u) { at[u] = gl.getUniformLocation(prog, u); });
      return true;
    }

    /* Cuts each stage out of its sheet, using the same numbers as the style sheet */
    function prepare(set) {
      return Promise.all(Array.prototype.map.call(set.querySelectorAll('figure'), function (fig) {
        var pic = fig.querySelector('.pic'), css = getComputedStyle(pic), url = /url\("?([^")]+)/.exec(css.backgroundImage)[1],
          size = css.backgroundSize.split(' ').map(parseFloat), pos = css.backgroundPosition.split(' ').map(parseFloat);
        return new Promise(function (done, fail) {
          var sheet = new Image();
          sheet.onerror = fail;
          sheet.onload = function () {
            var W = sheet.naturalWidth, H = sheet.naturalHeight, w = W * 100 / size[0], h = H * 100 / size[1],
              cut = document.createElement('canvas'), k = Math.min(1, 1400 / Math.max(w, h));
            cut.width = Math.round(w * k); cut.height = Math.round(h * k);
            cut.getContext('2d').drawImage(sheet, (W - w) * pos[0] / 100, (H - h) * pos[1] / 100, w, h, 0, 0, cut.width, cut.height);
            done({ cut: cut, r: w / h, name: fig.querySelector('strong').textContent, view: fig.querySelector('a').getAttribute('href').slice(1) });
          };
          sheet.src = url;
        });
      }));
    }

    function play(stages, from) {
      if (stages.length < 2 || !begin()) return false;
      if (stop) stop();
      var last = stages[stages.length - 1], view = document.getElementById(last.view), pic = view.querySelector('.pic'),
        words = view.querySelector('p'), said = words.textContent, me = ++run, clock = 0, before = 0, held = false, shown = -1;
      var sharp = Math.min(devicePixelRatio || 1, 2);
      function box(s) { var w = Math.min(innerWidth * .94, s.r * (innerHeight - 150)); return [w, w / s.r]; }

      var skins = stages.map(function (s) {
        var x = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, x);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s.cut);
        [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]
          .forEach(function (o) { gl.texParameteri(gl.TEXTURE_2D, o[0], o[1]); });
        return x;
      });
      var most = [0, 0];
      stages.forEach(function (s) { var b = box(s); most = [Math.max(most[0], b[0]), Math.max(most[1], b[1])]; });
      canvas.width = Math.round(most[0] * sharp); canvas.height = Math.round(most[1] * sharp);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1i(at.a, 0); gl.uniform1i(at.b, 1);

      function draw(i, t) {
        var j = Math.min(i + 1, stages.length - 1), A = box(stages[i]), B = box(stages[j]), g = t * t * (3 - 2 * t),
          C = [A[0] + (B[0] - A[0]) * g, A[1] + (B[1] - A[1]) * g], name = t < .5 ? i : j;
        canvas.style.width = C[0] + 'px'; canvas.style.height = C[1] + 'px';
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, skins[i]);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, skins[j]);
        gl.uniform2f(at.sa, C[0] / A[0], C[1] / A[1]); gl.uniform2f(at.sb, C[0] / B[0], C[1] / B[1]);
        gl.uniform1f(at.t, t); gl.uniform1f(at.seed, i * 1.7);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (name !== shown) { shown = name; words.textContent = stages[name].name; }
      }
      function end() {
        if (me === run) run++;
        stop = null;
        canvas.remove(); pic.hidden = false; words.textContent = said;
        skins.forEach(function (x) { gl.deleteTexture(x); });
        removeEventListener('hashchange', moved);
      }
      function moved() { if (location.hash !== '#' + last.view) { if (me === run) end(); view.removeEventListener('click', back, true); } }
      function back(e) {                                                  /* Close goes back to the picture that was touched */
        var a = e.target.closest('a');
        if (a && a.getAttribute('href').indexOf('#p') === 0) { e.preventDefault(); end2(); location.hash = '#' + from; }
      }
      function end2() { view.removeEventListener('click', back, true); if (me === run) end(); }
      function frame(now) {
        if (me !== run) return;
        if (before && !held) clock += Math.min(now - before, 60);
        before = now;
        var step = HOLD + MELT, i = Math.floor(clock / step), t = Math.max(0, clock % step - HOLD) / MELT;
        if (i >= stages.length - 1) { end(); return; }
        draw(i, t);
        requestAnimationFrame(frame);
      }
      stop = end2;
      canvas.onclick = function () { held = !held; };
      pic.hidden = true;
      view.insertBefore(canvas, pic);
      view.addEventListener('click', back, true);
      draw(0, 0);
      location.hash = '#' + last.view;
      addEventListener('hashchange', moved);
      requestAnimationFrame(frame);
      return true;
    }
    return { prepare: prepare, play: play };
  })();
})();

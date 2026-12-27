/* Musick page: a "Listen here" button on every song opens the Internet Archive's player on this page.
   The address comes from the song's own "On the Archive" link, so a new song gets its button by itself.
   Nothing is asked of the Archive until the tap, and closing takes the player away, which stops the musick. */
(function () {
  'use strict';
  var DETAILS = 'https://archive.org/details/', EMBED = 'https://archive.org/embed/';
  if (typeof HTMLDialogElement === 'undefined') return;

  var box = document.createElement('dialog');
  box.className = 'reader listen';
  box.setAttribute('aria-labelledby', 'reader-title');
  box.innerHTML = '<div class="reader-bar"><h2 id="reader-title"></h2>' +
    '<a class="btn" target="_blank" rel="noopener">Open on the Archive</a>' +
    '<button class="btn" type="button">Close</button></div>' +
    '<div class="reader-page"><p class="reader-note" role="status"></p></div>';
  document.body.appendChild(box);
  var title = box.querySelector('h2'), out = box.querySelector('a'), page = box.querySelector('.reader-page'), note = box.querySelector('.reader-note');
  var frame = null;

  function removeFrame() { if (frame) { frame.remove(); frame = null; } }

  function open(name, id) {
    removeFrame();
    title.textContent = name;
    out.href = DETAILS + id;
    note.hidden = true;
    frame = document.createElement('iframe');
    frame.title = name + ', Internet Archive player';
    frame.allow = 'fullscreen';
    frame.allowFullscreen = true;
    frame.src = EMBED + id;
    page.appendChild(frame);
    document.documentElement.classList.add('reading');
    box.showModal();
  }

  /* The private preview does not let other sites open inside it. The live site does. */
  document.addEventListener('securitypolicyviolation', function (e) {
    if (!frame || !/^(frame|child|default)-src/.test(e.effectiveDirective || e.violatedDirective)) return;
    removeFrame();
    note.hidden = false;
    note.textContent = 'The player can’t open inside this preview. It opens here on the live site. For now, use “Open on the Archive”.';
  });

  box.querySelector('button').addEventListener('click', function () { removeFrame(); box.close(); });
  box.addEventListener('close', function () { removeFrame(); document.documentElement.classList.remove('reading'); });

  document.querySelectorAll('.song').forEach(function (song) {
    var buttons = song.querySelector('.btns'), link = buttons && buttons.querySelector('a[href^="' + DETAILS + '"]');
    if (!link) return;
    var name = song.querySelector('h3').textContent, b = document.createElement('button');
    b.type = 'button'; b.className = 'btn'; b.textContent = 'Listen here';
    b.setAttribute('aria-label', 'Listen here: ' + name);
    b.addEventListener('click', function () { open(name, link.href.slice(DETAILS.length)); });
    buttons.insertBefore(b, buttons.firstChild);
  });
})();

/* Books page: a "Read here" button on every book opens the Internet Archive's reader on this page.
   The address comes from the book's own cover link, so a new book gets its button by itself.
   Nothing is asked of the Archive until the button is tapped, and closing takes the reader away again. */
(function () {
  'use strict';
  var DETAILS = 'https://archive.org/details/', EMBED = 'https://archive.org/embed/';
  if (typeof HTMLDialogElement === 'undefined') return;

  var box = document.createElement('dialog');
  box.className = 'reader';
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
    note.textContent = 'Opening the book…';
    frame = document.createElement('iframe');
    frame.title = name + ', Internet Archive reader';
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
    note.textContent = 'The book can’t open inside this preview. It opens here on the live site. For now, use “Open on the Archive”.';
  });

  box.querySelector('button').addEventListener('click', function () { removeFrame(); box.close(); });
  box.addEventListener('close', function () { removeFrame(); document.documentElement.classList.remove('reading'); });

  document.querySelectorAll('.book').forEach(function (book) {
    var link = book.querySelector('.cover'), buttons = book.querySelector('.btns');
    if (!link || !buttons || link.href.indexOf(DETAILS) !== 0) return;
    var name = book.querySelector('.bt').textContent, b = document.createElement('button');
    b.type = 'button'; b.className = 'btn'; b.textContent = 'Read here';
    b.setAttribute('aria-label', 'Read here: ' + name);
    b.addEventListener('click', function () { open(name, link.href.slice(DETAILS.length)); });
    buttons.insertBefore(b, buttons.firstChild);
  });
})();

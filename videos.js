/* Videos page: tapping a cover, or its "Watch here" button, opens the Internet Archive's player on this page.
   The address comes from the cover's own link, so a new video works by itself.
   Nothing is asked of the Archive until the tap, and closing takes the player away, which stops the video. */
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
    note.textContent = 'Opening the video…';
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
    note.textContent = 'The video can’t open inside this preview. It opens here on the live site. For now, use “Open on the Archive”.';
  });

  box.querySelector('button').addEventListener('click', function () { removeFrame(); box.close(); });
  box.addEventListener('close', function () { removeFrame(); document.documentElement.classList.remove('reading'); });

  function plainTap(e) { return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey; }

  document.querySelectorAll('.videos article').forEach(function (video) {
    var link = video.querySelector('.still'), buttons = video.querySelector('.btns');
    if (!link || !buttons || link.href.indexOf(DETAILS) !== 0) return;
    var name = video.querySelector('.bt').textContent, id = link.href.slice(DETAILS.length), b = document.createElement('button');
    b.type = 'button'; b.className = 'btn'; b.textContent = 'Watch here';
    b.setAttribute('aria-label', 'Watch here: ' + name);
    b.addEventListener('click', function () { open(name, id); });
    buttons.insertBefore(b, buttons.firstChild);
    link.addEventListener('click', function (e) { if (plainTap(e)) { e.preventDefault(); open(name, id); } });
  });
})();

/* AWARA's own neural network (traced from Ishtar's picture): 28 nodes in three columns plus the gold ring, the picture's exact threads.
   Seen from the front it matches the picture; the centre column stands forward of the side columns so it keeps its depth as it turns.
   The same drawing as the cockpit's hologram (site.js), larger, for awara.html. Calm (~30fps), pauses when the page is hidden, front view held still for Reduce Motion. */
(function(){
  var cv=document.getElementById('awara-net'); if(!cv||!cv.getContext) return;
  var x=cv.getContext('2d'), reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* picture coordinates: centre column x=0, side columns x=-82/+82, y from the picture (top 150 .. bottom 1088), mid y 619 */
  var CY=[150,338,432,525,620,713,807,901,995,1088], SY=[197,291,385,479,572,666,760,853,947], ZC=46, ZS=-34, P=[], idx={};
  function add(name,px,py,pz,kind){ idx[name]=P.length; P.push({p:[px,py-619,pz],k:kind}); }
  CY.forEach(function(y,i){ add('C'+i,0,y,ZC,'n'); });
  SY.forEach(function(y,i){ add('L'+i,-82,y,ZS,'n'); add('R'+i,82,y,ZS,'n'); });
  add('G',0,243,ZC,'g');
  var E=[], k;
  function e(a,b){ E.push([idx[a],idx[b]]); }
  e('C0','G'); e('G','C1'); for(k=1;k<9;k++) e('C'+k,'C'+(k+1));
  for(k=0;k<8;k++){ e('L'+k,'L'+(k+1)); e('R'+k,'R'+(k+1)); }
  for(k=0;k<9;k++) e('L'+k,'R'+k);
  e('C0','L0'); e('C0','R0');
  [[1,0],[3,2],[5,4],[7,6]].forEach(function(q){ var c='C'+q[0], s=q[1]; ['L','R'].forEach(function(sd){ e(c,sd+s); e(c,sd+(s+1)); e(c,sd+(s+2)); }); });
  [[2,2],[4,4],[6,6],[8,8],[9,8]].forEach(function(q){ e('C'+q[0],'L'+q[1]); e('C'+q[0],'R'+q[1]); });
  var pulses=[], ang=0, last=0, run=false, W=0, H=0, sc=1, D=1100;
  function newPulse(){ var ed=E[(Math.random()*E.length)|0]; return {e:Math.random()<.5?ed:[ed[1],ed[0]], t:0, s:.28+Math.random()*.3}; }
  for(k=0;k<14;k++){ var q=newPulse(); q.t=Math.random(); pulses.push(q); }
  function size(){ var r=Math.min(devicePixelRatio||1,2); W=cv.clientWidth; H=cv.clientHeight; cv.width=Math.max(1,W*r); cv.height=Math.max(1,H*r); x.setTransform(r,0,0,r,0,0);
    sc=Math.min((H*.93)/1000, (W*.92)/230); }
  function proj(v){ var c=Math.cos(ang), s=Math.sin(ang), tilt=.16*Math.sin(ang), X=v[0]*c+v[2]*s, Z=-v[0]*s+v[2]*c, Y=v[1];
    var ct=Math.cos(tilt), st=Math.sin(tilt), Y2=Y*ct-Z*st, Z2=Y*st+Z*ct, f=D/(D-Z2);
    return [W/2+X*sc*f, H*.5+Y2*sc*f, Z2, f]; }
  function dep(z){ return Math.max(0,Math.min(1,(z+90)/180)); } /* 0 far .. 1 near */
  function node(p){ var n=dep(p[2]), r=Math.max(1.6,24*sc*p[3]), a=.45+.55*n;
    var h=x.createRadialGradient(p[0],p[1],r*.6,p[0],p[1],r*2.1); h.addColorStop(0,'rgba(20,220,240,'+(.32*a).toFixed(3)+')'); h.addColorStop(1,'rgba(20,220,240,0)');
    x.fillStyle=h; x.beginPath(); x.arc(p[0],p[1],r*2.1,0,6.283); x.fill();
    x.strokeStyle='rgba(70,215,240,'+(.85*a).toFixed(3)+')'; x.lineWidth=Math.max(.8,r*.28); x.beginPath(); x.arc(p[0],p[1],r*.86,0,6.283); x.stroke();
    var g=x.createRadialGradient(p[0]-r*.18,p[1]-r*.2,r*.05,p[0],p[1],r*.62); g.addColorStop(0,'rgba(255,255,250,'+a.toFixed(3)+')'); g.addColorStop(.7,'rgba(250,244,225,'+a.toFixed(3)+')'); g.addColorStop(1,'rgba(150,230,240,'+(a*.8).toFixed(3)+')');
    x.fillStyle=g; x.beginPath(); x.arc(p[0],p[1],r*.6,0,6.283); x.fill(); }
  function ring(p){ var n=dep(p[2]), a=.55+.45*n, ry=24*sc*p[3], rx=Math.max(ry*.12,11*sc*p[3]*Math.abs(Math.cos(ang)));
    x.strokeStyle='rgba(212,175,55,'+(.35*a).toFixed(3)+')'; x.lineWidth=Math.max(2,ry*.42); x.beginPath(); x.ellipse(p[0],p[1],rx,ry,0,0,6.283); x.stroke();
    x.strokeStyle='rgba(255,226,140,'+a.toFixed(3)+')'; x.lineWidth=Math.max(.9,ry*.16); x.beginPath(); x.ellipse(p[0],p[1],rx,ry,0,0,6.283); x.stroke(); }
  function frame(now){
    if(!run) return; if(!reduce) requestAnimationFrame(frame);
    if(now-last<33&&!reduce) return; var dt=Math.min(.1,(now-last)/1000||0); last=now;
    if(!reduce) ang+=dt*.16; x.clearRect(0,0,W,H);
    var S=P.map(function(o){ return proj(o.p); }), items=[];
    E.forEach(function(ed){ items.push({z:(S[ed[0]][2]+S[ed[1]][2])/2-1, t:'e', a:S[ed[0]], b:S[ed[1]]}); });
    P.forEach(function(o,i){ items.push({z:S[i][2], t:o.k, p:S[i]}); });
    items.sort(function(a,b){ return a.z-b.z; }); x.lineCap='round';
    items.forEach(function(it){
      if(it.t==='e'){ var n=dep(it.z), al=.38+.55*n, lw=Math.max(1,5.2*sc*(it.a[3]+it.b[3])/2);
        x.strokeStyle='rgba(30,200,235,'+(al*.35).toFixed(3)+')'; x.lineWidth=lw*2.6; x.beginPath(); x.moveTo(it.a[0],it.a[1]); x.lineTo(it.b[0],it.b[1]); x.stroke();
        x.strokeStyle='rgba(80,225,250,'+al.toFixed(3)+')'; x.lineWidth=lw; x.beginPath(); x.moveTo(it.a[0],it.a[1]); x.lineTo(it.b[0],it.b[1]); x.stroke(); }
      else if(it.t==='g') ring(it.p); else node(it.p); });
    pulses.forEach(function(u,i){ if(!reduce){ u.t+=dt*u.s; if(u.t>1){ pulses[i]=newPulse(); return; } }
      var A=S[u.e[0]], B=S[u.e[1]], px=A[0]+(B[0]-A[0])*u.t, py=A[1]+(B[1]-A[1])*u.t, r=Math.max(.9,5*sc*(A[3]+B[3])/2);
      x.fillStyle='rgba(160,250,255,.35)'; x.beginPath(); x.arc(px,py,r*2.4,0,6.283); x.fill();
      x.fillStyle='rgba(255,255,255,.95)'; x.beginPath(); x.arc(px,py,r,0,6.283); x.fill(); });
  }
  function still(){ run=true; frame(performance.now()); run=false; }
  function start(){ if(run) return; run=true; last=0; requestAnimationFrame(frame); }
  function stop(){ run=false; }
  size(); if(window.ResizeObserver) new ResizeObserver(function(){ size(); if(reduce) still(); }).observe(cv);
  document.addEventListener('visibilitychange',function(){ if(document.hidden) stop(); else if(!reduce) start(); });
  if(reduce) still(); else start();
})();

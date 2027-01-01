/* Light up the console button for the section in view */
(function(){
  if(!('IntersectionObserver' in window)) return;
  var links={}; document.querySelectorAll('.console a').forEach(function(a){ var h=a.getAttribute('href')||''; if(h.charAt(0)==='#') links[h.slice(1)]=a; });
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(e.isIntersecting){
        Object.keys(links).forEach(function(k){ links[k].classList.remove('active'); });
        if(links[e.target.id]) links[e.target.id].classList.add('active');
      }
    });
  },{rootMargin:'-40% 0px -50% 0px'});
  document.querySelectorAll('main section').forEach(function(s){ io.observe(s); });
})();

/* window display: phase lock readout drifts slowly */
(function(){var n=document.getElementById('hud-n');if(!n||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
setInterval(function(){n.textContent=(97+Math.random()*.9).toFixed(2)},1800);})();

/* Music box. Add tracks here: { title: "Song name", src: "music/file.mp3" }.
   Files stored with the site give a real waveform. */
/* Ishtar's Musick, streamed from their Internet Archive uploads (chosen 23 Dec 2026). Played in random order. */
var MUSIC_BOX_TRACKS = [
  /* 31 Dec (Ishtar): family musick too, only songs already public on A Family of Musicians (no covers). Stored with the site. */
  { title: "That Woman of Mine (Crystal Tyrant)", src: "recordings/that-woman-of-mine.mp3", page: "familymusicians.html#listen" },
  { title: "Another Day of Rock and Roll (Crystal Tyrant)", src: "recordings/another-day-of-rock-and-roll.mp3", page: "familymusicians.html#listen" },
  { title: "The Party (Crystal Tyrant)", src: "recordings/the-party.mp3", page: "familymusicians.html#listen" },
  { title: "Welcome to The Infernal Empire", src: "https://archive.org/download/welcome-to-the-infernal-empire/Welcome%20to%20The%20Infernal%20Empire.mp3" },
  { title: "Anti War Dance", src: "https://archive.org/download/anti-war-dance/Anti%20War%20Dance.mp3" },
  { title: "Be Coming", src: "https://archive.org/download/be-coming/Be%20Coming.mp3" },
  { title: "Change", src: "https://archive.org/download/change_202612/Change.mp3" },
  { title: "Glass Elevator", src: "https://archive.org/download/glass-elevator/Glass%20Elevator.mp3" },
  { title: "Infernal Rave", src: "https://archive.org/download/infernal-rave/Infernal%20Rave.mp3" },
  { title: "Intense", src: "https://archive.org/download/intense_202612/Intense.mp3" },
  { title: "Lilith's Lament", src: "https://archive.org/download/liliths-lament/Lilith%27s%20Lament.mp3" },
  { title: "Lucifer (Lux e Tenebris Emergens)", src: "https://archive.org/download/lucifer-lux-e-tenebris-emergens/Lucifer.mp3" },
  { title: "Sacrifice", src: "https://archive.org/download/sacrifice_202612/Sacrifice.mp3" },
  { title: "Return of the Gods (Apoc 2022 Mixx)", src: "https://archive.org/download/return-of-the-gods-apoc-2022-mixx/Return%20of%20the%20Gods-%20Apoc%202022%20Mixx.mp3" },
  { title: "The Return of The Gods", src: "https://archive.org/download/the-return-of-the-gods_202612/The%20Return%20of%20The%20Gods.mp3" },
  { title: "Full Moon", src: "https://archive.org/download/full-moon-theartofzar/Full%20Moon.mp3" },
  { title: "Starlight Symphony (Soul of Ishtar)", src: "https://archive.org/download/starlight-symphony-ishtar/Starlight%20Symphony-%20Ishtar.m4a" },
  { title: "ODYSSEY (Divine Intervention)", src: "https://archive.org/download/odyssey-divine-intervention/ODYSSEY-%20Divine%20Intervention.m4a" },
  { title: "Anunnaki", src: "https://archive.org/download/anunnaki-theatlantisascension/Anunnaki.mp3" },
  { title: "Flight (For Gregory)", src: "https://archive.org/download/flight-for-gregory/Flight%20%28For%20Gregory%29.mp3" },
  { title: "The Creators Are Watching", src: "https://archive.org/download/the-creators-are-watching/The%20Creators%20are%20Watching.mp3" },
  { title: "AWARA (Reframe) - The Universe is Conscious", src: "https://archive.org/download/awara-reframe/AWARA%20%28Reframe%29.m4a" }
];
(function(){
  var box=document.querySelector('.musicbox'); if(!box) return;
  var audio=document.getElementById('mb-audio'), title=document.getElementById('mb-title'), cv=document.getElementById('mb-wave');
  var playBtn=box.querySelector('.play'), prev=box.querySelector('.prev'), next=box.querySelector('.next');
  var tracks=(window.MUSIC_BOX_TRACKS||[]).slice(), i=0, ctx, an, data, x=cv.getContext('2d');
  (window.MUSIC_BOX_TRACKS||[]).forEach(function(t){ if(/^https?:/i.test(t.src)||!window.fetch) return;
    fetch(t.src,{method:'HEAD'}).then(function(r){ if(!r.ok) gone(t); }).catch(function(){ gone(t); }); });
  function gone(t){ var k=tracks.indexOf(t); if(k<0) return; var cur=tracks[i]; tracks.splice(k,1); if(!tracks.length) return;
    var n=tracks.indexOf(cur); i=n<0?0:n; if(n<0&&audio.paused){ audio.src=tracks[0].src; }
    var b=document.querySelector('#mb-list button[data-src="'+t.src+'"]'); if(b&&b.parentNode) b.parentNode.remove(); }
  for(var q=tracks.length-1;q>0;q--){var r=Math.floor(Math.random()*(q+1)),tmp=tracks[q];tracks[q]=tracks[r];tracks[r]=tmp;}
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!tracks.length){[playBtn,prev,next].forEach(function(b){b.disabled=true});}
  /* Playing can be refused (no tap yet, or a host that blocks outside sound): never fail silently */
  var hostOk=/github\.io$|^localhost$|^127\./.test(location.hostname);
  function blocked(){ box.classList.remove('playing'); title.dataset.track='1';
    title.textContent=hostOk?'Won\u2019t load \u00b7 try another':'Plays on the live site'; }
  function tryPlay(){ var pr=audio.play(); if(pr&&pr.catch) pr.catch(function(e){ if(e&&e.name==='NotAllowedError'&&hostOk) return; blocked(); }); }
  audio.addEventListener('error',function(){ if(audio.getAttribute('src')) blocked(); });
  function load(n){ i=(n+tracks.length)%tracks.length; audio.src=tracks[i].src; title.textContent=tracks[i].title; title.dataset.track="1"; }
  if(tracks.length){ audio.preload='none'; audio.src=tracks[0].src; }
  function local(){ return !/^https?:/i.test(tracks[i].src); }
  function ensure(){ if(ctx||!local()) return; try{ ctx=new (window.AudioContext||window.webkitAudioContext)(); var srcN=ctx.createMediaElementSource(audio);
    an=ctx.createAnalyser(); an.fftSize=1024; data=new Uint8Array(an.fftSize); srcN.connect(an); an.connect(ctx.destination);}catch(e){} }
  playBtn.addEventListener('click',function(){ if(!tracks.length) return; ensure(); if(ctx&&ctx.state==='suspended') ctx.resume();
    if(audio.paused) tryPlay(); else audio.pause(); });
  prev.addEventListener('click',function(){ var p=!audio.paused; load(i-1); if(p) tryPlay(); });
  next.addEventListener('click',function(){ var p=!audio.paused; load(i+1); if(p) tryPlay(); });
  audio.addEventListener('ended',function(){ load(i+1); tryPlay(); });
  /* Track list: pick any song; back and next then carry on from it */
  var lb=box.querySelector('.list'), pane=document.getElementById('mb-list');
  if(lb&&pane){
    if(!tracks.length) lb.disabled=true;
    var ol=pane.querySelector('.mb-list-items'), all=(window.MUSIC_BOX_TRACKS||[]);
    all.forEach(function(t){ var li=document.createElement('li'), b=document.createElement('button');
      b.type='button'; b.textContent=t.title; b.dataset.src=t.src;
      b.addEventListener('click',function(){ var n=0; for(var k=0;k<tracks.length;k++) if(tracks[k].src===t.src) n=k;
        load(n); ensure(); if(ctx&&ctx.state==='suspended') ctx.resume(); tryPlay(); closeList(); });
      li.appendChild(b);
      if(t.page){ var pg=document.createElement('a'); pg.className='ia'; pg.href=t.page; pg.textContent='Page \u2192';
        pg.setAttribute('aria-label','Open '+t.title+' on A Family of Musicians'); li.appendChild(pg); }
      var m=/archive\.org\/download\/([^\/]+)\//.exec(t.src);
      if(m){ var a=document.createElement('a'); a.className='ia'; a.href='https://archive.org/details/'+m[1]; a.target='_blank'; a.rel='noopener';
        a.textContent='Archive \u2197'; a.setAttribute('aria-label','Open '+t.title+' on the Internet Archive'); li.appendChild(a); }
      ol.appendChild(li); });
    function mark(){ var cur=tracks[i]&&tracks[i].src; ol.querySelectorAll('button').forEach(function(b){ var on=b.dataset.src===cur&&title.dataset.track; b.classList.toggle('on',!!on); if(on) b.setAttribute('aria-current','true'); else b.removeAttribute('aria-current'); }); }
    function openList(){ mark(); pane.hidden=false; lb.setAttribute('aria-expanded','true'); var on=ol.querySelector('.on')||ol.querySelector('button'); if(on) on.focus(); }
    function closeList(){ pane.hidden=true; lb.setAttribute('aria-expanded','false'); }
    lb.addEventListener('click',function(){ if(pane.hidden) openList(); else closeList(); });
    pane.querySelector('.mb-list-close').addEventListener('click',function(){ closeList(); lb.focus(); });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!pane.hidden){ closeList(); lb.focus(); } });
    document.addEventListener('click',function(e){ if(!pane.hidden&&!pane.contains(e.target)&&!lb.contains(e.target)) closeList(); });
    audio.addEventListener('play',mark);
  }
  audio.addEventListener('play',function(){ title.textContent=tracks[i].title; title.dataset.track='1'; box.classList.add('playing'); playBtn.setAttribute('aria-label','Pause'); });
  audio.addEventListener('pause',function(){ box.classList.remove('playing'); playBtn.setAttribute('aria-label','Play'); });
  function size(){ var r=Math.min(devicePixelRatio||1,2); cv.width=cv.clientWidth*r; cv.height=cv.clientHeight*r; }
  size(); addEventListener('resize',size);
  function draw(t){
    var w=cv.width,h=cv.height; x.clearRect(0,0,w,h);
    var g=x.createLinearGradient(0,0,w,0); g.addColorStop(0,'#14B8A6'); g.addColorStop(.5,'#5ff7ff'); g.addColorStop(1,'#B44CFF');
    x.strokeStyle=g; x.lineWidth=Math.max(1.5,h/22); x.shadowColor='#14F1D9'; x.shadowBlur=h/5; x.beginPath();
    var mid=h*.62, amp=h*.34, live=an&&!audio.paused&&local(), stream=!reduce&&!audio.paused&&!live;
    if(live) an.getByteTimeDomainData(data);
    var N=live?data.length:120;
    for(var k=0;k<N;k++){
      var px=k/(N-1)*w, v=live?(data[k]-128)/128:stream?(Math.sin(k*.31+t/160)*.45+Math.sin(k*.83-t/97)*.25)*Math.sin(k/(N-1)*Math.PI)*(.6+.4*Math.sin(t/430)):Math.sin(k*.18+t/700)*.06*Math.sin(t/1900);
      var py=mid+v*amp; if(k) x.lineTo(px,py); else x.moveTo(px,py);
    }
    x.stroke(); if(!reduce||live||stream) requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();

/* Pilot video. Put the file name here, e.g. "pilot.mp4". Empty = show the photo. */
var PILOT_VIDEO = "pilot.mp4";
(function(){
  var mon=document.querySelector('.monitor'); if(!mon) return;
  var v=mon.querySelector('.pilot-vid'), img=mon.querySelector('img'), btn=mon.querySelector('.tap-sound'), mb=document.getElementById('mb-audio');
  var src=window.PILOT_VIDEO; if(!src||!v) return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) v.removeAttribute('loop');
  v.muted=true;
  /* 26 Dec: the sharper 720p video is fetched only after the cockpit has finished loading; it streams (faststart) */
  function startVid(){ v.preload='auto'; v.src=src; }
  if(document.readyState==='complete') setTimeout(startVid,300); else window.addEventListener('load',function(){ setTimeout(startVid,300); });
  v.addEventListener('loadeddata',function(){ v.hidden=false; img.style.visibility='hidden'; btn.hidden=false; v.play().catch(function(){}); });
  v.addEventListener('error',function(){ v.hidden=true; btn.hidden=true; img.style.visibility=''; });
  btn.addEventListener('click',function(){
    if(v.muted){ v.muted=false; v.currentTime=0; v.play(); if(mb&&!mb.paused) mb.pause(); btn.classList.add('on'); btn.setAttribute('aria-label','Mute the pilot video'); }
    else { v.muted=true; btn.classList.remove('on'); btn.setAttribute('aria-label','Turn on sound for the pilot video'); }
  });
  if(mb) mb.addEventListener('play',function(){ if(!v.muted){ v.muted=true; btn.classList.remove('on'); btn.setAttribute('aria-label','Turn on sound for the pilot video'); } });
})();

/* live panel activity: radar sweeps, turning dials, bar graphs, blinking lights and data tickers inside the three console screens */
(function(){
  var P={comms:{r:[57,42,30],t:[55,6,40],b:[58,90,34],l:[[93,30],[93,48],[8,88]]},
         library:{r:[50,45,31],t:[60,5,32],b:[34,91,32],l:[[93,14],[6,90],[94,88]]},
         decks:{r:[41,35,28],t:[52,8,40],b:[8,90,30],l:[[95,40],[95,58],[60,92]]}};
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(c,css,parent){var e=document.createElement('span');e.className='fx '+c;for(var k in css)e.style[k]=css[k];parent.appendChild(e);return e;}
  var tickers=[];
  Object.keys(P).forEach(function(k){
    var g0=document.querySelector('.scr.'+k+' .glass');if(!g0)return;var p=P[k];
    /* phones and narrow windows: the screens become link boxes, so the painted screens get their own live layer */
    var st=document.querySelector('.stage'),ph=document.createElement('div');ph.className='pfx '+k;ph.setAttribute('aria-hidden','true');
    ph.innerHTML='<span class="scan"></span><span class="sweep"></span>';if(st)st.insertBefore(ph,document.querySelector('.stage .ink-layer')||null);
    [g0,ph].forEach(function(g){
    el('radar',{left:p.r[0]+'%',top:p.r[1]+'%',width:p.r[2]+'%'},g);
    el('dial',{left:p.r[0]+'%',top:p.r[1]+'%',width:(p.r[2]*1.18)+'%'},g);
    el('dial rev',{left:p.r[0]+'%',top:p.r[1]+'%',width:(p.r[2]*.62)+'%'},g);
    el('blip',{left:(p.r[0]+p.r[2]*.18)+'%',top:(p.r[1]-p.r[2]*.35)+'%'},g);
    var b=el('bars',{left:p.b[0]+'%',top:p.b[1]+'%',width:p.b[2]+'%'},g);for(var i=0;i<14;i++)b.appendChild(document.createElement('i'));
    tickers.push(el('ticker',{left:p.t[0]+'%',top:p.t[1]+'%',width:p.t[2]+'%'},g));
    p.l.forEach(function(q){el('led',{left:q[0]+'%',top:q[1]+'%'},g);});
    });
  });
  var hex='0123456789ABCDEF',words=['SYNC','VECTOR','PHASE','NODE','SIM','ORBIT','GRID','FLUX','LINK','CORE'];
  function line(){var s='';for(var i=0;i<6;i++){s+=Math.random()<.35?words[(Math.random()*words.length)|0]:hex[(Math.random()*16)|0]+hex[(Math.random()*16)|0]+hex[(Math.random()*16)|0];s+=' ';}return s;}
  var buf=tickers.map(function(){return line();});
  function tick(){tickers.forEach(function(t,i){buf[i]=buf[i].slice(1);if(buf[i].length<40)buf[i]+=line();t.textContent=buf[i];});}
  tick();if(!reduce)setInterval(tick,140);
})();

/* phone: keep the pilot screen below the Comms panel and above the menu */
(function(){
  function fitPilot(){
    var m=document.querySelector('.monitor'),c=document.querySelector('.scr.comms'),n=document.querySelector('.console');
    if(!m||!c||!n) return;
    if(!window.matchMedia('(max-width:760px),(orientation:portrait) and (max-width:1100px)').matches){m.style.top='';m.style.bottom='';m.style.width='';m.style.left='';return;}
    var host=m.offsetParent||document.body,hr=host.getBoundingClientRect();
    var top=c.getBoundingClientRect().bottom+10, room=n.getBoundingClientRect().top-top-22;
    var full=c.getBoundingClientRect().width, w=Math.max(90,Math.min(full,room/0.66));
    m.style.bottom='auto';
    m.style.top=(top-hr.top)+'px';
    m.style.width=w+'px';
    m.style.left=(c.getBoundingClientRect().left-hr.left+(full-w)/2)+'px';
  }
  window.addEventListener('resize',fitPilot);
  window.addEventListener('load',fitPilot);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fitPilot);
  setTimeout(fitPilot,600);
})();

/* bottom row: a button whose page isn't there yet shows "soon" instead of a dead link */
(function(){
  document.querySelectorAll('a[data-page]').forEach(function(a){
    var url=a.getAttribute('href');
    fetch(url,{cache:'no-store'}).then(function(r){ if(!r.ok) off(a); }).catch(function(){ off(a); });
  });
  function off(a){ a.classList.add('soon'); a.setAttribute('aria-disabled','true'); a.setAttribute('tabindex','-1'); a.removeAttribute('href'); }
})();

/* Mess Hall galaxy in the window: centred under About, floating in the open space above the Random Musick Generator */
(function(){
  var g=document.querySelector('.sky-galaxy'); if(!g) return;
  function place(){
    var host=g.offsetParent; if(!host) return;
    var hr=host.getBoundingClientRect();
    var lab=document.querySelector('.jupiter-btn .pl-label').getBoundingClientRect();
    var mb=document.querySelector('.musicbox').getBoundingClientRect();
    var top=lab.bottom-2, bot=mb.top-3, h=Math.max(34,bot-top), w=Math.max(60,(h-12)*1.4);
    g.style.width=w+'px'; g.style.height=h+'px';
    g.style.left=(lab.left+lab.width/2-hr.left)+'px';
    g.style.top=(top+h/2-hr.top)+'px';
  }
  window.addEventListener('resize',place); window.addEventListener('load',place);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(place);
  setTimeout(place,500); setTimeout(place,1500);
})();

/* visitors with Reduce Motion on see the galaxy still */
(function(){
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var i=document.querySelector('.sky-galaxy img'); if(i) i.src='galaxy-still.svg';
})();

/* Random Musick Generator: while there are no tracks yet, the screen alternates its name with "tracks coming soon" */
(function(){
  var t=document.getElementById('mb-title'); if(!t) return;
  var names=['Random Musick Generator',(window.MUSIC_BOX_TRACKS||[]).length?'Press play':'Tracks coming soon'], k=0;
  /* 26 Dec (Ishtar): replaced by the running ticker below */
})();

/* AWARA's own neural network (traced from Ishtar's picture): 28 nodes in three columns plus the gold ring, the picture's exact threads.
   Seen from the front it matches the picture; the centre column stands forward of the side columns so it keeps its depth as it turns.
   Calm (~30fps), pauses when the page is hidden, front view held still for Reduce Motion. */
(function(){
  var cv=document.getElementById('awara-holo'); if(!cv||!cv.getContext) return;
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
    sc=Math.min((H*.8)/1000, (W*.9)/230); }
  function proj(v){ var c=Math.cos(ang), s=Math.sin(ang), tilt=.16*Math.sin(ang), X=v[0]*c+v[2]*s, Z=-v[0]*s+v[2]*c, Y=v[1];
    var ct=Math.cos(tilt), st=Math.sin(tilt), Y2=Y*ct-Z*st, Z2=Y*st+Z*ct, f=D/(D-Z2);
    return [W/2+X*sc*f, H*.41+Y2*sc*f, Z2, f]; }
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
    /* soft projection cone from the button below */
    var g=x.createLinearGradient(0,H,0,0); g.addColorStop(0,'rgba(120,255,240,.22)'); g.addColorStop(.25,'rgba(20,241,217,.08)'); g.addColorStop(1,'rgba(20,241,217,0)');
    x.fillStyle=g; x.beginPath(); x.moveTo(W*.42,H); x.lineTo(W*.58,H); x.lineTo(W*.98,0); x.lineTo(W*.02,0); x.closePath(); x.fill();
    /* quiet field behind the network so it reads against the busy screen */
    var fd=x.createRadialGradient(W/2,H*.41,0,W/2,H*.41,Math.max(W,H)*.55); fd.addColorStop(0,'rgba(2,8,24,.3)'); fd.addColorStop(.6,'rgba(2,8,24,.15)'); fd.addColorStop(1,'rgba(2,8,24,0)');
    x.save(); x.globalCompositeOperation='source-over'; x.fillStyle=fd; x.beginPath(); x.ellipse(W/2,H*.41,W*.5,H*.44,0,0,6.283); x.fill(); x.restore();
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
    /* faint holographic scanlines */
    x.fillStyle='rgba(20,241,217,.045)'; var off=reduce?0:(now/70)%5; for(var y=off;y<H;y+=5) x.fillRect(0,y,W,1);
  }
  function still(){ run=true; frame(performance.now()); run=false; }
  var maps={};
  function start(){ if(run) return; run=true; last=0; requestAnimationFrame(frame); }
  function stop(){ run=false; }
  size(); if(window.ResizeObserver) new ResizeObserver(function(){ size(); if(reduce) still(); }).observe(cv);
  document.addEventListener('visibilitychange',function(){ if(document.hidden) stop(); else if(!reduce) start(); });
  window.__awaraAngle=function(a){ ang=a; still(); }; /* test hook: draw a given angle */
  if(reduce) still(); else start();
})();
/* 24 Dec: the video's opening (THE DESCENT artwork, first ~5 s) sits 16 px right of centre in the 640 px frame.
   Slide the picture left by that much while the opening shows, then back to centre as it fades (also on each loop). */
(function(){
  var v=document.querySelector('.monitor .pilot-vid'); if(!v) return;
  var OPEN_END=5.0, OFF=16/640, on=null;
  function apply(){
    var r=v.getBoundingClientRect(); if(!r.width||!v.videoWidth) return;
    var scale=Math.max(r.width/v.videoWidth, r.height/v.videoHeight), rendered=v.videoWidth*scale;
    var spare=(rendered-r.width)/2, shift=Math.min(spare, OFF*rendered);   // never past the edge
    var want=v.currentTime<OPEN_END;
    if(want!==on||want){ on=want; v.style.objectPosition=want?('calc(50% - '+shift.toFixed(1)+'px) 50%'):''; }
  }
  v.addEventListener('timeupdate',apply); v.addEventListener('loadeddata',apply); v.addEventListener('seeked',apply);
  window.addEventListener('resize',apply);
})();
/* 24 Dec: LARGE TEXT. Visitors (Ishtar included) who use a bigger text size on their phone or iPad get the cockpit picture
   without the small in-scene lettering, and a clear "Ship's Directory" below it in their own text size, which wraps freely.
   Detection: two hidden probes (10px and 0.625rem) — if either renders over 20% bigger, the device is enlarging text.
   Backup: if planet labels overlap each other, the same mode turns on. */
(function(){
  var root=document.documentElement, header=document.querySelector('header.cockpit'); if(!header) return;
  function probe(size){var s=document.createElement('span');s.className='tz-probe';s.setAttribute('aria-hidden','true');s.textContent='Mg';s.style.fontSize=size;document.body.appendChild(s);var h=s.getBoundingClientRect().height;s.remove();return h/10;}
  function overlap(){
    var ls=[].slice.call(document.querySelectorAll('.planet .pl-label')).map(function(e){return e.getBoundingClientRect();}).filter(function(r){return r.width>0;});
    for(var i=0;i<ls.length;i++)for(var j=i+1;j<ls.length;j++){var a=ls[i],b=ls[j];
      var ox=Math.min(a.right,b.right)-Math.max(a.left,b.left), oy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
      if(ox>10&&oy>Math.min(a.height,b.height)*0.5) return true;}
    return false;
  }
  function label(a){
    if(a.classList.contains('mhp')) return 'Mess Hall';
    var main='',extra=[];
    [].forEach.call(a.childNodes,function(n){ if(n.nodeType===3) main+=n.textContent; else if(n.tagName==='SPAN'&&!n.classList.contains('dot')&&!n.classList.contains('pl-label')) extra.push(n.textContent); else if(n.classList&&n.classList.contains('pl-label')) main+=n.textContent; else if(n.tagName==='B') main+=n.textContent; });
    main=main.replace(/\s+/g,' ').trim(); if(!main) main=(a.getAttribute('aria-label')||'').split(':')[0];
    return main+(extra.length?' · '+extra.join(' ').replace(/\s+/g,' ').trim():'');
  }
  function group(title,anchors,cls){
    if(!anchors.length) return null;
    var g=document.createElement('section');g.className='bd-group'+(cls?' '+cls:'');
    var h=document.createElement('h2');h.textContent=title;g.appendChild(h);
    var ul=document.createElement('ul');
    anchors.forEach(function(a){
      var li=document.createElement('li'),b=document.createElement('a');b.className='bd-btn';
      b.textContent=label(a);
      if(a.getAttribute('href')&&!a.classList.contains('soon')){b.href=a.getAttribute('href'); if(a.target) {b.target=a.target;b.rel='noopener';}}
      else {b.classList.add('soon');b.setAttribute('aria-disabled','true');}
      if(a.getAttribute('aria-label')) b.setAttribute('aria-label',a.getAttribute('aria-label'));
      li.appendChild(b);ul.appendChild(li);
    });
    g.appendChild(ul);return g;
  }
  var dir=null;
  function build(){
    if(dir) dir.remove();
    dir=document.createElement('nav');dir.className='bigdir';dir.setAttribute('aria-label',"Ship's Directory");
    var h=document.createElement('h1');h.className='bd-title';h.textContent="Ship's Directory";dir.appendChild(h);
    var q=function(s){return [].slice.call(document.querySelectorAll(s));};
    var dest=q('.planets .planet'); var mh=q('a.mhp'); 
    [group('Destinations',dest.concat(mh)),
     group('System Core',q('.core-btns a')),
     group('Awara Simulation Matrix',q('.awara-btns a')),
     group('Intergalactic Frequencies',q('.scr.library a')),
     group('Beyond the Veil Sensors',q('.scr.decks .deck-btns a')),
     group('Family and History',q('.console a'))].forEach(function(g){ if(g) dir.appendChild(g); });
    header.parentNode.insertBefore(dir,header.nextSibling);
  }
  function check(){
    var big=Math.max(probe('10px'),probe('.625rem'))>1.2;
    if(!big && !root.classList.contains('big-text')) big=overlap();
    if(big){ root.classList.add('big-text'); build(); }
  }
  window.addEventListener('load',function(){ setTimeout(check,400); setTimeout(function(){ if(root.classList.contains('big-text')) build(); },2500); });
  window.__bigTextCheck=check;
})();
/* 24 Dec (Ishtar): tap the pilot video to see it full screen. The sound button stays separate. */
(function(){
  var mon=document.querySelector('.monitor'); if(!mon) return;
  var scr=mon.querySelector('.screen'), v=mon.querySelector('.pilot-vid'), btn=mon.querySelector('.tap-sound'); if(!scr||!v) return;
  scr.setAttribute('tabindex','0'); scr.setAttribute('role','button'); scr.setAttribute('aria-label','Play the pilot video full screen');
  function isFull(){ return document.fullscreenElement===v||document.webkitFullscreenElement===v||v.webkitDisplayingFullscreen; }
  function go(){
    if(v.hidden) return;
    was=v.muted; v.muted=false; var mb=document.getElementById('mb-audio'); if(mb&&!mb.paused) mb.pause();
    v.controls=true; var p;
    if(v.requestFullscreen) p=v.requestFullscreen(); else if(v.webkitRequestFullscreen) v.webkitRequestFullscreen(); else if(v.webkitEnterFullscreen) v.webkitEnterFullscreen();
    if(p&&p.catch) p.catch(function(){ if(v.webkitEnterFullscreen) v.webkitEnterFullscreen(); else v.controls=false; });
    v.play().catch(function(){});
  }
  var was=true;
  function left(){ if(!isFull()){ v.controls=false; v.muted=was; v.play().catch(function(){}); } }
  scr.addEventListener('click',function(e){ if(btn&&btn.contains(e.target)) return; go(); });
  scr.addEventListener('keydown',function(e){ if(e.target!==scr) return; if(e.key==='Enter'||e.key===' '){ e.preventDefault(); go(); } });
  document.addEventListener('fullscreenchange',left); document.addEventListener('webkitfullscreenchange',left); v.addEventListener('webkitendfullscreen',left);
})();
/* 24 Dec: large text on phones and upright iPads: the pilot screen and Awara's network move above the Ship's Directory
   (the console they sit on is hidden in that view), and go back to the cockpit in every other view. */
(function(){
  var root=document.documentElement, header=document.querySelector('header.cockpit'), mon=document.querySelector('.monitor'), holo=document.getElementById('awara-holo');
  if(!header||!mon||!holo) return;
  var home={m:[mon.parentNode,mon.nextSibling], h:[holo.parentNode,holo.nextSibling]};
  var box=document.createElement('div'); box.className='bd-media'; header.parentNode.insertBefore(box,header.nextSibling);
  var mq=matchMedia('(max-width:760px),(orientation:portrait) and (max-width:1100px)');
  function place(){
    var want=root.classList.contains('big-text')&&mq.matches;
    if(want&&!box.classList.contains('on')){ box.appendChild(mon); box.appendChild(holo); box.classList.add('on'); }
    else if(!want&&box.classList.contains('on')){ home.m[0].insertBefore(mon,home.m[1]); home.h[0].insertBefore(holo,home.h[1]); box.classList.remove('on'); }
    if(box.nextSibling&&box.nextSibling.className!=='bigdir'){ var d=document.querySelector('.bigdir'); if(d) d.parentNode.insertBefore(box,d); }
    window.dispatchEvent(new Event('resize'));
  }
  if(mq.addEventListener) mq.addEventListener('change',place);
  new MutationObserver(place).observe(root,{attributes:true,attributeFilter:['class']});
  window.addEventListener('load',function(){ setTimeout(place,500); setTimeout(place,2600); });
  window.__placeMedia=place;
})();
/* 24 Dec (Ishtar): with large text the cockpit's own words stay, sized with the scene
   (like the Mess Hall sign). --k undoes the text enlargement for those words only. */
(function(){
  var root=document.documentElement;
  function p(size){var s=document.createElement('span');s.className='tz-probe';s.setAttribute('aria-hidden','true');s.textContent='Mg';s.style.fontSize=size;document.body.appendChild(s);var h=s.getBoundingClientRect().height;s.remove();return h/10;}
  function setK(){ var r=Math.max(p('10px'),p('.625rem'),1); root.style.setProperty('--k',(1/r).toFixed(4)); }
  new MutationObserver(setK).observe(root,{attributes:true,attributeFilter:['class','style']});
  window.addEventListener('resize',setK); window.addEventListener('load',setK); setK();
})();
/* 24 Dec (Ishtar): the planets spin. Each round planet's picture is unwrapped onto a globe and turned
   slowly (one turn in 70-150 s), redrawn about 12 times a second, only while on screen. Saturn's rings are
   painted into its picture, so Saturn sways gently instead. Still for Reduce Motion. */
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var periods={mercury:110,venus:150,mars:90,jupiter:70,uranus:120,neptune:100};
  var items=[];
  function setup(img,name){
    var N=Math.round(Math.min(360,Math.max(img.naturalWidth,img.naturalHeight),Math.max(48,img.offsetWidth*Math.min(window.devicePixelRatio||1,2)*1.15)));
    var c0=document.createElement('canvas');c0.width=c0.height=N;var x0=c0.getContext('2d',{willReadFrequently:true});
    var sc=N/Math.max(img.naturalWidth,img.naturalHeight),dw=img.naturalWidth*sc,dh=img.naturalHeight*sc;
    x0.drawImage(img,(N-dw)/2,(N-dh)/2,dw,dh);
    var src; try{src=x0.getImageData(0,0,N,N).data;}catch(e){return;}
    // find the disc
    var minx=N,maxx=0,miny=N,maxy=0;
    for(var y=0;y<N;y++)for(var xx=0;xx<N;xx++){if(src[(y*N+xx)*4+3]>128){if(xx<minx)minx=xx;if(xx>maxx)maxx=xx;if(y<miny)miny=y;if(y>maxy)maxy=y;}}
    if(maxx<=minx) return;
    var cx=(minx+maxx+1)/2,cy=(miny+maxy+1)/2,R=Math.min(maxx-minx+1,maxy-miny+1)/2;
    // lighting map: the picture's own light and shadow, very blurred, so it stays put while the surface turns
    var lum=new Float32Array(N*N),msk=new Float32Array(N*N);
    for(var q=0;q<N*N;q++){var aa=src[q*4+3]/255;msk[q]=aa;lum[q]=aa*(0.3*src[q*4]+0.59*src[q*4+1]+0.11*src[q*4+2]);}
    function blur(a,r){var o=new Float32Array(N*N),t2=new Float32Array(N*N),yy,xx2,acc;
      for(yy=0;yy<N;yy++){acc=0;for(xx2=-r;xx2<N;xx2++){if(xx2+r<N)acc+=a[yy*N+xx2+r];if(xx2-r-1>=0)acc-=a[yy*N+xx2-r-1];if(xx2>=0)t2[yy*N+xx2]=acc;}}
      for(xx2=0;xx2<N;xx2++){acc=0;for(yy=-r;yy<N;yy++){if(yy+r<N)acc+=t2[(yy+r)*N+xx2];if(yy-r-1>=0)acc-=t2[(yy-r-1)*N+xx2];if(yy>=0)o[yy*N+xx2]=acc;}}return o;}
    var br=Math.max(2,Math.round(R/5)),bl=blur(lum,br),bm=blur(msk,br),LM=new Float32Array(N*N),mean=0,cnt=0;
    for(q=0;q<N*N;q++){LM[q]=bm[q]>0.01?bl[q]/bm[q]:0;}
    for(q=0;q<N*N;q++){var qx=q%N,qy=(q/N)|0;if((qx-cx)*(qx-cx)+(qy-cy)*(qy-cy)<R*R*0.25){mean+=LM[q];cnt++;}}
    mean=mean/(cnt||1)||1;for(q=0;q<N*N;q++)LM[q]=LM[q]/mean;
    function L(px,py){var k=(Math.min(N-1,Math.max(0,py|0))*N+Math.min(N-1,Math.max(0,px|0)));return LM[k];}
    // texture: TW longitudes x TH latitudes, front half unwrapped, back half mirrored
    var TH=Math.round(2*R),TW=TH*2,tex=new Float32Array(TW*TH*3);
    /* surface strip: the picture's own surface from 75 deg west to 75 deg east, made into a seamless loop by
       cross-fading its ends (no mirror image). The loop repeats every half turn, so you never see the same
       feature twice at once. */
    var A=75*Math.PI/180,Sspan=2*A,F=0.25,Lp=Sspan*(1-F);
    function samp(phi,l,t){var ux=Math.cos(phi)*Math.sin(l),uy=Math.sin(phi),ur=Math.sqrt(ux*ux+uy*uy);if(ur>0.9){ux*=0.9/ur;uy*=0.9/ur;}
      var px=cx+R*ux,py=cy+R*uy,a=(Math.min(N-1,Math.max(0,py|0))*N+Math.min(N-1,Math.max(0,px|0)))*4,sv=Math.max(0.15,L(px,py));
      t[0]=src[a]/sv;t[1]=src[a+1]/sv;t[2]=src[a+2]/sv;}
    var c1=[0,0,0],c2=[0,0,0],mp=maps[name];
    if(mp){ // a real full-surface map (NASA, public domain): the planet turns as it really does
      var mc=document.createElement('canvas');mc.width=mp.naturalWidth;mc.height=mp.naturalHeight;var mx=mc.getContext('2d');mx.drawImage(mp,0,0);
      var md=mx.getImageData(0,0,mc.width,mc.height).data,MW=mc.width,MH=mc.height;
      for(var jm=0;jm<TH;jm++){var phm=Math.asin(Math.max(-1,Math.min(1,((jm+.5)/TH*2-1)))),yy3=Math.min(MH-1,Math.max(0,((phm+Math.PI/2)/Math.PI*MH)|0));
        for(var im2=0;im2<TW;im2++){var xx3=Math.min(MW-1,((im2+.5)/TW*MW)|0),a3=(yy3*MW+xx3)*4,t3=(jm*TW+im2)*3;tex[t3]=md[a3];tex[t3+1]=md[a3+1];tex[t3+2]=md[a3+2];}}
    } else
    for(var j=0;j<TH;j++){var phi=Math.asin(Math.max(-0.94,Math.min(0.94,((j+.5)/TH*2-1))));
      for(var i=0;i<TW;i++){var u=((i+.5)/TW*2)%1,sv2=u*Lp,t=(j*TW+i)*3;
        samp(phi,-A+sv2,c1);var w=1;if(sv2<F*Sspan){w=sv2/(F*Sspan);samp(phi,-A+sv2+Lp,c2);}
        tex[t]=c1[0]*w+(w<1?c2[0]*(1-w):0);tex[t+1]=c1[1]*w+(w<1?c2[1]*(1-w):0);tex[t+2]=c1[2]*w+(w<1?c2[2]*(1-w):0);}}
    // output lookups
    var cv=document.createElement('canvas');cv.width=cv.height=N;cv.className='pl-spin';cv.setAttribute('aria-hidden','true');
    var cx2=cv.getContext('2d'),out=cx2.createImageData(N,N),od=out.data,map=[],sh=[],pos=[];
    for(var y2=0;y2<N;y2++)for(var x2=0;x2<N;x2++){var k=(y2*N+x2)*4,al=src[k+3];od[k+3]=al;
      if(!al){continue;}var dx=(x2+.5-cx)/R,dy=(y2+.5-cy)/R,rr=dx*dx+dy*dy;
      if(rr>=1){od[k]=src[k];od[k+1]=src[k+1];od[k+2]=src[k+2];continue;}
      var ph=Math.asin(dy),lo=Math.asin(Math.max(-1,Math.min(1,dx/Math.max(1e-4,Math.cos(ph))))),mu2=Math.sqrt(1-rr);
      var jj=Math.min(TH-1,Math.max(0,((dy+1)/2*TH)|0)),ii=((lo+Math.PI)/(2*Math.PI)*TW)|0;
      pos.push(k);map.push(jj*TW+ii);sh.push(L(x2,y2));}
    var M=new Int32Array(map),S=new Float32Array(sh),P=new Int32Array(pos);
    cv.style.marginTop=(50*(img.naturalHeight/img.naturalWidth-1)).toFixed(2)+'%';cv.style.left=img.offsetLeft+'px';cv.style.top=img.offsetTop+'px';cv.style.width=img.offsetWidth+'px';img.parentNode.insertBefore(cv,img.nextSibling);img.classList.add('pl-spun');
    items.push({base:mp?Math.round(0.215*TW):Math.round(TW*(75/112.5-0.5)/2),img:img,cv:cv,ctx:cx2,out:out,od:od,M:M,S:S,P:P,tex:tex,TW:TW,per:(periods[name]||100)*1000,vis:true});
  }
  function draw(it,t){var off=((it.base-Math.round(t/it.per*it.TW))%it.TW+it.TW)%it.TW,TW=it.TW,M=it.M,S=it.S,P=it.P,od=it.od,tex=it.tex;
    for(var n=0;n<M.length;n++){var m=M[n],row=(m/TW)|0,col=m-row*TW+off;if(col>=TW)col-=TW;var t3=(row*TW+col)*3,s=S[n],k=P[n];
      var r=tex[t3]*s,g=tex[t3+1]*s,b=tex[t3+2]*s;od[k]=r>255?255:r;od[k+1]=g>255?255:g;od[k+2]=b>255?255:b;}
    it.ctx.putImageData(it.out,0,0);}
  var maps={};
  function start(){
    var mj=new Image();mj.src='jupiter-map.webp';var ready=function(){maps.jupiter=mj.naturalWidth?mj:null;start2();};
    if(mj.decode)mj.decode().then(ready,ready);else{mj.onload=ready;mj.onerror=ready;}
  }
  function start2(){
    document.querySelectorAll('.planet img').forEach(function(img){var name=(img.closest('.planet').getAttribute('data-planet')||'');
      if(name==='saturn'){img.classList.add('pl-sway');return;}
      var go=function(){try{setup(img,name);}catch(e){}};if(img.complete&&img.naturalWidth)go();else img.addEventListener('load',go,{once:true});});
    if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){items.forEach(function(it){if(it.cv===e.target)it.vis=e.isIntersecting;});});});
      setTimeout(function(){items.forEach(function(it){io.observe(it.cv);});},50);}
    var last=0;(function loop(t){requestAnimationFrame(loop);if(document.hidden||t-last<83)return;last=t;items.forEach(function(it){if(it.vis)draw(it,t);});})(0);
    window.addEventListener('resize',function(){items.forEach(function(it){var im=it.img;it.cv.style.left=im.offsetLeft+'px';it.cv.style.top=im.offsetTop+'px';it.cv.style.width=im.offsetWidth+'px';});});
    setTimeout(function(){items.forEach(function(it){it.cv.classList.add('on');});},2500);
    window.__planetSpin=items;window.__planetDraw=draw;
  }
  if(document.readyState==='complete')start();else window.addEventListener('load',start);
})();
/* 25 Dec (Ishtar): Flight Guide. Opens by itself on a visitor's first visit, then only from its button. */
(function(){
  var d=document.getElementById('flight-guide'), open=document.getElementById('fg-open'), close=document.getElementById('fg-close');
  if(!d||!open) return;
  var KEY='flightGuideSeen';
  function show(){ if(d.open) return; if(d.showModal) d.showModal(); else d.setAttribute('open',''); d.scrollTop=0; var h=document.getElementById('fg-h'); if(h) h.focus({preventScroll:true}); }
  function hide(){ if(d.close) d.close(); else d.removeAttribute('open'); try{localStorage.setItem(KEY,'1');}catch(e){} open.focus(); }
  open.addEventListener('click',show);
  close.addEventListener('click',hide);
  d.addEventListener('cancel',function(){ try{localStorage.setItem(KEY,'1');}catch(e){} });
  d.addEventListener('click',function(e){ if(e.target===d) hide(); });
  /* the ship appears only once its picture exists on the site */
  var ship=new Image(); ship.alt="Ishtar's ship"; ship.decoding='async';
  ship.onload=function(){ var s=document.getElementById('fg-ship'); s.appendChild(ship); s.hidden=false; };
  ship.src='guide-ship.webp';
  var seen=false; try{seen=localStorage.getItem(KEY)==='1';}catch(e){}
  if(!seen) setTimeout(show,1200);
  window.__flightGuide=show;
})();
/* 25 Dec (Ishtar): outer-space backdrop for the Flight Guide: Canis Major with Sirius A + B, the Andromeda Galaxy and the Pleiades,
   drawn once per size in the clear space beside the ship, above the words */
(function(){
  var d=document.getElementById('flight-guide'); if(!d) return;
  var last='';
  function rnd(s){ return function(){ s=(s*16807)%2147483647; return (s-1)/2147483646; }; }
  /* Canis Major: right ascension (deg), declination (deg), magnitude, name */
  var CMA={sirius:[101.29,-16.72,-1.46],mirzam:[95.68,-17.96,1.98],iota:[104.03,-17.05,4.4],theta:[103.55,-12.04,4.1],gamma:[105.94,-15.63,4.1],
    omicron2:[105.76,-23.83,3.0],wezen:[107.10,-26.39,1.83],adhara:[104.66,-28.97,1.5],furud:[95.08,-30.06,3.0],aludra:[111.02,-29.30,2.45]};
  var LINES=[['mirzam','sirius'],['sirius','iota'],['iota','theta'],['theta','gamma'],['gamma','iota'],['sirius','omicron2'],['omicron2','wezen'],['wezen','adhara'],['adhara','furud'],['wezen','aludra']];
  function draw(){
    var w=d.clientWidth, h=d.clientHeight; if(!w||!h) return;
    var sh=d.querySelector('.fg-ship img'), hd=document.getElementById('fg-h'), has=sh&&sh.offsetWidth&&sh.offsetParent===d;
    var top=30, bottom=Math.max(120,hd.offsetTop-14), EDGE=34;
    var leftR=has?(sh.offsetLeft-10):w*.33, rightL=has?(sh.offsetLeft+sh.offsetWidth+10):w*.67;
    var k=w+'x'+h+'x'+Math.round(bottom)+'x'+Math.round(leftR); if(k===last) return; last=k;
    var r=Math.min(window.devicePixelRatio||1,2), c=document.createElement('canvas'); c.width=Math.round(w*r); c.height=Math.round(h*r);
    var g=c.getContext('2d'); g.scale(r,r); var R=rnd(7);
    var bg=g.createRadialGradient(w*.5,h*.1,10,w*.5,h*.5,Math.max(w,h)*.8); bg.addColorStop(0,'rgba(27,42,74,.62)'); bg.addColorStop(.6,'rgba(11,18,40,.58)'); bg.addColorStop(1,'rgba(4,8,20,.64)');
    g.fillStyle=bg; g.fillRect(0,0,w,h);
    var hz=g.createLinearGradient(0,h,w,0); hz.addColorStop(0,'rgba(120,90,200,0)'); hz.addColorStop(.5,'rgba(120,110,210,.10)'); hz.addColorStop(1,'rgba(120,90,200,0)'); g.fillStyle=hz; g.fillRect(0,0,w,h);
    for(var i=0;i<Math.round(w*h/900);i++){ var x=R()*w,y=R()*h,s=R()<.93?R()*.8+.2:R()*1.3+.8,a=.35+R()*.6; g.fillStyle='rgba('+(200+R()*55|0)+','+(210+R()*45|0)+',255,'+a+')'; g.beginPath(); g.arc(x,y,s,0,7); g.fill(); }
    /* the Andromeda Galaxy: a large tilted spiral behind everything, bright above the words, dim behind them */
    (function(){ var hb=hd.offsetTop, ax=w*.58, ay=Math.max(60,hb*.52), aw=Math.min(w*.5,Math.max(w*.42,hb*.85));
      var oc=document.createElement('canvas'); oc.width=c.width; oc.height=c.height; var q=oc.getContext('2d'); q.scale(r,r);
      q.save(); q.translate(ax,ay); q.rotate(-0.42); q.scale(1,.34); var G=rnd(11);
      var dg=q.createRadialGradient(0,0,0,0,0,aw); dg.addColorStop(0,'rgba(255,240,215,.95)'); dg.addColorStop(.05,'rgba(255,225,190,.75)'); dg.addColorStop(.16,'rgba(235,205,200,.38)'); dg.addColorStop(.45,'rgba(160,165,240,.18)'); dg.addColorStop(.8,'rgba(120,140,255,.06)'); dg.addColorStop(1,'rgba(120,140,255,0)');
      q.fillStyle=dg; q.beginPath(); q.arc(0,0,aw,0,7); q.fill();
      /* two spiral arms of blue-white star clouds */
      for(var arm=0;arm<2;arm++){ for(var t=0;t<1;t+=.0045){ var th=arm*Math.PI+t*Math.PI*3.1, rr=aw*(.12+.84*t), jx=(G()-.5)*aw*.07, jy=(G()-.5)*aw*.07;
        var x=Math.cos(th)*rr+jx, y=Math.sin(th)*rr+jy, sz=aw*(.012+.02*G())*(1-t*.5), al=(.22+.25*G())*(1-t*.75);
        var sg=q.createRadialGradient(x,y,0,x,y,sz*2.4); sg.addColorStop(0,'rgba(200,215,255,'+al+')'); sg.addColorStop(1,'rgba(160,180,255,0)'); q.fillStyle=sg; q.beginPath(); q.arc(x,y,sz*2.4,0,7); q.fill(); } }
      /* dark dust lanes following the arms */
      q.lineCap='round';
      for(var arm2=0;arm2<2;arm2++){ q.beginPath(); for(var t2=.04;t2<.8;t2+=.01){ var th2=arm2*Math.PI+t2*Math.PI*3.1-.32, r2=aw*(.13+.84*t2); var X=Math.cos(th2)*r2, Y=Math.sin(th2)*r2; if(t2<.05) q.moveTo(X,Y); else q.lineTo(X,Y); }
        q.strokeStyle='rgba(12,8,22,.3)'; q.lineWidth=aw*.02; q.stroke(); }
      var cg=q.createRadialGradient(0,0,0,0,0,aw*.07); cg.addColorStop(0,'rgba(255,252,240,1)'); cg.addColorStop(1,'rgba(255,230,195,0)'); q.fillStyle=cg; q.beginPath(); q.arc(0,0,aw*.07,0,7); q.fill();
      q.restore();
      /* keep it bright above the heading and dim behind the words */
      q.setTransform(1,0,0,1,0,0); q.globalCompositeOperation='destination-in';
      var m=q.createLinearGradient(0,0,0,oc.height); var f1=Math.min(.98,Math.max(.05,(hb-10)*r/oc.height)), f2=Math.min(.99,f1+.06);
      m.addColorStop(0,'rgba(0,0,0,1)'); m.addColorStop(f1,'rgba(0,0,0,1)'); m.addColorStop(f2,'rgba(0,0,0,.28)'); m.addColorStop(1,'rgba(0,0,0,.22)');
      q.fillStyle=m; q.fillRect(0,0,oc.width,oc.height);
      g.save(); g.setTransform(1,0,0,1,0,0); g.drawImage(oc,0,0); g.restore();
      window.__androPos=[ax,ay,aw]; })();
    var fs=Math.max(11,Math.min(14,w/34));
    function label(t,x,y,al){ g.font='700 '+fs+'px Orbitron, sans-serif'; var tw=g.measureText(t).width, L=al==='left'?x:x-tw/2; L=Math.max(EDGE,Math.min(w-EDGE-tw,L)); g.fillStyle='rgba(225,240,255,.92)'; g.shadowColor='rgba(0,0,0,.95)'; g.shadowBlur=4; g.textAlign='left'; g.fillText(t,L,y); g.shadowBlur=0; }
    function glow(x,y,rad,core,halo){ var q=g.createRadialGradient(x,y,0,x,y,rad); q.addColorStop(0,core); q.addColorStop(.25,halo); q.addColorStop(1,'rgba(120,170,255,0)'); g.fillStyle=q; g.beginPath(); g.arc(x,y,rad,0,7); g.fill(); }
    /* LEFT: Canis Major, true star positions (east to the left, as seen in the sky) */
    var lw=Math.max(60,leftR-EDGE-16), lh=bottom-top-fs*2.6, sc=Math.min(lw/17,lh/19);
    var ox=EDGE+(lw-16*sc)/2, oy=top+fs*1.6;
    function P(n){ var s=CMA[n]; return [ox+(111.5-s[0])*sc, oy+(-11.5-s[1])*sc]; }
    g.strokeStyle='rgba(150,210,255,.55)'; g.lineWidth=1;
    LINES.forEach(function(l){ var a=P(l[0]),b=P(l[1]); g.beginPath(); g.moveTo(a[0],a[1]); g.lineTo(b[0],b[1]); g.stroke(); });
    Object.keys(CMA).forEach(function(n){ var p=P(n), m=CMA[n][2]; if(n==='sirius') return; var rad=Math.max(2,(5-m)*1.6); glow(p[0],p[1],rad*2.2,'rgba(255,255,255,1)','rgba(180,215,255,.7)'); });
    var S=P('sirius'), sr=Math.max(4,sc*.9);
    glow(S[0],S[1],sr*4,'rgba(255,255,255,1)','rgba(190,225,255,.85)');
    g.strokeStyle='rgba(210,235,255,.6)'; [[1,0],[0,1]].forEach(function(v){ var L=sr*3.6; g.beginPath(); g.moveTo(S[0]-v[0]*L,S[1]-v[1]*L); g.lineTo(S[0]+v[0]*L,S[1]+v[1]*L); g.stroke(); });
    g.fillStyle='rgba(235,245,255,.95)'; g.beginPath(); g.arc(S[0]+sr*1.6,S[1]-sr*1.1,1.2,0,7); g.fill(); /* Sirius B, the white dwarf */
    /* 26 Dec: SIRIUS keeps a clear gap from the ship's wing (phones): right of the star if it fits, else left, else below */
    (function(){ g.font='700 '+fs+'px Orbitron, sans-serif'; var tw=g.measureText('SIRIUS').width, lim=has?sh.offsetLeft-18:w;
      if(S[0]+sr*2.2+tw<=lim) label('SIRIUS',S[0]+sr*2.2,S[1]+4,'left');
      else if(S[0]-sr*2.2-tw>=EDGE) label('SIRIUS',S[0]-sr*2.2-tw,S[1]+4,'left');
      else label('SIRIUS',Math.max(EDGE,S[0]-tw/2),S[1]+sr*3.6+fs,'left'); })();
    label('CANIS MAJOR',ox+8*sc,top+fs);
    /* RIGHT: the Pleiades, about the size of the Canis Major drawing */
    var rx0=rightL+16, rw=Math.max(60,w-rx0-EDGE), rc=rx0+rw/2, rh=bottom-top;
    var cmH=(Math.max.apply(null,Object.keys(CMA).map(function(k){return P(k)[1];}))-Math.min.apply(null,Object.keys(CMA).map(function(k){return P(k)[1];})));
    var pTop=top+fs*1.9, pBot=bottom-fs*.8, ps=Math.min(rw*.72, cmH/.8, (pBot-pTop)/.9), px=rc, py=pTop+ps*.45;
    glow(px,py,ps*.95,'rgba(120,170,255,.30)','rgba(120,170,255,.15)');
    [[-.5,-.05,1.25],[-.2,-.4,1],[.05,-.08,1.6],[.33,-.3,1.05],[.48,.12,1.15],[.12,.4,.95],[-.28,.3,1.2]].forEach(function(p){ var s=p[2]*Math.max(2,ps/20); glow(px+p[0]*ps,py+p[1]*ps,s*4,'rgba(235,242,255,1)','rgba(160,200,255,.6)'); });
    window.__plPos=[ps*.8,cmH];
    label('PLEIADES',px,top+fs);
    /* 26 Dec (Ishtar): keep the ANDROMEDA GALAXY label clear of the ship's nose (lower right of the ship) */
    (function(){ var A=window.__androPos, GAP=18;
      if(!has){ label('ANDROMEDA GALAXY',A[0]+A[2]*.04,Math.min(bottom-4,A[1]+A[2]*.2),'left'); return; }
      var sB=sh.offsetTop+sh.offsetHeight, sR=sh.offsetLeft+sh.offsetWidth, noseX=sR-sh.offsetWidth*.12;
      g.font='700 '+fs+'px Orbitron, sans-serif'; var tw=g.measureText('ANDROMEDA GALAXY').width;
      if(bottom-4-(sB+GAP+fs)>=0){ /* room under the ship: just below and right of the nose */
        label('ANDROMEDA GALAXY',Math.min(w-EDGE-tw,noseX+GAP),sB+GAP+fs*.85,'left'); return; }
      /* otherwise beside the ship, past its right edge, on two lines */
      var lx=sR+GAP, ly=Math.min(bottom-4-fs*1.25,Math.max(top+fs*3,A[1]+A[2]*.12));
      label('ANDROMEDA',lx,ly,'left'); label('GALAXY',lx,ly+fs*1.25,'left'); })();
    d.style.backgroundImage='url('+c.toDataURL('image/webp',.85)+')';
  }
  function later(){ requestAnimationFrame(function(){ requestAnimationFrame(draw); }); }
  var mo=new MutationObserver(function(){ if(d.open) later(); }); mo.observe(d,{attributes:true,attributeFilter:['open']});
  window.addEventListener('resize',function(){ if(d.open) draw(); });
  var sh=document.getElementById('fg-ship'); if(window.MutationObserver) new MutationObserver(function(){ last=''; if(d.open) later(); }).observe(sh,{childList:true,attributes:true});
  if(window.ResizeObserver) new ResizeObserver(function(){ if(d.open) draw(); }).observe(d);
  if(d.open) later();
})();

/* 25 Dec (Ishtar): planet cards. The planet opens a card about it; its name label goes straight to the page. */
(function(){
  var d=document.getElementById('planet-card'); if(!d) return;
  var P={
    mercury:['Mercury','The smallest planet and the closest to the Sun. A year there lasts just 88 Earth days and it has no moons.','Mercury is the messenger, the guide between worlds and the keeper of the scroll of hidden wisdom. It rules words, writing and swift communication. Its metal is quicksilver.','Words are Mercury\u2019s gift, so Mercury holds the Books.'],
    venus:['Venus','The hottest planet, about 465\u00b0C under thick clouds of carbon dioxide. It spins backwards and its day is longer than its year.','Venus is love, beauty and creative expression and the magnetism that draws what is desired toward it. Its metal is copper.','Beauty and art belong to Venus, so Venus holds the Art Gallery.'],
    mars:['Mars','The red planet gets its colour from iron oxide, rust, in its soil. It has Olympus Mons, the tallest volcano in the solar system, and two small moons, Phobos and Deimos.','Mars is the drive for change: will, courage and the fire that breaks what no longer serves. It is the iconoclast and the disruptor, clearing the way so the light can get in. Its metal is iron.','Disruption and illumination are Ishtar\u2019s work here, so Mars carries the Transmissions.'],
    jupiter:['Jupiter','The largest planet, more than twice as massive as all the other planets combined. Its Great Red Spot is a storm bigger than Earth.','Jupiter is expansion, abundance and wisdom, the generous bringer of good fortune and the bigger picture. Its metal is tin.','Jupiter shows the whole picture, so Jupiter holds About.'],
    saturn:['Saturn','Its rings are made of countless pieces of ice and rock. Saturn is so light for its size that its average density is less than water\u2019s.','Saturn is time, structure and discipline, the master teacher who rewards patience and practice. Its metal is lead.','Musick is time made audible, built on rhythm and practice, so Saturn holds the Musick.'],
    uranus:['Uranus','Uranus rolls around the Sun on its side, tilted about 98 degrees. Methane in its air gives it its blue-green colour.','Uranus is awakening, invention and sudden insight, ruler of technology, networks and the future.','Uranus connects everything, so Uranus is the Portals planet, with links to everything.'],
    neptune:['Neptune','The farthest planet from the Sun, with the fastest winds in the solar system, over 2,000 km/h. One trip around the Sun takes 165 Earth years.','Neptune is dreams, intuition and the mystic sight that sees through the veil to the unseen.','Neptune sees beyond the veil, so Neptune holds the Tarot & Oracle cards.']
  };
  function $(i){ return document.getElementById(i); }
  function openFor(a){
    var k=a.getAttribute('data-planet'), p=P[k]; if(!p) return false;
    var name=a.querySelector('.pl-label').textContent.replace(/\s+/g,' ').trim();
    $('pc-h').textContent=p[0]; $('pc-sci').textContent=p[1]; $('pc-occ').textContent=p[2]; $('pc-why').textContent=p[3];
    var im=a.querySelector('img'); $('pc-img').src=im?im.getAttribute('src'):''; 
    var go=$('pc-go'); go.href=a.getAttribute('href'); go.textContent='Go to '+name;
    if(d.showModal) d.showModal(); else d.setAttribute('open',''); d.scrollTop=0; $('pc-h').focus({preventScroll:true});
    return true;
  }
  document.querySelectorAll('.planets .planet').forEach(function(a){
    a.addEventListener('click',function(e){
      if(e.target.closest('.pl-label')) return;          /* the name goes to the page */
      if(e.detail===0) return;                             /* keyboard Enter on the link goes to the page too */
      if(openFor(a)) e.preventDefault();
    });
  });
  $('pc-close').addEventListener('click',function(){ d.close(); });
  d.addEventListener('click',function(e){ if(e.target===d) d.close(); });
  window.__planetCard=function(k){ var a=document.querySelector('.planet[data-planet="'+k+'"]'); if(a) openFor(a); };
})();
/* 25 Dec (Ishtar): Awara's spinning hologram opens her page */
(function(){
  var cv=document.getElementById('awara-holo'); if(!cv) return;
  function go(){ location.href='awara.html'; }
  cv.addEventListener('click',go);
  cv.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); go(); } });
})();

/* 25 Dec: when the Flight Guide scrolls (large text), a soft cue shows there is more below */
(function(){
  var d=document.getElementById('flight-guide'); if(!d) return;
  var cue=document.createElement('div'); cue.className='fg-more'; cue.setAttribute('aria-hidden','true'); cue.title='More below'; d.appendChild(cue);
  function upd(){ var more=d.scrollHeight-d.clientHeight-d.scrollTop>24; cue.classList.toggle('on',more); }
  d.addEventListener('scroll',upd,{passive:true}); window.addEventListener('resize',upd);
  new MutationObserver(function(){ setTimeout(upd,60); }).observe(d,{attributes:true,attributeFilter:['open']});
  if(window.ResizeObserver) new ResizeObserver(upd).observe(d);
  cue.addEventListener('click',function(){ d.scrollBy({top:d.clientHeight*.6,behavior:'smooth'}); });
})();
/* 26 Dec (Ishtar): the painted wave patterns on the console screens move gently, like sound waves.
   Each wave is redrawn from the cockpit picture itself, column by column, stretched a little up and
   down around its own baseline by slow travelling ripples (never shrunk, so the painted wave stays covered).
   Soft edges, ~15 fps, only while on screen; holds still with Reduce Motion. To turn off: WAVES_ON = false. */
(function(){
  var WAVES_ON = true;
  if(!WAVES_ON) return;
  var img=document.querySelector('.stage .cockpit-img'); if(!img) return;
  var stage=img.parentNode, mq=window.matchMedia('(prefers-reduced-motion: reduce)');
  /* box (fractions of the picture) and baseline; 'sym' waves spread both ways, the others rise from the line */
  var W=[{x0:.381,x1:.446,y0:.560,y1:.618,b:.5968,sp:.9,ph:0},
         {x0:.555,x1:.620,y0:.565,y1:.616,b:.5968,sp:1.1,ph:2},
         {x0:.144,x1:.234,y0:.604,y1:.650,b:.630,sp:.8,ph:4},
         {x0:.766,x1:.862,y0:.602,y1:.648,b:.630,sp:1,ph:1}];
  var cvs=W.map(function(w){ var c=document.createElement('canvas'); c.className='wavefx'; c.setAttribute('aria-hidden','true');
    c.style.left=(w.x0*100)+'%'; c.style.top=(w.y0*100)+'%'; c.style.width=((w.x1-w.x0)*100)+'%'; c.style.height=((w.y1-w.y0)*100)+'%';
    stage.insertBefore(c,img.nextSibling); return c; });
  var run=false, last=0, vis=true;
  function frame(now){
    if(!run) return; requestAnimationFrame(frame);
    if(now-last<66) return; last=now;
    var t=now/1000, nw=img.naturalWidth, nh=img.naturalHeight; if(!nw) return;
    W.forEach(function(w,i){
      var c=cvs[i], r=c.getBoundingClientRect(); if(!r.width) return;
      var dpr=Math.min(window.devicePixelRatio||1,2), cw=Math.max(2,Math.round(r.width*dpr)), ch=Math.max(2,Math.round(r.height*dpr));
      if(c.width!==cw||c.height!==ch){ c.width=cw; c.height=ch; }
      var g=c.getContext('2d'); g.globalCompositeOperation='source-over'; g.clearRect(0,0,cw,ch);
      var sx0=w.x0*nw, sy0=w.y0*nh, sw=(w.x1-w.x0)*nw, sh=(w.y1-w.y0)*nh, by=(w.b-w.y0)/(w.y1-w.y0)*ch;
      var cols=Math.min(140,Math.round(cw/2)), step=cw/cols;
      for(var k=0;k<cols;k++){
        var u=k/cols, a=1+.16*(.5+.5*Math.sin(u*9-t*1.6*w.sp+w.ph))*(.55+.45*Math.sin(t*.7*w.sp+u*3+w.ph));
        var sx=sx0+u*sw, dx=k*step;
        /* top part (above the line) and bottom part, each stretched away from the line */
        var topH=by, botH=ch-by;
        g.drawImage(img, sx, sy0, sw/cols+.5, sh*(by/ch), dx, by-topH*a, step+.6, topH*a);
        g.drawImage(img, sx, sy0+sh*(by/ch), sw/cols+.5, sh*(botH/ch), dx, by, step+.6, botH*a);
      }
      /* feather the edges so the redrawn patch melts into the picture */
      g.globalCompositeOperation='destination-in';
      var fx=g.createLinearGradient(0,0,cw,0); fx.addColorStop(0,'rgba(0,0,0,0)'); fx.addColorStop(.1,'#000'); fx.addColorStop(.9,'#000'); fx.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=fx; g.fillRect(0,0,cw,ch);
      var fy=g.createLinearGradient(0,0,0,ch); fy.addColorStop(0,'rgba(0,0,0,0)'); fy.addColorStop(.18,'#000'); fy.addColorStop(.85,'#000'); fy.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=fy; g.fillRect(0,0,cw,ch);
    });
  }
  function start(){ if(run||mq.matches||!vis||document.hidden) return; run=true; requestAnimationFrame(frame); }
  function stop(){ run=false; cvs.forEach(function(c){ var g=c.getContext('2d'); g.clearRect(0,0,c.width,c.height); }); }
  function go(){ if(img.complete&&img.naturalWidth) start(); else img.addEventListener('load',start,{once:true}); }
  document.addEventListener('visibilitychange',function(){ document.hidden?stop():start(); });
  if(mq.addEventListener) mq.addEventListener('change',function(){ mq.matches?stop():start(); });
  if(window.IntersectionObserver) new IntersectionObserver(function(es){ vis=es[0].isIntersecting; vis?start():stop(); }).observe(stage);
  go();
  window.__waves={stop:stop,start:start};
})();
/* 26 Dec (Ishtar's sideways iPad, large text): the app can enlarge the planet names past what the
   window allows. After layout, each name is checked against the cockpit picture itself: if the frame
   would cover an end of it, it slides back into the open window; if it runs into its neighbour, it
   drops just below that neighbour's name. Nothing is made smaller. Landscape and computers only. */
(function(){
  var img=document.querySelector('.stage .cockpit-img'), nav=document.querySelector('nav.planets'); if(!img||!nav) return;
  var land=window.matchMedia('(min-width:761px) and (orientation:landscape),(min-width:1101px)');
  var A=null, AW=0, AH=0;
  function alphaMap(){ if(A) return true; if(!img.naturalWidth) return false;
    try{ AW=960; AH=Math.round(960*img.naturalHeight/img.naturalWidth); var c=document.createElement('canvas'); c.width=AW; c.height=AH;
      var g=c.getContext('2d'); g.drawImage(img,0,0,AW,AH); var d=g.getImageData(0,0,AW,AH).data; A=new Uint8Array(AW*AH);
      for(var i=0;i<AW*AH;i++) A[i]=d[i*4+3]; return true; }catch(e){ return false; } }
  function open(x,y,S){ var u=Math.round((x-S.left)/S.width*AW), v=Math.round((y-S.top)/S.height*AH); if(u<0||v<0||u>=AW||v>=AH) return true; return A[v*AW+u]<=12; }
  function clear(r,S){ var ys=[r.top+2,(r.top+r.bottom)/2,r.bottom-2], L=true, R=true;
    ys.forEach(function(y){ if(!open(r.left-3,y,S)) L=false; if(!open(r.right+3,y,S)) R=false; }); return {L:L,R:R}; }
  function fit(){
    var labels=[].slice.call(nav.querySelectorAll('.planet .pl-label'));
    labels.forEach(function(l){ l.style.translate=''; });
    if(!land.matches||!alphaMap()) return;
    var S=img.getBoundingClientRect(), prev=null;
    labels.forEach(function(l){
      var dx=0, dy=0, r0=l.getBoundingClientRect(); if(!r0.width) return;
      function R(){ return {left:r0.left+dx,right:r0.right+dx,top:r0.top+dy,bottom:r0.bottom+dy}; }
      for(var pass=0;pass<3;pass++){
        var r=R();
        if(prev && r.left<prev.right+6 && r.top<prev.bottom+2 && r.bottom>prev.top-2){ dy+=prev.bottom+4-r.top; r=R(); }
        var c=clear(r,S), n=0;
        while(!c.R && n<60){ dx-=2; n++; c=clear(R(),S); }
        n=0; while(!c.L && n<60){ dx+=2; n++; c=clear(R(),S); }
      }
      if(dx||dy) l.style.translate=dx+'px '+dy+'px';
      prev=R();
    });
  }
  var t=0; function soon(){ clearTimeout(t); t=setTimeout(fit,120); }
  window.addEventListener('resize',soon); if(land.addEventListener) land.addEventListener('change',soon);
  if(window.ResizeObserver) new ResizeObserver(soon).observe(nav);
  new MutationObserver(soon).observe(document.documentElement,{attributes:true,attributeFilter:['class','style']});
  if(img.complete) soon(); else img.addEventListener('load',soon);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(soon);
  setTimeout(fit,1500); window.__fitLabels=fit;
})();
/* 26 Dec (Ishtar chose beacon 3, "Calling home"): made live with Web Audio, no sound file.
   Tap the Beacon button to start; a soft three-note call over a low ship's hum, about every 30 seconds,
   the hum fading in and out with each call. Tap again to stop. It stops by itself when the Musick box or
   the pilot video plays sound, and when the visitor leaves or switches away from the page.
   A web page cannot tell when another app is playing music; where the browser allows it, the beacon is
   set to mix quietly with other audio instead of stopping it. */
(function(){
  var btn=document.getElementById('beacon-btn'); if(!btn) return;
  var AC=window.AudioContext||window.webkitAudioContext; if(!AC){ btn.hidden=true; return; }
  var ctx=null, master=null, timer=0, on=false, PERIOD=30000;
  function setup(){
    if(ctx) return;
    try{ if(navigator.audioSession) navigator.audioSession.type='ambient'; }catch(e){}
    ctx=new AC(); master=ctx.createGain(); master.gain.value=1; master.connect(ctx.destination);
    try{ var sb=ctx.createBuffer(1,1,22050), ss=ctx.createBufferSource(); ss.buffer=sb; ss.connect(ctx.destination); ss.start(0); }catch(e){}

  }
  /* one call cut from Ishtar's approved recording "Beacon 3 - calling home" (carried inside this file) */
  var CALL_MP3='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', buf=null, loading=null, VOL=.42;
  function load(){
    if(buf||loading) return loading;
    var bin=atob(CALL_MP3), u=new Uint8Array(bin.length); for(var i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i);
    loading=new Promise(function(res){ var done=function(x){ buf=x; res(x); }; var pr=ctx.decodeAudioData(u.buffer,done,function(){ res(null); }); if(pr&&pr.then) pr.then(done,function(){ res(null); }); });
    return loading;
  }
  function call(){
    if(!on||!ctx) return;
    load().then(function(b){ if(!b||!on||!ctx) return; var src=ctx.createBufferSource(), g=ctx.createGain(); g.gain.value=VOL; src.buffer=b; src.connect(g); g.connect(master); src.start(); });
  }
  function busy(){ return [].slice.call(document.querySelectorAll('audio,video')).some(function(m){ return !m.paused&&!m.muted; }); }
  function start(){
    if(busy()){ var tt=btn.querySelector('.bc-t'); tt.textContent='Musick playing'; setTimeout(function(){ if(!on) tt.textContent='Beacon'; },2200); return; }
    setup(); if(ctx.state==='suspended') ctx.resume();
    on=true; btn.setAttribute('aria-pressed','true'); btn.querySelector('.bc-t').textContent='Beacon on';
    call(); clearInterval(timer); timer=setInterval(call,PERIOD);
    if(('ontouchstart' in window)||navigator.maxTouchPoints>0){ var h=document.getElementById('bc-hint');
      if(!h){ h=document.createElement('div'); h.id='bc-hint'; h.className='bc-hint'; h.setAttribute('role','status'); h.textContent='No sound? Check that silent mode is off.'; btn.parentNode.insertBefore(h,btn.nextSibling); }
      h.classList.add('on'); clearTimeout(h._t); h._t=setTimeout(function(){ h.classList.remove('on'); },6000); }
  }
  function stop(){
    on=false; clearInterval(timer); btn.setAttribute('aria-pressed','false'); btn.querySelector('.bc-t').textContent='Beacon';
    if(ctx&&master){ var t=ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value,t); master.gain.linearRampToValueAtTime(0,t+.4);
      setTimeout(function(){ if(ctx){ ctx.close(); ctx=null; master=null; buf=null; loading=null; } },500); }
  }
  btn.addEventListener('click',function(){ on?stop():start(); });
  /* silence when musick or the pilot video's sound plays */
  document.addEventListener('play',function(e){ var m=e.target; if(on&&m&&(m.tagName==='AUDIO'||m.tagName==='VIDEO')&&!m.muted) stop(); },true);
  document.addEventListener('volumechange',function(e){ var m=e.target; if(on&&m&&m.tagName==='VIDEO'&&!m.muted&&!m.paused) stop(); },true);
  document.addEventListener('visibilitychange',function(){ if(document.hidden&&on) stop(); });
  window.addEventListener('pagehide',function(){ if(on) stop(); });
  window.__beacon={start:start,stop:stop,isOn:function(){return on;}};
})();
/* Flight Guide button blinks until the visitor taps it themselves (the first-visit auto-open doesn't count) */
(function(){
  var b=document.getElementById('fg-open'); if(!b) return; var K='flightGuideTapped';
  var tapped=false; try{ tapped=localStorage.getItem(K)==='1'; }catch(e){}
  if(!tapped) b.classList.add('fg-attn');
  b.addEventListener('click',function(){ b.classList.remove('fg-attn'); try{ localStorage.setItem(K,'1'); }catch(e){} });
})();
/* place the "tap a planet" line in the gap between the subtitle and the highest planet */
(function(){
  var h=document.querySelector('.tap-hint'), sub=document.querySelector('.sub'), ck=document.querySelector('.cockpit'); if(!h||!sub||!ck) return;
  function place(){
    var c=ck.getBoundingClientRect(), s=sub.getBoundingClientRect(), top=1e9;
    document.querySelectorAll('.planet img, .planet .pl-spin').forEach(function(i){ var r=i.getBoundingClientRect(); if(r.height&&r.top<top) top=r.top; });
    if(top===1e9||!s.height) return;
    var bot=0; document.querySelectorAll('.planet img, .planet .pl-spin').forEach(function(i){ var r=i.getBoundingClientRect(); if(r.height&&r.bottom>bot) bot=r.bottom; });
    var hh=h.getBoundingClientRect().height, y;
    var mb=document.querySelector('.musicbox'), mbt=mb&&mb.getBoundingClientRect().height?mb.getBoundingClientRect().top:bot+hh+16;
    if(top-s.bottom>=hh+4) y=(s.bottom+top)/2-hh/2;        /* room between the title and the planets */
    else y=Math.max(bot+2,(bot+mbt)/2-hh/2);               /* phones: between the planet row and the Musick box */
    h.style.top=(y-c.top)+'px';
  }
  window.addEventListener('resize',place); window.addEventListener('load',place); setTimeout(place,600); setTimeout(place,2600);
  window.__placeTapHint=place;
})();
/* keep every shared-beat blink exactly in step (they can start a moment apart) */
(function(){
  var NAMES=/^(plhalo2|fgblink3|fgring3|botblink2|botdot2|padbeat|paddark|padglow|btndim|btnglow)$/;
  function sync(){ if(!document.getAnimations) return; document.getAnimations().forEach(function(a){ if(NAMES.test(a.animationName||'')) a.startTime=0; }); }
  window.addEventListener('load',function(){ setTimeout(sync,300); setTimeout(sync,3000); });
  document.getElementById('fg-open')&&document.getElementById('fg-open').addEventListener('click',function(){ setTimeout(sync,50); });
  window.__syncBlinks=sync;
})();
(function(){
  var K='planetTouched', root=document.documentElement;
  try{ if(sessionStorage.getItem(K)==='1') root.classList.add('planets-touched'); }catch(e){}
  function stop(){ root.classList.add('planets-touched'); try{ sessionStorage.setItem(K,'1'); }catch(e){} }
  document.querySelectorAll('.planet').forEach(function(p){ p.addEventListener('pointerdown',stop); p.addEventListener('click',stop); p.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' ') stop(); }); });
})();
/* worded console buttons: cut each painted button face out of the cockpit picture (its exact shape, letters
   included) so it can dim evenly and light up with a glow that follows its edge. No new files. */
(function(){
  var PADS=[['s2','#c48cff'],['s3','#40d8e6'],['s4','#c48cff'],['s5','#40d8e6'],['s7','#c48cff'],['s8','#c48cff'],['s9','#40d8e6'],['s10','#c48cff']];
  var stage=document.querySelector('.stage'), img=document.querySelector('.cockpit-img'), ink=document.querySelector('.ink-layer');
  if(!stage||!img) return; var built=false;
  function build(){
    if(built||!img.complete||!img.naturalWidth) return; built=true;
    var NW=img.naturalWidth, NH=img.naturalHeight, sr=stage.getBoundingClientRect();
    PADS.forEach(function(pd){
      var el=document.querySelector('.pad.'+pd[0]); if(!el) return;
      var r=el.getBoundingClientRect(); if(!r.width) return;
      var fx=(r.left-sr.left)/sr.width, fy=(r.top-sr.top)/sr.height, fw=r.width/sr.width, fh=r.height/sr.height;
      var x0=Math.max(0,Math.floor((fx-fw*.35)*NW)), y0=Math.max(0,Math.floor((fy-fh*.6)*NH));
      var x1=Math.min(NW,Math.ceil((fx+fw*1.35)*NW)), y1=Math.min(NH,Math.ceil((fy+fh*1.6)*NH)), w=x1-x0, h=y1-y0;
      var src=document.createElement('canvas'); src.width=w; src.height=h; var sc=src.getContext('2d',{willReadFrequently:true});
      sc.drawImage(img,x0,y0,w,h,0,0,w,h); var d=sc.getImageData(0,0,w,h).data, N=w*h, m=new Uint8Array(N), i;
      for(i=0;i<N;i++){ var R=d[i*4],G=d[i*4+1],B=d[i*4+2],mx=Math.max(R,G,B),mn=Math.min(R,G,B); m[i]=(mx>60&&(mx-mn)/mx>.35)?1:0; }
      /* keep only the part joined to the button's centre */
      var cx=Math.round((fx+fw/2)*NW)-x0, cy=Math.round((fy+fh/2)*NH)-y0, seed=-1, best=1e9, k;
      for(k=0;k<N;k++){ if(m[k]){ var dx=k%w-cx, dy=(k/w|0)-cy, dd=dx*dx+dy*dy; if(dd<best){best=dd;seed=k;} } }
      if(seed<0) return;
      var keep=new Uint8Array(N), st=[seed]; keep[seed]=1;
      while(st.length){ var p=st.pop(), px=p%w, py=p/w|0;
        [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(o){ var nx=px+o[0], ny=py+o[1]; if(nx<0||ny<0||nx>=w||ny>=h) return; var q=ny*w+nx; if(m[q]&&!keep[q]){keep[q]=1;st.push(q);} }); }
      /* fill holes (the letters) : anything not reachable from the border through non-button pixels */
      var out=new Uint8Array(N); st=[];
      for(k=0;k<w;k++){ [k,(h-1)*w+k].forEach(function(q){ if(!keep[q]&&!out[q]){out[q]=1;st.push(q);} }); }
      for(k=0;k<h;k++){ [k*w,k*w+w-1].forEach(function(q){ if(!keep[q]&&!out[q]){out[q]=1;st.push(q);} }); }
      while(st.length){ var p2=st.pop(), qx=p2%w, qy=p2/w|0;
        [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(o){ var nx=qx+o[0], ny=qy+o[1]; if(nx<0||ny<0||nx>=w||ny>=h) return; var q=ny*w+nx; if(!keep[q]&&!out[q]){out[q]=1;st.push(q);} }); }
      function layer(cls,fill){
        var c=document.createElement('canvas'); c.width=w; c.height=h; c.className='btnface '+cls; c.setAttribute('aria-hidden','true');
        var g=c.getContext('2d'), o=g.createImageData(w,h), od=o.data;
        for(var j=0;j<N;j++){ var jx=j%w-cx, jy=(j/w|0)-cy; if(!out[j]||(Math.abs(jx)<fw*NW*.40&&Math.abs(jy)<fh*NH*.34)){ fill(od,j,d); } }
        g.putImageData(o,0,0);
        if(cls==='dim'){ var t=document.createElement('canvas'); t.width=w; t.height=h; var tg=t.getContext('2d'); tg.filter='blur(.6px)'; tg.drawImage(c,0,0); g.clearRect(0,0,w,h); g.drawImage(t,0,0); }
        c.style.left=(x0/NW*100)+'%'; c.style.top=(y0/NH*100)+'%'; c.style.width=(w/NW*100)+'%'; c.style.height=(h/NH*100)+'%';
        c.style.setProperty('--bg',pd[1]);
        stage.insertBefore(c,ink||null);
      }
      /* 26 Dec (Ishtar): no whole-button dimming; only a small light in the middle of the glass blinks */
      var bx0=w,bx1=0,by0=h,by1=0; for(var q2=0;q2<N;q2++){ if(!out[q2]){ var qx2=q2%w, qy2=q2/w|0; if(qx2<bx0)bx0=qx2; if(qx2>bx1)bx1=qx2; if(qy2<by0)by0=qy2; if(qy2>by1)by1=qy2; } }
      var mcx=cx, mcy=cy, rx=fw*NW*.34, ry=fh*NH*.40;   /* centred on the pad (the measured button centre), not the cut-out's box */
      var col=pd[1], cr=parseInt(col.substr(1,2),16), cg=parseInt(col.substr(3,2),16), cb=parseInt(col.substr(5,2),16);
      layer('glow',function(od,j){ var dx=(j%w-mcx)/rx, dy=((j/w|0)-mcy)/ry, f=Math.exp(-(dx*dx+dy*dy)*1.3); if(f<.02) return;
        var wh=Math.min(1,f*1.15); od[j*4]=Math.round(cr+(255-cr)*wh*.85); od[j*4+1]=Math.round(cg+(255-cg)*wh*.85); od[j*4+2]=Math.round(cb+(255-cb)*wh*.85); od[j*4+3]=Math.min(255,Math.round(380*f)); });
    });
    window.__syncBlinks&&window.__syncBlinks();
  }
  /* read from our own copy of the 1920 picture: the page's <img> can swap to the 3840 one part-way (srcset),
     which left Substack, YouTube and Scrolls without a light */
  var own=new Image(); own.onload=function(){ img=own; setTimeout(build,200); }; own.src='cockpit-1920.webp';
  window.__btnFaces=build;
})();

/* 26 Dec (Ishtar): Musick box screen runs a ticker "RANDOM TUNE GENERATOR ... PRESS PLAY BUTTON TO START ..."
   while nothing plays; the track title shows while musick plays. Still and in full with Reduce Motion. */
(function(){
  var box=document.querySelector('.musicbox'), t=document.getElementById('mb-title'); if(!box||!t) return;
  var MSG='RANDOM TUNE GENERATOR \u2026 PRESS PLAY BUTTON TO START \u2026 ';
  function ticker(){
    if(t.classList.contains('ticking')&&t.querySelector('.mb-run')) return;
    t.classList.add('ticking'); t.textContent='';
    var run=document.createElement('span'); run.className='mb-run';
    for(var i=0;i<2;i++){ var sp=document.createElement('span'); sp.textContent=MSG; if(i) sp.setAttribute('aria-hidden','true'); run.appendChild(sp); }
    t.appendChild(run);
  }
  /* ticker until a track has been chosen; the player's own messages (track title, "Plays on the live site") replace it */
  new MutationObserver(function(){ if(t.dataset.track) t.classList.remove('ticking'); }).observe(t,{attributes:true,attributeFilter:['data-track']});
  function update(){ if(!t.dataset.track) ticker(); }
  /* whenever no musick is playing for ~4 s (after "Plays on the live site", "Won't load" or a pause), go back to the ticker */
  var idle=0;
  setInterval(function(){
    if(box.classList.contains('playing')||t.classList.contains('ticking')){ idle=0; return; }
    if(++idle>=4){ idle=0; delete t.dataset.track; ticker(); }
  },1000);
  update();
})();

/* 26 Dec (Ishtar): now and then a line of light runs UP the painted light strip down the centre of the console,
   under the pilot screen. Cut to the strip's own shape (from the cockpit picture), drawn behind the screen and the
   lettering; one soft ~2 s pass every 15-20 s; nothing with Reduce Motion. */
(function(){
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var stage=document.querySelector('.stage'); if(!stage) return;
  var X0=.470, X1=.530, Y0=.700, Y1=1.0;           /* region holding the strip, as fractions of the picture */
  var own=new Image();
  own.onload=function(){
    var NW=own.naturalWidth, NH=own.naturalHeight, x0=Math.round(X0*NW), y0=Math.round(Y0*NH), w=Math.round((X1-X0)*NW), h=Math.round((Y1-Y0)*NH);
    var src=document.createElement('canvas'); src.width=w; src.height=h; var sg=src.getContext('2d'); sg.drawImage(own,-x0,-y0);
    var d=sg.getImageData(0,0,w,h).data;
    /* the strip: saturated, bright pixels in the narrow centre column (vents beside it are left out) */
    var mask=document.createElement('canvas'); mask.width=w; mask.height=h; var mg=mask.getContext('2d'), mo=mg.createImageData(w,h), md=mo.data;
    var cxL=(.4885-X0)*NW, cxR=(.5105-X0)*NW, fe=Math.max(1.5,(cxR-cxL)*.12);
    for(var y=0;y<h;y++) for(var x=0;x<w;x++){ var i=(y*w+x)*4, r=d[i], g=d[i+1], b=d[i+2], mx=Math.max(r,g,b);
      var e=Math.min(x-cxL,cxR-x); if(e<=0||mx<70) continue;
      md[i]=md[i+1]=md[i+2]=255; md[i+3]=Math.round(255*Math.min(1,e/fe)); }
    mg.putImageData(mo,0,0);
    var c=document.createElement('canvas'); c.width=w; c.height=h; c.className='striplight'; c.setAttribute('aria-hidden','true');
    c.style.left=(X0*100)+'%'; c.style.top=(Y0*100)+'%'; c.style.width=((X1-X0)*100)+'%'; c.style.height=((Y1-Y0)*100)+'%';
    var ink=stage.querySelector('.ink-layer'), mon=stage.querySelector('.monitor');
    var before=[ink,mon].filter(Boolean).sort(function(a,b){ return a.compareDocumentPosition(b)&4?-1:1; })[0]||null;
    stage.insertBefore(c,before);
    var g=c.getContext('2d'), DUR=2200, timer=null;
    function frame(t0,once){ return function(now){
      var p=(now-t0)/DUR; g.clearRect(0,0,w,h); if(p>=1) return;
      var ease=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2, band=h*.11, yc=h+band-(h+band*2)*ease;
      var a=Math.min(1,Math.sin(Math.PI*p)*1.6); /* fades in and out: no flash at either end */
      g.globalCompositeOperation='source-over';
      var gr=g.createLinearGradient(0,yc-band,0,yc+band*1.6);
      gr.addColorStop(0,'rgba(255,255,255,0)'); gr.addColorStop(.3,'rgba(255,255,255,'+a+')'); gr.addColorStop(.45,'rgba(200,250,255,'+(.85*a)+')'); gr.addColorStop(.7,'rgba(90,230,255,'+(.4*a)+')'); gr.addColorStop(1,'rgba(90,200,255,0)');
      g.fillStyle=gr; g.fillRect(0,0,w,h);
      g.globalCompositeOperation='destination-in'; g.drawImage(mask,0,0);
      if(!once) requestAnimationFrame(frame(t0));
    }; }
    function pass(){ if(!document.hidden) requestAnimationFrame(function(n){ frame(n)(n); }); schedule(); }
    function schedule(){ clearTimeout(timer); timer=setTimeout(pass,15000+Math.random()*5000); }
    window.__stripPass=function(p){ /* test hook: draw the pass at fraction p */ var n=performance.now(); frame(n-p*DUR,true)(n); };
    setTimeout(pass,4000);
  };
  own.src='cockpit-1920.webp';
})();

/* 26 Dec (Ishtar): the two header tabs in the window fit snugly around their words, measured as the browser
   actually draws them (iPad text enlargement included): the same small gap at both ends */
(function(){
  var L=document.getElementById('tab-l'), Lt=document.getElementById('tab-l-t'), R=document.getElementById('tab-r'), Rt=document.getElementById('tab-r-t');
  if(!L||!Lt||!R||!Rt||!Lt.getBBox) return;
  var GAP=20, SL=14;
  function fit(){
    try{
      var a=Lt.getBBox(); if(a.width){ var e=a.x+a.width+GAP; L.setAttribute('d','M1030 192 L'+(e+SL).toFixed(0)+' 192 L'+e.toFixed(0)+' 236 L1030 236 Z'); }
      var b=Rt.getBBox(); if(b.width){ var s0=b.x-GAP; R.setAttribute('d','M2820 190 L'+(s0-16).toFixed(0)+' 190 L'+s0.toFixed(0)+' 238 L2820 238 Z'); }
    }catch(err){}
  }
  fit(); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fit); window.addEventListener('load',fit); window.addEventListener('resize',fit);
})();

/* 31 Dec (Ishtar): Ship's Log, The Pod sign-up (newsletter button removed 1 Jan 2027). Its button blinks with the others until tapped. */
(function(){
  var d=document.getElementById('ships-log'), b=document.getElementById('log-open'), c=document.getElementById('log-close');
  if(!d||!b) return; var K='shipsLogTapped', t=false; try{ t=localStorage.getItem(K)==='1'; }catch(e){}
  if(!t) b.classList.add('fg-attn');
  function show(){ b.classList.remove('fg-attn'); try{ localStorage.setItem(K,'1'); }catch(e){}
    if(d.showModal) d.showModal(); else d.setAttribute('open',''); var h=document.getElementById('log-h'); if(h) h.focus({preventScroll:true}); }
  function hide(){ if(d.close) d.close(); else d.removeAttribute('open'); b.focus(); }
  b.addEventListener('click',show); c.addEventListener('click',hide);
  d.addEventListener('click',function(e){ if(e.target===d) hide(); });
  window.__syncBlinks&&window.__syncBlinks();
})();

/* 31 Dec (Ishtar): the shop. A floating obsidian mirror just below Neptune, on every layout.
   To change the shop's address, change SHOP_URL only: every shop link on the cockpit follows it. */
var SHOP_URL = "https://obsidianmirror-shop.fourthwall.com";
(function(){
  document.querySelectorAll('.shop-link').forEach(function(a){ a.href=SHOP_URL; });
  var m=document.getElementById('shop-mirror'), box=m&&m.parentNode; if(!m) return;
  var img=document.querySelector('.stage .cockpit-img'), A=null, AW=0, AH=0;
  function alphaMap(){ if(A) return true; if(!img||!img.naturalWidth) return false;
    try{ AW=960; AH=Math.round(960*img.naturalHeight/img.naturalWidth); var c=document.createElement('canvas'); c.width=AW; c.height=AH;
      var g=c.getContext('2d'); g.drawImage(img,0,0,AW,AH); var d=g.getImageData(0,0,AW,AH).data; A=new Uint8Array(AW*AH);
      for(var i=0;i<AW*AH;i++) A[i]=d[i*4+3]; return true; }catch(e){ return false; } }
  function open(x,y,S){ var u=Math.round((x-S.left)/S.width*AW), v=Math.round((y-S.top)/S.height*AH); if(u<0||v<0||u>=AW||v>=AH) return true; return A[v*AW+u]<=12; }
  function place(){
    var n=document.querySelector('.planet[data-planet="neptune"]'); if(!n) return;
    var i=n.querySelector('.pl-spin')||n.querySelector('img'), r=(i&&i.getBoundingClientRect().width?i:n).getBoundingClientRect(), b=box.getBoundingClientRect();
    if(!r.width) return;
    var w=Math.max(34,Math.min(70,r.width*.9)); m.style.width=w+'px'; m.style.height=w+'px';
    var x=r.left+r.width/2-w/2-b.left, y=r.bottom+Math.max(14,r.height*.45)-b.top;
    x=Math.min(x,b.width-w-8);
    /* keep the whole mirror (and its float) in the open window, never behind the frame or a strut */
    if(alphaMap()){ var S=img.getBoundingClientRect(), k=0, h=w;
      function hit(px){ for(var yy=0;yy<=1;yy+=.25) for(var xx=-.15;xx<=1.15;xx+=.325){ if(!open(b.left+px+w*xx,b.top+y-8+(h+16)*yy,S)) return true; } return false; }
      while(hit(x)&&k<120){ x-=3; k++; } }
    m.style.left=x+'px'; m.style.top=y+'px'; m.classList.add('on');
  }
  window.addEventListener('resize',place); window.addEventListener('load',place);
  setTimeout(place,300); setTimeout(place,1500); setTimeout(place,3500);
  window.__placeShop=place;
})();

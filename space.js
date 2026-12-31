// Earth from orbit, seen through the cockpit window.
// Textures: NASA Blue Marble / Black Marble derived maps (public domain), via the three.js examples.
import * as THREE from './three.module.min.js';

const canvas = document.getElementById('earth');
const stage = document.querySelector('.stage');
const cockpit = document.querySelector('.cockpit');
const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Window opening inside the 1600x900 cockpit artwork
const WIN = { x0: 340 / 1600, x1: 1260 / 1600, y0: 130 / 900, y1: 680 / 900 };

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
} catch (e) {
  document.documentElement.classList.add('no-webgl');
}

if (renderer) {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 1000);
  camera.position.set(0, 0, 0);

  const loader = new THREE.TextureLoader();
  const tex = (f) => { const t = loader.load(f); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const day = tex('earth-day.jpg');
  const night = tex('earth-night.jpg');
  const spec = loader.load('earth-specular.jpg');
  const clouds = loader.load('earth-clouds.jpg');

  const sunDir = new THREE.Vector3(-0.8, 0.5, -0.3).normalize();

  const earthMat = new THREE.ShaderMaterial({
    uniforms: { dayMap: { value: day }, nightMap: { value: night }, specMap: { value: spec }, sunDir: { value: sunDir } },
    vertexShader: `
      varying vec2 vUv; varying vec3 vN; varying vec3 vP;
      void main(){
        vUv = uv;
        vN = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(position,1.0); vP = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `
      uniform sampler2D dayMap, nightMap, specMap; uniform vec3 sunDir;
      varying vec2 vUv; varying vec3 vN; varying vec3 vP;
      void main(){
        vec3 N = normalize(vN);
        vec3 V = normalize(cameraPosition - vP);
        float ndl = dot(N, sunDir);
        float dayMix = smoothstep(-0.12, 0.22, ndl);
        vec3 dayCol = texture2D(dayMap, vUv).rgb;
        vec3 nightCol = texture2D(nightMap, vUv).rgb;
        float s = texture2D(specMap, vUv).r;
        vec3 lit = dayCol * (0.03 + 1.15 * max(ndl, 0.0));
        vec3 H = normalize(sunDir + V);
        lit += vec3(1.0, 0.95, 0.85) * pow(max(dot(N, H), 0.0), 45.0) * s * 0.55;
        vec3 lights = nightCol * vec3(1.0, 0.82, 0.55) * 1.6 * (1.0 - dayMix);
        vec3 col = mix(lights, lit, dayMix);
        float rim = pow(1.0 - max(dot(N, V), 0.0), 2.5);
        col += vec3(0.25, 0.55, 1.0) * rim * 0.9 * smoothstep(-0.3, 0.5, ndl);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`
  });

  const cloudMat = new THREE.ShaderMaterial({
    uniforms: { map: { value: clouds }, sunDir: { value: sunDir } },
    transparent: true, depthWrite: false,
    vertexShader: `
      varying vec2 vUv; varying vec3 vN;
      void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      uniform sampler2D map; uniform vec3 sunDir; varying vec2 vUv; varying vec3 vN;
      void main(){
        float a = texture2D(map, vUv).r;
        float l = smoothstep(-0.1, 0.4, dot(normalize(vN), sunDir));
        gl_FragColor = vec4(vec3(1.0) * (0.05 + 0.95 * l), a * (0.15 + 0.85 * l) * 0.95);
      }`
  });

  const atmoMat = new THREE.ShaderMaterial({
    uniforms: { sunDir: { value: sunDir } },
    side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    vertexShader: `
      varying vec3 vN; varying vec3 vP;
      void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 wp = modelMatrix * vec4(position,1.0); vP = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `
      uniform vec3 sunDir; varying vec3 vN; varying vec3 vP;
      void main(){
        vec3 V = normalize(cameraPosition - vP);
        float i = pow(clamp(0.78 + dot(normalize(vN), V), 0.0, 1.0), 3.0) * 1.8;
        float lit = smoothstep(-0.4, 0.6, dot(normalize(vN), sunDir));
        vec3 c = vec3(0.3, 0.6, 1.0) * i * (0.25 + 1.2 * lit);
        gl_FragColor = vec4(c, max(c.b, 0.0));
      }`
  });

  const earth = new THREE.Group();
  const globe = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), earthMat);
  const cloudMesh = new THREE.Mesh(new THREE.SphereGeometry(1.008, 128, 96), cloudMat);
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(1.035, 96, 64), atmoMat);
  const spin = new THREE.Group();
  spin.add(globe); spin.add(cloudMesh);
  spin.rotation.z = 0.41;      // axial tilt
  spin.rotation.x = 0.25;
  earth.add(spin); earth.add(atmo);
  scene.add(earth);

  // Earth below the ship, planets in an arc above it
  const DEPTH = 12;
  const SIZES = { mercury: .026, venus: .034, mars: .031, jupiter: .056, saturn: .088, uranus: .038, neptune: .037 };
  const XS = { mercury: .205, venus: .265, mars: .4, jupiter: .5, saturn: .6, uranus: .735, neptune: .795 };
  const planets = [...document.querySelectorAll('.planet')];
  function layout() {
    const w = cockpit.clientWidth, h = cockpit.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const sr = stage.getBoundingClientRect(), cr = cockpit.getBoundingClientRect();
    const sx = sr.left - cr.left, sy = sr.top - cr.top, SW = sr.width, SH = sr.height;
    const portrait = w / h < 0.9;

    let ex, eTop, rPx;
    if (!portrait) { ex = sx + SW * 0.5; eTop = sy + SH * 0.37; rPx = SW * 0.30; }
    else { ex = w * 0.5; eTop = sy + SH * 0.38; rPx = w * 0.78; }
    const ey = eTop + rPx;
    const worldPerPx = (2 * DEPTH * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / h;
    earth.position.set((ex - w / 2) * worldPerPx, -(ey - h / 2) * worldPerPx, -DEPTH);
    earth.scale.setScalar(rPx * worldPerPx);

    // arc through the middle point and the two end points
    let x0, x1, yMid, yEnd, unit;
    if (!portrait) { x0 = sx + SW * 0.205; x1 = sx + SW * 0.795; yMid = sy + SH * 0.305; yEnd = sy + SH * 0.35; unit = SW; }
    else { const tab = w > 700; x0 = w * (tab ? 0.17 : 0.1); x1 = w * (tab ? 0.83 : 0.9); yMid = sy + SH * 0.27; yEnd = sy + SH * 0.33; unit = w * (tab ? 2.1 : 2.5); }
    const half = (x1 - x0) / 2, dy = yEnd - yMid;
    const R = (half * half + dy * dy) / (2 * dy), cxA = (x0 + x1) / 2, cyA = yMid + R;
    planets.forEach((el) => {
      const k = el.dataset.planet;
      const t = portrait ? planets.indexOf(el) / (planets.length - 1) : (XS[k] - 0.205) / 0.59;               // 0..1 along the arc
      const x = x0 + t * (x1 - x0);
      const y = cyA - Math.sqrt(Math.max(R * R - (x - cxA) * (x - cxA), 0));
      const size = SIZES[k] * unit * (k === 'saturn' ? 1 : 1);
      el.style.left = x + 'px'; el.style.top = y + 'px';
      el.querySelector('img').style.width = size + 'px';
    });
    placeTitle();
  }

  // Title block: centred halfway between the roof rim and the top of Jupiter, shrunk only if the gap is too small
  const ROOF_RIM = 0.076; // inner edge of the roof rim, as a share of the cockpit picture's height
  function placeTitle() {
    const hud = document.querySelector('.stage .hud');
    const jup = document.querySelector('.jupiter-btn img');
    if (!hud || !jup) return;
    hud.style.transform = 'none'; hud.style.top = '0px';
    const sr = stage.getBoundingClientRect();
    const rim = sr.top + sr.height * ROOF_RIM;
    const jTop = jup.getBoundingClientRect().top;
    const gap = jTop - rim;
    const hh = hud.getBoundingClientRect().height;
    // phones and portrait tablets get extra breathing room under the roof rim
    const portrait = window.innerWidth / window.innerHeight < 0.9;
    const padTop = portrait ? Math.max(14, gap * 0.2) : gap * 0.1;
    const padBot = portrait ? Math.max(8, gap * 0.1) : gap * 0.1;
    const room = gap - padTop - padBot;
    const k = Math.min(1, room / hh);
    hud.style.top = (rim + padTop + (room - hh * k) / 2 - sr.top) + 'px';
    hud.style.transform = k < 1 ? 'scale(' + k.toFixed(3) + ')' : 'none';
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  layout();
  window.addEventListener('resize', layout);
  if (window.ResizeObserver) new ResizeObserver(layout).observe(cockpit);

  let last = performance.now();
  globe.rotation.y = cloudMesh.rotation.y = -1.9;
  function frame(t) {
    const dt = Math.min((t - last) / 1000, 0.1); last = t;
    if (!reduce) {
      globe.rotation.y += dt * 0.018;
      cloudMesh.rotation.y += dt * 0.024;
    }
    renderer.render(scene, camera);
    if (!reduce) requestAnimationFrame(frame);
  }
  if (reduce) { let n = 0; const once = () => { renderer.render(scene, camera); if (++n < 30) requestAnimationFrame(once); }; once(); }
  else requestAnimationFrame(frame);
}

// Star field (2D canvas behind the planets): fixed stars with a gentle twinkle
(function () {
  const c = document.getElementById('stars'); if (!c || !c.getContext) return;
  const x = c.getContext('2d'); let w, h, stars = [];
  function size() {
    const r = Math.min(window.devicePixelRatio || 1, 2);
    w = c.clientWidth; h = c.clientHeight; c.width = w * r; c.height = h * r; x.setTransform(r, 0, 0, r, 0, 0);
    stars = [];
    const n = Math.round(w * h / 2200);
    for (let i = 0; i < n; i++) {
      const b = Math.random();
      stars.push({ x: Math.random() * w, y: Math.random() * h, r: b < 0.92 ? Math.random() * 0.8 + 0.25 : Math.random() * 1.2 + 0.9,
        a: 0.35 + Math.random() * 0.65, p: Math.random() * 6.28, s: 0.5 + Math.random() * 1.5,
        tint: Math.random() < 0.12 ? (Math.random() < 0.5 ? '170,200,255' : '255,225,200') : '255,255,255' });
    }
  }
  size(); window.addEventListener('resize', size);
  // 24 Dec (Ishtar): the sky drifts slowly, and a shooting star crosses now and then (every 6-16 s)
  let lastT = 0, shoot = null, nextShoot = 4000 + Math.random() * 6000, lastDraw = -1e9;
  function draw(t) {
    if (!reduce) requestAnimationFrame(draw);
    if (t - lastDraw < 33) return;            // about 30 frames a second, easy on phone batteries
    const dt = Math.min(t - (lastT || t), 100); lastT = t; lastDraw = t;
    x.clearRect(0, 0, w, h);
    for (const s of stars) {
      if (!reduce) { s.x -= dt * 0.004 * (0.6 + s.r * 0.5); if (s.x < -2) s.x += w + 4; }
      const tw = reduce ? 1 : 0.75 + 0.25 * Math.sin(t / 1000 * s.s + s.p);
      x.globalAlpha = s.a * tw;
      x.fillStyle = 'rgb(' + s.tint + ')';
      x.beginPath(); x.arc(s.x, s.y, s.r, 0, 6.283); x.fill();
    }
    if (!reduce) {
      if (!shoot && t > nextShoot) {
        const ang = (20 + Math.random() * 25) * Math.PI / 180, dir = Math.random() < 0.5 ? 1 : -1;
        shoot = { x: w * (0.15 + Math.random() * 0.7), y: h * (0.05 + Math.random() * 0.3), vx: Math.cos(ang) * dir, vy: Math.sin(ang),
          sp: Math.max(w, h) * (0.9 + Math.random() * 0.5) / 1000, t0: t, life: 700 + Math.random() * 500, len: 60 + Math.random() * 70 };
      }
      if (shoot) {
        const k = (t - shoot.t0) / shoot.life;
        if (k >= 1) { shoot = null; nextShoot = t + 6000 + Math.random() * 10000; }
        else {
          const d = (t - shoot.t0) * shoot.sp, hx = shoot.x + shoot.vx * d, hy = shoot.y + shoot.vy * d;
          const tx = hx - shoot.vx * shoot.len, ty = hy - shoot.vy * shoot.len, fade = Math.sin(Math.PI * k);
          const g = x.createLinearGradient(tx, ty, hx, hy);
          g.addColorStop(0, 'rgba(160,240,255,0)'); g.addColorStop(1, 'rgba(255,255,255,' + (0.95 * fade).toFixed(3) + ')');
          x.globalAlpha = 1; x.strokeStyle = g; x.lineWidth = 1.6; x.lineCap = 'round';
          x.beginPath(); x.moveTo(tx, ty); x.lineTo(hx, hy); x.stroke();
          x.fillStyle = 'rgba(255,255,255,' + fade.toFixed(3) + ')'; x.beginPath(); x.arc(hx, hy, 1.6, 0, 6.283); x.fill();
        }
      }
    }
    x.globalAlpha = 1;
  }
  requestAnimationFrame(draw);
  window.__shootNow = function () { nextShoot = 0; };
})();

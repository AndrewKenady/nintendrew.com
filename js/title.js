// Title screen: a slowly orbiting low-poly diorama, drawn small and scaled up.
import * as THREE from '../vendor/three.module.min.js';

const canvas = document.getElementById('stage');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
} catch (e) {
  document.body.classList.add('no-gl');
}

if (renderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 200);

  const flat = (color) => new THREE.MeshLambertMaterial({ color, flatShading: true });
  scene.add(new THREE.AmbientLight(0xffffff, 1.5));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(6, 12, 8);
  scene.add(sun);

  // Red sunburst backdrop, fixed to the camera like a skybox.
  const burst = new THREE.Group();
  const rays = 24;
  for (let i = 0; i < rays; i++) {
    const a0 = (i / rays) * Math.PI * 2, a1 = ((i + 1) / rays) * Math.PI * 2;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(
      [0, 0, 0, Math.cos(a0) * 160, Math.sin(a0) * 160, 0, Math.cos(a1) * 160, Math.sin(a1) * 160, 0], 3));
    burst.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: i % 2 ? 0xd4121f : 0xa90c18, depthTest: false })));
  }
  burst.position.set(0, 0, -100);
  burst.renderOrder = -1;
  camera.add(burst);
  scene.add(camera);

  // The island.
  const world = new THREE.Group();
  scene.add(world);
  const tex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d');
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
      x.fillStyle = (i + j) % 2 ? '#3fae4a' : '#58c45c'; x.fillRect(i * 8, j * 8, 8, 8);
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const top = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 0.5, 12), [flat(0x3a9a44), new THREE.MeshLambertMaterial({ map: tex }), flat(0x3a9a44)]);
  top.position.y = -0.25;
  const dirt = new THREE.Mesh(new THREE.CylinderGeometry(7, 3.2, 3.4, 12), flat(0x8a5a2b));
  dirt.position.y = -2.2;
  world.add(top, dirt);

  // A torii gate.
  const torii = new THREE.Group();
  const red = flat(0xe8452c), dark = flat(0x1c1c22);
  for (const sx of [-1.25, 1.25]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 3.1, 6), red);
    post.position.set(sx, 1.55, 0); torii.add(post);
  }
  const tie = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.22, 0.24), red); tie.position.y = 2.35;
  const beam = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.26, 0.34), red); beam.position.y = 3.05;
  const cap = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.2, 0.46), dark); cap.position.y = 3.28;
  torii.add(tie, beam, cap);
  torii.position.set(-3.1, 0, 2.2); torii.rotation.y = 0.7;
  world.add(torii);

  // A snow-capped mountain.
  const mt = new THREE.Group();
  const base = new THREE.Mesh(new THREE.ConeGeometry(2.6, 3.6, 7), flat(0x5a6fb0)); base.position.y = 1.8;
  const snow = new THREE.Mesh(new THREE.ConeGeometry(0.98, 1.36, 7), flat(0xffffff)); snow.position.y = 2.95;
  mt.add(base, snow); mt.position.set(2.6, 0, -3.2);
  world.add(mt);

  // A cherry tree.
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.5, 5), flat(0x6b4226)); trunk.position.y = 0.75;
  tree.add(trunk);
  for (const [x, y, z, r] of [[0, 1.9, 0, 0.95], [0.7, 1.6, 0.2, 0.6], [-0.6, 1.65, -0.2, 0.65], [0.1, 2.5, 0.1, 0.55]]) {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), flat(0xffa3c4)); b.position.set(x, y, z); tree.add(b);
  }
  tree.position.set(3.4, 0, 2.6);
  world.add(tree);

  // Drifting petals.
  const petalN = 70, pp = new Float32Array(petalN * 3);
  for (let i = 0; i < petalN; i++) { pp[i * 3] = (Math.random() - 0.5) * 18; pp[i * 3 + 1] = Math.random() * 10; pp[i * 3 + 2] = (Math.random() - 0.5) * 18; }
  const petalGeo = new THREE.BufferGeometry(); petalGeo.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const petals = new THREE.Points(petalGeo, new THREE.PointsMaterial({ color: 0xffc2d8, size: 0.16 }));
  world.add(petals);

  // The coin: the channel avatar on a thick spinning disc.
  const coin = new THREE.Group();
  const face = new THREE.TextureLoader().load('img/avatar.jpg', (t) => { t.colorSpace = THREE.SRGBColorSpace; });
  const disc = new THREE.CylinderGeometry(1.7, 1.7, 0.34, 28);
  disc.rotateX(Math.PI / 2);
  const faceMat = new THREE.MeshBasicMaterial({ map: face });
  coin.add(new THREE.Mesh(disc, flat(0xffffff)));
  const front = new THREE.Mesh(new THREE.CircleGeometry(1.7, 28), faceMat);
  front.position.z = 0.172;
  // Tails: the Nintendrew logo on a sunburst.
  const tails = document.createElement('canvas'); tails.width = tails.height = 512;
  const tailsTex = new THREE.CanvasTexture(tails); tailsTex.colorSpace = THREE.SRGBColorSpace;
  const drawTails = (logo) => {
    const x = tails.getContext('2d');
    for (let i = 0; i < 16; i++) {
      x.beginPath(); x.moveTo(256, 256);
      x.arc(256, 256, 380, (i / 16) * Math.PI * 2, ((i + 1) / 16) * Math.PI * 2);
      x.fillStyle = i % 2 ? '#d4121f' : '#a90c18'; x.fill();
    }
    if (logo) {
      const w = 476, h = w * logo.height / logo.width;
      x.save(); x.translate(256, 256); x.rotate(-0.12);
      x.drawImage(logo, -w / 2, -h / 2, w, h);
      x.restore();
    }
    tailsTex.needsUpdate = true;
  };
  drawTails(null);
  const logoImg = new Image();
  logoImg.onload = () => drawTails(logoImg);
  logoImg.src = 'img/logo.png';
  // Easter egg: after Press Start, every 10th time heads comes around it is
  // PlayStasean instead. The count starts at a random point so the first one
  // isn't always ten turns away. Add ?playstasean to the address to force it.
  const forceEgg = /[?&]playstasean\b/.test(location.search);
  const seanTex = new THREE.TextureLoader().load('img/playstasean.jpg', (t) => { t.colorSpace = THREE.SRGBColorSpace; });
  const backMat = new THREE.MeshBasicMaterial({ map: tailsTex });
  let headsUp = true, turns = 0, started = false;
  const rollHeads = () => {
    // Called every frame: swap while heads is hidden, so the change is never seen.
    const dx = camera.position.x - coin.position.x, dz = camera.position.z - coin.position.z;
    const facing = Math.sin(coin.rotation.y) * dx + Math.cos(coin.rotation.y) * dz > 0;
    if (!facing && headsUp) {
      let sean = false;
      if (started) { turns++; sean = forceEgg || turns % (window.ndSeanEvery || 10) === 0; }
      faceMat.map = sean ? seanTex : face;
    }
    headsUp = facing;
  };
  const back = new THREE.Mesh(new THREE.CircleGeometry(1.7, 28), backMat);
  back.position.z = -0.172; back.rotation.y = Math.PI;
  coin.add(front, back);
  scene.add(coin);
  // A soft dark glow centred behind the coin, to lift it off the backdrop.
  const glow = document.createElement('canvas'); glow.width = glow.height = 128;
  { const x = glow.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(0.55, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  const shade = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(glow), transparent: true, depthWrite: false }));
  shade.visible = false;
  scene.add(shade);
  const shadeOff = new THREE.Vector3();

  // Things the hidden coin game adds to the island, one per kind of gear owned.
  const box = (g, w, h, d, c, x, y, z, ry) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flat(c));
    m.position.set(x, y, z); if (ry) m.rotation.y = ry; g.add(m); return m;
  };
  const builders = {
    cart: (g) => { box(g, .9, 1.1, .24, 0x8d8f98, 0, .6, 0); box(g, .62, .5, .27, 0xffc93c, 0, .72, 0); box(g, .96, .16, .3, 0x5c5e66, 0, .08, 0); },
    crt: (g) => { box(g, 1.3, 1.1, 1.1, 0x3a3a44, 0, .75, 0); box(g, 1, .78, .06, 0x7fd6ff, 0, .78, .56); box(g, .9, .2, .8, 0x24242b, 0, .1, 0); },
    thrift: (g) => { box(g, 1.1, .8, 1, 0xc89a5b, 0, .4, 0); box(g, .8, .6, .8, 0xb5874a, .15, 1.1, .05, .4); box(g, .5, .4, .5, 0xd9ad6e, -.1, 1.6, 0, -.3); },
    capture: (g) => { box(g, .7, .08, .7, 0x55555f, 0, .04, 0); box(g, .1, 1.4, .1, 0x55555f, 0, .7, 0); box(g, .62, .44, .44, 0x24242b, 0, 1.6, 0); box(g, .22, .22, .3, 0x7fd6ff, 0, 1.6, .3); box(g, .1, .1, .1, 0xff4d4d, .2, 1.87, 0); },
    editor: (g) => { box(g, 1.8, .12, .9, 0x8a5a2b, 0, .8, 0); box(g, .12, .8, .8, 0x6b4226, -.8, .4, 0); box(g, .12, .8, .8, 0x6b4226, .8, .4, 0); box(g, .12, .2, .12, 0x24242b, 0, .95, -.2); box(g, 1, .62, .08, 0x24242b, 0, 1.3, -.2); box(g, .86, .48, .03, 0x9be37a, 0, 1.3, -.15); },
    capsule: (g) => { box(g, .9, .9, .9, 0xe8452c, 0, .45, 0); box(g, .8, .8, .8, 0xdff3ff, 0, 1.3, 0); box(g, .95, .14, .95, 0xe8452c, 0, 1.78, 0); box(g, .25, .25, .06, 0xffc93c, 0, .5, .47); },
    shop: (g) => { box(g, 2.2, 1.4, 1.6, 0xf2e6cf, 0, .7, 0); box(g, 2.6, .3, 2, 0x2b3a67, 0, 1.55, 0); box(g, 2, .26, 1.4, 0x2b3a67, 0, 1.8, 0); box(g, 1.2, .45, .06, 0xd4121f, 0, 1.1, .82); box(g, .7, .9, .04, 0x6b4226, 0, .45, .81); },
    arcade: (g) => { box(g, 1, 2, .9, 0x2b3a67, 0, 1, 0); box(g, .8, .6, .08, 0xff5fa2, 0, 1.35, .46); box(g, 1.06, .14, .5, 0x101014, 0, .85, .6); box(g, 1.08, .3, .98, 0xffc93c, 0, 1.97, 0); },
    carl: (g) => { box(g, .2, .35, .25, 0x7c8794, -.18, .18, 0); box(g, .2, .35, .25, 0x7c8794, .18, .18, 0); box(g, .7, .8, .5, 0xcfd6df, 0, .75, 0); box(g, .6, .5, .5, 0xe9eef4, 0, 1.45, 0); box(g, .12, .12, .04, 0x29c5ff, -.14, 1.5, .26); box(g, .12, .12, .04, 0x29c5ff, .14, 1.5, .26); box(g, .05, .3, .05, 0x7c8794, 0, 1.85, 0); box(g, .12, .12, .12, 0xff4d4d, 0, 2.02, 0); },
    train: (g) => {
      for (let i = 0; i < 3; i++) {
        const a = -i * 0.19, car = new THREE.Group();
        box(car, .5, .5, 1.1, 0xffffff, 0, .42, 0); box(car, .52, .12, 1.12, 0x2b6cff, 0, .34, 0); box(car, .52, .14, .7, 0x24242b, 0, .56, 0);
        if (i === 0) box(car, .42, .34, .36, 0xffffff, 0, .34, .66);
        car.position.set(Math.sin(a) * 6.45, 0, Math.cos(a) * 6.45); car.rotation.y = a + Math.PI / 2;
        g.add(car);
      }
    },
  };
  // Where each one stands: angle around the island in degrees, distance from the middle.
  const spots = { cart: [-12, 4.4], crt: [15, 5], thrift: [-95, 5.2], capture: [82, 5.2], editor: [-125, 4.9], capsule: [182, 5.4], shop: [-150, 4.8], arcade: [108, 5.3], carl: [-122, 2.2], train: [0, 0] };
  const props = {};
  let trainRing = null;
  const addProp = (id) => {
    if (props[id] || !builders[id]) return;
    const g = new THREE.Group(); builders[id](g);
    const [deg, r] = spots[id], a = deg * Math.PI / 180;
    g.position.set(Math.sin(a) * r, 0, Math.cos(a) * r);
    if (id === 'train') trainRing = g; else g.rotation.y = a;
    g.scale.setScalar(0.001);
    props[id] = { g, s: 0, v: 0 };
    world.add(g);
  };
  addEventListener('nd-prop', (e) => addProp(e.detail));
  addEventListener('nd-prop-reset', () => { for (const id in props) { world.remove(props[id].g); delete props[id]; } trainRing = null; });
  (window.ndOwned || []).forEach(addProp);

  // Things you can poke. Each one has a little spring that settles back to rest.
  const toys = {
    coin: { obj: coin, s: 0, v: 0, hover: 0 },
    torii: { obj: torii, s: 0, v: 0, hover: 0 },
    tree: { obj: tree, s: 0, v: 0, hover: 0 },
    mt: { obj: mt, s: 0, v: 0, hover: 0 },
    land: { obj: top, s: 0, v: 0, hover: 0 },
  };
  for (const k in toys) toys[k].obj.traverse((o) => { o.userData.toy = k; });
  let coinAngle = 0, coinBoost = 0, coinLift = 0, hovered = null, capV = 0, capS = 0;
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  const pick = (ev) => {
    const r = canvas.getBoundingClientRect();
    ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const list = world.visible ? [coin, torii, tree, mt, top] : [coin];
    const hit = ray.intersectObjects(list, true)[0];
    return hit ? hit.object.userData.toy : null;
  };
  const poke = (k, ev) => {
    const t = toys[k];
    if (window.ndSfx) window.ndSfx(k);
    if (k === 'coin') {
      coinBoost += 22; t.v += 3.2;
      // Tell the hidden coin game, including whether the blue face was showing.
      if (started) dispatchEvent(new CustomEvent('nd-coin', { detail: { x: ev ? ev.clientX : null, y: ev ? ev.clientY : null, sean: headsUp && faceMat.map === seanTex, turn: turns } }));
    }
    else if (k === 'torii') { t.v += 7; }
    else if (k === 'tree') {
      t.v += 6;
      // Shake loose a burst of petals.
      for (let i = 0; i < 26; i++) {
        const j = Math.floor(Math.random() * petalN) * 3;
        pp[j] = tree.position.x + (Math.random() - 0.5) * 2.2;
        pp[j + 1] = 1.2 + Math.random() * 1.8;
        pp[j + 2] = tree.position.z + (Math.random() - 0.5) * 2.2;
      }
      petalGeo.attributes.position.needsUpdate = true;
    }
    else if (k === 'mt') { t.v += 5; capV += 7; }
    else if (k === 'land') { t.v -= 5; }
  };
  // Drag sideways to spin the island; a press without a drag pokes whatever is under it.
  let spinAz = 0, spinVel = 0, down = null;
  if (!reduce) {
    canvas.addEventListener('pointerdown', (ev) => {
      down = { x: ev.clientX, last: ev.clientX, t: performance.now(), moved: false };
      spinVel = 0;
      try { canvas.setPointerCapture(ev.pointerId); } catch (e) {}
    });
    canvas.addEventListener('pointermove', (ev) => {
      if (down) {
        const dx = ev.clientX - down.last, now = performance.now();
        if (Math.abs(ev.clientX - down.x) > 6) down.moved = true;
        if (down.moved && world.visible) {
          const turn = -dx * 0.007;
          spinAz += turn; spinVel = turn / Math.max(0.008, (now - down.t) / 1000);
          canvas.style.cursor = 'grabbing';
        }
        down.last = ev.clientX; down.t = now;
        return;
      }
      hovered = pick(ev);
      canvas.style.cursor = hovered ? 'pointer' : (world.visible ? 'grab' : '');
    });
    const lift = (ev) => {
      if (!down) return;
      if (!down.moved) { const k = pick(ev); if (k) poke(k, ev); }
      else if (performance.now() - down.t > 120) spinVel = 0;
      down = null; canvas.style.cursor = world.visible ? 'grab' : '';
    };
    canvas.addEventListener('pointerup', lift);
    canvas.addEventListener('pointercancel', () => { down = null; });
    canvas.addEventListener('pointerleave', () => { if (!down) { hovered = null; canvas.style.cursor = ''; } });
  }
  addEventListener('nd-poke-coin', () => poke('coin'));
  const spring = (t, dt, k, c) => { t.v += (-k * t.s - c * t.v) * dt; t.s += t.v * dt; };
  const play = (dt, rate) => {
    // Coin: spin (faster after a click), lift on hover, hop on click.
    coinBoost *= Math.exp(-1.6 * dt);
    coinAngle += (rate + coinBoost) * dt;
    coin.rotation.y = coinAngle;
    coinLift += ((hovered === 'coin' ? 0.38 : 0) - coinLift) * Math.min(1, dt * 9);
    spring(toys.coin, dt, 60, 7);
    coin.position.y += coinLift + toys.coin.s;
    const cs = 1 + coinLift * 0.25; coin.scale.set(cs, cs, cs);
    // Gate: rocks side to side. Tree and mountain: squash and stretch.
    spring(toys.torii, dt, 70, 5); torii.rotation.z = toys.torii.s * 0.12;
    for (const k of ['tree', 'mt']) {
      const t = toys[k]; spring(t, dt, 90, 6);
      t.hover += ((hovered === k ? 0.07 : 0) - t.hover) * Math.min(1, dt * 9);
      const y = 1 + t.s * 0.09 + t.hover;
      t.obj.scale.set(1 - t.s * 0.045 + t.hover * 0.5, y, 1 - t.s * 0.045 + t.hover * 0.5);
    }
    toys.torii.hover += ((hovered === 'torii' ? 0.07 : 0) - toys.torii.hover) * Math.min(1, dt * 9);
    torii.scale.setScalar(1 + toys.torii.hover);
    // Snow cap pops up off the mountain.
    capV += (-80 * capS - 6 * capV) * dt; capS += capV * dt; snow.position.y = 2.95 + Math.max(0, capS) * 0.5;
    // The whole island dips when you press on the ground.
    spring(toys.land, dt, 50, 5); world.position.y = toys.land.s * 0.12;
    // Game props pop in with a bounce; the train keeps circling.
    for (const id in props) {
      const p = props[id];
      if (p.s !== 1) { p.v += (140 * (1 - p.s) - 11 * p.v) * dt; p.s += p.v * dt; if (Math.abs(1 - p.s) < 0.002 && Math.abs(p.v) < 0.02) p.s = 1; p.g.scale.setScalar(Math.max(0.001, p.s * (id === 'train' ? 1 : 0.85))); }
    }
    if (trainRing) trainRing.rotation.y += dt * 0.55;
  };

  world.visible = false; burst.visible = false;

  const LOW = 300; // internal height in pixels; the browser scales it up
  let lookLit = 3.7;
  function size() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    const k = LOW / h;
    renderer.setPixelRatio(1);
    renderer.setSize(Math.max(160, Math.round(w * k)), LOW, false);
    camera.aspect = w / h; camera.fov = w < h ? 62 : 46; camera.updateProjectionMatrix();
    // Aim the camera so the coin sits just under the logo, whatever the screen shape.
    const brand = document.querySelector('.brand');
    const under = brand ? (brand.offsetTop + brand.offsetHeight) / h : 0.3;
    const at = Math.min(0.62, under + (1 - under) * 0.27);
    lookLit = 4.1 - (1 - 2 * at) * 16.6 * Math.tan(camera.fov * Math.PI / 360);
  }
  size(); addEventListener('resize', size);

  // The boot screen holds on the coin until the player presses start.
  let litAt = null;
  const begin = () => {
    if (litAt !== null) return;
    litAt = performance.now(); world.visible = burst.visible = true;
    started = true; turns = Math.floor(Math.random() * 10);
  };
  addEventListener('nd-start', begin);
  if (window.ndStarted) begin();
  const bounce = (t) => { // drop with a bounce, 0..1
    const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
    return n * (t -= 2.625 / d) * t + 0.984375;
  };
  const start = performance.now();
  let last = start;
  let visible = true;
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(canvas);

  function frame(now) {
    const t = (now - start) / 1000;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const lit = litAt !== null;
    if (visible) {
      if (!lit) {
        // Boot: the coin drops in on black, spins down and waits.
        const k = reduce ? 1 : Math.min(1, t / 1.2);
        coin.position.set(0, 3.0 + (1 - bounce(k)) * 7 + Math.sin(t * 1.6) * 0.1 * k, 0);
        play(dt, reduce ? 0 : (t < 1.2 ? 14 - 10 * t : 1.9));
        camera.position.set(0, 2.6, 9.5); camera.lookAt(0, 2.6, 0);
      } else {
        if (!down) { spinAz += spinVel * dt; spinVel *= Math.exp(-2.4 * dt); }
        const u = (now - litAt) / 1000, a = (reduce ? 0.6 : 0.6 + u * 0.22) + spinAz;
        const pull = Math.min(1, u / 1.6), e = 1 - Math.pow(1 - pull, 3);
        const r = 9.5 + 6.5 * e;
        camera.position.set(Math.sin(a) * r, 2.6 + 3.2 * e, Math.cos(a) * r);
        camera.lookAt(0, 2.2 + (lookLit - 2.2) * e, 0);
        coin.position.set(0, 3.0 + 1.1 * e + Math.sin(u * 1.6) * 0.18, 0);
        play(dt, reduce ? 0 : 1.9);
        burst.rotation.z = u * 0.05;
        if (!reduce) {
          for (let i = 0; i < petalN; i++) {
            pp[i * 3 + 1] -= 0.012; pp[i * 3] += Math.sin(u + i) * 0.004;
            if (pp[i * 3 + 1] < 0) { pp[i * 3 + 1] = 10; pp[i * 3] = (Math.random() - 0.5) * 18; pp[i * 3 + 2] = (Math.random() - 0.5) * 18; } // come back anywhere, not where they last fell
          }
          petalGeo.attributes.position.needsUpdate = true;
        }
      }
      rollHeads();
      // Keep the glow directly behind the coin from wherever the camera is.
      shade.visible = lit;
      if (lit) {
        shadeOff.set(0, 0, -1.9).applyQuaternion(camera.quaternion);
        shade.position.copy(coin.position).add(shadeOff);
        shade.scale.setScalar(5.6 * coin.scale.x);
      }
      renderer.render(scene, camera);
    }
    if (!(reduce && lit && now - litAt > 500)) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

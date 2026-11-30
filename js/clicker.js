// A hidden coin game. Nothing here touches the page until the coin on the
// title screen has been clicked 15 times; after that it grows piece by piece.
(function () {
  'use strict';
  var KEY = 'nd-clicker-v1', UNLOCK = 15, HOUR = 3600;
  var title = document.querySelector('.title');
  if (!title) return;

  var store = {
    get: function () { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } },
    set: function (v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} },
    del: function () { try { localStorage.removeItem(KEY); } catch (e) {} }
  };
  function sfx(n) { if (window.ndSfx) window.ndSfx(n); }

  // ---------- content ----------
  var GENS = [
    { id: 'cart', name: 'Game cartridge', many: 'Cartridges', cost: 15, cps: 0.2, blurb: 'Blow on it first.' },
    { id: 'crt', name: 'CRT television', many: 'CRTs', cost: 100, cps: 1, blurb: 'Weighs as much as you do.' },
    { id: 'thrift', name: 'Thrift store run', many: 'Thrift runs', cost: 900, cps: 8, blurb: 'Somebody donated the good stuff.' },
    { id: 'capture', name: 'Capture card', many: 'Capture cards', cost: 8000, cps: 45, blurb: 'Now it counts as content.' },
    { id: 'editor', name: 'Video editor', many: 'Editors', cost: 70000, cps: 250, blurb: 'Cuts the part where you died.' },
    { id: 'capsule', name: 'Capsule toy machine', many: 'Capsule machines', cost: 6e5, cps: 1400, blurb: 'One more turn of the crank.' },
    { id: 'shop', name: 'Retro game shop', many: 'Game shops', cost: 5e6, cps: 7500, blurb: 'Six floors, no elevator.' },
    { id: 'arcade', name: 'Arcade', many: 'Arcades', cost: 4.5e7, cps: 42000, blurb: 'Loud in the best way.' },
    { id: 'train', name: 'Bullet train', many: 'Bullet trains', cost: 4e8, cps: 250000, blurb: 'Next stop: more games.' },
    { id: 'carl', name: 'C.A.R.L.', many: 'C.A.R.L. units', cost: 4e9, cps: 1.6e6, blurb: 'A robot who never stops collecting.' }
  ];
  var GEN = {}; GENS.forEach(function (g) { GEN[g.id] = g; });
  var ICON = {
    cart: '<rect x="5" y="3" width="14" height="18" rx="1.5" fill="#8d8f98"/><rect x="8" y="6" width="8" height="7" fill="#ffc93c"/><rect x="7" y="17" width="10" height="2" fill="#5c5e66"/>',
    crt: '<rect x="3" y="5" width="18" height="14" rx="2" fill="#3a3a44"/><rect x="6" y="7.5" width="12" height="9" rx="1.5" fill="#7fd6ff"/>',
    thrift: '<rect x="4" y="11" width="16" height="10" fill="#c89a5b"/><rect x="7" y="4" width="10" height="7" fill="#b5874a"/><rect x="4" y="14" width="16" height="1.6" fill="#8a5a2b"/>',
    capture: '<rect x="3" y="8" width="13" height="9" rx="1.5" fill="#24242b"/><path d="M16 11l5-2.5v8L16 14z" fill="#24242b"/><circle cx="7.5" cy="12.5" r="2.2" fill="#ff4d4d"/>',
    editor: '<rect x="3" y="4" width="18" height="12" rx="1.5" fill="#24242b"/><rect x="5" y="6" width="14" height="8" fill="#9be37a"/><rect x="10" y="16" width="4" height="3" fill="#24242b"/><rect x="7" y="19" width="10" height="2" fill="#24242b"/>',
    capsule: '<rect x="6" y="12" width="12" height="9" fill="#e8452c"/><circle cx="12" cy="8.5" r="6" fill="#dff3ff" stroke="#e8452c" stroke-width="1.5"/><circle cx="10" cy="8" r="1.6" fill="#ffc93c"/><circle cx="14" cy="10" r="1.6" fill="#ff5fa2"/>',
    shop: '<path d="M2 10l10-7 10 7z" fill="#2b3a67"/><rect x="4" y="10" width="16" height="11" fill="#f2e6cf"/><rect x="7" y="10" width="10" height="4" fill="#d4121f"/><rect x="10" y="15" width="4" height="6" fill="#6b4226"/>',
    arcade: '<path d="M6 2h12v20H6z" fill="#2b3a67"/><rect x="8" y="5" width="8" height="6" fill="#ff5fa2"/><rect x="6" y="13" width="12" height="2.5" fill="#101014"/><circle cx="10" cy="14.2" r="1" fill="#ffc93c"/>',
    train: '<path d="M2 17v-5c0-3 4-5 9-5h11v10z" fill="#fff" stroke="#101014" stroke-width="1"/><rect x="2" y="14" width="20" height="2" fill="#2b6cff"/><rect x="12" y="9" width="3" height="3" fill="#24242b"/><rect x="17" y="9" width="3" height="3" fill="#24242b"/>',
    carl: '<rect x="6" y="3" width="12" height="9" rx="2" fill="#e9eef4" stroke="#101014"/><circle cx="10" cy="7.5" r="1.4" fill="#29c5ff"/><circle cx="14" cy="7.5" r="1.4" fill="#29c5ff"/><rect x="7" y="13" width="10" height="8" rx="1.5" fill="#cfd6df" stroke="#101014"/>'
  };
  function icon(id) { return '<svg class="ck-ic" viewBox="0 0 24 24" aria-hidden="true">' + ICON[id] + '</svg>'; }
  var COIN = '<svg class="ck-coin" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5" fill="#ffc93c" stroke="#101014" stroke-width="2"/><circle cx="10" cy="10" r="4.5" fill="none" stroke="#101014" stroke-width="1.6"/></svg>';
  var TOKEN = '<svg class="ck-coin" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5" fill="#2b6cff" stroke="#101014" stroke-width="2"/><path d="M6.5 12.2c1.8 2 5.2 2 7 0" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/><circle cx="7.3" cy="8" r="1.2" fill="#fff"/><circle cx="12.7" cy="8" r="1.2" fill="#fff"/></svg>';

  // Upgrades. Each generator gets one at 10, 25, 50, 100, 150 and 200 owned,
  // named after how a collector would grade it.
  var GRADES = [[10, 20, 'Cleaned'], [25, 200, 'Complete in box'], [50, 5e3, 'Mint'], [100, 5e6, 'Sealed'], [150, 5e9, 'Graded 9.8'], [200, 5e12, 'Prototype']];
  var UPS = [];
  GENS.forEach(function (g) {
    GRADES.forEach(function (t, i) {
      UPS.push({ id: g.id + ':' + i, gen: g.id, name: g.many + ': ' + t[2], cost: g.cost * t[1], desc: g.many + ' make twice as much.',
        show: function (S) { return (S.gens[g.id] || 0) >= t[0]; } });
    });
  });
  [['c1', 'Thumb calluses', 100, 30], ['c2', 'Turbo button', 500, 150], ['c3', 'Rapid fire', 1e4, 600]].forEach(function (c) {
    UPS.push({ id: c[0], click: 2, name: c[1], cost: c[2], desc: 'Each click is worth twice as much.', show: function (S) { return S.clicks >= c[3]; } });
  });
  [['p1', 'Muscle memory', 5e4], ['p2', 'Frame perfect', 5e6], ['p3', 'Tool assisted', 5e8], ['p4', 'World record pace', 5e10]].forEach(function (c) {
    UPS.push({ id: c[0], pct: 0.01, name: c[1], cost: c[2], desc: 'Each click also earns 1% of your coins per second.', show: function (S) { return S.all >= c[2] / 4; } });
  });
  UPS.push({ id: 'cat', name: 'Lucky cat', cost: 77777, desc: 'Lucky stars show up twice as often.', show: function (S) { return S.stars >= 1; } });
  UPS.push({ id: 'algo', name: 'Good with the algorithm', cost: 7777777, desc: 'Lucky star boosts last twice as long.', show: function (S) { return S.stars >= 7; } });
  UPS.push({ id: 'sched', name: 'Upload schedule', cost: 250000, desc: 'Earn at full speed while you are away, up from half.', show: function (S) { return S.all >= 1e5; } });
  var UP = {}; UPS.forEach(function (u) { UP[u.id] = u; });

  // PlayStasean's shelf: bought with tokens, kept through every new season.
  var SEAN = [
    { id: 'war', name: 'Console war', cost: 1, desc: 'Clicking PlayStasean pays 25 times a normal click, up from 10.' },
    { id: 'wallet', name: "Sean's wallet", cost: 2, desc: 'Every catch also pays 5 minutes of coins.' },
    { id: 'often', name: 'He keeps showing up', cost: 3, desc: 'PlayStasean appears every 7th flip, down from every 10th.' },
    { id: 'rival', name: 'Rival channel', cost: 5, desc: 'All coins per second up 25%.' },
    { id: 'more', name: 'He lives here now', cost: 8, desc: 'PlayStasean appears every 5th flip.' },
    { id: 'collab', name: 'Collab video', cost: 12, desc: 'All coins per second up another 50%.' },
    { id: 'two', name: 'Two controllers', cost: 20, desc: 'Every catch gives 2 tokens.' }
  ];

  var STAMPS = [
    ['k1', 'Warm-up', 'Click the coin 100 times', function (S) { return S.clicks >= 100; }],
    ['k2', 'Button masher', 'Click the coin 1,000 times', function (S) { return S.clicks >= 1000; }],
    ['k3', 'Thumb of steel', 'Click the coin 10,000 times', function (S) { return S.clicks >= 10000; }],
    ['a1', 'Pocket change', 'Earn 1,000 coins', function (S) { return S.all >= 1e3; }],
    ['a2', 'Millionaire', 'Earn a million coins', function (S) { return S.all >= 1e6; }],
    ['a3', 'Billionaire', 'Earn a billion coins', function (S) { return S.all >= 1e9; }],
    ['a4', 'Trillionaire', 'Earn a trillion coins', function (S) { return S.all >= 1e12; }],
    ['a5', 'Number go up', 'Earn a quadrillion coins', function (S) { return S.all >= 1e15; }],
    ['g1', 'Player one', 'Buy your first cartridge', function (S) { return (S.gens.cart || 0) >= 1; }],
    ['g2', 'Game room', 'Own 100 things', function (S, c) { return c.owned >= 100; }],
    ['g3', 'Warehouse', 'Own 500 things', function (S, c) { return c.owned >= 500; }],
    ['g4', 'Hoarder', 'Own 50 of one thing', function (S, c) { return c.most >= 50; }],
    ['g5', 'Complete collection', 'Own 100 of one thing', function (S, c) { return c.most >= 100; }],
    ['g6', 'Full setup', 'Own one of everything', function (S, c) { return c.kinds >= GENS.length; }],
    ['u1', 'Modder', 'Buy 10 upgrades', function (S, c) { return c.ups >= 10; }],
    ['r1', 'Passive income', 'Reach 100 coins per second', function (S, c) { return c.base >= 100; }],
    ['r2', 'Full-time creator', 'Reach a million coins per second', function (S, c) { return c.base >= 1e6; }],
    ['s1', 'Lucky', 'Catch a lucky star', function (S) { return S.stars >= 1; }],
    ['s2', 'Favorite of the algorithm', 'Catch 25 lucky stars', function (S) { return S.stars >= 25; }],
    ['p1', 'Wrong console', 'Click PlayStasean', function (S) { return S.tokAll >= 1; }],
    ['p2', 'Console war', 'Catch PlayStasean 10 times', function (S) { return S.catches >= 10; }],
    ['p3', 'Best frenemies', 'Catch PlayStasean 50 times', function (S) { return S.catches >= 50; }],
    ['n1', 'Season two', 'Start a new season', function (S) { return S.season >= 2; }],
    ['n2', 'Syndication', 'Reach season five', function (S) { return S.season >= 5; }],
    ['o1', 'Welcome back', 'Come back after an hour away', function (S) { return S.away; }]
  ];

  // ---------- state ----------
  function fresh() {
    return { v: 1, coins: 0, run: 0, all: 0, clicks: 0, gens: {}, ups: {}, sean: {}, stamps: {}, fans: 0, season: 1,
      tokens: 0, tokAll: 0, catches: 0, stars: 0, away: false, t: Date.now(), open: null, buy: 1, tab: 'shop', seen: {} };
  }
  var S = null, pre = 0, C = {}, buffs = [], dirty = true, el = {}, lastTurn = -1, nextStar = 0, armed = {}, armTimer = null;

  function gradeCount(id) { var n = 0; for (var i = 0; i < GRADES.length; i++) if (S.ups[id + ':' + i]) n++; return n; }
  function buffOn(k) { for (var i = 0; i < buffs.length; i++) if (buffs[i].k === k) return true; return false; }
  function recalc() {
    var base = 0, owned = 0, most = 0, kinds = 0, per = {};
    GENS.forEach(function (g) {
      var n = S.gens[g.id] || 0;
      per[g.id] = g.cps * Math.pow(2, gradeCount(g.id));
      base += n * per[g.id]; owned += n; if (n > most) most = n; if (n) kinds++;
    });
    var stamps = Object.keys(S.stamps).length, ups = Object.keys(S.ups).length;
    var mult = (1 + 0.02 * stamps) * (1 + 0.02 * S.fans) * (S.sean.rival ? 1.25 : 1) * (S.sean.collab ? 1.5 : 1);
    var clickMul = 1, pct = 0;
    UPS.forEach(function (u) { if (S.ups[u.id]) { if (u.click) clickMul *= u.click; if (u.pct) pct += u.pct; } });
    C = { per: per, mult: mult, base: base * mult, owned: owned, most: most, kinds: kinds, ups: ups, stamps: stamps };
    C.cps = C.base * (buffOn('viral') ? 7 : 1);
    C.click = (clickMul * mult + pct * C.cps) * (buffOn('speed') ? 50 : 1);
    window.ndSeanEvery = S.sean.more ? 5 : S.sean.often ? 7 : 10;
  }
  function costOf(g, n) { var have = S.gens[g.id] || 0; return Math.ceil(g.cost * Math.pow(1.15, have) * (Math.pow(1.15, n) - 1) / 0.15); }
  function maxBuy(g) { var have = S.gens[g.id] || 0; return Math.floor(Math.log(1 + S.coins * 0.15 / (g.cost * Math.pow(1.15, have))) / Math.log(1.15)); }
  function lot(g) { return S.buy === 'max' ? Math.max(1, maxBuy(g)) : S.buy; }
  function fansAt(all) { return Math.floor(Math.sqrt(all / 1e6)); }

  var SUF = ['', '', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
  function fmt(n, small) {
    if (n < 1000) return small && n < 100 && n % 1 ? n.toFixed(1) : String(Math.floor(n));
    if (n < 1e6) return Math.floor(n).toLocaleString('en-US');
    var e = Math.floor(Math.log10(n) / 3);
    if (e >= SUF.length) return n.toExponential(2).replace('+', '');
    var v = n / Math.pow(10, e * 3);
    return (v >= 100 ? v.toFixed(1) : v.toFixed(2)) + SUF[e];
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  // ---------- earning ----------
  function earn(n) { S.coins += n; S.run += n; S.all += n; }
  function save() { if (S) { S.t = Date.now(); store.set(S); } }

  function onCoin(e) {
    if (!S) {
      pre++;
      if (pre < UNLOCK) return;
      S = fresh(); S.clicks = pre; earn(pre); recalc(); build(); save();
      float(e.detail, '+' + pre);
      return;
    }
    var d = e.detail, v = C.click, sean = d.sean;
    S.clicks++;
    if (sean) {
      v *= S.sean.war ? 25 : 10;
      if (d.turn !== lastTurn) { lastTurn = d.turn; caught(d); }
    }
    earn(v);
    float(d, '+' + fmt(v, true), sean ? 'sean' : '');
    bump();
  }
  function caught(d) {
    var first = S.tokAll === 0, n = S.sean.two ? 2 : 1;
    S.tokens += n; S.tokAll += n; S.catches++;
    if (S.sean.wallet) earn(C.base * 300);
    flash('sean'); sfx('sean');
    if (first) toast('PlayStasean?!', 'You clicked the wrong console. Have a token. He left a shelf in the shop.', 'sean');
    else toast('Caught him', '+' + n + (n > 1 ? ' tokens' : ' token') + (S.sean.wallet ? ' and 5 minutes of coins' : ''), 'sean');
    dirty = true; save();
  }

  function buyGen(id) {
    var g = GEN[id], n = lot(g), cost = costOf(g, n);
    if (S.coins < cost) return deny();
    var had = S.gens[id] || 0;
    S.coins -= cost; S.gens[id] = had + n;
    if (!had) addProp(id);
    sfx('buy'); after();
  }
  function buyUp(id) {
    var u = UP[id];
    if (!u || S.ups[id] || S.coins < u.cost) return deny();
    S.coins -= u.cost; S.ups[id] = 1; sfx('upgrade'); after();
  }
  function buySean(id) {
    var u = SEAN.filter(function (x) { return x.id === id; })[0];
    if (!u || S.sean[id] || S.tokens < u.cost) return deny();
    S.tokens -= u.cost; S.sean[id] = 1; sfx('upgrade'); after();
  }
  function deny() { sfx('deny'); }
  function after() { recalc(); stamps(); dirty = true; save(); }
  function addProp(id) {
    (window.ndOwned = window.ndOwned || []).push(id);
    dispatchEvent(new CustomEvent('nd-prop', { detail: id }));
  }

  function stamps() {
    var got = STAMPS.filter(function (s) { return !S.stamps[s[0]] && s[3](S, C); });
    if (!got.length) return;
    got.forEach(function (s) { S.stamps[s[0]] = 1; });
    if (got.length > 2) toast(got.length + ' new stamps', 'All coins up ' + got.length * 2 + '%. See them on the Stamps tab.', 'stamp');
    else got.forEach(function (s) { toast('Stamp: ' + s[1], s[2] + '. All coins up 2%.', 'stamp'); });
    sfx('stamp'); recalc(); dirty = true;
  }

  function newSeason() {
    var gain = fansAt(S.all) - S.fans;
    if (gain < 1) return deny();
    S.fans += gain; S.season++; S.coins = 0; S.run = 0; S.gens = {}; S.ups = {}; buffs = [];
    window.ndOwned = []; dispatchEvent(new Event('nd-prop-reset'));
    flash('season'); sfx('season');
    toast('Season ' + S.season, gain + ' new fans came along. All coins up ' + (S.fans * 2) + '% for good.', 'season');
    S.tab = 'shop'; after();
  }

  // Lucky star: drifts across the title screen now and then.
  function scheduleStar() { nextStar = Date.now() + (60 + Math.random() * 90) * 1000 / (S.ups.cat ? 2 : 1); }
  function spawnStar() {
    scheduleStar();
    if (el.star || document.hidden) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'ck-star' + (Math.random() < 0.5 ? ' rev' : ''); b.setAttribute('aria-label', 'Lucky star');
    b.style.top = (34 + Math.random() * 30) + '%';
    b.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l5 11 12 1.4-9 8.2 2.6 11.8L20 29.3 9.4 35.4 12 23.6 3 15.4 15 14z" fill="#ffc93c" stroke="#101014" stroke-width="3" stroke-linejoin="round"/></svg>';
    b.addEventListener('click', function (ev) { ev.stopPropagation(); catchStar(b); });
    b.addEventListener('animationend', function () { if (el.star === b) { b.remove(); el.star = null; } });
    el.fx.appendChild(b); el.star = b;
  }
  function catchStar(b) {
    var r = b.getBoundingClientRect(), at = { x: r.left + r.width / 2, y: r.top };
    b.remove(); el.star = null; S.stars++;
    var roll = Math.random(), long = S.ups.algo ? 2 : 1;
    if (roll < 0.05) { addBuff('speed', 'Speedrun', 'clicks x50', 10 * long); toast('Speedrun!', 'Every click is worth 50 times as much for ' + 10 * long + ' seconds.', 'star'); }
    else if (roll < 0.35 && C.base > 0) {
      var lump = Math.max(13, Math.min(S.coins * 0.15, C.base * 900));
      earn(lump); float(at, '+' + fmt(lump), 'star'); toast('Sponsor deal', 'A sponsor paid up: +' + fmt(lump) + ' coins.', 'star');
    }
    else { addBuff('viral', 'Viral video', 'coins x7', 30 * long); toast('Viral video!', 'Everything earns 7 times as much for ' + 30 * long + ' seconds.', 'star'); }
    sfx('star'); flash('star'); after();
  }
  function addBuff(k, name, what, secs) {
    buffs = buffs.filter(function (b) { return b.k !== k; });
    buffs.push({ k: k, name: name, what: what, end: Date.now() + secs * 1000, len: secs * 1000 });
    recalc(); drawBuffs();
  }

  // ---------- interface ----------
  function h(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function build() {
    var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'css/clicker.css'; document.head.appendChild(css);
    var root = el.root = h('div', 'ck');
    el.fx = h('div', 'ck-fx');
    el.hud = h('div', 'ck-hud');
    el.count = h('button', 'ck-count', COIN + '<span class="ck-x">×</span><span class="ck-n">0</span>');
    el.count.type = 'button'; el.count.setAttribute('aria-label', 'Coins. Press to click the coin.');
    el.n = el.count.querySelector('.ck-n');
    el.ps = h('div', 'ck-ps'); el.ps.hidden = true;
    el.tok = h('div', 'ck-tok'); el.tok.hidden = true;
    el.buffs = h('div', 'ck-buffs');
    el.open = h('button', 'ck-open', 'Shop<i></i>'); el.open.type = 'button'; el.open.hidden = true; el.open.setAttribute('aria-expanded', 'false');
    el.hud.appendChild(el.count); el.hud.appendChild(el.ps); el.hud.appendChild(el.tok); el.hud.appendChild(el.buffs); el.hud.appendChild(el.open);
    el.panel = h('div', 'ck-panel'); el.panel.hidden = true; el.panel.setAttribute('role', 'region'); el.panel.setAttribute('aria-label', 'Coin game');
    el.tabs = h('div', 'ck-tabs'); el.tabs.setAttribute('role', 'tablist');
    el.body = h('div', 'ck-body');
    el.panel.appendChild(el.tabs); el.panel.appendChild(el.body);
    el.toasts = h('div', 'ck-toasts'); el.toasts.setAttribute('aria-live', 'polite');
    root.appendChild(el.fx); root.appendChild(el.hud); root.appendChild(el.panel); root.appendChild(el.toasts);
    title.appendChild(root);

    el.count.addEventListener('click', function () { dispatchEvent(new Event('nd-poke-coin')); });
    el.open.addEventListener('click', function () { setOpen(el.panel.hidden); sfx('click'); });
    el.tabs.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      sfx('click');
      if (b.dataset.tab) { S.tab = b.dataset.tab; dirty = true; } else setOpen(false);
    });
    el.body.addEventListener('click', onBody);
    addEventListener('resize', place); place();
    scheduleStar();
    (window.ndOwned = Object.keys(S.gens).filter(function (k) { return S.gens[k] > 0; })).forEach(function (id) { dispatchEvent(new CustomEvent('nd-prop', { detail: id })); });
    requestAnimationFrame(function () { root.classList.add('in'); });
    last = Date.now(); requestAnimationFrame(loop);
    setInterval(save, 10000);
    addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', function () { if (document.hidden) save(); });
  }
  // On wide screens the panel sits to the right, under whichever is lower: the counter or the logo.
  function place() {
    var brand = title.querySelector('.brand'), w = title.clientWidth, top = 96;
    if (brand && w - 372 < (w + brand.querySelector('img').offsetWidth) / 2) top = brand.offsetTop + brand.offsetHeight + 10;
    el.root.style.setProperty('--ck-top', top + 'px');
  }
  function sheet() { return title.clientWidth < 900; }
  function setOpen(on) {
    el.panel.hidden = !on; S.open = on; el.open.setAttribute('aria-expanded', String(on));
    el.root.classList.toggle('open', on); dirty = true;
  }

  function onBody(e) {
    var b = e.target.closest('button'); if (!b || !el.body.contains(b)) return;
    var d = b.dataset;
    if (d.gen) buyGen(d.gen);
    else if (d.up) buyUp(d.up);
    else if (d.sean) buySean(d.sean);
    else if (d.buy) { S.buy = d.buy === 'max' ? 'max' : +d.buy; dirty = true; sfx('click'); }
    else if (d.stamp) { el.body.querySelector('.ck-hint').textContent = d.stamp; sfx('click'); }
    else if (d.act) twice(d.act, b);
  }
  // Big, permanent actions need a second press.
  function twice(act, b) {
    if (!armed[act]) {
      armed = {}; armed[act] = 1; b.textContent = 'Press again to confirm'; b.classList.add('armed');
      clearTimeout(armTimer); armTimer = setTimeout(function () { armed = {}; dirty = true; }, 4000);
      return;
    }
    armed = {}; clearTimeout(armTimer);
    if (act === 'season') newSeason();
    if (act === 'erase') { store.del(); S = null; pre = 0; window.ndOwned = []; dispatchEvent(new Event('nd-prop-reset')); el.root.remove(); el = {}; buffs = []; }
  }

  function stage() {
    // What has been revealed so far. Each piece appears once and stays.
    var s = S.seen;
    if (S.all >= 25) s.uShop = 1;
    if (C.owned > 0) s.uRate = 1;
    if (C.most >= 10) s.uBulk = 1;
    if (C.stamps > 0) s.uStamps = 1;
    if (S.tokAll > 0) s.uSean = 1;
    if (S.all >= 2.5e7 || S.season > 1) s.uSeason = 1;
    if (s.uStamps || s.uSeason) s.uFile = 1;
    GENS.forEach(function (g, i) { if (S.all >= g.cost * 0.6 || S.gens[g.id]) s[g.id] = 1; });
    return s;
  }

  function row(attr, id, ic, name, sub, cost, coin, n, cls) {
    return '<button type="button" class="ck-row ' + (cls || '') + '" ' + attr + '="' + id + '" data-cost="' + cost + '"' + (coin === TOKEN ? ' data-tok="1"' : '') + '>' +
      ic + '<span class="ck-main"><b>' + esc(name) + '</b><small>' + sub + '</small></span>' +
      '<span class="ck-side"><span class="ck-cost">' + coin + '<span>' + fmt(cost) + '</span></span>' + (n ? '<em>' + n + '</em>' : '') + '</span><i class="ck-bar"></i></button>';
  }
  function render() {
    dirty = false;
    var s = stage(), keep = document.activeElement && el.body.contains(document.activeElement) ? document.activeElement.dataset : null;
    var scroll = el.body.scrollTop;
    el.open.hidden = !s.uShop;
    if (s.uShop && S.open === null) setOpen(!sheet());
    else if (s.uShop && S.open && el.panel.hidden) setOpen(true);
    el.ps.hidden = !s.uRate;
    el.tok.hidden = !s.uSean;
    if (s.uSean) el.tok.innerHTML = TOKEN + '<span>×' + S.tokens + '</span>';

    var tabs = [['shop', 'Shop']];
    if (s.uStamps) tabs.push(['stamps', 'Stamps']);
    if (s.uFile) tabs.push(['file', S.season > 1 ? 'Season ' + S.season : 'File']);
    if (!tabs.some(function (t) { return t[0] === S.tab; })) S.tab = 'shop';
    el.tabs.innerHTML = tabs.map(function (t) {
      return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '">' + t[1] + '</button>';
    }).join('') + '<button type="button" class="ck-close" aria-label="Close the coin game panel">×</button>';

    var out = '';
    if (S.tab === 'shop') {
      var ups = UPS.filter(function (u) { return !S.ups[u.id] && u.show(S); }).sort(function (a, b) { return a.cost - b.cost; });
      var more = Math.max(0, ups.length - 3); ups = ups.slice(0, 3);
      if (ups.length) {
        out += '<h3>Upgrades</h3>' + ups.map(function (u) {
          return row('data-up', u.id, u.gen ? icon(u.gen) : '<span class="ck-ic ck-up">↑</span>', u.name, u.desc, u.cost, COIN, null, 'up');
        }).join('') + (more ? '<p class="ck-note">' + more + ' more waiting behind these.</p>' : '');
      }
      out += '<h3>Gear' + (s.uBulk ? '<span class="ck-bulk">' + [1, 10, 'max'].map(function (b) {
        return '<button type="button" data-buy="' + b + '" aria-pressed="' + (S.buy === b) + '">' + (b === 'max' ? 'Max' : '×' + b) + '</button>';
      }).join('') + '</span>' : '') + '</h3>';
      var teased = false;
      GENS.forEach(function (g) {
        if (s[g.id]) {
          var n = S.gens[g.id] || 0, k = lot(g), each = C.per[g.id] * C.mult;
          var sub = n ? fmt(each * n, true) + ' per second' : esc(g.blurb);
          out += row('data-gen', g.id, icon(g.id), g.name + (k > 1 ? ' ×' + k : ''), sub, costOf(g, k), COIN, n, '');
        } else if (!teased) {
          teased = true;
          out += '<div class="ck-row tease"><span class="ck-ic ck-q">?</span><span class="ck-main"><b>？？？</b><small>Keep earning</small></span><span class="ck-side"><span class="ck-cost">' + COIN + '<span>' + fmt(g.cost) + '</span></span></span></div>';
        }
      });
      if (s.uSean) {
        out += '<h3 class="sean">PlayStasean\'s shelf<span class="ck-have">' + TOKEN + '×' + S.tokens + '</span></h3>';
        var open = SEAN.filter(function (u) { return !S.sean[u.id]; });
        out += open.slice(0, 3).map(function (u) { return row('data-sean', u.id, TOKEN, u.name, u.desc, u.cost, TOKEN, null, 'up sean'); }).join('');
        out += '<p class="ck-note">' + (open.length ? 'Click the coin while his blue face is showing to earn tokens. They survive every new season.' : 'You bought everything he had. He is still not leaving.') + '</p>';
      }
    } else if (S.tab === 'stamps') {
      out += '<h3>Stamp rally<span class="ck-have">' + C.stamps + ' / ' + STAMPS.length + '</span></h3><div class="ck-stamps">' + STAMPS.map(function (t) {
        var got = S.stamps[t[0]];
        return '<button type="button" class="' + (got ? 'got' : '') + '" data-stamp="' + esc(got ? t[1] + ': ' + t[2] + '.' : 'Not yet: ' + t[2] + '.') + '" aria-label="' + esc(got ? t[1] : 'Locked stamp') + '">' + (got ? '済' : '？') + '</button>';
      }).join('') + '</div><p class="ck-hint ck-note">Each stamp lifts all coins by 2%. Tap one to read it.</p>';
    } else {
      var gain = fansAt(S.all) - S.fans;
      out += '<h3>New season</h3><p class="ck-note">Wrap this season and start the next. Coins, gear and upgrades reset. Fans, stamps and tokens stay, and each fan lifts all coins by 2%.</p>' +
        '<p class="ck-fans"><b>' + fmt(S.fans) + '</b> fans now <span>+' + fmt(Math.max(0, gain)) + ' if you start season ' + (S.season + 1) + '</span></p>' +
        '<button type="button" class="ck-big" data-act="season"' + (gain < 1 ? ' disabled' : '') + '>' + (gain < 1 ? 'Earn more coins first' : 'Start season ' + (S.season + 1)) + '</button>' +
        '<h3>File</h3><dl class="ck-stats">' + [
          ['Coins this season', fmt(S.run)], ['Coins all time', fmt(S.all)], ['Coin clicks', fmt(S.clicks)], ['Per click', fmt(C.click, true)],
          ['Per second', fmt(C.cps, true)], ['Bonus from stamps', '+' + C.stamps * 2 + '%'], ['Bonus from fans', '+' + fmt(S.fans * 2) + '%'],
          ['Lucky stars caught', S.stars], ['PlayStasean catches', S.catches]
        ].map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl>' +
        '<p class="ck-note">Saved in this browser only.</p><button type="button" class="ck-small" data-act="erase">Erase this save</button>';
    }
    el.body.innerHTML = out;
    el.body.scrollTop = scroll;
    if (keep) {
      var q = keep.gen ? '[data-gen="' + keep.gen + '"]' : keep.up ? '.ck-row.up' : keep.sean ? '.ck-row.sean' : keep.buy ? '[data-buy="' + keep.buy + '"]' : null;
      var f = q && el.body.querySelector(q); if (f) f.focus();
    }
    afford();
  }
  // Light pass, several times a second: numbers, what is affordable, progress toward what is not.
  function afford() {
    el.n.textContent = fmt(S.coins);
    if (!el.ps.hidden) el.ps.textContent = fmt(C.cps, true) + ' per second';
    var any = false, rows = el.body.querySelectorAll('.ck-row[data-cost]');
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], have = r.dataset.tok ? S.tokens : S.coins, cost = +r.dataset.cost, ok = have >= cost;
      if (ok) any = true;
      r.classList.toggle('no', !ok);
      r.lastChild.style.transform = 'scaleX(' + (ok ? 0 : Math.min(1, have / cost)) + ')';
    }
    if (el.panel.hidden) {
      any = GENS.some(function (g) { return S.seen[g.id] && S.coins >= costOf(g, 1); }) || UPS.some(function (u) { return !S.ups[u.id] && S.coins >= u.cost && u.show(S); });
    }
    el.open.classList.toggle('dot', any && el.panel.hidden);
  }
  function drawBuffs() {
    // Update the chips in place: rebuilding them would restart their pop-in every tick.
    var now = Date.now(), live = {};
    buffs.forEach(function (b) {
      live[b.k] = 1;
      var n = el.buffs.querySelector('[data-k="' + b.k + '"]');
      if (!n) {
        n = h('div', 'ck-buff', '<b>' + b.name + '</b> ' + b.what + ' <span></span><i></i>');
        n.dataset.k = b.k; el.buffs.appendChild(n);
      }
      var secs = Math.ceil((b.end - now) / 1000) + 's', t = n.querySelector('span');
      if (t.textContent !== secs) t.textContent = secs;
      n.lastChild.style.transform = 'scaleX(' + Math.max(0, (b.end - now) / b.len) + ')';
    });
    Array.prototype.slice.call(el.buffs.children).forEach(function (n) { if (!live[n.dataset.k]) n.remove(); });
  }

  function bump() { el.count.classList.remove('bump'); void el.count.offsetWidth; el.count.classList.add('bump'); }
  function float(at, text, cls) {
    if (!el.fx || el.fx.childElementCount > 24) return;
    var r = title.getBoundingClientRect(), n = h('span', 'ck-float ' + (cls || ''), text);
    var x = at && at.x != null ? at.x - r.left : r.width / 2, y = at && at.y != null ? at.y - r.top : r.height * 0.42;
    n.style.left = (x + (Math.random() - 0.5) * 30) + 'px'; n.style.top = (y - 18) + 'px';
    n.addEventListener('animationend', function () { n.remove(); });
    el.fx.appendChild(n);
  }
  function flash(kind) {
    var f = h('div', 'ck-flash ' + kind);
    f.addEventListener('animationend', function () { f.remove(); });
    el.fx.appendChild(f);
  }
  function toast(head, text, cls) {
    var t = h('div', 'ck-toast ' + (cls || ''), '<b>' + esc(head) + '</b><span>' + esc(text) + '</span>');
    el.toasts.appendChild(t);
    while (el.toasts.childElementCount > (sheet() ? 2 : 3)) el.toasts.firstChild.remove();
    setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 400); }, 5200);
  }

  // ---------- clock ----------
  var last = 0, ui = 0;
  function away(secs, loud) {
    var rate = S.ups.sched ? 1 : 0.5, got = C.base * Math.min(secs, 8 * HOUR) * rate;
    if (secs >= HOUR) S.away = true;
    if (got > 0) { earn(got); if (loud) toast('While you were away', 'Your gear earned ' + fmt(got) + ' coins.', 'star'); }
  }
  function loop() {
    if (!S) return;
    var now = Date.now(), dt = (now - last) / 1000; last = now;
    if (dt > 5) away(dt, dt > 60); else if (dt > 0) earn(C.cps * dt);
    if (buffs.length) {
      var live = buffs.filter(function (b) { return b.end > now; });
      if (live.length !== buffs.length) { buffs = live; recalc(); dirty = true; }
    }
    if (C.owned > 0 && now > nextStar) spawnStar();
    if (now - ui > 110) {
      ui = now; stamps();
      var s = S.seen, before = Object.keys(s).length; stage();
      if (Object.keys(s).length !== before) dirty = true;
      if (dirty) render(); else afford();
      drawBuffs();
    }
    requestAnimationFrame(loop);
  }

  // ---------- start ----------
  addEventListener('nd-coin', onCoin);
  function resume() {
    var old = store.get();
    if (!old || old.v !== 1 || S) return;
    S = fresh(); for (var k in old) S[k] = old[k];
    recalc(); build();
    var gone = (Date.now() - S.t) / 1000;
    stamps();
    if (gone > 60) away(gone, true);
  }
  if (/[?&]ckdebug\b/.test(location.search)) window.ndCk = { star: function () { spawnStar(); }, state: function () { return S; }, calc: function () { return C; } };
  if (window.ndStarted) resume(); else addEventListener('nd-start', resume);
})();

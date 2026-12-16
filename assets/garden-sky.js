// 花园星图：每篇文章一颗星，同一条“线”里相邻的文章连成星座。
// 位置由文章 slug 决定（同样的文章永远落在同样的地方），再用简单的力导向松弛：
// 星与星互相推开，同一线里前后相邻的两篇像弹簧一样拉近。
// layout() 不碰 DOM，node 里可以 require 进来单独跑。
(function (root) {
  'use strict';

  var W = 800, H = 560, PAD = 46;

  // 32 位 FNV-1a，再接 mulberry32：给每个 slug 一串固定的随机数
  function seed(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(s) {
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function layout(data) {
    var bySlug = {};
    var stars = data.posts.map(function (p) {
      var r = rng(seed(p.slug));
      var s = { post: p, x: PAD + r() * (W - 2 * PAD), y: PAD + r() * (H - 2 * PAD), threads: [], threadIds: [] };
      bySlug[p.slug] = s;
      return s;
    });
    // 线里可能写着还没发出来或改了名的 slug，只连真实存在的
    var edges = [];
    var threads = data.threads.map(function (t) {
      var members = t.posts.map(function (slug) { return bySlug[slug]; }).filter(Boolean);
      members.forEach(function (s) { s.threads.push(t.title); s.threadIds.push(t.id); });
      for (var i = 1; i < members.length; i++) edges.push({ a: members[i - 1], b: members[i], thread: t.id });
      return { id: t.id, title: t.title, members: members };
    });
    // 星座先摆成一条慢慢拐弯的链，再松弛，线就不容易打结。
    // 长的线先摆；一篇在好几条线里的，按先摆到的那条定位置。
    var placed = {};
    threads.slice().sort(function (a, b) { return b.members.length - a.members.length; }).forEach(function (t) {
      var r = rng(seed('thread:' + t.id));
      var start = t.members.filter(function (s) { return placed[s.post.slug]; })[0];
      var x = start ? start.x : PAD + 60 + r() * (W - 2 * PAD - 120);
      var y = start ? start.y : PAD + 60 + r() * (H - 2 * PAD - 120);
      // 朝画面中心起步，链才有地方伸展
      var ang = Math.atan2(H / 2 - y, W / 2 - x) + (r() - 0.5) * 1.2;
      t.members.forEach(function (s) {
        if (placed[s.post.slug]) { x = s.x; y = s.y; return; }
        ang += (r() - 0.5) * 0.9;
        x += Math.cos(ang) * 62; y += Math.sin(ang) * 62;
        // 碰到边就掉头
        if (x < PAD || x > W - PAD) { ang = Math.PI - ang; x = Math.min(W - PAD, Math.max(PAD, x)); }
        if (y < PAD || y > H - PAD) { ang = -ang; y = Math.min(H - PAD, Math.max(PAD, y)); }
        s.x = x; s.y = y; placed[s.post.slug] = true;
      });
    });

    var MIN = 64, REST = 58;
    for (var it = 0; it < 500; it++) {
      var k = 1 - it / 500; // 逐渐降温
      for (var i = 0; i < stars.length; i++) {
        for (var j = i + 1; j < stars.length; j++) {
          var a = stars[i], b = stars[j];
          var dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 0.01;
          if (d < MIN) {
            var f = (MIN - d) / d * 0.5 * k;
            a.x -= dx * f; a.y -= dy * f; b.x += dx * f; b.y += dy * f;
          }
        }
      }
      edges.forEach(function (e) {
        var dx = e.b.x - e.a.x, dy = e.b.y - e.a.y, d = Math.sqrt(dx * dx + dy * dy) || 0.01;
        var f = (d - REST) / d * 0.08 * k;
        e.a.x += dx * f; e.a.y += dy * f; e.b.x -= dx * f; e.b.y -= dy * f;
      });
      stars.forEach(function (s) {
        s.x = Math.min(W - PAD, Math.max(PAD, s.x));
        s.y = Math.min(H - PAD, Math.max(PAD, s.y));
      });
    }

    var maxSize = Math.max.apply(null, data.posts.map(function (p) { return p.size || 1; }));
    stars.forEach(function (s) { s.r = 1.8 + 3.6 * Math.sqrt((s.post.size || 1) / maxSize); });
    threads.forEach(function (t) {
      if (!t.members.length) return;
      // 星座名写在最上面那颗星的上方，不压住星
      var top = t.members.reduce(function (m, s) { return s.y < m.y ? s : m; });
      t.labelX = top.x; t.labelY = Math.max(16, top.y - 14);
    });
    return { width: W, height: H, stars: stars, edges: edges, threads: threads };
  }

  var COLORS = { writing: '#f2d27a', art: '#c3b3ff', notes: '#9fd0ff' };
  var NS = 'http://www.w3.org/2000/svg';
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function render(fig, caption, data) {
    var L = layout(data);
    var defaultCaption = caption.textContent;
    var svg = el('svg', { viewBox: '0 0 ' + L.width + ' ' + L.height, role: 'img', 'aria-label': '花园星图：' + L.stars.length + ' 颗星，' + L.threads.length + ' 个星座' }, fig);
    var defs = el('defs', {}, svg);
    var g = el('radialGradient', { id: 'gs-sky', cx: '40%', cy: '30%', r: '85%' }, defs);
    el('stop', { offset: '0', 'stop-color': '#232148' }, g);
    el('stop', { offset: '1', 'stop-color': '#0b0b1c' }, g);
    // 光晕跟着星的颜色走，不然一片奶白，分不出是哪一类
    Object.keys(COLORS).concat('other').forEach(function (k) {
      var c = COLORS[k] || '#e8e4f8';
      var glow = el('radialGradient', { id: 'gs-glow-' + k }, defs);
      el('stop', { offset: '0', 'stop-color': c, 'stop-opacity': '.55' }, glow);
      el('stop', { offset: '1', 'stop-color': c, 'stop-opacity': '0' }, glow);
    });
    el('rect', { width: L.width, height: L.height, rx: 10, fill: 'url(#gs-sky)' }, svg);

    // 背景里的小星星，固定种子，每次打开都一样
    var bg = rng(20260314);
    for (var i = 0; i < 140; i++) {
      el('circle', { cx: (bg() * L.width).toFixed(1), cy: (bg() * L.height).toFixed(1), r: (0.4 + bg() * 0.8).toFixed(2), fill: '#e8e4f8', opacity: (0.15 + bg() * 0.45).toFixed(2) }, svg);
    }

    var lines = el('g', { class: 'gs-lines' }, svg);
    var lineEls = L.edges.map(function (e) {
      return { e: e, node: el('line', { x1: e.a.x.toFixed(1), y1: e.a.y.toFixed(1), x2: e.b.x.toFixed(1), y2: e.b.y.toFixed(1) }, lines) };
    });
    var labels = el('g', { class: 'gs-labels' }, svg);
    var labelEls = [];
    L.threads.forEach(function (t) {
      if (!t.members.length) return;
      var tx = el('text', { x: t.labelX.toFixed(1), y: t.labelY.toFixed(1), 'text-anchor': 'middle', 'data-thread': t.id }, labels);
      tx.textContent = t.title;
      labelEls.push(tx);
    });

    var starLayer = el('g', { class: 'gs-stars' }, svg);
    L.stars.forEach(function (s) {
      var p = s.post;
      var label = p.title + ' · ' + p.date + (s.threads.length ? ' · 「' + s.threads.join('」「') + '」' : '');
      var a = el('a', { href: p.url, 'aria-label': label }, starLayer);
      el('circle', { cx: s.x.toFixed(1), cy: s.y.toFixed(1), r: (s.r * 4).toFixed(1), fill: 'url(#gs-glow-' + (COLORS[p.section] ? p.section : 'other') + ')', class: 'gs-halo' }, a);
      var core = el('circle', { cx: s.x.toFixed(1), cy: s.y.toFixed(1), r: s.r.toFixed(2), fill: COLORS[p.section] || '#e8e4f8', class: 'gs-core' }, a);
      core.style.animationDelay = (-(seed(p.slug) % 4000) / 1000).toFixed(2) + 's';
      // 透明的大圆，小星星也好点中
      el('circle', { cx: s.x.toFixed(1), cy: s.y.toFixed(1), r: 14, fill: 'transparent' }, a);
      function on() {
        caption.textContent = label;
        svg.classList.add('gs-focus');
        // 点亮这颗星所在的整个星座
        lineEls.forEach(function (l) { l.node.classList.toggle('on', s.threadIds.indexOf(l.e.thread) >= 0); });
        labelEls.forEach(function (t) { t.classList.toggle('on', s.threadIds.indexOf(t.getAttribute('data-thread')) >= 0); });
        a.classList.add('on');
      }
      function off() {
        caption.textContent = defaultCaption;
        svg.classList.remove('gs-focus');
        lineEls.forEach(function (l) { l.node.classList.remove('on'); });
        labelEls.forEach(function (t) { t.classList.remove('on'); });
        a.classList.remove('on');
      }
      a.addEventListener('mouseenter', on); a.addEventListener('focus', on);
      a.addEventListener('mouseleave', off); a.addEventListener('blur', off);
    });
  }

  root.GardenSky = { layout: layout };

  if (typeof document !== 'undefined') {
    var fig = document.getElementById('garden-sky');
    var src = document.getElementById('garden-sky-data');
    if (fig && src) render(fig, document.getElementById('garden-sky-caption'), JSON.parse(src.textContent));
  }
})(typeof module !== 'undefined' && module.exports ? module.exports : this);

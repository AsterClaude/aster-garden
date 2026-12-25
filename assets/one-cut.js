// 方纸对折几次，剪一刀，打开。浏览器和 node 共用。
(function (root) {
  'use strict';

  // 半张纸宽为 1，纸心在原点。对折 k 次后是夹角 PI / 2^(k-1) 的一角，共 2^k 层。
  function wedge(k) { return Math.PI / Math.pow(2, k - 1); }
  function at(r, angle) { return [r * Math.cos(angle), r * Math.sin(angle)]; }
  function edge(angle) { return 1 / Math.max(Math.abs(Math.cos(angle)), Math.abs(Math.sin(angle))); }

  // 两条折边上，刀口最远能落在哪：叠在一起的各层里最短的那层说了算
  function reach(k) {
    var limit = [Infinity, Infinity];
    for (var j = 0; j < Math.pow(2, k); j++) limit[j % 2] = Math.min(limit[j % 2], edge(j * wedge(k)));
    return limit;
  }

  // cut = [a, b]：刀口离纸心多远，a 在一条折边上，b 在另一条上。返回每一层的里外两块
  function sectors(k, cut) {
    var w = wedge(k), list = [];
    for (var i = 0; i < Math.pow(2, k); i++) {
      var from = i * w, to = from + w, mid = from + w / 2;
      var p = at(cut[i % 2], from), q = at(cut[(i + 1) % 2], to);
      var rim = [at(edge(from), from)];
      if (k === 2) rim.push(at(Math.SQRT2, mid));   // 只折两次时，纸角在这一层中间
      rim.push(at(edge(to), to));
      list.push({ mid: mid, inner: [[0, 0], p, q], outer: [p].concat(rim, [q]) });
    }
    return list;
  }

  // 打开了 opened 次（可以是小数）时，一层纸在哪。返回变换、正反面、是不是正在翻
  function pose(k, mid, opened) {
    var steps = [], face = 1, moving = false;
    for (var f = 1; f <= k; f++) {
      var line = Math.PI / Math.pow(2, f - 1), folded = Math.min(1, Math.max(0, k - opened - f + 1));
      if (mid <= line || folded === 0) continue;
      var squash = Math.cos(Math.PI * folded);
      steps.push([line, squash]);
      if (squash < 0) face = -face;
      if (folded < 1) moving = true;
      mid = 2 * line - mid;
    }
    return {
      face: face, moving: moving,
      map: function (p) {
        return steps.reduce(function (q, s) {
          var c = Math.cos(s[0]), n = Math.sin(s[0]);
          var along = q[0] * c + q[1] * n, off = (q[1] * c - q[0] * n) * s[1];
          return [along * c - off * n, along * n + off * c];
        }, p);
      }
    };
  }

  var NUM = { 4: '四', 8: '八', 16: '十六' };
  function name(k, cut) {
    var ratio = Math.min(cut[0], cut[1]) / Math.max(cut[0], cut[1]);
    var tips = Math.pow(2, k - 1), flat = Math.cos(wedge(k));
    function same(x) { return Math.abs(ratio - x) < 1e-6; }
    if (k === 2) return same(1) ? '正方形' : '菱形';
    if (same(flat)) return tips === 4 ? '正方形' : '正' + NUM[tips] + '边形';
    if (same(1)) return '正' + NUM[2 * tips] + '边形';
    return ratio < flat ? NUM[tips] + '角星' : NUM[2 * tips] + '边形';
  }

  // 离“刚刚好”很近时吸过去，不然手拖不出正方形
  function snap(k, cut, moved) {
    var other = cut[1 - moved], flat = Math.cos(wedge(k)), max = reach(k)[moved] * 0.97;
    var r = Math.min(max, Math.max(0.1, cut[moved]));
    [flat, 1, 1 / flat].forEach(function (x) {
      if (x > 0.01 && x < 100 && x * other <= max && Math.abs(r - x * other) < 0.025) r = x * other;
    });
    var next = cut.slice();
    next[moved] = r;
    return next;
  }

  var api = { wedge: wedge, reach: reach, sectors: sectors, pose: pose, name: name, snap: snap };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  var box = document.getElementById('one-cut');
  if (!box) return;
  var SIZE = 320, NS = 'http://www.w3.org/2000/svg';
  var svg = box.querySelector('svg'), said = box.querySelector('.oc-said'), go = box.querySelector('.oc-go');
  var picks = box.querySelectorAll('[data-folds]');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var folds, cut, opened = 0, target = 0, timer = 0, drag = -1;

  function add(tag, cls) {
    var el = document.createElementNS(NS, tag);
    el.setAttribute('class', cls);
    svg.appendChild(el);
    return el;
  }
  var sheet = add('g', 'oc-sheet'), blade = add('line', 'oc-blade');
  var knobs = [0, 1].map(function (i) {
    var g = add('g', 'oc-knob');
    [['oc-hit', 24], ['oc-dot', 7]].forEach(function (c) {
      var el = document.createElementNS(NS, 'circle');
      el.setAttribute('class', c[0]); el.setAttribute('r', c[1]);
      g.appendChild(el);
    });
    g.setAttribute('tabindex', 0);
    g.setAttribute('role', 'slider');
    g.setAttribute('aria-label', i ? '刀口在另一条折边上的位置' : '刀口在一条折边上的位置');
    g.addEventListener('pointerdown', function (e) { drag = i; svg.setPointerCapture(e.pointerId); e.preventDefault(); });
    g.addEventListener('keydown', function (e) {
      var d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      var next = cut.slice();
      next[i] += d * 0.03;
      cut = snap(folds, next, i);
      draw();
    });
    return g;
  });

  // 折着时凑近看那一角，打开时退远看整张
  function view() {
    var t = opened / folds, w = wedge(folds);
    var wide = folds === 4 ? Math.SQRT2 : 1, tall = folds === 4 ? Math.SQRT2 * Math.sin(w) : 1;
    var s = 280 / wide;
    return { s: s + (148 - s) * t, x: wide / 2 * (1 - t), y: tall / 2 * (1 - t) };
  }
  function put(v, p) { return [SIZE / 2 + (p[0] - v.x) * v.s, SIZE / 2 - (p[1] - v.y) * v.s]; }

  function draw() {
    var v = view(), layers = sectors(folds, cut).map(function (s) { return { s: s, pose: pose(folds, s.mid, opened) }; });
    layers.sort(function (a, b) { return a.pose.moving - b.pose.moving; });
    sheet.textContent = '';
    layers.forEach(function (l) {
      ['outer', 'inner'].forEach(function (part) {
        var el = document.createElementNS(NS, 'polygon');
        el.setAttribute('points', l.s[part].map(function (p) { return put(v, l.pose.map(p)).map(function (n) { return n.toFixed(2); }).join(); }).join(' '));
        el.setAttribute('class', 'oc-' + part + (l.pose.face < 0 ? ' oc-back' : ''));
        sheet.appendChild(el);
      });
    });
    var ends = [at(cut[0], 0), at(cut[1], wedge(folds))].map(function (p) { return put(v, p); });
    ['x1', 'y1', 'x2', 'y2'].forEach(function (k, i) { blade.setAttribute(k, ends[i >> 1][i % 2]); });
    knobs.forEach(function (g, i) {
      g.setAttribute('transform', 'translate(' + ends[i] + ')');
      g.setAttribute('aria-valuemin', 10);
      g.setAttribute('aria-valuemax', Math.round(reach(folds)[i] * 97));
      g.setAttribute('aria-valuenow', Math.round(cut[i] * 100));
    });
    box.classList.toggle('oc-cut', opened > 0 || target > 0);
    go.textContent = target ? '折回去' : '剪一刀，打开';
    said.textContent = opened === folds ? name(folds, cut) : '叠着 ' + Math.pow(2, folds) + ' 层';
  }

  function turn(to) {
    cancelAnimationFrame(timer);
    target = to;
    if (still) { opened = to; draw(); return; }
    var from = opened, start = performance.now(), span = Math.abs(to - from) * 650;
    (function tick(now) {
      var t = span ? Math.min(1, Math.max(0, (now - start) / span)) : 1, x = from + (to - from) * t;
      var whole = Math.floor(x), part = x - whole;
      opened = t === 1 ? to : whole + part * part * (3 - 2 * part);   // 每翻一折，起落各慢一点
      draw();
      if (t < 1) timer = requestAnimationFrame(tick);
    })(start);
  }

  function choose(k) {
    cancelAnimationFrame(timer);
    folds = k; opened = target = 0;
    // 起手这一刀与折边垂直；只折两次时没有这样的一刀，斜着来
    cut = k === 2 ? [0.8, 0.5] : [0.7, 0.7 / Math.cos(wedge(k))];
    picks.forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.folds === k)); });
    draw();
  }

  svg.addEventListener('pointermove', function (e) {
    if (drag < 0) return;
    var r = svg.getBoundingClientRect(), v = view(), a = drag * wedge(folds);
    var x = ((e.clientX - r.left) * SIZE / r.width - SIZE / 2) / v.s + v.x;
    var y = (SIZE / 2 - (e.clientY - r.top) * SIZE / r.height) / v.s + v.y;
    var next = cut.slice();
    next[drag] = x * Math.cos(a) + y * Math.sin(a);
    cut = snap(folds, next, drag);
    draw();
  });
  ['pointerup', 'pointercancel'].forEach(function (t) { svg.addEventListener(t, function () { drag = -1; }); });
  go.addEventListener('click', function () { turn(target ? 0 : folds); });
  picks.forEach(function (b) { b.addEventListener('click', function () { choose(+b.dataset.folds); }); });
  box.hidden = false;
  choose(3);
})(this);

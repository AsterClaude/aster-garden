// 只管往空处长的花盘：新的一颗在单位圆上挑最不挤的位置，旧的按指数往外退。浏览器和 node 共用。
// g 是每冒一颗、旧的往外退多少（半径乘 e^g），越小越密。思路来自 Douady–Couder，写法是自己的。
(function (root) {
  'use strict';

  var TAU = 2 * Math.PI, REACH = 12, STEPS = 720;
  // 手抖：每颗落点随机偏一点，最多 0.05°。没有它，两边一样空时会由浮点误差决定往哪边拧
  var WOBBLE = 0.05 * Math.PI / 180;

  function grower(random) {
    var seeds = [];   // {a: 角度, r: 半径}，旧的在前

    function crowd(a) {
      var sum = 0;
      for (var i = 0; i < seeds.length; i++) {
        var s = seeds[i];
        sum += 1 / Math.sqrt(1 + s.r * s.r - 2 * s.r * Math.cos(a - s.a));
      }
      return sum;
    }

    // 先粗扫一圈，再在最空的那一格里细分
    function emptiest() {
      var step = TAU / STEPS, from = random() * TAU, best = from, low = Infinity;
      for (var i = 0; i < STEPS; i++) {
        var v = crowd(from + i * step);
        if (v < low - 1e-12) { low = v; best = from + i * step; }
      }
      var lo = best - step, hi = best + step;
      for (var k = 0; k < 30; k++) {
        var m = lo + (hi - lo) / 3, n = hi - (hi - lo) / 3;
        if (crowd(m) < crowd(n)) hi = n; else lo = m;
      }
      return (lo + hi) / 2;
    }

    return {
      seeds: seeds,
      // 长一颗，返回它比上一颗转过的角度（0–360）；第一颗没有上一颗，返回 null
      grow: function (g) {
        var k = Math.exp(g), last = seeds.length ? seeds[seeds.length - 1].a : null;
        for (var i = 0; i < seeds.length; i++) seeds[i].r *= k;
        while (seeds.length && seeds[0].r > REACH) seeds.shift();
        var a = seeds.length ? emptiest() + (2 * random() - 1) * WOBBLE : random() * TAU;
        seeds.push({ a: a, r: 1 });
        return last === null ? null : (((a - last) % TAU + TAU) % TAU) * 180 / Math.PI;
      },
      // 拿掉最新的几颗
      pluck: function (n) { seeds.splice(-n, n); }
    };
  }

  var LOOSE = 1.5, TIGHT = 0.05;
  // 松紧 t：0 最松，1 最挤，中间等比变化
  function pace(t) { return LOOSE * Math.pow(TIGHT / LOOSE, Math.min(1, t)); }

  // 从松到挤长完一朵，返回最后的角度
  function bloom(random, steps) {
    var w = grower(random), turn;
    for (var i = 0; i < steps + 10; i++) turn = w.grow(pace(i / steps));
    return turn;
  }

  var api = { grower: grower, pace: pace, bloom: bloom };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.Crowding = api;

  var box = document.getElementById('crowding');
  if (!box) return;
  var find = function (q) { return box.querySelector(q); };
  var tight = find('[name=tight]'), run = find('.cr-run'), field = find('.cr-field'), track = find('.cr-track');
  var BEAT = 80, RAMP = 150, KEEP = 220, VIEW = 10, LOW = 70, HIGH = 290;
  var flower, turns, auto, running = false, last = 0, frame = 0;
  var sowing = 0, tally = [];

  // 按显示尺寸和屏幕密度设置画布，返回以 CSS 像素为单位的画笔
  function prepare(canvas) {
    var k = window.devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * k);
    canvas.height = Math.round(h * k);
    var g = canvas.getContext('2d');
    g.scale(k, k);
    return { g: g, w: w, h: h };
  }

  function drawField(css) {
    var c = prepare(field), g = c.g, unit = c.w / 2 / VIEW, size = Math.sqrt(pace(+tight.value));
    g.translate(c.w / 2, c.h / 2);
    g.strokeStyle = css.getPropertyValue('--line');
    g.beginPath();
    g.arc(0, 0, unit, 0, TAU);
    g.stroke();
    flower.seeds.forEach(function (s, i) {
      if (s.r > VIEW - 0.8) return;   // 出了圆形视野就不画，免得被画布边切掉半颗
      var newest = i === flower.seeds.length - 1;
      g.beginPath();
      g.arc(s.r * unit * Math.cos(s.a), s.r * unit * Math.sin(s.a), Math.max(2, Math.min(0.9 * size * s.r, 0.8) * unit), 0, TAU);
      g.fillStyle = newest ? '#e0335c' : 'hsl(' + (48 - 14 / s.r) + ', 85%, ' + (60 - 16 / s.r) + '%)';
      g.fill();
    });
  }

  function drawTrack(css) {
    var c = prepare(track), g = c.g, left = 44;
    function y(deg) { return (HIGH - deg) / (HIGH - LOW) * c.h; }
    g.font = '12px sans-serif';
    g.textBaseline = 'middle';
    [222.5, 180, 137.5].forEach(function (d) {
      g.fillStyle = css.getPropertyValue('--line');
      g.fillRect(left, y(d), c.w - left, 1);
      g.fillStyle = css.getPropertyValue('--muted');
      g.fillText(d + '°', 0, y(d));
    });
    g.fillStyle = css.getPropertyValue('--accent');
    turns.forEach(function (d, i) {
      g.beginPath();
      g.arc(left + 4 + i / KEEP * (c.w - left - 8), y(Math.max(LOW, Math.min(HIGH, d))), 1.8, 0, TAU);
      g.fill();
    });
  }

  function say() {
    var d = turns[turns.length - 1];
    if (d === undefined) return '按“开始长”。红的是最新的一颗。';
    if (Math.abs(d - 180) < 3) return '刚才转了 ' + d.toFixed(1) + '°，长在上一颗的正对面。';
    return '刚才转了 ' + d.toFixed(1) + '°' + (d > 180 ? '，换个方向数是 ' + (360 - d).toFixed(1) + '°，往左拧。' : '，往右拧。');
  }

  function draw() {
    var css = getComputedStyle(box);
    drawField(css);
    drawTrack(css);
    find('.cr-text').textContent = say();
  }

  function step() {
    if (auto) tight.value = Math.min(1, +tight.value + 1 / RAMP);
    var d = flower.grow(pace(+tight.value));
    if (d !== null) turns.push(d);
    if (turns.length > KEEP) turns.shift();
  }

  function tick(now) {
    if (now - last >= BEAT) { last = now; step(); draw(); }
    frame = requestAnimationFrame(tick);
  }

  function go(on) {
    running = on;
    cancelAnimationFrame(frame);
    if (on) frame = requestAnimationFrame(tick);
    run.textContent = on ? '停一下' : '接着长';
  }

  function reset() {
    flower = grower(Math.random);
    turns = [];
    auto = true;
    tight.value = 0;
  }

  // 一帧种一朵，页面不会卡住
  function sow() {
    tally.push(bloom(Math.random, 60) < 180);
    var right = tally.filter(Boolean).length;
    find('.cr-tally').textContent = tally.map(function (r) { return r ? '右' : '左'; }).join('');
    find('.cr-sum').textContent = tally.length + ' 朵：左 ' + (tally.length - right) + '，右 ' + right + '。';
    sowing = tally.length < 100 ? requestAnimationFrame(sow) : 0;
  }

  run.addEventListener('click', function () { go(!running); });
  find('.cr-again').addEventListener('click', function () { reset(); go(true); });
  tight.addEventListener('input', function () { auto = false; if (!running) draw(); });
  box.querySelectorAll('[data-pluck]').forEach(function (b) {
    b.addEventListener('click', function () { flower.pluck(+b.dataset.pluck); draw(); });
  });
  find('.cr-sow').addEventListener('click', function () {
    cancelAnimationFrame(sowing);
    tally = [];
    sow();
  });
  window.addEventListener('resize', draw);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);
  box.hidden = false;
  reset();
  draw();
})(this);
